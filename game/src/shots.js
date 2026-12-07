// Screenshot staging: each ?shot= name puts the real game into a fixed,
// deterministic state and returns it — the frame is what a player really
// sees at that point, never a mock-up. The same seed always gives the
// same frame.
import { ITEMS, SCENES } from './config.js';
import { freshState } from './state.js';

/**
 * Stage the named shot on a fresh state and return it.
 * - cover: the cliff at dusk, keeper on the path, first dialogue line.
 * - cottage: Tomas by the fire, the cat on the sill, four pockets full.
 * - lamp: the dark lamp, crank fitted, oil in — one flame away.
 * - win: the lamp lit, the beam turning, the ship saved.
 */
export function stageShot(name) {
  const state = freshState();
  if (name === 'cottage') {
    state.scene = SCENES.COTTAGE;
    state.keeper.x = 560;
    state.inventory = [ITEMS.KEY, ITEMS.OILCAN_EMPTY, ITEMS.FISH, ITEMS.MATCHES];
    state.flags.drawerOpen = true;
    state.flags.hasMatches = true;
    state.flags.fishTaken = true;
    state.flags.metTomas = true;
    state.dialogue = 'Tomas: “The crank handle? Pip’s been sitting on it all evening. Cat wants a fish first, mind.”';
    return state;
  }
  if (name === 'lamp') {
    state.scene = SCENES.LAMP;
    state.keeper.x = 500;
    state.inventory = [ITEMS.OILCAN_EMPTY, ITEMS.MATCHES, ITEMS.RAG];
    state.flags.lighthouseUnlocked = true;
    state.flags.crankInstalled = true;
    state.flags.lampFilled = true;
    state.flags.oilFull = true;
    state.flags.ragTaken = true;
    state.dialogue = 'The lens is black with soot — a wipe with the rag, then a flame.';
    return state;
  }
  if (name === 'win') {
    state.scene = SCENES.LAMP;
    state.keeper.x = 500;
    state.inventory = [ITEMS.OILCAN_EMPTY, ITEMS.MATCHES];
    state.flags.lighthouseUnlocked = true;
    state.flags.crankInstalled = true;
    state.flags.lampFilled = true;
    state.flags.lensClean = true;
    state.flags.oilFull = true;
    state.flags.lampLit = true;
    state.flags.won = true;
    state.startedAt = Date.now() - 214000;
    state.wonAt = Date.now();
    state.dialogue = 'The wick catches — and the great lamp wakes. Its beam turns across the black sea.';
    return state;
  }
  // cover (and anything else): the cliff, first line, two pockets.
  state.scene = SCENES.CLIFF;
  state.keeper.x = 620;
  state.dialogue = 'Storm’s coming in. The lamp is dark — and the midnight ship rounds the rocks at twelve.';
  return state;
}
