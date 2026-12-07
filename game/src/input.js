// Input: the mouse. Hovering a hotspot lights its ring and names it;
// clicking walks the keeper there and then does the thing. Clicking
// empty ground just walks. The cursor always says what will answer:
// a hand over hotspots, a walking boot over ground, a use-cursor when
// an inventory item is held up.
import { GROUND_Y, WALK_SPEED } from './config.js';
import { sceneHotspots } from './scenes.js';
import { playClick, playUse } from './audio.js';

export function createInput(canvas, state, hooks) {
  const input = { hoveredId: null, mouse: { x: 0, y: 0 } };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function hotspotAt(x, y) {
    for (const h of sceneHotspots(state.scene, state)) {
      const dx = x - h.x, dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    }
    return null;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGameCoords(event);
    input.mouse = p;
    const h = hotspotAt(p.x, p.y);
    input.hoveredId = h ? h.id : null;
    canvas.style.cursor = state.selected ? 'copy' : h ? 'pointer' : 'default';
    hooks.onHover(h);
  });

  canvas.addEventListener('mouseleave', () => {
    input.hoveredId = null;
    hooks.onHover(null);
  });

  canvas.addEventListener('click', (event) => {
    if (state.flags.won) {
      hooks.onRestart();
      return;
    }
    const p = toGameCoords(event);
    state.clicks += 1;
    playClick();
    const h = hotspotAt(p.x, p.y);
    if (h) {
      walkTo(state, h.walkTo, () => arriveAtHotspot(state, h, hooks));
    } else {
      walkTo(state, clampX(p.x), null);
    }
  });

  return input;
}

function clampX(x) {
  return Math.max(60, Math.min(1220, x));
}

/** Set the keeper walking; `onArrive` runs when he gets there. */
export function walkTo(state, x, onArrive) {
  state.keeper.targetX = clampX(x);
  state.keeper.facing = state.keeper.targetX >= state.keeper.x ? 1 : -1;
  state.keeper.walking = true;
  state.keeper.onArrive = onArrive;
}

/** Advance the keeper one frame (dt seconds). Runs his arrival action. */
export function stepKeeper(state, dt) {
  const k = state.keeper;
  if (!k.walking || k.targetX === null) return;
  const dx = k.targetX - k.x;
  const step = WALK_SPEED * dt;
  k.bob += dt * 11;
  if (Math.abs(dx) <= step) {
    k.x = k.targetX;
    k.targetX = null;
    k.walking = false;
    k.bob = 0;
    if (k.onArrive) {
      const arrive = k.onArrive;
      k.onArrive = null;
      arrive();
    }
  } else {
    k.x += Math.sign(dx) * step;
  }
}

/** The keeper arrived at a hotspot: use the held item, open it, or exit. */
function arriveAtHotspot(state, h, hooks) {
  playUse();
  if (h.exit) {
    const next = h.exit(state);
    if (next) {
      hooks.onSceneChange(next);
      return;
    }
    // Blocked exit: a held-up item may unlock it (the lighthouse key).
    // Use it, then re-check — one click unlocks and walks through.
    if (state.selected) {
      const line = h.use(state, state.selected);
      if (line) {
        state.dialogue = line;
        hooks.onDialogue();
        hooks.onInventory();
      }
      const reopened = h.exit(state);
      if (reopened) {
        hooks.onSceneChange(reopened);
        return;
      }
      return;
    }
    if (h.exitLine) {
      const line = h.exitLine(state);
      if (line) {
        state.dialogue = line;
        hooks.onDialogue();
        return;
      }
    }
  }
  const line = h.use(state, state.selected);
  if (line === null || line === undefined) {
    state.dialogue = h.look(state);
  } else {
    state.dialogue = line;
  }
  hooks.onDialogue();
  hooks.onInventory();
}
