// Main entry loop: updates movement, effects, renders active scene + UI + cursor.

import { createAudioEngine } from './audio.js';
import { renderContextualCursor, updateCursorTarget } from './cursor.js';
import { attachInputHandlers } from './input.js';
import { renderCurrentScene } from './renderScene.js';
import { renderUiOverlay } from './renderUi.js';
import { getCurrentScene } from './scenes.js';
import {
  addInventoryItem,
  addJournalClue,
  createInitialState,
  recordNpcMemory,
  showDialogueLine,
} from './state.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let state = createInitialState();
let audio = createAudioEngine(state);

function resetGame() {
  state = createInitialState();
  audio = createAudioEngine(state);
}

function applyScreenshotPresetIfRequested() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;

  if (shot === '1') {
    state.sceneId = 'pier';
    state.player.x = 398;
    state.player.y = 508;
    state.player.facing = 1;
    state.flags.readNotice = true;
    state.flags.rangPierBell = true;
    state.flags.talkedToRook = true;
    addInventoryItem(state, 'decree');
    addInventoryItem(state, 'oil_flask');
    recordNpcMemory(state, 'rang_pier_bell', 'Old Rook noticed you ringing the cracked warning bell.');
    showDialogueLine(
      state,
      'Old Rook',
      'rook',
      'Easy on that cracked pier bell, Maren! Light Ivo’s Amber Prism in the Belfry, then wake the Great Bell before the mist closes the shoal.',
      [
        { id: 'ask_beacon', label: 'How do we guide the trawlers in?' },
        { id: 'ask_winch', label: 'What lies under the sluice winch?' },
      ],
      'old_rook',
      'root',
    );
    updateCursorTarget(state, 694, 416);
  } else if (shot === '2') {
    state.sceneId = 'workshop';
    state.player.x = 468;
    state.player.y = 512;
    state.player.facing = 1;
    state.flags.readNotice = true;
    state.flags.readLedger = true;
    state.flags.readLedgerBeforeIvo = true;
    state.flags.askedPermissionForOil = true;
    addInventoryItem(state, 'decree');
    addInventoryItem(state, 'oil_flask');
    addInventoryItem(state, 'amber_prism');
    recordNpcMemory(state, 'read_ledger_first', 'Ivo saw you read his Harbor Ledger first.');
    recordNpcMemory(state, 'asked_ivo_oil', 'Asked Watchmaker Ivo politely before taking Press-Oil.');
    showDialogueLine(
      state,
      'Watchmaker Ivo',
      'ivo',
      'You read my Harbor Ledger before greeting me—yet you asked fairly for Press-Oil. Take the Amber Prism Lens and mind the brass.',
      [
        { id: 'ask_clock', label: 'How close is E-tide peak?' },
        { id: 'leave', label: 'I won’t let Tidehollow down.' },
      ],
      'watchmaker_ivo',
      'root',
    );
    updateCursorTarget(state, 830, 325);
  } else if (shot === '3') {
    state.sceneId = 'belfry';
    state.player.x = 460;
    state.player.y = 510;
    state.player.facing = 1;
    state.flags.belfryUnlocked = true;
    state.flags.readPlaque = true;
    state.flags.oiledWinchCarefully = true;
    state.flags.winchRaised = true;
    addInventoryItem(state, 'decree');
    addInventoryItem(state, 'amber_prism');
    addInventoryItem(state, 'brass_fork');
    state.selectedItem = 'amber_prism';
    addJournalClue(state, 'Plaque: Set Amber Prism in Beacon first, then toll the Great Bell.');
    showDialogueLine(
      state,
      'Maren Voss',
      'maren',
      'The Plaque is clear: fit the Amber Prism into the Storm Beacon first, then strike the bronze Great Bell with the E-tide Tuning Fork.',
    );
    updateCursorTarget(state, 568, 272);
  } else if (shot === '4') {
    state.sceneId = 'belfry';
    state.player.x = 695;
    state.player.y = 508;
    state.player.facing = 1;
    state.flags.belfryUnlocked = true;
    state.flags.askedPermissionForOil = true;
    state.flags.oiledWinchCarefully = true;
    state.flags.litBeacon = true;
    state.flags.tolledGreatBell = true;
    state.effects.beaconBeamAlpha = 1;
    state.effects.bellPulse = 0.85;
    addInventoryItem(state, 'decree');
    addInventoryItem(state, 'brass_fork');
    addInventoryItem(state, 'belfry_key');
    recordNpcMemory(state, 'asked_ivo_oil', 'Asked Watchmaker Ivo fairly for his Press-Oil Flask.');
    recordNpcMemory(state, 'oiled_winch', 'Oiled the Rusted Sluice Winch cleanly without bending the shaft.');
    showDialogueLine(
      state,
      'Maren Voss',
      'maren',
      'Steward of the E-Tide: the golden beam parts Tidehollow’s fog as the Great Bell guides every trawler safely past the reef.',
    );
    updateCursorTarget(state, 845, 250);
  }
}

function updateSimulation(dt) {
  state.effects.time += dt;
  state.effects.bellPulse = Math.max(0, state.effects.bellPulse - dt * 0.45);
  state.effects.flashAlpha = Math.max(0, state.effects.flashAlpha - dt * 1.4);

  const p = state.player;
  if (p.walking) {
    const dx = p.targetX - p.x;
    const dy = p.targetY - p.y;
    const dist = Math.hypot(dx, dy);
    const step = p.speed * dt;
    if (dist <= step) {
      p.x = p.targetX;
      p.y = p.targetY;
      p.walking = false;
      if (state.pendingAction) {
        const action = state.pendingAction;
        state.pendingAction = null;
        action();
      }
    } else {
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
      p.walkPhase += dt * 4.6;
      audio.playFootstep();
    }
  }
}

function renderFrame() {
  const scene = getCurrentScene(state);
  ctx.clearRect(0, 0, 1280, 720);
  renderCurrentScene(ctx, state, scene);
  renderUiOverlay(ctx, state, scene);
  renderContextualCursor(ctx, state);
}

attachInputHandlers(canvas, () => state, resetGame, audio);
applyScreenshotPresetIfRequested();

let lastTs = performance.now();
function loop(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
  lastTs = now;
  updateSimulation(dt);
  renderFrame();
  requestAnimationFrame(loop);
}

renderFrame();
requestAnimationFrame(loop);
