// Story-driven puzzle interactions, item usage rules, and scene transitions.

import { getHotspotInspection, getNpcDialogueNode } from './dialogue.js';
import {
  addInventoryItem,
  addJournalClue,
  hasInventoryItem,
  recordNpcMemory,
  removeInventoryItem,
  showDialogueLine,
} from './state.js';

export function resolveHotspotInteraction(state, hotspot, audio) {
  const { id, verb } = hotspot;
  const { flags } = state;

  if (state.selectedItem) {
    return resolveItemUseOnHotspot(state, state.selectedItem, hotspot, audio);
  }

  switch (id) {
    case 'noticeboard': {
      flags.readNotice = true;
      const gotNew = addInventoryItem(state, 'decree');
      addJournalClue(state, 'Decree: Light the Amber Storm Beacon, then ring the Great Bell at E-tide.');
      if (gotNew) audio?.playItemPickup();
      showDialogueLine(
        state,
        'Maren Voss',
        'maren',
        gotNew
          ? 'Took the Tide Decree: "First fit Ivo’s Amber Prism to the Storm Beacon, then sound the Great Bell with the E-tide Tuning Fork."'
          : getHotspotInspection(state, id),
      );
      return { changed: true };
    }

    case 'cracked_bell': {
      flags.rangPierBell = true;
      flags.pierBellCount += 1;
      state.effects.bellPulse = 1.0;
      audio?.playHarborBell(0.75);
      if (flags.pierBellCount === 1) {
        recordNpcMemory(state, 'rang_pier_bell', 'Old Rook noticed you ringing the cracked warning bell on the pier.');
      }
      showDialogueLine(
        state,
        'Old Rook',
        'rook',
        flags.pierBellCount === 1
          ? 'Clang—easy there! That cracked bell is just for skiff-fog, Maren. Still wakes the whole harbor!'
          : 'Another chime? Save your wrists for the Great Tidal Bell up in the Belfry.',
      );
      return { changed: true };
    }

    case 'old_rook': {
      flags.talkedToRook = true;
      const node = getNpcDialogueNode(state, 'old_rook', 'root');
      audio?.playVoiceBlip('rook');
      showDialogueLine(state, node.speaker, node.portrait, node.text, node.choices, 'old_rook', 'root');
      return { changed: true };
    }

    case 'sluice_winch': {
      if (flags.winchRaised) {
        showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
        return { changed: false };
      }
      if (!flags.forcedRustedWinch) {
        flags.forcedRustedWinch = true;
        flags.winchRaised = true;
        state.effects.winchLift = 1;
        addInventoryItem(state, 'brass_fork');
        recordNpcMemory(state, 'forced_winch', 'You wrenched the rusted pier winch dry instead of oiling it first.');
        addJournalClue(state, 'Salvaged Brass Tuning Fork (winch crank bent from forcing it dry).');
        audio?.playMechanismClick(false);
        audio?.playItemPickup();
        showDialogueLine(
          state,
          'Maren Voss',
          'maren',
          'Grinding iron screeches—the crank bends, yet the salvage cradle breaks surface! Retrieved the Brass Tuning Fork.',
        );
        return { changed: true };
      }
      return { changed: false };
    }

    case 'workshop_door': {
      audio?.playMechanismClick(true);
      transitionScene(state, 'workshop', 'from_pier');
      showDialogueLine(
        state,
        'Maren Voss',
        'maren',
        'Warm amber light and the steady tick of brass gears fill Ivo’s Tide-Clock Workshop.',
      );
      return { changed: true };
    }

    case 'belfry_stairs': {
      if (!flags.belfryUnlocked) {
        if (hasInventoryItem(state, 'belfry_key')) {
          flags.belfryUnlocked = true;
          audio?.playMechanismClick(true);
          transitionScene(state, 'belfry', 'from_pier');
          showDialogueLine(
            state,
            'Maren Voss',
            'maren',
            'The warded iron lock yields to Ivo’s Belfry Key. Up through the sea-wind to the Lantern Belfry.',
          );
          return { changed: true };
        }
        audio?.playMechanismClick(false);
        showDialogueLine(
          state,
          'Maren Voss',
          'maren',
          'Locked with a warded iron bolt. Watchmaker Ivo keeps the Belfry Iron Key inside his lens cabinet.',
        );
        return { changed: false };
      }
      audio?.playMechanismClick(true);
      transitionScene(state, 'belfry', 'from_pier');
      showDialogueLine(state, 'Maren Voss', 'maren', 'Sea mist curls through the granite arches of the Lantern Belfry.');
      return { changed: true };
    }

    case 'pier_exit': {
      audio?.playMechanismClick(true);
      transitionScene(state, 'pier', 'from_workshop');
      showDialogueLine(state, 'Maren Voss', 'maren', 'Back on the salt-slick planks of Tidehollow Pier.');
      return { changed: true };
    }

    case 'harbor_ledger': {
      flags.readLedger = true;
      if (!flags.talkedToIvo) {
        flags.readLedgerBeforeIvo = true;
        recordNpcMemory(state, 'read_ledger_first', 'Ivo caught you reading his Harbor Ledger before greeting him.');
      }
      addJournalClue(state, 'Ledger: Press-Oil frees the pier winch without damage; E-tide fork tunes the Great Bell.');
      audio?.playItemPickup();
      showDialogueLine(
        state,
        'Maren Voss',
        'maren',
        getHotspotInspection(state, id),
      );
      return { changed: true };
    }

    case 'oil_bench': {
      if (hasInventoryItem(state, 'oil_flask') || flags.winchRaised) {
        showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
        return { changed: false };
      }
      flags.tookOilWithoutAsking = true;
      addInventoryItem(state, 'oil_flask');
      recordNpcMemory(state, 'took_oil_unasked', 'You slipped the Press-Oil Flask from Ivo’s bench without asking.');
      audio?.playItemPickup();
      showDialogueLine(
        state,
        'Watchmaker Ivo',
        'ivo',
        'Hey—my eyes aren’t that dim, Maren! You could have asked before pocketing my Press-Oil Flask.',
      );
      return { changed: true };
    }

    case 'watchmaker_ivo': {
      flags.talkedToIvo = true;
      const node = getNpcDialogueNode(state, 'watchmaker_ivo', 'root');
      audio?.playVoiceBlip('ivo');
      showDialogueLine(state, node.speaker, node.portrait, node.text, node.choices, 'watchmaker_ivo', 'root');
      return { changed: true };
    }

    case 'tidal_orrery': {
      audio?.playMechanismClick(true);
      showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
      return { changed: false };
    }

    case 'lens_cabinet': {
      if (flags.cabinetUnlocked) {
        showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
        return { changed: false };
      }
      audio?.playMechanismClick(false);
      showDialogueLine(
        state,
        'Watchmaker Ivo',
        'ivo',
        'That cabinet stays bolted until we speak properly. I don’t lend Baltic prisms to strangers.',
      );
      return { changed: false };
    }

    case 'stairs_down': {
      audio?.playMechanismClick(true);
      transitionScene(state, 'pier', 'from_belfry');
      showDialogueLine(state, 'Maren Voss', 'maren', 'You descend the wet stone steps back to Tidehollow Pier.');
      return { changed: true };
    }

    case 'ringer_plaque': {
      flags.readPlaque = true;
      addJournalClue(state, 'Plaque: Set Amber Prism in Beacon first, then strike Great Bell with Brass Tuning Fork.');
      showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
      return { changed: true };
    }

    case 'storm_beacon': {
      if (hasInventoryItem(state, 'amber_prism') && !flags.litBeacon) {
        return resolveItemUseOnHotspot(state, 'amber_prism', hotspot, audio);
      }
      showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
      return { changed: false };
    }

    case 'great_bell': {
      if (hasInventoryItem(state, 'brass_fork') && flags.litBeacon && !flags.tolledGreatBell) {
        return resolveItemUseOnHotspot(state, 'brass_fork', hotspot, audio);
      }
      if (!flags.litBeacon) {
        showDialogueLine(
          state,
          'Maren Voss',
          'maren',
          'The Plaque warns against tolling blind in fog—first fit the Amber Prism into the Storm Beacon.',
        );
        return { changed: false };
      }
      showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
      return { changed: false };
    }

    case 'bay_overlook': {
      showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
      return { changed: false };
    }

    default: {
      if (verb === 'inspect') {
        showDialogueLine(state, 'Maren Voss', 'maren', getHotspotInspection(state, id));
      }
      return { changed: false };
    }
  }
}

export function resolveItemUseOnHotspot(state, itemId, hotspot, audio) {
  const { flags } = state;

  if (itemId === 'oil_flask' && hotspot.id === 'sluice_winch') {
    if (flags.winchRaised) {
      showDialogueLine(state, 'Maren Voss', 'maren', 'The salvage cradle is already raised.');
      return { changed: false };
    }
    removeInventoryItem(state, 'oil_flask');
    flags.winchRaised = true;
    flags.oiledWinchCarefully = true;
    state.effects.winchLift = 1;
    addInventoryItem(state, 'brass_fork');
    recordNpcMemory(state, 'oiled_winch', 'You oiled the Rusted Sluice Winch cleanly with Ivo’s Press-Oil.');
    addJournalClue(state, 'Raised the salvage cradle silently and recovered the Brass Tuning Fork.');
    audio?.playMechanismClick(true);
    audio?.playItemPickup();
    showDialogueLine(
      state,
      'Maren Voss',
      'maren',
      'Press-oil glides across the salted teeth. The winch turns silently, lifting the Brass Tuning Fork out of the tide.',
    );
    return { changed: true };
  }

  if (itemId === 'belfry_key' && hotspot.id === 'belfry_stairs') {
    flags.belfryUnlocked = true;
    state.selectedItem = null;
    audio?.playMechanismClick(true);
    transitionScene(state, 'belfry', 'from_pier');
    showDialogueLine(state, 'Maren Voss', 'maren', 'The Belfry gate swings wide. Salt wind sweeps the upper lantern tower.');
    return { changed: true };
  }

  if (itemId === 'amber_prism' && hotspot.id === 'storm_beacon') {
    if (flags.litBeacon) {
      showDialogueLine(state, 'Maren Voss', 'maren', 'The Amber Prism already blazes inside the beacon.');
      return { changed: false };
    }
    removeInventoryItem(state, 'amber_prism');
    flags.litBeacon = true;
    state.effects.beaconBeamAlpha = 1;
    state.effects.flashAlpha = 0.75;
    addJournalClue(state, 'Storm Beacon ignited! Strike the Great Tidal Bell with the Brass Tuning Fork.');
    audio?.playBeaconIgnite();
    showDialogueLine(
      state,
      'Maren Voss',
      'maren',
      'The Amber Prism clicks home—a golden beam slices across Tidehollow Bay! Now wake the Great Bell with the Tuning Fork.',
    );
    return { changed: true };
  }

  if (itemId === 'brass_fork' && hotspot.id === 'great_bell') {
    if (!flags.litBeacon) {
      showDialogueLine(
        state,
        'Maren Voss',
        'maren',
        'Wait—light the Storm Beacon with the Amber Prism first, or the trawlers will steer toward the bell in blind mist!',
      );
      return { changed: false };
    }
    if (flags.tolledGreatBell) {
      showDialogueLine(state, 'Maren Voss', 'maren', 'The Great Bell already echoes clearly across the bay.');
      return { changed: false };
    }
    flags.tolledGreatBell = true;
    state.selectedItem = null;
    state.effects.bellPulse = 1.6;
    state.effects.flashAlpha = 0.9;
    state.epilogueOpen = true;
    audio?.playHarborBell(1.0);
    showDialogueLine(
      state,
      'Maren Voss',
      'maren',
      'A pure E-tide note rolls over the breakwater! Fog parts along the golden beam as the fishing boats turn safely home.',
    );
    return { changed: true };
  }

  if (itemId === 'harbor_charm' && hotspot.id === 'old_rook') {
    state.selectedItem = null;
    flags.talkedToRook = true;
    const node = getNpcDialogueNode(state, 'old_rook', 'show_gull');
    audio?.playVoiceBlip('rook');
    showDialogueLine(state, node.speaker, node.portrait, node.text, node.choices, 'old_rook', 'show_gull');
    return { changed: true };
  }

  state.selectedItem = null;
  showDialogueLine(
    state,
    'Maren Voss',
    'maren',
    `The ${itemId.replace('_', ' ')} doesn’t belong on ${hotspot.name}. Check the Tide Decree or Journal for the story clue.`,
  );
  return { changed: false };
}

export function transitionScene(state, targetSceneId, spawnKey) {
  const sceneMap = {
    pier: {
      start: { x: 255, y: 512, facing: 1 },
      from_workshop: { x: 895, y: 495, facing: -1 },
      from_belfry: { x: 1095, y: 488, facing: -1 },
    },
    workshop: {
      from_pier: { x: 192, y: 518, facing: 1 },
    },
    belfry: {
      from_pier: { x: 206, y: 518, facing: 1 },
    },
  };
  const spawn = sceneMap[targetSceneId]?.[spawnKey] ?? { x: 320, y: 510, facing: 1 };
  state.sceneId = targetSceneId;
  state.player.x = spawn.x;
  state.player.y = spawn.y;
  state.player.targetX = spawn.x;
  state.player.targetY = spawn.y;
  state.player.facing = spawn.facing;
  state.player.walking = false;
  state.pendingAction = null;
}
