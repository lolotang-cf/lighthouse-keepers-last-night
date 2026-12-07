// The Lighthouse Keeper's Last Night — boot and game loop.
// One canvas for the painted scene, HTML for the dialogue bar, the scene
// name and the inventory strip. ?shot=cover|cottage|lamp|win stages a
// fixed state for screenshots and sets window.__shotReady when drawn.
import { VIEW } from './config.js';
import { freshState } from './state.js';
import { createInput, stepKeeper } from './input.js';
import { render } from './render.js';
import { renderInventory, toggleSelected } from './inventory.js';
import { stageShot } from './shots.js';
import { playPickup, playWin } from './audio.js';
import { SCENE_NAMES } from './scenes.js';
import { nextHint } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const dialogueEl = document.getElementById('dialogue');
const sceneEl = document.getElementById('scene-name');
const statusEl = document.getElementById('status');
const hintEl = document.getElementById('hint');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let state = shotName ? stageShot(shotName) : freshState();
let hoveredId = null;
let last = performance.now();
let t = 0;
let wonPlayed = false;

function syncHud() {
  dialogueEl.textContent = state.dialogue;
  sceneEl.textContent = SCENE_NAMES[state.scene];
  statusEl.textContent = `${SCENE_NAMES[state.scene]}. ${state.dialogue}`;
}

const input = createInput(canvas, state, {
  onHover: (h) => {
    hoveredId = h ? h.id : null;
  },
  onDialogue: () => {
    if (state.flags.lampLit && !wonPlayed) {
      wonPlayed = true;
      playWin();
    }
    syncHud();
  },
  onInventory: () => {
    renderInventory(state, onInventoryClick);
    syncHud();
  },
  onSceneChange: (next) => {
    state.scene = next;
    state.keeper.x = next === 'cottage' ? 620 : next === 'lamp' ? 500 : 620;
    state.keeper.targetX = null;
    state.keeper.walking = false;
    state.dialogue = next === 'cottage'
      ? 'The cottage smells of woodsmoke and tea. Tomas snores by the fire.'
      : next === 'lamp'
        ? 'The lamp room. The great lamp waits — dark, cold, and patient.'
        : 'Back on the cliff path. The storm hasn’t waited for anyone.';
    syncHud();
  },
  onRestart: () => {
    state = freshState();
    wonPlayed = false;
    syncHud();
  },
});

function onInventoryClick(item) {
  const before = state.inventory.length;
  toggleSelected(state, item);
  if (state.inventory.length < before) playPickup();
  renderInventory(state, onInventoryClick);
  syncHud();
}

// The Hint button: one honest line about the next step, never a spoiler
// of the whole chain. It never moves the keeper or spends an item.
hintEl.addEventListener('click', () => {
  state.dialogue = nextHint(state);
  syncHud();
});

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += dt;
  stepKeeper(state, dt);
  render(ctx, state, t, hoveredId, Boolean(shotName));
  if (shotName && !window.__shotReady) {
    // Staged shots show every hotspot ring, so the cover shows the game
    // at its most complete: scene, character, hotspots, dialogue, pockets.
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

renderInventory(state, onInventoryClick);
syncHud();
requestAnimationFrame(frame);
