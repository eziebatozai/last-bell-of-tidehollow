// Mouse and keyboard input bindings with instant walk-to-interact and fast-walk.

import { chooseDialogueOption, getHotspotInspection } from './dialogue.js';
import { updateCursorTarget } from './cursor.js';
import { resolveHotspotInteraction } from './puzzles.js';
import { getUiHitTarget } from './renderUi.js';
import { getCurrentScene, getHotspotAtPoint } from './scenes.js';
import { closeDialogue, ITEM_CATALOG, selectInventoryItem, showDialogueLine } from './state.js';

export function attachInputHandlers(canvas, getState, resetGame, audio) {
  function toLogicalCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 1280,
      y: ((clientY - rect.top) / rect.height) * 720,
    };
  }

  function clampWalkPoint(scene, x, y) {
    const { minX, maxX, minY, maxY } = scene.walkBounds;
    return {
      x: Math.max(minX, Math.min(maxX, x)),
      y: Math.max(minY, Math.min(maxY, y)),
    };
  }

  function startWalkTo(state, targetX, targetY, pendingAction = null, instant = false) {
    const scene = getCurrentScene(state);
    const pt = clampWalkPoint(scene, targetX, targetY);
    state.player.targetX = pt.x;
    state.player.targetY = pt.y;
    if (pt.x !== state.player.x) {
      state.player.facing = pt.x >= state.player.x ? 1 : -1;
    }
    state.pendingAction = pendingAction;

    const dist = Math.hypot(pt.x - state.player.x, pt.y - state.player.y);
    if (instant || dist < 24) {
      state.player.x = pt.x;
      state.player.y = pt.y;
      state.player.walking = false;
      if (pendingAction) {
        state.pendingAction = null;
        pendingAction();
      }
    } else {
      state.player.walking = true;
    }
  }

  function handleUiClick(state, uiTarget) {
    if (uiTarget.kind === 'replay_game') {
      resetGame();
      return true;
    }
    if (uiTarget.kind === 'close_journal') {
      state.journalOpen = false;
      return true;
    }
    if (uiTarget.kind === 'close_dialogue') {
      closeDialogue(state);
      return true;
    }
    if (uiTarget.kind === 'choice') {
      const res = chooseDialogueOption(state, uiTarget.optionId);
      if (res.action === 'continue') {
        audio.playVoiceBlip(state.dialogue.portrait);
      }
      return true;
    }
    if (uiTarget.kind === 'button') {
      if (uiTarget.id === 'toggle_journal') {
        state.journalOpen = !state.journalOpen;
      } else if (uiTarget.id === 'toggle_highlights') {
        state.highlightAll = !state.highlightAll;
      } else if (uiTarget.id === 'toggle_mute') {
        audio.toggleMute();
      }
      return true;
    }
    if (uiTarget.kind === 'inventory') {
      selectInventoryItem(state, uiTarget.itemId);
      audio.playMechanismClick(true);
      return true;
    }
    return false;
  }

  function onPointerMove(event) {
    const state = getState();
    const pt = toLogicalCoords(event.clientX, event.clientY);
    updateCursorTarget(state, pt.x, pt.y);
  }

  function onMouseDown(event) {
    audio.init();
    const state = getState();
    const pt = toLogicalCoords(event.clientX, event.clientY);
    updateCursorTarget(state, pt.x, pt.y);

    if (event.button === 2) {
      handleRightClick(state, pt);
      return;
    }
    if (event.button !== 0) return;

    const uiTarget = getUiHitTarget(state, pt.x, pt.y);
    if (uiTarget && handleUiClick(state, uiTarget)) {
      updateCursorTarget(state, pt.x, pt.y);
      return;
    }

    if (state.journalOpen || state.epilogueOpen) return;

    const scene = getCurrentScene(state);
    const hotspot = getHotspotAtPoint(scene, pt.x, pt.y);
    const fast = event.detail >= 2;

    if (hotspot) {
      startWalkTo(
        state,
        hotspot.walkTo.x,
        hotspot.walkTo.y,
        () => resolveHotspotInteraction(state, hotspot, audio),
        fast,
      );
      return;
    }

    if (pt.y < 620) {
      startWalkTo(state, pt.x, pt.y, null, fast);
    }
  }

  function handleRightClick(state, pt) {
    const uiTarget = getUiHitTarget(state, pt.x, pt.y);
    if (uiTarget?.kind === 'inventory') {
      const item = ITEM_CATALOG[uiTarget.itemId];
      if (item) {
        showDialogueLine(state, 'Maren Voss', 'maren', `${item.name}: ${item.description}`);
      }
      return;
    }
    if (state.selectedItem) {
      state.selectedItem = null;
      return;
    }
    const scene = getCurrentScene(state);
    const hotspot = getHotspotAtPoint(scene, pt.x, pt.y);
    if (hotspot) {
      showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, hotspot.id));
    }
  }

  function onKeyDown(event) {
    audio.init();
    const state = getState();
    const key = event.key;

    if (key === 'Tab') {
      event.preventDefault();
      state.highlightAll = !state.highlightAll;
      return;
    }
    if (key === 'j' || key === 'J') {
      if (!state.epilogueOpen) state.journalOpen = !state.journalOpen;
      return;
    }
    if (key === 'm' || key === 'M') {
      audio.toggleMute();
      return;
    }
    if (key === 'Escape') {
      if (state.journalOpen) state.journalOpen = false;
      else if (state.selectedItem) state.selectedItem = null;
      else if (state.dialogue.active && state.dialogue.choices.length === 0) closeDialogue(state);
      return;
    }
    if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      if (state.player.walking) {
        state.player.x = state.player.targetX;
        state.player.y = state.player.targetY;
        state.player.walking = false;
        if (state.pendingAction) {
          const fn = state.pendingAction;
          state.pendingAction = null;
          fn();
        }
        return;
      }
      if (state.dialogue.active && state.dialogue.choices.length === 0) {
        closeDialogue(state);
      }
      return;
    }
    if (/^[1-6]$/.test(key)) {
      const idx = Number(key) - 1;
      const itemId = state.inventory[idx];
      if (itemId) {
        selectInventoryItem(state, itemId);
        audio.playMechanismClick(true);
      }
    }
  }

  function onContextMenu(event) {
    event.preventDefault();
  }

  canvas.addEventListener('mousemove', onPointerMove);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('keydown', onKeyDown);

  return () => {
    canvas.removeEventListener('mousemove', onPointerMove);
    canvas.removeEventListener('mousedown', onMouseDown);
    canvas.removeEventListener('contextmenu', onContextMenu);
    window.removeEventListener('keydown', onKeyDown);
  };
}
