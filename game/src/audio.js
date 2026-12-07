// Procedural Web Audio API sound effects (zero external audio files).

export function createAudioEngine(state) {
  let ctx = null;
  let lastStepAt = 0;

  function ensureContext() {
    if (state.muted) return null;
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.08, endFreq = freq) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    init() {
      ensureContext();
    },
    playFootstep() {
      const now = performance.now();
      if (now - lastStepAt < 260) return;
      lastStepAt = now;
      playTone(135, 0.055, 'triangle', 0.035, 85);
    },
    playItemPickup() {
      playTone(520, 0.12, 'triangle', 0.07, 780);
      setTimeout(() => playTone(780, 0.16, 'sine', 0.06, 980), 65);
    },
    playMechanismClick(success = true) {
      if (success) {
        playTone(320, 0.09, 'square', 0.045, 440);
        setTimeout(() => playTone(610, 0.14, 'triangle', 0.05, 680), 55);
      } else {
        playTone(180, 0.13, 'sawtooth', 0.05, 110);
      }
    },
    playVoiceBlip(speakerKey) {
      const base = speakerKey === 'rook' ? 195 : speakerKey === 'ivo' ? 275 : 340;
      playTone(base, 0.075, 'triangle', 0.045, base * 1.12);
    },
    playHarborBell(scale = 1) {
      const root = scale >= 1 ? 220 : 311;
      playTone(root, 1.4, 'sine', 0.12 * scale, root * 0.992);
      playTone(root * 2.0, 1.0, 'triangle', 0.06 * scale, root * 1.98);
      playTone(root * 2.756, 0.75, 'sine', 0.04 * scale, root * 2.74);
    },
    playBeaconIgnite() {
      playTone(293.66, 0.35, 'triangle', 0.08, 587.33);
      setTimeout(() => playTone(587.33, 0.55, 'sine', 0.09, 880), 120);
    },
    toggleMute() {
      state.muted = !state.muted;
      return state.muted;
    },
  };
}
