// Inventory: the strip at the bottom of the screen and the item the
// player is holding up to use. Icons are inline SVG, drawn here, so the
// strip needs no image files at all.
import { ITEMS, ITEM_NAMES } from './config.js';

/** Inline SVG for each item, drawn in the item's own colours. */
export const ITEM_ICONS = {
  [ITEMS.KEY]: '<svg viewBox="0 0 48 48"><circle cx="15" cy="15" r="8" fill="none" stroke="#e8c15a" stroke-width="4"/><path d="M21 21 L38 38 M32 32 L38 26 M36 36 L42 30" stroke="#e8c15a" stroke-width="4" stroke-linecap="round"/></svg>',
  [ITEMS.OILCAN_EMPTY]: '<svg viewBox="0 0 48 48"><path d="M12 20 h20 v18 a4 4 0 0 1 -4 4 H16 a4 4 0 0 1 -4 -4 z" fill="#7a6a4f" stroke="#3d3425" stroke-width="2"/><path d="M32 24 L42 14" stroke="#7a6a4f" stroke-width="5" stroke-linecap="round"/><path d="M14 14 h10" stroke="#7a6a4f" stroke-width="4" stroke-linecap="round"/></svg>',
  [ITEMS.OILCAN_FULL]: '<svg viewBox="0 0 48 48"><path d="M12 20 h20 v18 a4 4 0 0 1 -4 4 H16 a4 4 0 0 1 -4 -4 z" fill="#3a2f1d" stroke="#e8c15a" stroke-width="2"/><path d="M32 24 L42 14" stroke="#3a2f1d" stroke-width="5" stroke-linecap="round"/><path d="M14 14 h10" stroke="#3a2f1d" stroke-width="4" stroke-linecap="round"/><path d="M18 26 h12" stroke="#e8c15a" stroke-width="3" stroke-linecap="round"/></svg>',
  [ITEMS.MATCHES]: '<svg viewBox="0 0 48 48"><rect x="10" y="14" width="28" height="22" rx="3" fill="#8a4a3a" stroke="#5a2e22" stroke-width="2"/><path d="M16 20 h16 M16 26 h10" stroke="#f2e3c8" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="30" r="3" fill="#ffcf5e"/></svg>',
  [ITEMS.FISH]: '<svg viewBox="0 0 48 48"><path d="M8 24 Q20 12 34 24 Q20 36 8 24" fill="#b8c4c9" stroke="#5a6a72" stroke-width="2"/><circle cx="14" cy="22" r="2" fill="#223"/><path d="M34 24 L44 16 M34 24 L44 32" stroke="#5a6a72" stroke-width="3" stroke-linecap="round"/></svg>',
  [ITEMS.CRANK]: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="7" fill="none" stroke="#c9a86a" stroke-width="4"/><path d="M24 31 L24 42 M24 42 L34 42" stroke="#c9a86a" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="17" r="3" fill="#c9a86a"/></svg>',
  [ITEMS.RAG]: '<svg viewBox="0 0 48 48"><path d="M12 14 L36 12 L34 36 L14 38 Z" fill="#c9b896" stroke="#8a7a5a" stroke-width="2"/><path d="M18 20 h12 M17 26 h14 M16 32 h12" stroke="#6a5a3a" stroke-width="2" stroke-linecap="round"/></svg>',
};

/** Render the inventory strip into `#inventory`. `onSelect(item)` fires on click. */
export function renderInventory(state, onSelect) {
  const strip = document.getElementById('inventory');
  strip.innerHTML = '';
  const label = document.createElement('span');
  label.className = 'inv-label';
  label.textContent = 'Pockets:';
  strip.appendChild(label);
  for (const item of state.inventory) {
    const slot = document.createElement('button');
    slot.className = 'inv-slot' + (state.selected === item ? ' selected' : '');
    slot.innerHTML = ITEM_ICONS[item] + `<span>${ITEM_NAMES[item]}</span>`;
    slot.title = ITEM_NAMES[item] + (state.selected === item ? ' — selected, click a hotspot to use it' : ' — click to hold it up');
    slot.addEventListener('click', () => onSelect(item));
    strip.appendChild(slot);
  }
  if (state.inventory.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'inv-empty';
    empty.textContent = 'Empty pockets.';
    strip.appendChild(empty);
  }
}

/** Toggle which item the player is holding up (click again to put it away). */
export function toggleSelected(state, item) {
  state.selected = state.selected === item ? null : item;
  state.dialogue = state.selected
    ? `${ITEM_NAMES[item]} in hand — click something to use it on.`
    : 'Put away.';
}
