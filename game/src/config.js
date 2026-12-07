// The Lighthouse Keeper's Last Night — configuration.
// One place for every number the rest of the game shares: canvas size,
// scene ids, item ids, walk speed, and the seeded random source.
export const VIEW = { width: 1280, height: 720 };

export const SCENES = {
  CLIFF: 'cliff',
  COTTAGE: 'cottage',
  LAMP: 'lamp',
};

export const ITEMS = {
  KEY: 'brass-key',
  OILCAN_EMPTY: 'oil-can-empty',
  OILCAN_FULL: 'oil-can-full',
  MATCHES: 'matches',
  FISH: 'fish',
  CRANK: 'crank-handle',
  RAG: 'rag',
};

export const ITEM_NAMES = {
  [ITEMS.KEY]: 'Brass key',
  [ITEMS.OILCAN_EMPTY]: 'Empty oil can',
  [ITEMS.OILCAN_FULL]: 'Full oil can',
  [ITEMS.MATCHES]: 'Matches',
  [ITEMS.FISH]: 'Smoked fish',
  [ITEMS.CRANK]: 'Crank handle',
  [ITEMS.RAG]: 'Cleaning rag',
};

export const WALK_SPEED = 260; // px per second on the ground line
export const GROUND_Y = 612; // keeper's feet on the cliff scene

/** mulberry32: a tiny seeded PRNG, so rain and waves look the same every run. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
