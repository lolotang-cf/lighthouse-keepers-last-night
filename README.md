# The Lighthouse Keeper's Last Night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lolotang-cf/lighthouse-keepers-last-night/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lolotang-cf/lighthouse-keepers-last-night/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Entry for make.fun's "Make the best point and click game"
($100, closes 8 December 2026 04:00 CST).

## The game

A stormy night, 1897. You are Eldric, keeper of the lighthouse, and
the great lamp is dark — while the midnight ship rounds the rocks at
twelve. Light the lamp before it is too late.

A complete point-and-click adventure in three painted scenes:

- **The Cliff Path** — the lighthouse, your cottage, a rowboat, a gull.
- **The Keeper's Cottage** — a fire, old Tomas dozing beside it, Pip
  the cat asleep on the crank handle, a locked drawer, a barrel of oil.
- **The Lamp Room** — the great lamp, its empty crank socket, the dry
  reservoir, and the black sea through the great window.

The puzzles chain through the story: the brass key opens the drawer
for the matches; the smoked fish coaxes Pip off the crank handle; the
oil can fills at the barrel; a rag from the peg by the fire wipes the
soot-black lens clean; the key opens the lighthouse; crank, oil, clean
lens and a flame wake the lamp. Old Tomas remembers what you have done —
feed his cat and he tells you so; light the lamp and he cheers you.
Pip pads to the fire once fed. Stuck? The Hint button always names
the next step.

## How to play

Click anywhere to walk there. Click a hotspot to look at it; click an
inventory item to hold it up, then click a hotspot to use it on. The
cursor tells you what answers back. Everything is keyboard-and-mouse;
there is no waiting, no randomness, no network.

- `main.ts` — the entry program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` (Node 22, stdlib only).
- `game/` — the game as static files: `index.html`, `css/style.css`,
  and `src/` split by job (`config`, `state`, `scenes`, `dialogue`,
  `inventory`, `render`, `input`, `audio`, `shots`, `main`).
- `screenshots/` — 4 real renders of the game (cover, cottage, lamp
  room, the win).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — `node serve.ts` serves `game/` on localhost:8080.

## Files

- `main.ts` — the entry program
- `game/` — the playable game
- `screenshots/` — 4 screenshots (first by name is the cover)
- `LICENSE` — MIT
