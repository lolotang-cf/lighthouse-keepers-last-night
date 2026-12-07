// Game state: one object the whole game reads and writes.
// Flags are the puzzle's memory; Tomas (the NPC) reads them too, so his
// lines change with what the player has already done.
import { ITEMS, SCENES } from './config.js';

export function freshState() {
  return {
    scene: SCENES.CLIFF,
    keeper: { x: 640, targetX: null, facing: 1, walking: false, bob: 0 },
    inventory: [ITEMS.KEY, ITEMS.OILCAN_EMPTY],
    selected: null, // the inventory item the player is holding up to use
    dialogue: 'Storm’s coming in. The lamp is dark — and the midnight ship rounds the rocks at twelve.',
    flags: {
      drawerOpen: false,
      hasMatches: false,
      fishTaken: false,
      catFed: false,
      crankTaken: false,
      oilFull: false,
      lighthouseUnlocked: false,
      crankInstalled: false,
      lampFilled: false,
      lensClean: false,
      ragTaken: false,
      lampLit: false,
      metTomas: false,
      tomasThanked: false,
      won: false,
    },
    startedAt: Date.now(),
    wonAt: null,
    clicks: 0,
  };
}

/** True when the player owns `item`. */
export function hasItem(state, item) {
  return state.inventory.includes(item);
}

/** Add `item` to the strip (once) and announce it in the dialogue bar. */
export function giveItem(state, item, line) {
  if (!hasItem(state, item)) state.inventory.push(item);
  if (line) state.dialogue = line;
}

/** Remove `item` from the strip. */
export function takeItem(state, item) {
  const at = state.inventory.indexOf(item);
  if (at !== -1) state.inventory.splice(at, 1);
  if (state.selected === item) state.selected = null;
}

/** Swap one item for another (empty can -> full can). */
export function swapItem(state, from, to) {
  const at = state.inventory.indexOf(from);
  if (at !== -1) state.inventory[at] = to;
  if (state.selected === from) state.selected = to;
}
