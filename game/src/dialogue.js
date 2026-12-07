// Literary, state-aware dialogue, NPC memory callbacks, and hotspot inspections.

import { addInventoryItem, addJournalClue, hasInventoryItem, recordNpcMemory } from './state.js';

export function getHotspotInspection(state, hotspotId) {
  const { flags } = state;
  switch (hotspotId) {
    case 'noticeboard':
      return 'Harbor Decree, ink still damp: "Light the Amber Storm Beacon, then match the Great Bell to E-tide. Watchmaker Ivo holds both ledger and lens."';
    case 'cracked_bell':
      return flags.rangPierBell
        ? 'The small pier bell still hums faintly in D-flat. Old Rook gave you quite a look when you rang it.'
        : 'A small bronze warning bell on an oak post. Its clapper hangs loose enough to ring.';
    case 'old_rook':
      return flags.talkedToRook
        ? 'Old Rook watches the swell from beneath his oilskin brim, weighing every promise made on his pier.'
        : 'The ferryman leans on a brass-shod boat-hook, squinting through the harbor fog.';
    case 'sluice_winch':
      if (flags.winchRaised) {
        return flags.forcedRustedWinch
          ? 'The crank is bent from forcing it dry, but the salvage cradle rests safely above the waterline.'
          : 'Fresh press-oil gleams on the teeth; the salvage cradle sits poised cleanly above the tide.';
      }
      return 'A salt-seized winch chained down into dark water. Something brass glints inside the submerged cradle.';
    case 'workshop_door':
      return 'Lantern warmth seeps around the oak frame. A painted tide-clock hangs above the lintel.';
    case 'belfry_stairs':
      return flags.belfryUnlocked
        ? 'The iron gate stands unlatched, opening onto wet granite steps up to the Lantern Belfry.'
        : 'A heavy iron gate bars the stair to the Belfry. Needs a warded belfry key.';
    case 'pier_exit':
      return 'Through the salted glass pane, the breakwater lanterns shimmer in the fog.';
    case 'harbor_ledger':
      return 'Ledger entry, 1892: "Cold press-oil frees the sluice winch clean—forcing it dry bends the shaft. E-tide fork lies in the lower cradle."';
    case 'oil_bench':
      return hasInventoryItem(state, 'oil_flask') || flags.winchRaised
        ? 'Clean brass filings and an empty wooden ring where the press-oil flask stood.'
        : 'A capped flask of pale press-oil sits beside Ivo’s calipers. Best ask before taking it—or risk his ire.';
    case 'watchmaker_ivo':
      return flags.talkedToIvo
        ? 'Ivo peers over his brass loupe, remembering every courtesy—and every shortcut—you chose in his shop.'
        : 'Watchmaker Ivo stands by his spinning orrery, fingers stained with soot and seal oil.';
    case 'tidal_orrery':
      return 'Eight geared rings orbit a silver moon-pearl, ticking down to the E-tide peak when the channel seals.';
    case 'lens_cabinet':
      return flags.cabinetUnlocked
        ? 'The mahogany doors stand open, its velvet tray holding only dust.'
        : 'Behind locked glass sit a carved Amber Prism Lens and the heavy Belfry Iron Key.';
    case 'ringer_plaque':
      return 'Plaque: "First set the Amber Prism to pierce the mist; only then wake the Bronze Bell with an E-tide fork."';
    case 'storm_beacon':
      return flags.litBeacon
        ? 'The Amber Prism spins inside the reflector, throwing a crisp golden beam across Tidehollow Bay.'
        : 'The brass reflector housing is dry and ready, waiting for an Amber Prism Lens.';
    case 'great_bell':
      return flags.tolledGreatBell
        ? 'Its resonant E-tide hum still shivers in the granite arch, holding the channel open.'
        : 'Half a ton of sea-bronze. Bare hands will barely stir it; it needs a tuned brass strike.';
    case 'bay_overlook':
      return flags.tolledGreatBell
        ? 'Three trawler lanterns answer in steady rhythm, steering straight through the parted mist.'
        : 'Three fishing boats circle blindly beyond the breakwater, waiting for beam and bell.';
    default:
      return 'Salt wind and weathered timber.';
  }
}

export function getNpcDialogueNode(state, npcId, nodeId = 'root') {
  const { flags } = state;

  if (npcId === 'old_rook') {
    if (nodeId === 'root') {
      let greeting = 'Fog’s thicker than tallow tonight, Maren. Three trawlers are still outside the reef.';
      if (flags.tolledGreatBell) {
        greeting = 'Hear that bronze ring? You kept the channel open, lamp-warden. Even the gulls are cheering.';
      } else if (flags.forcedRustedWinch && !flags.rookGaveTip) {
        greeting = 'Heard that winch shriek clear from my skiff! Forced it dry, did you? Iron remembers rough hands.';
      } else if (flags.oiledWinchCarefully && !flags.rookGaveTip) {
        greeting = 'Silent as midnight oil on that sluice winch. Ivo’s craft still has a friend on this pier.';
      } else if (flags.rangPierBell && !flags.talkedToRook) {
        greeting = 'Easy on that cracked pier bell, Maren! You startled half the gulls off the breakwater before even saying hello.';
      } else if (flags.rangPierBell && flags.talkedToRook) {
        greeting = 'Still itching to ring bells? Save that arm for the Great Bell up in the Belfry.';
      }

      const choices = [
        { id: 'ask_beacon', label: 'How do we guide the trawlers in?' },
        { id: 'ask_ivo', label: 'What is Watchmaker Ivo guarding inside?' },
      ];
      if (!flags.winchRaised) {
        choices.push({ id: 'ask_winch', label: 'What lies under that rusted sluice winch?' });
      }
      if (hasInventoryItem(state, 'harbor_charm') && !flags.rookGaveTip) {
        choices.push({ id: 'show_gull', label: 'Show your Carved Gull Token' });
      }
      choices.push({ id: 'leave', label: 'I’ll get right to work.' });

      return { speaker: 'Old Rook', portrait: 'rook', text: greeting, choices };
    }

    if (nodeId === 'ask_beacon') {
      addJournalClue(state, 'Rook: Beacon lens first, then E-tide Bell strike—the two work together.');
      return {
        speaker: 'Old Rook',
        portrait: 'rook',
        text: 'One light alone won’t cut this mist, and a blind bell scatters boats onto the rocks. Light the Storm Beacon, then toll the Great Bell.',
        choices: [{ id: 'root', label: 'Tell me more.' }, { id: 'leave', label: 'Understood.' }],
      };
    }

    if (nodeId === 'ask_ivo') {
      addJournalClue(state, 'Rook: Ivo’s Ledger explains the winch & prism; ask before touching his oil.');
      return {
        speaker: 'Old Rook',
        portrait: 'rook',
        text: 'Ivo keeps the Amber Prism and the Belfry key locked tight. Read his Harbor Ledger if you must, just mind his oil bench—he hates thieves.',
        choices: [{ id: 'root', label: 'Good advice.' }, { id: 'leave', label: 'I’ll speak with him.' }],
      };
    }

    if (nodeId === 'ask_winch') {
      addJournalClue(state, 'Rook: The sunken cradle holds the old Brass Tuning Fork.');
      return {
        speaker: 'Old Rook',
        portrait: 'rook',
        text: 'Last storm dragged the tuning-fork cradle under the pier. Oil the gear teeth first—a dry heave’ll snap or bend the crank.',
        choices: [{ id: 'root', label: 'Noted.' }, { id: 'leave', label: 'Thanks, Rook.' }],
      };
    }

    if (nodeId === 'show_gull') {
      flags.rookGaveTip = true;
      recordNpcMemory(state, 'rook_recognized_token', 'Rook remembered your mariner token and shared the secret oil-latch trick.');
      addJournalClue(state, 'Rook’s Secret: Ivo trusts anyone who asks permission before touching his bench.');
      return {
        speaker: 'Old Rook',
        portrait: 'rook',
        text: 'Well now, you still carry my driftwood gull! Remember this: Ivo softens fast if you ask his leave before taking his press-oil.',
        choices: [{ id: 'root', label: 'I’ll remember that.' }],
      };
    }
  }

  if (npcId === 'watchmaker_ivo') {
    if (nodeId === 'root') {
      let text = 'Mind your boots on my floorboards, Maren Voss. Every gear here keeps the tide honest.';
      if (flags.tolledGreatBell) {
        text = flags.tookOilWithoutAsking || flags.forcedRustedWinch
          ? 'The bay is clear, and for that I thank you—even if my bench and winch still bear your haste.'
          : 'Magnificent tone! You honored the ledger, asked fairly, and saved three hulls without scarring a gear.';
      } else if (flags.tookOilWithoutAsking && !flags.askedPermissionForOil) {
        text = 'I saw that press-oil vanish from my bench while my back turned. You’ve got nerve walking back to ask favors now.';
      } else if (flags.readLedgerBeforeIvo) {
        text = 'Straight to my private Harbor Ledger before a single greeting? At least you read before meddling.';
      } else if (flags.askedPermissionForOil && flags.oiledWinchCarefully) {
        text = 'Old Rook shouted up that you oiled the sluice winch clean. A true warden respects old brass.';
      } else if (flags.askedPermissionForOil && flags.forcedRustedWinch) {
        text = 'You asked nicely for oil—then went and wrenched the pier winch dry anyway? My teeth ache thinking of it.';
      }

      const choices = [];
      if (!flags.askedPermissionForOil && !flags.tookOilWithoutAsking && !hasInventoryItem(state, 'oil_flask') && !flags.winchRaised) {
        choices.push({ id: 'ask_oil', label: 'May I borrow a flask of Press-Oil for the pier winch?' });
      }
      if (!flags.cabinetUnlocked) {
        choices.push({ id: 'ask_prism', label: 'Open the Storm-Lens Cabinet—boats are trapped in the fog.' });
      }
      choices.push({ id: 'ask_clock', label: 'How close are we to E-tide peak?' });
      choices.push({ id: 'leave', label: 'Back in a moment.' });

      return { speaker: 'Watchmaker Ivo', portrait: 'ivo', text, choices };
    }

    if (nodeId === 'ask_oil') {
      flags.askedPermissionForOil = true;
      addInventoryItem(state, 'oil_flask');
      recordNpcMemory(state, 'asked_ivo_oil', 'You politely asked Watchmaker Ivo before taking his Press-Oil Flask.');
      addJournalClue(state, 'Ivo entrusted you with a Press-Oil Flask for the Rusted Sluice Winch.');
      return {
        speaker: 'Watchmaker Ivo',
        portrait: 'ivo',
        text: 'Finally, someone with manners! Take the Press-Oil Flask. Two drops on the sluice teeth and the cradle rises smooth as silk.',
        choices: [{ id: 'root', label: 'Thank you, Ivo.' }],
      };
    }

    if (nodeId === 'ask_prism') {
      if (!flags.readNotice && !flags.readLedger) {
        return {
          speaker: 'Watchmaker Ivo',
          portrait: 'ivo',
          text: 'And hand the Baltic Prism to someone who hasn’t even read the Harbor Decree or my Ledger? Learn the sequence first.',
          choices: [{ id: 'root', label: 'Fair enough—I’ll check the records.' }],
        };
      }
      if (flags.tookOilWithoutAsking && !flags.winchRaised) {
        return {
          speaker: 'Watchmaker Ivo',
          portrait: 'ivo',
          text: 'You pocketed my oil without a word. Prove you can salvage the E-tide Tuning Fork first, and I’ll unlock the glass.',
          choices: [{ id: 'root', label: 'I’ll bring the fork up first.' }],
        };
      }
      flags.cabinetUnlocked = true;
      addInventoryItem(state, 'amber_prism');
      addInventoryItem(state, 'belfry_key');
      addJournalClue(state, 'Obtained Amber Prism Lens and Belfry Iron Key from Ivo.');
      const tone = flags.tookOilWithoutAsking
        ? 'You’re reckless, Maren, yet the storm waits for nobody. Take the Amber Prism and Belfry Key—don’t break them.'
        : 'Since you read the Decree and showed proper care, take the Amber Prism Lens and Belfry Key. Light the beacon first!';
      return {
        speaker: 'Watchmaker Ivo',
        portrait: 'ivo',
        text: tone,
        choices: [{ id: 'root', label: 'I won’t let Tidehollow down.' }],
      };
    }

    if (nodeId === 'ask_clock') {
      return {
        speaker: 'Watchmaker Ivo',
        portrait: 'ivo',
        text: 'Fifteen minutes until slack water turns. Once the fog locks past the outer shoal, neither sail nor oar can find the pier.',
        choices: [{ id: 'root', label: 'Then every minute counts.' }],
      };
    }
  }

  return null;
}

export function chooseDialogueOption(state, optionId) {
  const { npcId } = state.dialogue;
  if (!npcId || optionId === 'leave') {
    state.dialogue.active = false;
    state.dialogue.choices = [];
    return { action: 'close' };
  }
  const next = getNpcDialogueNode(state, npcId, optionId);
  if (!next) {
    state.dialogue.active = false;
    state.dialogue.choices = [];
    return { action: 'close' };
  }
  state.dialogue = {
    active: true,
    speaker: next.speaker,
    portrait: next.portrait,
    text: next.text,
    choices: next.choices,
    npcId,
    nodeId: optionId,
  };
  return { action: 'continue', optionId };
}
