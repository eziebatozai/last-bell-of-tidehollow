// Contextual cursor resolver & painter: shows exact action verbs and active item badges.

import { ITEM_CATALOG } from './state.js';
import { getCurrentScene, getHotspotAtPoint } from './scenes.js';
import { getUiHitTarget } from './renderUi.js';

export function updateCursorTarget(state, canvasX, canvasY) {
  state.cursor.x = canvasX;
  state.cursor.y = canvasY;
  state.cursor.hotspotId = null;
  state.cursor.itemId = null;

  const uiTarget = getUiHitTarget(state, canvasX, canvasY);
  if (uiTarget) {
    state.cursor.kind = 'ui';
    state.cursor.label = uiTarget.label;
    state.cursor.itemId = uiTarget.itemId ?? null;
    return;
  }

  const scene = getCurrentScene(state);
  const hotspot = getHotspotAtPoint(scene, canvasX, canvasY);
  if (hotspot) {
    state.cursor.hotspotId = hotspot.id;
    if (state.selectedItem) {
      const itemName = ITEM_CATALOG[state.selectedItem]?.shortLabel ?? state.selectedItem;
      state.cursor.kind = 'use';
      state.cursor.label = `Use ${itemName} on ${hotspot.name}`;
      return;
    }
    state.cursor.kind = hotspot.verb;
    const prefix =
      hotspot.verb === 'talk'
        ? 'Talk to'
        : hotspot.verb === 'inspect'
          ? 'Inspect'
          : hotspot.verb === 'travel'
            ? 'Go to'
            : 'Use';
    state.cursor.label = `${prefix} ${hotspot.name}`;
    return;
  }

  if (state.selectedItem) {
    const itemName = ITEM_CATALOG[state.selectedItem]?.shortLabel ?? state.selectedItem;
    state.cursor.kind = 'use';
    state.cursor.label = `Carry ${itemName} (Right-click to put away)`;
    return;
  }

  if (
    canvasY >= scene.walkBounds.minY - 35 &&
    canvasY <= scene.walkBounds.maxY + 25 &&
    canvasX >= scene.walkBounds.minX - 40 &&
    canvasX <= scene.walkBounds.maxX + 40
  ) {
    state.cursor.kind = 'walk';
    state.cursor.label = 'Walk here (Double-click: fast)';
  } else {
    state.cursor.kind = 'idle';
    state.cursor.label = '';
  }
}

export function renderContextualCursor(ctx, state) {
  const { x, y, kind, label } = state.cursor;
  ctx.save();

  const accent =
    kind === 'talk'
      ? '#73e2c8'
      : kind === 'inspect'
        ? '#f5ca6d'
        : kind === 'travel'
          ? '#8ec7ff'
          : kind === 'use'
            ? '#ffb55b'
            : '#e9dec8';

  ctx.translate(x, y);

  // Outer brass ring
  ctx.beginPath();
  ctx.arc(0, 0, kind === 'idle' ? 7 : 11, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(13, 19, 30, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Inner contextual glyph
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.8;
  if (kind === 'talk') {
    ctx.beginPath();
    ctx.arc(0, -1, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, 3);
    ctx.lineTo(-4, 7);
    ctx.lineTo(1, 3);
    ctx.fill();
  } else if (kind === 'inspect') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.5, 3.3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'travel') {
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.moveTo(1, -3.5);
    ctx.lineTo(5, 0);
    ctx.lineTo(1, 3.5);
    ctx.stroke();
  } else if (kind === 'use') {
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (!label) return;
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const padX = 12;
  const textW = ctx.measureText(label).width;
  const pillW = Math.min(420, textW + padX * 2);
  const pillH = 28;
  let pillX = x + 16;
  let pillY = y - 34;
  if (pillX + pillW > 1264) pillX = x - pillW - 16;
  if (pillY < 10) pillY = y + 20;

  roundRect(ctx, pillX, pillY, pillW, pillH, 7);
  ctx.fillStyle = 'rgba(11, 17, 27, 0.92)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = accent;
  ctx.stroke();

  ctx.fillStyle = '#f8f0dc';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, pillX + padX, pillY + pillH / 2 + 0.5, pillW - padX * 2);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
