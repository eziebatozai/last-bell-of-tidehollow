// Top bar, dialogue banner, choice pills, bottom inventory strip, journal & epilogue overlays.

import { renderSpeakerPortrait } from './renderActors.js';
import { getEndingVariant, ITEM_CATALOG } from './state.js';

const uiRects = {
  buttons: [],
  choices: [],
  inventorySlots: [],
  dialogueClose: null,
  modalAction: null,
};

export function renderUiOverlay(ctx, state, scene) {
  uiRects.buttons = [];
  uiRects.choices = [];
  uiRects.inventorySlots = [];
  uiRects.dialogueClose = null;
  uiRects.modalAction = null;

  renderTopBar(ctx, state, scene);
  if (state.dialogue.active && !state.epilogueOpen) {
    renderDialogueBanner(ctx, state);
  }
  renderInventoryDock(ctx, state);

  if (state.journalOpen) {
    renderJournalModal(ctx, state);
  } else if (state.epilogueOpen) {
    renderEpilogueModal(ctx, state);
  }
}

export function getUiHitTarget(state, x, y) {
  if (uiRects.modalAction && pointInRect(x, y, uiRects.modalAction.rect)) {
    return uiRects.modalAction;
  }
  for (const choice of uiRects.choices) {
    if (pointInRect(x, y, choice.rect)) return choice;
  }
  if (uiRects.dialogueClose && pointInRect(x, y, uiRects.dialogueClose.rect)) {
    return uiRects.dialogueClose;
  }
  for (const btn of uiRects.buttons) {
    if (pointInRect(x, y, btn.rect)) return btn;
  }
  for (const slot of uiRects.inventorySlots) {
    if (pointInRect(x, y, slot.rect)) return slot;
  }
  return null;
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function renderTopBar(ctx, state, scene) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 24, 0.86)';
  ctx.fillRect(0, 0, 1280, 44);
  ctx.strokeStyle = 'rgba(216, 166, 83, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.lineTo(1280, 44);
  ctx.stroke();

  // Scene nameplate
  ctx.fillStyle = '#f4cb77';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textBaseline = 'middle';
  const nameW = ctx.measureText(scene.name).width;
  ctx.fillText(scene.name, 20, 22);

  ctx.fillStyle = '#9bb2c5';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`— ${scene.subtitle}`, 32 + nameW, 22);

  // Action pills on top right
  const buttons = [
    { id: 'toggle_journal', label: `Journal [J] (${state.clues.length})`, active: state.journalOpen },
    { id: 'toggle_highlights', label: 'Hotspots [Tab]', active: state.highlightAll },
    { id: 'toggle_mute', label: state.muted ? 'Sound: Off [M]' : 'Sound: On [M]', active: !state.muted },
  ];

  let rightX = 1262;
  ctx.font = 'bold 13px Georgia, serif';
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    const w = ctx.measureText(b.label).width + 24;
    const rect = { x: rightX - w, y: 8, w, h: 28 };
    uiRects.buttons.push({ kind: 'button', id: b.id, label: b.label, rect });

    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6);
    ctx.fillStyle = b.active ? 'rgba(216, 166, 83, 0.24)' : 'rgba(24, 34, 48, 0.9)';
    ctx.fill();
    ctx.strokeStyle = b.active ? '#f4cb77' : 'rgba(176, 198, 214, 0.35)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = b.active ? '#ffebc0' : '#dce6ef';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
    rightX = rect.x - 10;
  }
  ctx.restore();
}

function renderDialogueBanner(ctx, state) {
  const { speaker, portrait, text, choices } = state.dialogue;
  const hasChoices = choices.length > 0;
  const bannerW = 1180;
  const bannerX = 50;
  const bannerH = hasChoices ? 124 : 92;
  const bannerY = 616 - bannerH;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bannerX, bannerY, bannerW, bannerH, 12);
  ctx.fillStyle = 'rgba(11, 16, 26, 0.93)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d6a456';
  ctx.stroke();

  // Portrait on left
  renderSpeakerPortrait(ctx, portrait || 'maren', bannerX + 14, bannerY + 12, 68);

  // Speaker name
  const textX = bannerX + 98;
  ctx.fillStyle = '#f5cb73';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText(speaker, textX, bannerY + 11);

  // Dialogue body (wrapped cleanly without dropping tail words)
  ctx.fillStyle = '#f4ede0';
  ctx.font = '16.5px Georgia, serif';
  const lines = wrapText(ctx, text, bannerW - 150, 2);
  lines.forEach((line, idx) => {
    ctx.fillText(line, textX, bannerY + 34 + idx * 21);
  });

  // Dialogue choice pills along bottom of banner
  if (hasChoices) {
    let cx = textX;
    const cy = bannerY + 84;
    ctx.font = 'bold 13px Georgia, serif';
    for (const opt of choices.slice(0, 4)) {
      const pillW = Math.min(340, ctx.measureText(opt.label).width + 24);
      const rect = { x: cx, y: cy, w: pillW, h: 28 };
      uiRects.choices.push({
        kind: 'choice',
        optionId: opt.id,
        label: `Reply: ${opt.label}`,
        rect,
      });

      const hovered = pointInRect(state.cursor.x, state.cursor.y, rect);
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6);
      ctx.fillStyle = hovered ? 'rgba(115, 226, 200, 0.24)' : 'rgba(26, 40, 58, 0.95)';
      ctx.fill();
      ctx.strokeStyle = hovered ? '#73e2c8' : '#739bb5';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = hovered ? '#d9fff6' : '#dcebf7';
      ctx.textBaseline = 'middle';
      ctx.fillText(opt.label, rect.x + 12, rect.y + 14, pillW - 24);
      cx += pillW + 10;
    }
  } else {
    const closeRect = { x: bannerX + bannerW - 38, y: bannerY + 10, w: 26, h: 26 };
    uiRects.dialogueClose = { kind: 'close_dialogue', label: 'Dismiss dialogue [Space]', rect: closeRect };
    ctx.fillStyle = 'rgba(216, 166, 83, 0.2)';
    ctx.beginPath();
    ctx.roundRect(closeRect.x, closeRect.y, closeRect.w, closeRect.h, 6);
    ctx.fill();
    ctx.fillStyle = '#f5cb73';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('×', closeRect.x + 13, closeRect.y + 13);
  }
  ctx.restore();
}

function renderInventoryDock(ctx, state) {
  const dockY = 626;
  const dockH = 94;

  ctx.save();
  ctx.fillStyle = 'rgba(13, 18, 28, 0.96)';
  ctx.fillRect(0, dockY, 1280, dockH);
  ctx.strokeStyle = '#d6a456';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, dockY);
  ctx.lineTo(1280, dockY);
  ctx.stroke();

  // Left label
  ctx.fillStyle = '#d6a456';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText('SATCHEL', 24, dockY + 14);
  ctx.fillStyle = '#9bb2c5';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Click item [1-6]', 24, dockY + 34);
  ctx.fillText('Right-click: Look', 24, dockY + 52);

  // 6 inventory slots
  const slotStartX = 165;
  const slotW = 148;
  const slotH = 72;
  const gap = 14;

  for (let i = 0; i < 6; i++) {
    const itemId = state.inventory[i] ?? null;
    const item = itemId ? ITEM_CATALOG[itemId] : null;
    const sx = slotStartX + i * (slotW + gap);
    const sy = dockY + 11;
    const rect = { x: sx, y: sy, w: slotW, h: slotH };
    const selected = itemId && state.selectedItem === itemId;

    ctx.beginPath();
    ctx.roundRect(sx, sy, slotW, slotH, 9);
    ctx.fillStyle = selected
      ? 'rgba(245, 198, 92, 0.22)'
      : item
        ? 'rgba(25, 36, 52, 0.95)'
        : 'rgba(17, 24, 35, 0.72)';
    ctx.fill();
    ctx.lineWidth = selected ? 2.4 : 1.4;
    ctx.strokeStyle = selected ? '#ffd56e' : item ? 'rgba(216, 166, 83, 0.58)' : 'rgba(116, 138, 160, 0.24)';
    ctx.stroke();

    // Slot key index badge
    ctx.fillStyle = 'rgba(216, 166, 83, 0.6)';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textBaseline = 'top';
    ctx.fillText(String(i + 1), sx + 7, sy + 6);

    if (item) {
      uiRects.inventorySlots.push({
        kind: 'inventory',
        itemId,
        label: selected ? `Put away ${item.name}` : `Select ${item.name}`,
        rect,
      });
      renderInventoryIcon(ctx, itemId, sx + 34, sy + 36);
      ctx.fillStyle = selected ? '#ffe9a8' : '#f4ede0';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.shortLabel, sx + 60, sy + 36, slotW - 66);
    }
  }

  // Right status / memory count pill
  ctx.fillStyle = '#89a7bd';
  ctx.font = '12px Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText(`Memories: ${state.memories.length}`, 1140, dockY + 22);
  ctx.fillText(`Clues: ${state.clues.length}`, 1140, dockY + 44);

  ctx.restore();
}

export function renderInventoryIcon(ctx, itemId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === 'decree') {
    ctx.fillStyle = '#f3e2b5';
    ctx.fillRect(-13, -16, 26, 32);
    ctx.strokeStyle = '#92612b';
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -16, 26, 32);
    ctx.fillStyle = '#b93f32';
    ctx.beginPath();
    ctx.arc(4, 7, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'oil_flask') {
    ctx.fillStyle = '#e7a948';
    ctx.beginPath();
    ctx.roundRect(-11, -9, 22, 26, 7);
    ctx.fill();
    ctx.strokeStyle = '#fff0c4';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#7b5026';
    ctx.fillRect(-5, -17, 10, 9);
  } else if (itemId === 'brass_fork') {
    ctx.strokeStyle = '#f7cf6c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(0, 2);
    ctx.moveTo(-7, -16);
    ctx.lineTo(-7, -2);
    ctx.quadraticCurveTo(0, 4, 7, -2);
    ctx.lineTo(7, -16);
    ctx.stroke();
  } else if (itemId === 'amber_prism') {
    ctx.fillStyle = '#f8b944';
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(14, 0);
    ctx.lineTo(0, 17);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff2bf';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (itemId === 'belfry_key') {
    ctx.strokeStyle = '#b4d0df';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, -7, 7, 0, Math.PI * 2);
    ctx.moveTo(0, -2);
    ctx.lineTo(13, 12);
    ctx.moveTo(7, 6);
    ctx.lineTo(12, 1);
    ctx.stroke();
  } else {
    // Carved Gull Token
    ctx.fillStyle = '#dfcca4';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6f4e2b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 1);
    ctx.quadraticCurveTo(-2, -6, 0, 0);
    ctx.quadraticCurveTo(4, -6, 8, 1);
    ctx.stroke();
  }
  ctx.restore();
}

function renderJournalModal(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 14, 0.78)';
  ctx.fillRect(0, 44, 1280, 582);

  const mx = 220;
  const my = 86;
  const mw = 840;
  const mh = 490;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 14);
  ctx.fillStyle = '#141d2b';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#d6a456';
  ctx.stroke();

  ctx.fillStyle = '#f5cb73';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText("Maren's Tidehollow Journal", mx + 32, my + 24);

  ctx.fillStyle = '#9bb2c5';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Story Clues', mx + 32, my + 70);
  ctx.fillStyle = '#f0e7d5';
  ctx.font = '15px Georgia, serif';
  state.clues.slice(-6).forEach((clue, idx) => {
    ctx.fillText(`• ${clue}`, mx + 36, my + 98 + idx * 28, mw - 72);
  });

  ctx.fillStyle = '#73e2c8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('What Tidehollow Remembers', mx + 32, my + 286);
  ctx.fillStyle = '#dcebe7';
  ctx.font = '15px Georgia, serif';
  if (state.memories.length === 0) {
    ctx.fillText('• No harbor memories recorded yet—people notice how you act.', mx + 36, my + 314);
  } else {
    state.memories.slice(0, 4).forEach((mem, idx) => {
      ctx.fillText(`• ${mem.note}`, mx + 36, my + 314 + idx * 28, mw - 72);
    });
  }

  const closeRect = { x: mx + mw - 140, y: my + mh - 56, w: 108, h: 36 };
  uiRects.modalAction = { kind: 'close_journal', label: 'Close Journal', rect: closeRect };
  ctx.beginPath();
  ctx.roundRect(closeRect.x, closeRect.y, closeRect.w, closeRect.h, 8);
  ctx.fillStyle = '#d6a456';
  ctx.fill();
  ctx.fillStyle = '#111620';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Close [J]', closeRect.x + closeRect.w / 2, closeRect.y + closeRect.h / 2);
  ctx.restore();
}

function renderEpilogueModal(ctx, state) {
  const ending = getEndingVariant(state);
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 18, 0.72)';
  ctx.fillRect(0, 44, 1280, 582);

  const mx = 240;
  const my = 112;
  const mw = 800;
  const mh = 420;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 16);
  ctx.fillStyle = 'rgba(17, 25, 38, 0.96)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffd56e';
  ctx.stroke();

  ctx.fillStyle = '#ffd56e';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText(ending.title, mx + 36, my + 30);

  ctx.fillStyle = '#73e2c8';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(ending.subtitle, mx + 36, my + 68);

  ctx.fillStyle = '#f5ede0';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, ending.summary, mw - 72, 4);
  lines.forEach((line, idx) => {
    ctx.fillText(line, mx + 36, my + 114 + idx * 26);
  });

  ctx.fillStyle = '#d6a456';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`Memories Earned: ${state.memories.length}`, mx + 36, my + 240);
  ctx.fillStyle = '#cfe0ea';
  ctx.font = '14px Georgia, serif';
  state.memories.slice(0, 3).forEach((mem, idx) => {
    ctx.fillText(`• ${mem.note}`, mx + 40, my + 266 + idx * 24, mw - 80);
  });

  const replayRect = { x: mx + mw - 180, y: my + mh - 62, w: 144, h: 40 };
  uiRects.modalAction = { kind: 'replay_game', label: 'Play Again', rect: replayRect };
  ctx.beginPath();
  ctx.roundRect(replayRect.x, replayRect.y, replayRect.w, replayRect.h, 8);
  ctx.fillStyle = '#f5cb73';
  ctx.fill();
  ctx.fillStyle = '#121822';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play Again', replayRect.x + replayRect.w / 2, replayRect.y + replayRect.h / 2);
  ctx.restore();
}

function wrapText(ctx, text, maxWidth, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || lines.length >= maxLines - 1) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}
