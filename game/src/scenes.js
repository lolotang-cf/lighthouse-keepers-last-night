// Scenes: what each room holds, where its hotspots sit, and what happens
// when the keeper looks at them, uses an item on them, or walks through
// their exits. The puzzle chain lives here: key -> matches, fish -> cat
// -> crank, oil can -> barrel, key -> lighthouse door, crank + oil +
// matches -> the lamp.
import { ITEMS, SCENES } from './config.js';
import { EXAMINE, lampReadinessLine, tomasLine, wrongUseLine } from './dialogue.js';
import { giveItem, hasItem, swapItem, takeItem } from './state.js';

/**
 * A hotspot: { id, label, x, y, r, look(state), use(state, item), walkTo }
 * - `look` returns the dialogue line for examining it.
 * - `use` runs when the keeper arrives holding `item` (or empty-handed);
 *   it returns a line, or null to fall back to the examine line.
 * - `walkTo` is where the keeper stands to do it; `exit` changes scene.
 */
export function sceneHotspots(scene, state) {
  if (scene === SCENES.CLIFF) return [
    {
      id: 'lighthouseDoor', label: 'Lighthouse door', x: 250, y: 540, r: 64, walkTo: 300,
      look: () => EXAMINE.lighthouseDoor,
      use: (s, item) => {
        if (item === ITEMS.KEY && !s.flags.lighthouseUnlocked) {
          s.flags.lighthouseUnlocked = true;
          return 'The key turns with a rusty groan. The lighthouse is open.';
        }
        if (s.flags.lighthouseUnlocked) return 'The door stands open. Up the stairs, to the lamp.';
        return wrongUseLine(item ? itemName(item) : 'Hands', 'lighthouse door');
      },
      exit: (s) => (s.flags.lighthouseUnlocked ? SCENES.LAMP : null),
      exitLine: (s) => (s.flags.lighthouseUnlocked ? null : 'Locked. The brass key should fit — it always has.'),
    },
    {
      id: 'cottageDoor', label: 'Cottage door', x: 1010, y: 545, r: 60, walkTo: 960,
      look: () => EXAMINE.cottageDoor,
      use: () => null,
      exit: () => SCENES.COTTAGE,
    },
    {
      id: 'rowboat', label: 'Rowboat', x: 830, y: 560, r: 52, walkTo: 830,
      look: () => EXAMINE.rowboat,
      use: () => null,
    },
    {
      id: 'gull', label: 'Gull', x: 620, y: 150, r: 34, walkTo: 620,
      look: () => EXAMINE.gull,
      use: () => null,
    },
  ];
  if (scene === SCENES.COTTAGE) return [
    {
      id: 'tomas', label: 'Old Tomas', x: 440, y: 430, r: 70, walkTo: 500,
      look: () => tomasLine(state),
      use: (s, item) => {
        if (item === ITEMS.FISH) {
          takeItem(s, ITEMS.FISH);
          return 'Tomas: “Ah — for Pip? You’re a soft one. The cat will love you for it.”';
        }
        return tomasLine(s);
      },
    },
    {
      id: 'cat', label: 'Pip the cat', x: 985, y: 300, r: 54, walkTo: 900,
      look: (s) => (s.flags.catFed ? 'Pip, purring by the fire now. The windowsill is empty at last.' : EXAMINE.cat),
      use: (s, item) => {
        if (item === ITEMS.FISH && !s.flags.catFed) {
          takeItem(s, ITEMS.FISH);
          s.flags.catFed = true;
          return 'Pip sniffs, purrs, and pads off to the fire with the fish. The crank handle lies on the sill!';
        }
        if (s.flags.catFed && !s.flags.crankTaken) {
          s.flags.crankTaken = true;
          giveItem(s, ITEMS.CRANK);
          return 'Taken: the crank handle. Heavy brass, cold as the sea.';
        }
        if (s.flags.catFed) return 'Pip is asleep by the fire, dreaming of fish.';
        return 'Pip opens one eye. The cat wants something — probably the fish on the table.';
      },
    },
    {
      id: 'drawer', label: 'Drawer', x: 620, y: 480, r: 48, walkTo: 620,
      look: (s) => (s.flags.drawerOpen ? 'The drawer, open. The matchbox is gone — already in my pocket.' : EXAMINE.drawer),
      use: (s, item) => {
        if (item === ITEMS.KEY && !s.flags.drawerOpen) {
          s.flags.drawerOpen = true;
          s.flags.hasMatches = true;
          giveItem(s, ITEMS.MATCHES);
          return 'The drawer clicks open. Taken: a box of matches, dry as bone.';
        }
        if (s.flags.drawerOpen) return 'The drawer is empty now, except for dust and one bent nail.';
        return wrongUseLine(item ? itemName(item) : 'Hands', 'drawer');
      },
    },
    {
      id: 'barrel', label: 'Oil barrel', x: 160, y: 520, r: 56, walkTo: 220,
      look: () => EXAMINE.barrel,
      use: (s, item) => {
        if (item === ITEMS.OILCAN_EMPTY && !s.flags.oilFull) {
          swapItem(s, ITEMS.OILCAN_EMPTY, ITEMS.OILCAN_FULL);
          s.flags.oilFull = true;
          return 'Glug, glug. The oil can is full — heavy, and it smells of the sea.';
        }
        if (s.flags.oilFull) return 'The barrel is still half full. The can is already full.';
        return wrongUseLine(item ? itemName(item) : 'Hands', 'oil barrel');
      },
    },
    {
      id: 'table', label: 'Table', x: 800, y: 520, r: 50, walkTo: 800,
      look: () => EXAMINE.table,
      use: (s) => {
        if (!s.flags.fishTaken) {
          s.flags.fishTaken = true;
          giveItem(s, ITEMS.FISH);
          return 'Taken: a smoked fish, wrapped in paper. Pip will smell it from the cliff.';
        }
        return 'The table is bare now, except for crumbs and a cold cup of tea.';
      },
    },
    {
      id: 'ragHook', label: 'Cleaning rag', x: 235, y: 380, r: 40, walkTo: 260,
      look: (s) => (s.flags.ragTaken ? 'The peg by the fire, empty. The rag is in my pocket.' : EXAMINE.ragHook),
      use: (s) => {
        if (!s.flags.ragTaken) {
          s.flags.ragTaken = true;
          giveItem(s, ITEMS.RAG);
          return 'Taken: a cleaning rag, stiff with old soot. The lamp’s lens will need it.';
        }
        return 'The peg is empty now.';
      },
    },
    {
      id: 'logbook', label: 'Logbook', x: 1130, y: 300, r: 40, walkTo: 1060,
      look: () => EXAMINE.logbook,
      use: () => null,
    },
    {
      id: 'cottageExit', label: 'Out to the cliff', x: 90, y: 360, r: 56, walkTo: 120,
      look: () => 'Back out into the storm. The lighthouse waits.',
      use: () => null,
      exit: () => SCENES.CLIFF,
    },
  ];
  return [
    {
      id: 'lamp', label: 'The great lamp', x: 640, y: 300, r: 110, walkTo: 540,
      look: (s) => (s.flags.lampLit ? 'The lamp burns bright and steady. The beam turns, slow and sure, across the black sea.' : EXAMINE.lamp),
      use: (s, item) => {
        if (item === ITEMS.RAG && !s.flags.lampLit) {
          if (s.flags.lensClean) return 'The lens is already clean as a window.';
          s.flags.lensClean = true;
          takeItem(s, ITEMS.RAG);
          return 'You wipe the lens clean — the soot comes away in grey streaks, and the glass shines again.';
        }
        if (item === ITEMS.MATCHES) {
          if (s.flags.crankInstalled && s.flags.lampFilled && s.flags.lensClean) return lightTheLamp(s);
          return lampReadinessLine(s);
        }
        if (s.flags.lampLit) return 'It burns. It burns beautifully.';
        return lampReadinessLine(s);
      },
    },
    {
      id: 'crankSocket', label: 'Crank socket', x: 420, y: 520, r: 52, walkTo: 460,
      look: (s) => (s.flags.crankInstalled ? 'The crank handle sits in its socket, ready to turn the lens.' : EXAMINE.crankSocket),
      use: (s, item) => {
        if (item === ITEMS.CRANK && !s.flags.crankInstalled) {
          takeItem(s, ITEMS.CRANK);
          s.flags.crankInstalled = true;
          return 'The crank slides home with a solid clunk. The lens can turn again.';
        }
        if (s.flags.crankInstalled) return 'The crank is fitted. One less thing between us and the light.';
        return wrongUseLine(item ? itemName(item) : 'Hands', 'crank socket');
      },
    },
    {
      id: 'reservoir', label: 'Oil reservoir', x: 860, y: 520, r: 52, walkTo: 820,
      look: (s) => (s.flags.lampFilled ? 'The reservoir is full of oil, up to the mark.' : EXAMINE.reservoir),
      use: (s, item) => {
        if (item === ITEMS.OILCAN_FULL && !s.flags.lampFilled) {
          swapItem(s, ITEMS.OILCAN_FULL, ITEMS.OILCAN_EMPTY);
          s.flags.lampFilled = true;
          return 'Oil pours in, dark and slow. The reservoir is full.';
        }
        if (s.flags.lampFilled) return 'The reservoir is full already.';
        return wrongUseLine(item ? itemName(item) : 'Hands', 'oil reservoir');
      },
    },
    {
      id: 'lampWindow', label: 'The great window', x: 1120, y: 260, r: 60, walkTo: 1020,
      look: (s) => (s.flags.lampLit ? 'Through the glass: the midnight ship, turning safe past the rocks in the beam.' : EXAMINE.lampWindow),
      use: () => null,
    },
    {
      id: 'stairsDown', label: 'Down the stairs', x: 130, y: 560, r: 56, walkTo: 160,
      look: () => EXAMINE.stairsDown,
      use: () => null,
      exit: () => SCENES.CLIFF,
    },
  ];
}

function itemName(item) {
  const names = {
    [ITEMS.KEY]: 'Brass key',
    [ITEMS.OILCAN_EMPTY]: 'Oil can',
    [ITEMS.OILCAN_FULL]: 'Oil can',
    [ITEMS.MATCHES]: 'Matches',
    [ITEMS.FISH]: 'Fish',
    [ITEMS.CRANK]: 'Crank handle',
    [ITEMS.RAG]: 'Cleaning rag',
  };
  return names[item] ?? 'That';
}

/** Light the lamp: the win. Sets the flags and the victory line. */
export function lightTheLamp(state) {
  state.flags.lampLit = true;
  state.flags.won = true;
  state.wonAt = Date.now();
  const seconds = Math.round((state.wonAt - state.startedAt) / 1000);
  return `The wick catches — and the great lamp wakes. Its beam turns across the black sea, and far below, the midnight ship sounds its horn. The ship is saved. (${seconds}s)`;
}

/** The room the keeper walks in, per scene (for the exit doors). */
export const SCENE_NAMES = {
  [SCENES.CLIFF]: 'The Cliff Path',
  [SCENES.COTTAGE]: 'The Keeper’s Cottage',
  [SCENES.LAMP]: 'The Lamp Room',
};
