// Gobble & Bolt — screenshot scenes.
// Loading the game with ?shot=title|play|caught|escaped&seed=N freezes a
// real, deterministic scene of the actual game so its maker can capture
// honest screenshots of title, play and end screens. Normal play never
// passes through here: with no ?shot= parameter nothing is staged.

import { GROUND_Y, ESCAPE_DISTANCE } from './config.js';

export function readShotRequest() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  return { shot, seed: Number(params.get('seed') ?? 1) || 1 };
}

export function stageShotScene(game, request) {
  const { shot, seed } = request;
  game.resetRun(seed);
  if (shot === 'title') {
    game.state = 'title';
    return;
  }
  game.state = 'playing';
  game.distance = 512;
  game.score = 1240;
  game.cornEaten = 9;
  game.scrollX = 2600;
  game.farmerGap = 0.38;
  game.turkey.y = GROUND_Y - 96; // caught mid-leap over the oven
  game.turkey.vy = -260;
  game.world.entities = [
    { kind: 'corn', x: 300, w: 20, y: GROUND_Y - 120 },
    { kind: 'corn', x: 344, w: 20, y: GROUND_Y - 150 },
    { kind: 'hay', x: 520, w: 68 },
    { kind: 'oven', x: 668, w: 62 },
    { kind: 'knife', x: 770, w: 40, y: GROUND_Y - 150, spin: 1.2 },
    { kind: 'pumpkin', x: 872, w: 34, y: GROUND_Y },
    { kind: 'fence', x: 120, w: 50 },
  ];
  if (shot === 'caught') {
    game.state = 'caught';
    game.distance = 864;
    game.score = 2135;
    game.farmerGap = 0.02;
    game.turkey.y = GROUND_Y;
    game.turkey.ducking = true;
    game.world.entities = [
      { kind: 'oven', x: 700, w: 62 },
      { kind: 'knife', x: 800, w: 40, y: GROUND_Y - 130, spin: 0.6 },
      { kind: 'hay', x: 180, w: 68 },
    ];
  }
  if (shot === 'escaped') {
    game.state = 'escaped';
    game.distance = ESCAPE_DISTANCE;
    game.score = 3980;
    game.cornEaten = 17;
    game.farmerGap = 0.7;
    game.turkey.y = GROUND_Y;
    game.world.entities = [{ kind: 'gate', x: 560, w: 96 }];
  }
  game.best = Math.max(game.best, game.score);
}
