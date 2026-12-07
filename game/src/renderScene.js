// Hand-painted coastal-gothic scene backdrops, focal lighting, and usable hotspot art.

import { renderMarenVoss, renderOldRook, renderWatchmakerIvo } from './renderActors.js';

const backdropCache = new Map();

function getBackdropCanvas(sceneId) {
  if (backdropCache.has(sceneId)) return backdropCache.get(sceneId);
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (sceneId === 'pier') paintPierBackdrop(ctx);
  else if (sceneId === 'workshop') paintWorkshopBackdrop(ctx);
  else paintBelfryBackdrop(ctx);
  paintCanvasGrain(ctx);
  backdropCache.set(sceneId, canvas);
  return canvas;
}

function paintCanvasGrain(ctx) {
  ctx.save();
  for (let i = 0; i < 420; i++) {
    const x = (i * 197) % 1280;
    const y = (i * 313) % 720;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 244, 214, 0.025)' : 'rgba(6, 10, 18, 0.035)';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function paintPierBackdrop(ctx) {
  // Moonlit coastal twilight gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#09111f');
  sky.addColorStop(0.5, '#13273d');
  sky.addColorStop(1, '#23465a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 420);

  // Full moon & mist halo (upper-left focal anchor)
  const moonHalo = ctx.createRadialGradient(265, 118, 18, 265, 118, 220);
  moonHalo.addColorStop(0, 'rgba(246, 237, 198, 0.55)');
  moonHalo.addColorStop(0.45, 'rgba(138, 194, 206, 0.16)');
  moonHalo.addColorStop(1, 'rgba(19, 39, 61, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(265, 118, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f5ecd2';
  ctx.beginPath();
  ctx.arc(265, 118, 34, 0, Math.PI * 2);
  ctx.fill();

  // Distant headland & harbor cottages silhouette
  ctx.fillStyle = '#0e1d2e';
  ctx.beginPath();
  ctx.moveTo(0, 325);
  ctx.lineTo(140, 290);
  ctx.lineTo(295, 312);
  ctx.lineTo(485, 282);
  ctx.lineTo(680, 318);
  ctx.lineTo(890, 295);
  ctx.lineTo(1280, 330);
  ctx.lineTo(1280, 410);
  ctx.lineTo(0, 410);
  ctx.closePath();
  ctx.fill();

  // Warm distant harbor cottage windows on headland
  ctx.fillStyle = 'rgba(248, 198, 102, 0.75)';
  for (const [wx, wy] of [[155, 314], [166, 314], [462, 304], [474, 306], [620, 324]]) {
    ctx.fillRect(wx, wy, 5, 6);
  }

  // Dark harbor water
  const sea = ctx.createLinearGradient(0, 330, 0, 500);
  sea.addColorStop(0, '#0f2738');
  sea.addColorStop(1, '#081520');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 1280, 180);

  // Moon reflections & wave highlights on water
  ctx.fillStyle = 'rgba(235, 226, 186, 0.17)';
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(222 + (i % 2) * 14, 342 + i * 12, 86 - i * 6, 3);
  }
  ctx.strokeStyle = 'rgba(128, 196, 214, 0.14)';
  ctx.lineWidth = 1.5;
  for (let y = 355; y < 445; y += 18) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.quadraticCurveTo(360, y + 6, 760, y);
    ctx.stroke();
  }

  // Right-side stone sea-wall & timber workshop facade
  ctx.fillStyle = '#1c2432';
  ctx.fillRect(790, 155, 230, 325);
  ctx.fillStyle = '#293342';
  ctx.fillRect(805, 175, 200, 295);
  // Pitched slate roof
  ctx.fillStyle = '#131924';
  ctx.beginPath();
  ctx.moveTo(775, 175);
  ctx.lineTo(905, 92);
  ctx.lineTo(1035, 175);
  ctx.closePath();
  ctx.fill();

  // Belfry granite tower on far right
  ctx.fillStyle = '#202938';
  ctx.fillRect(1025, 70, 240, 410);
  ctx.fillStyle = '#151c28';
  for (let row = 0; row < 8; row++) {
    ctx.fillRect(1030, 88 + row * 46, 230, 2);
  }

  // Timber pier deck & pilings
  const deckGrad = ctx.createLinearGradient(0, 455, 0, 625);
  deckGrad.addColorStop(0, '#3e2d24');
  deckGrad.addColorStop(1, '#201612');
  ctx.fillStyle = deckGrad;
  ctx.fillRect(0, 458, 1280, 170);

  ctx.strokeStyle = 'rgba(17, 11, 8, 0.65)';
  ctx.lineWidth = 2;
  for (let y = 468; y < 620; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let x = 80; x < 1260; x += 145) {
    ctx.fillStyle = '#271c16';
    ctx.fillRect(x, 425, 24, 52);
    ctx.fillStyle = '#574133';
    ctx.fillRect(x + 2, 425, 20, 6);
  }

  // Moored skiff behind Rook
  ctx.fillStyle = '#4e3322';
  ctx.beginPath();
  ctx.moveTo(475, 428);
  ctx.quadraticCurveTo(560, 458, 635, 424);
  ctx.lineTo(615, 408);
  ctx.lineTo(492, 410);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c59c67';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function paintWorkshopBackdrop(ctx) {
  // Warm interior timber & plaster walls
  const wall = ctx.createLinearGradient(0, 0, 0, 490);
  wall.addColorStop(0, '#1e1410');
  wall.addColorStop(0.5, '#342219');
  wall.addColorStop(1, '#251812');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 490);

  // Vertical timber beams
  ctx.fillStyle = '#1b110c';
  for (const bx of [55, 222, 560, 938, 1165]) {
    ctx.fillRect(bx, 0, 26, 480);
  }

  // Tall arched moonlit window behind workbench
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(405, 290);
  ctx.lineTo(405, 140);
  ctx.arc(470, 140, 65, Math.PI, Math.PI * 2);
  ctx.lineTo(535, 290);
  ctx.closePath();
  ctx.fillStyle = '#17364a';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#533824';
  ctx.stroke();
  ctx.strokeStyle = '#332216';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(470, 75);
  ctx.lineTo(470, 290);
  ctx.moveTo(405, 195);
  ctx.lineTo(535, 195);
  ctx.stroke();
  ctx.restore();

  // Wall shelves with tiny bottles & gears
  ctx.fillStyle = '#4c301e';
  ctx.fillRect(610, 148, 125, 12);
  ctx.fillRect(610, 225, 125, 12);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#74b6aa' : '#d89b44';
    ctx.fillRect(625 + i * 26, 122, 14, 26);
  }

  // Plank floor
  const floor = ctx.createLinearGradient(0, 465, 0, 630);
  floor.addColorStop(0, '#462d1d');
  floor.addColorStop(1, '#22150d');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 465, 1280, 165);
  ctx.strokeStyle = 'rgba(18, 10, 6, 0.5)';
  ctx.lineWidth = 2;
  for (let y = 478; y < 625; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
}

function paintBelfryBackdrop(ctx) {
  // Dramatic storm-parting night sky
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#070e1b');
  sky.addColorStop(0.55, '#12293e');
  sky.addColorStop(1, '#1d4456');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 470);

  // Distant sea & headland horizon visible through belfry arches
  ctx.fillStyle = '#0b1e2e';
  ctx.fillRect(0, 355, 1280, 120);

  // Twin gothic stone arches framing the bay
  ctx.fillStyle = '#1b2230';
  ctx.fillRect(0, 0, 1280, 82);
  ctx.fillRect(0, 0, 92, 495);
  ctx.fillRect(1185, 0, 95, 495);
  ctx.fillRect(425, 70, 52, 415);
  ctx.fillRect(965, 70, 48, 415);

  // Stone floor terrace
  const floor = ctx.createLinearGradient(0, 465, 0, 628);
  floor.addColorStop(0, '#333b49');
  floor.addColorStop(1, '#1a2029');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 465, 1280, 163);
  ctx.strokeStyle = 'rgba(10, 13, 18, 0.65)';
  ctx.lineWidth = 2;
  for (let x = 100; x < 1200; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 465);
    ctx.lineTo(x - 30, 628);
    ctx.stroke();
  }

  // Timber bell beam overhead
  ctx.fillStyle = '#3c291b';
  ctx.fillRect(465, 82, 525, 28);
}

export function renderCurrentScene(ctx, state, scene) {
  const time = state.effects.time;
  const bg = getBackdropCanvas(scene.id);
  ctx.drawImage(bg, 0, 0);

  if (scene.id === 'pier') {
    renderPierDynamicElements(ctx, state, time);
  } else if (scene.id === 'workshop') {
    renderWorkshopDynamicElements(ctx, state, time);
  } else {
    renderBelfryDynamicElements(ctx, state, time);
  }

  renderHotspotHighlights(ctx, state, scene, time);

  // Draw actors sorted roughly by y depth
  const actors = [];
  if (scene.id === 'pier') {
    actors.push({
      y: 503,
      draw: () => renderOldRook(ctx, 515, 503, time, isHotspotHighlighted(state, 'old_rook')),
    });
  } else if (scene.id === 'workshop') {
    actors.push({
      y: 503,
      draw: () => renderWatchmakerIvo(ctx, 650, 503, time, isHotspotHighlighted(state, 'watchmaker_ivo')),
    });
  }
  actors.push({
    y: state.player.y,
    draw: () => renderMarenVoss(ctx, state.player, time),
  });
  actors.sort((a, b) => a.y - b.y);
  for (const actor of actors) actor.draw();

  renderAtmosphereParticles(ctx, state, scene, time);
}

function isHotspotHighlighted(state, id) {
  return state.highlightAll || state.cursor.hotspotId === id;
}

function drawHotspotRim(ctx, box, active, color = '#f4c56a') {
  if (!active) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 10);
  ctx.stroke();
  ctx.restore();
}

function renderHotspotHighlights(ctx, state, scene, time) {
  const pulse = 0.5 + Math.sin(time * 3.0) * 0.25;
  for (const hs of scene.hotspots) {
    const hovered = state.cursor.hotspotId === hs.id;
    const accent =
      hs.affordance === 'character'
        ? '#73e2c8'
        : hs.affordance === 'doorway'
          ? '#8ec7ff'
          : hs.affordance === 'glow-teal'
            ? '#70e0d4'
            : '#f5ca6d';

    if (hovered) {
      drawHotspotRim(ctx, hs.box, true, accent);
    } else if (state.highlightAll) {
      // Soft diegetic corner gleam rather than a heavy wireframe box
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(hs.box.x + hs.box.w / 2, hs.box.y + 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function renderPierDynamicElements(ctx, state, time) {
  const { flags, effects } = state;

  // 1. Tide-Post Noticeboard (glowing lantern + parchment)
  ctx.save();
  ctx.fillStyle = '#472f1e';
  ctx.fillRect(166, 378, 16, 86);
  ctx.fillStyle = '#5c3c27';
  ctx.beginPath();
  ctx.roundRect(118, 250, 110, 134, 6);
  ctx.fill();
  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Pinned parchment notice
  ctx.fillStyle = flags.readNotice ? '#e6d8b4' : '#f7ebca';
  ctx.fillRect(132, 268, 82, 98);
  ctx.fillStyle = '#4d3724';
  for (let line = 0; line < 5; line++) {
    ctx.fillRect(142, 286 + line * 14, 58 - (line % 2) * 14, 3);
  }
  ctx.fillStyle = '#b94132';
  ctx.beginPath();
  ctx.arc(173, 274, 4, 0, Math.PI * 2);
  ctx.fill();
  // Warm lantern glow
  const boardGlow = ctx.createRadialGradient(173, 244, 4, 173, 244, 72);
  boardGlow.addColorStop(0, 'rgba(255, 206, 112, 0.52)');
  boardGlow.addColorStop(1, 'rgba(255, 206, 112, 0)');
  ctx.fillStyle = boardGlow;
  ctx.beginPath();
  ctx.arc(173, 244, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd573';
  ctx.fillRect(165, 236, 16, 14);
  ctx.restore();

  // 2. Cracked Pier Fog Bell
  ctx.save();
  ctx.fillStyle = '#3d291a';
  ctx.fillRect(352, 260, 14, 204);
  ctx.fillRect(352, 260, 62, 12);
  const swing = Math.sin(time * 18) * effects.bellPulse * 0.2;
  ctx.translate(394, 275);
  ctx.rotate(swing);
  ctx.fillStyle = '#c49143';
  ctx.beginPath();
  ctx.moveTo(-18, 42);
  ctx.quadraticCurveTo(-14, 4, 0, 2);
  ctx.quadraticCurveTo(14, 4, 18, 42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffe099';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#7b5220';
  ctx.beginPath();
  ctx.arc(0, 44, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Rusted Sluice Winch & Salvage Cradle
  ctx.save();
  ctx.fillStyle = '#4e392d';
  ctx.fillRect(652, 412, 92, 54);
  ctx.strokeStyle = flags.oiledWinchCarefully ? '#d7b56b' : '#965c42';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(698, 405, 26, 0, Math.PI * 2);
  ctx.stroke();
  for (let a = 0; a < 4; a++) {
    const ang = a * (Math.PI / 2) + (flags.winchRaised ? 0.8 : 0.2);
    ctx.beginPath();
    ctx.moveTo(698 - Math.cos(ang) * 26, 405 - Math.sin(ang) * 26);
    ctx.lineTo(698 + Math.cos(ang) * 26, 405 + Math.sin(ang) * 26);
    ctx.stroke();
  }
  // Chain & brass cradle glint
  ctx.strokeStyle = '#9aa8b4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(732, 405);
  ctx.lineTo(732, flags.winchRaised ? 444 : 472);
  ctx.stroke();
  if (!flags.winchRaised) {
    ctx.fillStyle = `rgba(112, 224, 212, ${0.4 + Math.sin(time * 3) * 0.2})`;
    ctx.beginPath();
    ctx.arc(732, 476, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4. Workshop Warm Timber Door & Glowing Window
  ctx.save();
  ctx.fillStyle = '#4f3220';
  ctx.beginPath();
  ctx.roundRect(844, 265, 108, 193, [14, 14, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = '#d39f54';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Warm window glow inside workshop door
  ctx.fillStyle = '#f6bc59';
  ctx.fillRect(872, 294, 52, 52);
  ctx.strokeStyle = '#3f2818';
  ctx.lineWidth = 3;
  ctx.strokeRect(872, 294, 52, 52);
  const doorGlow = ctx.createRadialGradient(898, 320, 10, 898, 320, 115);
  doorGlow.addColorStop(0, 'rgba(246, 188, 89, 0.34)');
  doorGlow.addColorStop(1, 'rgba(246, 188, 89, 0)');
  ctx.fillStyle = doorGlow;
  ctx.beginPath();
  ctx.arc(898, 320, 115, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. Belfry Stone Stairs & Iron Gate
  ctx.save();
  ctx.fillStyle = '#0d131d';
  ctx.beginPath();
  ctx.roundRect(1056, 220, 112, 238, [56, 56, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = flags.belfryUnlocked ? '#73e2c8' : '#7b899b';
  ctx.lineWidth = 4;
  ctx.stroke();
  if (!flags.belfryUnlocked) {
    for (let x = 1076; x <= 1148; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 238);
      ctx.lineTo(x, 458);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function renderWorkshopDynamicElements(ctx, state, time) {
  const { flags } = state;

  // 1. Return Door (left)
  ctx.save();
  ctx.fillStyle = '#352218';
  ctx.fillRect(92, 235, 104, 230);
  ctx.strokeStyle = '#8ec7ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(92, 235, 104, 230);
  ctx.fillStyle = '#1b3a4f';
  ctx.fillRect(114, 258, 60, 74);
  ctx.restore();

  // 2. Workbench & Harbor Ledger + Oil Flask
  ctx.save();
  ctx.fillStyle = '#533522';
  ctx.fillRect(240, 405, 320, 62);
  ctx.fillStyle = '#6c4730';
  ctx.fillRect(232, 392, 336, 16);

  // Open Harbor Ledger
  ctx.fillStyle = '#f1e4c3';
  ctx.beginPath();
  ctx.moveTo(270, 392);
  ctx.lineTo(318, 372);
  ctx.lineTo(372, 372);
  ctx.lineTo(382, 392);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7e552c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Press-Oil Flask (visible until taken)
  if (!flags.askedPermissionForOil && !flags.tookOilWithoutAsking && !flags.winchRaised) {
    ctx.fillStyle = '#e7a948';
    ctx.beginPath();
    ctx.roundRect(468, 344, 34, 46, 8);
    ctx.fill();
    ctx.strokeStyle = '#fff0c4';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#7a4f25';
    ctx.fillRect(479, 334, 12, 12);
  }
  ctx.restore();

  // 3. Monumental Brass Tidal Orrery (central focal point)
  ctx.save();
  ctx.translate(830, 328);
  const halo = ctx.createRadialGradient(0, 0, 12, 0, 0, 130);
  halo.addColorStop(0, 'rgba(246, 198, 96, 0.36)');
  halo.addColorStop(1, 'rgba(246, 198, 96, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 130, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4e331e';
  ctx.fillRect(-16, 48, 32, 92);
  ctx.fillRect(-46, 130, 92, 12);

  for (let r = 0; r < 3; r++) {
    ctx.save();
    ctx.rotate(time * (0.45 - r * 0.14) * (r % 2 === 0 ? 1 : -1));
    ctx.strokeStyle = r === 0 ? '#f6cb68' : '#c68d3a';
    ctx.lineWidth = 4 - r;
    ctx.beginPath();
    ctx.ellipse(0, 0, 68 - r * 17, 46 - r * 11, r * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#e6f2f6';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Storm-Lens Cabinet
  ctx.save();
  ctx.fillStyle = '#40271b';
  ctx.fillRect(975, 224, 146, 240);
  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 3;
  ctx.strokeRect(975, 224, 146, 240);
  ctx.fillStyle = flags.cabinetUnlocked ? '#1a120d' : 'rgba(130, 214, 212, 0.18)';
  ctx.fillRect(992, 242, 112, 152);
  if (!flags.cabinetUnlocked) {
    // Amber Prism & Belfry Key visible inside
    ctx.fillStyle = '#f6b846';
    ctx.beginPath();
    ctx.moveTo(1030, 276);
    ctx.lineTo(1050, 306);
    ctx.lineTo(1030, 336);
    ctx.lineTo(1010, 306);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a3c6d8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(1078, 294, 10, 0, Math.PI * 2);
    ctx.moveTo(1078, 304);
    ctx.lineTo(1078, 342);
    ctx.stroke();
  }
  ctx.restore();
}

function renderBelfryDynamicElements(ctx, state, time) {
  const { flags, effects } = state;

  // 1. Granite Stairs Down
  ctx.save();
  ctx.fillStyle = '#121824';
  ctx.beginPath();
  ctx.roundRect(96, 276, 104, 200, [48, 48, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = '#8ec7ff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // 2. Bell-Ringer's Plaque
  ctx.save();
  ctx.fillStyle = '#6f522f';
  ctx.fillRect(268, 320, 100, 112);
  ctx.strokeStyle = '#e7bd61';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(268, 320, 100, 112);
  ctx.fillStyle = '#f5dfb2';
  for (let row = 0; row < 4; row++) {
    ctx.fillRect(282, 342 + row * 18, 72, 4);
  }
  ctx.restore();

  // 3. Storm Beacon Housing + Sweeping Golden Beam when lit
  ctx.save();
  if (flags.litBeacon) {
    const sweep = Math.sin(time * 0.9) * 0.14;
    ctx.save();
    ctx.translate(568, 255);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, 620, -40);
    beam.addColorStop(0, 'rgba(255, 222, 122, 0.72)');
    beam.addColorStop(1, 'rgba(255, 210, 96, 0.02)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(660, -140);
    ctx.lineTo(660, 115);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#3c4554';
  ctx.fillRect(546, 338, 44, 128);
  ctx.fillStyle = '#5c4128';
  ctx.beginPath();
  ctx.roundRect(522, 202, 92, 136, 16);
  ctx.fill();
  ctx.strokeStyle = '#d8a653';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = flags.litBeacon ? '#ffda74' : '#1b2b39';
  ctx.beginPath();
  ctx.arc(568, 268, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Great Tidal Bell + Bronze Resonance Rings when tolled
  ctx.save();
  const bellSwing = Math.sin(time * 10) * effects.bellPulse * 0.08;
  ctx.translate(852, 110);
  ctx.rotate(bellSwing);
  if (flags.tolledGreatBell) {
    for (let ring = 0; ring < 3; ring++) {
      ctx.strokeStyle = `rgba(255, 224, 134, ${0.42 - ring * 0.11})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 145, 112 + ring * 34 + Math.sin(time * 4) * 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const bellGrad = ctx.createLinearGradient(-75, 20, 75, 230);
  bellGrad.addColorStop(0, '#c89242');
  bellGrad.addColorStop(0.55, '#8c612a');
  bellGrad.addColorStop(1, '#583b18');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-88, 225);
  ctx.quadraticCurveTo(-68, 35, 0, 26);
  ctx.quadraticCurveTo(68, 35, 88, 225);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2c97a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Engraved bronze band
  ctx.strokeStyle = '#e7c171';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-64, 178);
  ctx.lineTo(64, 178);
  ctx.stroke();
  ctx.fillStyle = '#e7ba61';
  ctx.beginPath();
  ctx.arc(0, 234, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. Distant Trawlers in Bay Overlook
  ctx.save();
  for (let b = 0; b < 3; b++) {
    const bx = 1045 + b * 44;
    const by = 370 + (b % 2) * 10 + Math.sin(time * 2 + b) * 2;
    ctx.fillStyle = '#111a26';
    ctx.fillRect(bx - 12, by, 24, 6);
    ctx.fillStyle = flags.tolledGreatBell ? '#80f5d4' : '#ffb85c';
    ctx.beginPath();
    ctx.arc(bx, by - 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderAtmosphereParticles(ctx, state, scene, time) {
  ctx.save();
  if (scene.id === 'pier' || scene.id === 'belfry') {
    const mistAlpha = state.flags.tolledGreatBell ? 0.06 : 0.16;
    ctx.fillStyle = `rgba(176, 212, 224, ${mistAlpha})`;
    for (let i = 0; i < 6; i++) {
      const mx = ((i * 260 + time * 18) % 1480) - 160;
      const my = 415 + (i % 3) * 32;
      ctx.beginPath();
      ctx.ellipse(mx, my, 175, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255, 220, 148, 0.35)';
    for (let i = 0; i < 16; i++) {
      const dx = (i * 97 + Math.sin(time + i) * 18) % 1240;
      const dy = (i * 67 + Math.cos(time * 0.7 + i) * 14) % 460;
      ctx.beginPath();
      ctx.arc(dx + 20, dy + 45, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.effects.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 232, 160, ${state.effects.flashAlpha * 0.25})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
  ctx.restore();
}
