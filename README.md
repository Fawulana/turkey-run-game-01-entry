# turkey-run-game-01-entry

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Fawulana/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Fawulana/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble & Bolt — The Great Turkey Escape.** Thanksgiving is coming and you
are the main course. Play a turkey sprinting 1,200 metres from the farmyard,
through the pumpkin patch, and down the kitchen run to the open freedom
gate — with the farmer right behind you, knife in hand, the whole way.

An original 2D canvas runner that plays offline in a desktop browser from
its own static files: no build step, no network requests, every sprite
drawn in code, every sound synthesized with WebAudio.

## How to play

- **Space / ↑ / W** — jump; press again mid-air to flap (double jump)
- **↓ / S** — duck under flying carving knives; hold beside a hay bale to
  hide in it while the farmer loses your trail
- **→ / D / Shift** — dash burst, to open up the gap
- **P / Esc** — pause · **M** — mute · **R / Enter** — restart

Dodge the glowing **oven**, the **pitchforks** and the **fences** (a trip
costs a heart and lets the farmer close in), duck the flying **carving
knives**, grab **corn** (+25) and **pumpkins** (+100, and the farmer trips
on the patch). Watch the FARMER meter: if it empties, he catches you.
Three hearts, three zones, one gate. Reach 1,200 m and you are free.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/index.html` + `game/style.css` — the page
- `game/src/main.js` — boot, the game loop, and the rules of the run
- `game/src/config.js` — every tuning constant and the three zones
- `game/src/sprites.js` — the turkey, farmer, oven, knife and backdrop, drawn in code
- `game/src/world.js` — spawning, scrolling, collisions, particles
- `game/src/render.js` — the play scene, the HUD, title and end screens
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized sound effects (no audio files)
- `game/src/shots.js` — deterministic `?shot=` scenes for honest screenshots

---

<sub>Entered on [make.fun](https://make.fun/?ref=fawulana-jaguar&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
