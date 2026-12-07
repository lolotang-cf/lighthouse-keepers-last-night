// Audio: every sound is a few oscillators, made on the spot — no files,
// no network. The context starts on the first click (browsers demand a
// gesture), and a failure to start one is silent, never an error.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, at, dur, type, gain) {
  const ac = audio();
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, ac.currentTime + at);
    g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    o.connect(g).connect(ac.destination);
    o.start(ac.currentTime + at);
    o.stop(ac.currentTime + at + dur + 0.05);
  } catch {
    // Sound is garnish; a failed note never breaks the game.
  }
}

/** A soft footstep-click for every click on the scene. */
export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.08);
}

/** A two-note tick when the keeper reaches a hotspot and uses something. */
export function playUse() {
  tone(440, 0, 0.09, 'triangle', 0.1);
  tone(660, 0.07, 0.12, 'triangle', 0.1);
}

/** A little arpeggio when the player picks something up. */
export function playPickup() {
  tone(523, 0, 0.12, 'sine', 0.12);
  tone(659, 0.09, 0.12, 'sine', 0.12);
  tone(784, 0.18, 0.2, 'sine', 0.12);
}

/** A warm chord when the lamp lights. */
export function playWin() {
  tone(392, 0, 0.5, 'sine', 0.14);
  tone(494, 0.1, 0.5, 'sine', 0.14);
  tone(587, 0.2, 0.7, 'sine', 0.14);
  tone(784, 0.3, 0.9, 'sine', 0.12);
}
