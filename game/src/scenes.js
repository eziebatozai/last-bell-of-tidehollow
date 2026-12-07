// Scene definitions: walkable bands, spawn points, focal light anchors, and interactive hotspots.

export const SCENES = {
  pier: {
    id: 'pier',
    name: 'Tidehollow Pier',
    subtitle: 'Outer Breakwater · Low E-Tide',
    walkBounds: { minX: 110, maxX: 1170, minY: 465, maxY: 575 },
    spawns: {
      start: { x: 255, y: 512, facing: 1 },
      from_workshop: { x: 895, y: 495, facing: -1 },
      from_belfry: { x: 1095, y: 488, facing: -1 },
    },
    hotspots: [
      {
        id: 'noticeboard',
        name: 'Tide-Post Noticeboard',
        verb: 'inspect',
        box: { x: 112, y: 242, w: 122, h: 175 },
        walkTo: { x: 184, y: 490 },
        affordance: 'glow-brass',
        usableHint: 'Pinned parchment flutters under a warm brass lantern.',
      },
      {
        id: 'cracked_bell',
        name: 'Pier Fog Bell',
        verb: 'use',
        box: { x: 342, y: 255, w: 92, h: 128 },
        walkTo: { x: 386, y: 486 },
        affordance: 'glow-amber',
        usableHint: 'A weathered bronze bell hanging from an oak gallows post.',
      },
      {
        id: 'old_rook',
        name: 'Old Rook (Ferryman)',
        verb: 'talk',
        box: { x: 468, y: 318, w: 96, h: 185 },
        walkTo: { x: 425, y: 505 },
        affordance: 'character',
        usableHint: 'Old Rook leans on his boat-hook beside the moored skiff.',
      },
      {
        id: 'sluice_winch',
        name: 'Rusted Sluice Winch',
        verb: 'use',
        box: { x: 642, y: 356, w: 112, h: 146 },
        walkTo: { x: 632, y: 506 },
        affordance: 'glow-teal',
        usableHint: 'Salt-crusted iron gearwheel chained to a sunken salvage cradle.',
      },
      {
        id: 'workshop_door',
        name: "Ivo's Clock Workshop",
        verb: 'travel',
        box: { x: 830, y: 230, w: 138, h: 220 },
        walkTo: { x: 898, y: 484 },
        affordance: 'doorway',
        usableHint: 'Warm amber window light spills across the timber threshold.',
      },
      {
        id: 'belfry_stairs',
        name: 'Belfry Stone Stairs',
        verb: 'travel',
        box: { x: 1040, y: 195, w: 145, h: 255 },
        walkTo: { x: 1105, y: 485 },
        affordance: 'doorway',
        usableHint: 'Warded iron gate climbing toward the fog-bound tower.',
      },
    ],
  },

  workshop: {
    id: 'workshop',
    name: "Ivo's Tide-Clock Workshop",
    subtitle: 'Lantern Lane · Brass & Timber',
    walkBounds: { minX: 135, maxX: 1145, minY: 472, maxY: 572 },
    spawns: {
      from_pier: { x: 192, y: 518, facing: 1 },
    },
    hotspots: [
      {
        id: 'pier_exit',
        name: 'Return to Tidehollow Pier',
        verb: 'travel',
        box: { x: 82, y: 225, w: 122, h: 250 },
        walkTo: { x: 162, y: 505 },
        affordance: 'doorway',
        usableHint: 'Heavy sea-oak door leading back out to the pier.',
      },
      {
        id: 'harbor_ledger',
        name: 'Salt-Stained Harbor Ledger',
        verb: 'inspect',
        box: { x: 258, y: 344, w: 132, h: 108 },
        walkTo: { x: 324, y: 492 },
        affordance: 'glow-brass',
        usableHint: 'An open vellum logbook weighted down by brass dividers.',
      },
      {
        id: 'oil_bench',
        name: 'Press-Oil Flask & Bench',
        verb: 'use',
        box: { x: 432, y: 332, w: 118, h: 122 },
        walkTo: { x: 486, y: 496 },
        affordance: 'glow-amber',
        usableHint: 'Amber seal-oil flasks beside clockmaker files.',
      },
      {
        id: 'watchmaker_ivo',
        name: 'Watchmaker Ivo',
        verb: 'talk',
        box: { x: 598, y: 318, w: 108, h: 185 },
        walkTo: { x: 552, y: 505 },
        affordance: 'character',
        usableHint: 'Ivo adjusts a spinning brass tide-orrery behind his monocle.',
      },
      {
        id: 'tidal_orrery',
        name: 'Brass Tidal Orrery',
        verb: 'inspect',
        box: { x: 752, y: 235, w: 158, h: 188 },
        walkTo: { x: 828, y: 492 },
        affordance: 'glow-brass',
        usableHint: 'Concentric brass rings tracking the moon and E-tide surge.',
      },
      {
        id: 'lens_cabinet',
        name: 'Storm-Lens Cabinet',
        verb: 'use',
        box: { x: 966, y: 215, w: 162, h: 245 },
        walkTo: { x: 1030, y: 492 },
        affordance: 'glow-teal',
        usableHint: 'Glass-fronted mahogany cabinet holding a golden prism and iron key.',
      },
    ],
  },

  belfry: {
    id: 'belfry',
    name: 'The Lantern Belfry',
    subtitle: 'High Sea-Arch · Above the Swell',
    walkBounds: { minX: 160, maxX: 1120, minY: 472, maxY: 572 },
    spawns: {
      from_pier: { x: 206, y: 518, facing: 1 },
    },
    hotspots: [
      {
        id: 'stairs_down',
        name: 'Descend to Tidehollow Pier',
        verb: 'travel',
        box: { x: 88, y: 265, w: 122, h: 228 },
        walkTo: { x: 178, y: 505 },
        affordance: 'doorway',
        usableHint: 'Spiral granite steps descending back to the breakwater.',
      },
      {
        id: 'ringer_plaque',
        name: "Bell-Ringer's Plaque",
        verb: 'inspect',
        box: { x: 258, y: 312, w: 120, h: 128 },
        walkTo: { x: 318, y: 494 },
        affordance: 'glow-brass',
        usableHint: 'Engraved bronze plate bolted into the salt-worn pillar.',
      },
      {
        id: 'storm_beacon',
        name: 'Unlit Storm Beacon',
        verb: 'use',
        box: { x: 486, y: 170, w: 164, h: 210 },
        walkTo: { x: 562, y: 492 },
        affordance: 'glow-amber',
        usableHint: 'Copper lantern housing missing its focusing amber prism.',
      },
      {
        id: 'great_bell',
        name: 'Great Tidal Bell',
        verb: 'use',
        box: { x: 742, y: 120, w: 224, h: 270 },
        walkTo: { x: 848, y: 495 },
        affordance: 'glow-teal',
        usableHint: 'Monumental sea-bronze bell waiting for a resonant E-tide strike.',
      },
      {
        id: 'bay_overlook',
        name: 'Moonlit Bay Overlook',
        verb: 'inspect',
        box: { x: 1005, y: 195, w: 165, h: 215 },
        walkTo: { x: 1045, y: 492 },
        affordance: 'glow-brass',
        usableHint: 'Three fishing trawlers circle outside the reef in the rising mist.',
      },
    ],
  },
};

export function getCurrentScene(state) {
  return SCENES[state.sceneId] ?? SCENES.pier;
}

export function getHotspotAtPoint(scene, x, y) {
  for (let i = scene.hotspots.length - 1; i >= 0; i--) {
    const hs = scene.hotspots[i];
    const { box } = hs;
    if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
      return hs;
    }
  }
  return null;
}
