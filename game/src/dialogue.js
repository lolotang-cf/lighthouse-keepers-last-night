// Dialogue: every line the game speaks, and Tomas's memory.
// Tomas is the retired keeper dozing by the cottage fire. He remembers
// whether you have met him, whether you fed his cat, and whether the
// lamp is lit — his lines change with the flags, never repeat blindly.
import { ITEMS } from './config.js';
import { hasItem } from './state.js';

/** What Tomas says when you talk to him. His memory is the flags. */
export function tomasLine(state) {
  const f = state.flags;
  if (f.lampLit) return 'Tomas: “There she burns! I knew you had it in you, lad.”';
  if (f.catFed && !f.tomasThanked) {
    f.tomasThanked = true;
    return 'Tomas: “You fed old Pip? Good heart. The crank’s yours — the lamp’s waited long enough.”';
  }
  if (f.catFed) return 'Tomas: “Pip’s purring like a little engine. Now — the lamp, lad. The lamp.”';
  if (f.metTomas) return 'Tomas: “The crank handle? Pip’s been sitting on it all evening. Cat wants a fish first, mind.”';
  f.metTomas = true;
  return 'Tomas: “Eldric! The lamp’s dark and the ship comes at midnight. Oil, crank, matches — in that order, lad.”';
}

/** One-line descriptions when the player examines a hotspot. */
export const EXAMINE = {
  lighthouseDoor: 'The lighthouse door. Iron-bound oak, locked — my brass key should fit.',
  cottageDoor: 'My cottage. Warmth, a fire, and old Tomas dozing by it.',
  rowboat: 'My rowboat, hauled up above the tide. The gulls have been at the fish again.',
  gull: 'A gull, shouting at the storm. It knows more about the weather than I do.',
  drawer: 'The drawer where I keep the matches. Locked — I never did trust the damp.',
  barrel: 'A barrel of lamp oil, still half full. The can needs filling.',
  table: 'The table. A smoked fish, wrapped for Pip — if the cat ever lets me near it.',
  fireplace: 'The fire crackles. Tomas snores in time with it.',
  logbook: 'My logbook: “Oct 31 — lamp dark. Oct 31 — still dark. Nov 1 — dark.” I must fix this.',
  cat: 'Pip, my cat, asleep on the windowsill. On top of the crank handle, of course.',
  lamp: 'The great lamp. Dark, cold, and waiting. It needs oil, a crank, and a flame.',
  crankSocket: 'The crank socket, empty. Without the handle the lens can’t turn.',
  reservoir: 'The oil reservoir. Bone dry — the lamp drank the last of it yesterday.',
  lampWindow: 'Through the glass: black sea, white foam, and somewhere out there, the midnight ship.',
  stairsDown: 'The spiral stairs, down to the cliff path.',
};

/** The line shown when a use makes no sense yet. */
export function wrongUseLine(itemName, targetName) {
  return `That won’t work — the ${itemName.toLowerCase()} doesn’t fit the ${targetName.toLowerCase()}.`;
}

/** A nudge when the player tries the lamp before it is ready. */
export function lampReadinessLine(state) {
  const f = state.flags;
  if (!f.crankInstalled) return 'The lamp needs its crank handle first — the lens must turn.';
  if (!f.lampFilled) return 'The reservoir is still dry. The lamp needs oil.';
  return 'Oil’s in, crank’s in. All it needs now is a flame.';
}

/** True when the player already carries the matches (used by the drawer). */
export function alreadyHasMatches(state) {
  return hasItem(state, ITEMS.MATCHES);
}
