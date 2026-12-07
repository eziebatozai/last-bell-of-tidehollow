// Central game state: inventory items, NPC memory flags, dialogue state, and journal clues.

export const ITEM_CATALOG = {
  decree: {
    id: 'decree',
    name: 'Tide Decree',
    shortLabel: 'Tide Decree',
    description: 'Signed harbor notice: sound the Three-Chime E-tide before fog seals the outer channel.',
  },
  oil_flask: {
    id: 'oil_flask',
    name: 'Press-Oil Flask',
    shortLabel: 'Press-Oil',
    description: 'Cold-pressed seal oil from Ivo’s bench; frees salt-seized brass and iron.',
  },
  brass_fork: {
    id: 'brass_fork',
    name: 'Brass Tuning Fork',
    shortLabel: 'Tuning Fork',
    description: 'Salvaged E-tide resonator stamped IVO-1892. Hums warmly near sea bronze.',
  },
  amber_prism: {
    id: 'amber_prism',
    name: 'Amber Prism Lens',
    shortLabel: 'Amber Prism',
    description: 'Cut Baltic glass lens calibrated to throw a golden beam through storm mist.',
  },
  belfry_key: {
    id: 'belfry_key',
    name: 'Belfry Iron Key',
    shortLabel: 'Belfry Key',
    description: 'Heavy warded iron key opening the sea-stair gate up to the Lantern Belfry.',
  },
  harbor_charm: {
    id: 'harbor_charm',
    name: 'Carved Gull Token',
    shortLabel: 'Gull Token',
    description: 'Old Rook’s lucky driftwood gull, notched for mariners who keep their word.',
  },
};

export function createInitialState() {
  return {
    sceneId: 'pier',
    player: {
      x: 258,
      y: 505,
      targetX: 258,
      targetY: 505,
      facing: 1,
      walking: false,
      walkPhase: 0,
      speed: 255,
    },
    inventory: ['harbor_charm'],
    selectedItem: null,
    flags: {
      readNotice: false,
      rangPierBell: false,
      pierBellCount: 0,
      talkedToRook: false,
      talkedToIvo: false,
      readLedger: false,
      readLedgerBeforeIvo: false,
      askedPermissionForOil: false,
      tookOilWithoutAsking: false,
      oiledWinchCarefully: false,
      forcedRustedWinch: false,
      winchRaised: false,
      cabinetUnlocked: false,
      belfryUnlocked: false,
      readPlaque: false,
      litBeacon: false,
      tolledGreatBell: false,
      rookGaveTip: false,
    },
    memories: [],
    clues: [
      'The harbor fog is thickening. Light the Belfry Storm Beacon and toll the Great Tidal Bell.',
    ],
    dialogue: {
      active: true,
      speaker: 'Maren Voss',
      portrait: 'maren',
      text: 'The sea-fog is rolling over Tidehollow Pier. Check the Noticeboard, speak with Old Rook, and find why the Belfry sleeps.',
      choices: [],
      npcId: null,
      nodeId: null,
    },
    pendingAction: null,
    journalOpen: false,
    epilogueOpen: false,
    highlightAll: false,
    muted: false,
    cursor: {
      x: 640,
      y: 360,
      kind: 'walk',
      label: '',
      hotspotId: null,
      itemId: null,
    },
    effects: {
      bellPulse: 0,
      beaconBeamAlpha: 0,
      flashAlpha: 0,
      winchLift: 0,
      time: 0,
    },
  };
}

export function addInventoryItem(state, itemId) {
  if (!ITEM_CATALOG[itemId]) return false;
  if (state.inventory.includes(itemId)) return false;
  state.inventory.push(itemId);
  return true;
}

export function removeInventoryItem(state, itemId) {
  const idx = state.inventory.indexOf(itemId);
  if (idx === -1) return false;
  state.inventory.splice(idx, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
  return true;
}

export function hasInventoryItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function selectInventoryItem(state, itemId) {
  if (!itemId || !hasInventoryItem(state, itemId)) {
    state.selectedItem = null;
    return null;
  }
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return state.selectedItem;
}

export function recordNpcMemory(state, memoryKey, note) {
  if (!state.memories.some((entry) => entry.key === memoryKey)) {
    state.memories.push({ key: memoryKey, note });
  }
}

export function addJournalClue(state, clueText) {
  if (!state.clues.includes(clueText)) {
    state.clues.push(clueText);
  }
}

export function showDialogueLine(state, speaker, portrait, text, choices = [], npcId = null, nodeId = null) {
  state.dialogue = {
    active: true,
    speaker,
    portrait,
    text,
    choices,
    npcId,
    nodeId,
  };
}

export function closeDialogue(state) {
  state.dialogue.active = false;
  state.dialogue.choices = [];
  state.dialogue.npcId = null;
  state.dialogue.nodeId = null;
}

export function getEndingVariant(state) {
  const { flags } = state;
  if (flags.askedPermissionForOil && flags.oiledWinchCarefully && !flags.tookOilWithoutAsking) {
    return {
      title: 'Steward of the E-Tide',
      subtitle: 'Tidehollow remembers patience and craft.',
      summary:
        'Old Rook tipped his sou’wester as the bronze note carried clear across the bay. Watchmaker Ivo stood on the pier steps smiling—his press-oil saved the winch, and your courtesy earned the harbor’s lasting trust.',
    };
  }
  if (flags.forcedRustedWinch || flags.tookOilWithoutAsking) {
    return {
      title: 'Savior in Hard Weather',
      subtitle: 'The ships came home, though bruised brass remembers.',
      summary:
        'The golden beam pierced the fog and the Great Bell rang true before the channel closed. Ivo still grumbles over his bent winch and borrowed oil—yet even he lifted a lantern as the trawlers cleared the reef.',
    };
  }
  return {
    title: 'Keeper of the Last Bell',
    subtitle: 'The channel opens once more.',
    summary:
      'Maren’s beacon swept the dark swell while the Great Bell’s resonance broke the fog bank. Along the pier, Tidehollow’s lanterns answered one by one.',
  };
}
