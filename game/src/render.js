// Gobble & Bolt — rendering: the play scene, the HUD, and the title and
// end screens. Pure drawing: game state comes in, pixels go out.

import { GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT, ESCAPE_DISTANCE, zoneAt } from './config.js';
import {
  drawBackground, drawTurkey, drawFarmer, drawOven, drawFlyingKnife,
  drawPitchfork, drawFence, drawHayBale, drawCorn, drawPumpkin, drawFreedomGate,
} from './sprites.js';

export const START_BUTTON = { x: 355, y: 386, w: 250, h: 56 };
export const RESTART_BUTTON = { x: 355, y: 400, w: 250, h: 56 };

function text(ctx, value, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
}

export function drawPlayScene(ctx, game, time) {
  const zone = zoneAt(game.distance);
  drawBackground(ctx, zone, game.scrollX, game.distance);
  for (const entity of game.world.entities) drawEntity(ctx, entity, time, game);
  for (const particle of game.world.particles) {
    ctx.globalAlpha = Math.max(0, particle.life * 1.6);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
  // the farmer, positioned by the gap: close behind when he is gaining
  const farmerX = game.turkey.x - 46 - game.farmerGap * 300;
  if (!game.hiding) {
    drawFarmer(ctx, farmerX, GROUND_Y, { frame: game.frame, reach: 1 - game.farmerGap });
  } else {
    drawFarmer(ctx, farmerX - 60, GROUND_Y, { frame: game.frame * 0.3, reach: 0 });
  }
  if (!game.hiding) {
    drawTurkey(ctx, game.turkey.x, game.turkey.y, {
      frame: game.frame,
      ducking: game.turkey.ducking,
      flapping: game.turkey.flapping,
      invulnerable: game.invulnerable > 0,
    });
  }
  if (game.flashText) {
    text(ctx, game.flashText, VIEW_WIDTH / 2, 150, 30, '#fff3c4');
  }
  drawHud(ctx, game);
}

function drawEntity(ctx, entity, time, game) {
  switch (entity.kind) {
    case 'oven': drawOven(ctx, entity.x, GROUND_Y, time); break;
    case 'knife': drawFlyingKnife(ctx, entity.x, entity.y, entity.spin); break;
    case 'pitchfork': drawPitchfork(ctx, entity.x, GROUND_Y); break;
    case 'fence': drawFence(ctx, entity.x, GROUND_Y); break;
    case 'hay': drawHayBale(ctx, entity.x, GROUND_Y, game.hiding && Math.abs(entity.x - game.turkey.x) < 60); break;
    case 'corn': drawCorn(ctx, entity.x, entity.y, time); break;
    case 'pumpkin': drawPumpkin(ctx, entity.x, GROUND_Y, time); break;
    case 'gate': drawFreedomGate(ctx, entity.x, GROUND_Y); break;
  }
}

// HUD: score, distance with an escape progress bar, lives as hearts, the
// zone name, and the farmer meter — green while he is far, red as he
// closes in. This bar is the game's heartbeat.
export function drawHud(ctx, game) {
  panel(ctx, 14, 12, 300, 62, 'rgba(28,17,10,0.66)');
  text(ctx, `SCORE ${Math.floor(game.score)}`, 28, 40, 21, '#ffe9a3', 'left');
  text(ctx, `${Math.floor(game.distance)} m  /  ${ESCAPE_DISTANCE} m`, 28, 66, 16, '#ffffff', 'left', '600');
  // escape progress
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(330, 20, 300, 12);
  ctx.fillStyle = '#7bc950';
  ctx.fillRect(330, 20, 300 * Math.min(1, game.distance / ESCAPE_DISTANCE), 12);
  text(ctx, zoneAt(game.distance).name.toUpperCase(), 480, 56, 17, '#ffe9a3');
  // lives
  for (let i = 0; i < 3; i++) {
    text(ctx, i < game.lives ? '❤' : '🤍', 668 + i * 34, 42, 24, '#ff5a4e', 'left');
  }
  // farmer meter
  panel(ctx, 726, 52, 220, 40, 'rgba(28,17,10,0.66)');
  text(ctx, 'FARMER', 736, 68, 12, '#ffffff', 'left', '700');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(736, 74, 200, 10);
  ctx.fillStyle = game.farmerGap > 0.45 ? '#7bc950' : game.farmerGap > 0.22 ? '#f6a821' : '#e23b2e';
  ctx.fillRect(736, 74, 200 * Math.max(0, game.farmerGap), 10);
  if (game.dashCooldown > 0.6) text(ctx, 'DASH READY SOON…', 946, 68, 11, '#ffe9a3', 'right', '700');
}

export function drawTitleScreen(ctx, game, time) {
  drawBackground(ctx, zoneAt(0), time * 0.04, 0);
  drawHayBale(ctx, 150, GROUND_Y, false);
  drawOven(ctx, 838, GROUND_Y, time);
  drawTurkey(ctx, 686, GROUND_Y, { frame: time * 0.06, ducking: false, flapping: false });
  drawFarmer(ctx, 268, GROUND_Y, { frame: time * 0.06, reach: 0.4 });
  panel(ctx, 180, 52, 600, 168, 'rgba(28,17,10,0.72)');
  text(ctx, 'GOBBLE & BOLT', VIEW_WIDTH / 2, 118, 55, '#ffd23e');
  text(ctx, 'THE GREAT TURKEY ESCAPE', VIEW_WIDTH / 2, 156, 22, '#ffffff');
  text(ctx, 'Thanksgiving is coming. You are the main course. RUN.', VIEW_WIDTH / 2, 190, 17, '#ffe9a3', 'center', '600');
  drawButton(ctx, START_BUTTON, '▶  START THE ESCAPE', '#2e7d46');
  text(ctx, 'SPACE / ↑ jump ×2 to flap  •  ↓ duck & hide in hay  •  → / SHIFT dash', VIEW_WIDTH / 2, 478, 16, '#3a2410');
  text(ctx, 'Dodge the oven & the carving knife. Reach the gate at 1,200 m!', VIEW_WIDTH / 2, 504, 16, '#3a2410');
}

export function drawEndScreen(ctx, game, time) {
  drawPlaySceneFrozen(ctx, game, time);
  ctx.fillStyle = game.state === 'escaped' ? 'rgba(20,60,30,0.55)' : 'rgba(60,16,10,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, 205, 92, 550, 268, 'rgba(24,14,8,0.88)');
  if (game.state === 'escaped') {
    text(ctx, '🦃  YOU ESCAPED!', VIEW_WIDTH / 2, 158, 44, '#7bc950');
    text(ctx, 'Through the gate and into the woods —', VIEW_WIDTH / 2, 200, 19, '#ffffff', 'center', '600');
    text(ctx, 'no turkey on that table tonight.', VIEW_WIDTH / 2, 226, 19, '#ffffff', 'center', '600');
  } else {
    text(ctx, '🍗  CAUGHT!', VIEW_WIDTH / 2, 158, 44, '#ff7a5c');
    text(ctx, `The farmer got you at ${Math.floor(game.distance)} m —`, VIEW_WIDTH / 2, 200, 19, '#ffffff', 'center', '600');
    text(ctx, 'so close to the open gate.', VIEW_WIDTH / 2, 226, 19, '#ffffff', 'center', '600');
  }
  text(ctx, `FINAL SCORE  ${Math.floor(game.score)}`, VIEW_WIDTH / 2, 276, 26, '#ffd23e');
  text(ctx, `Distance ${Math.floor(game.distance)} m  •  Corn ${game.cornEaten}  •  Best ${Math.floor(game.best)}`, VIEW_WIDTH / 2, 312, 17, '#ffe9a3', 'center', '600');
  drawButton(ctx, RESTART_BUTTON, '↻  RUN AGAIN  (R)', '#b3402a');
}

function drawPlaySceneFrozen(ctx, game, time) {
  const zone = zoneAt(game.distance);
  drawBackground(ctx, zone, game.scrollX, game.distance);
  for (const entity of game.world.entities) drawEntity(ctx, entity, time, game);
  const farmerX = game.state === 'caught' ? game.turkey.x - 58 : game.turkey.x - 46 - game.farmerGap * 300;
  drawFarmer(ctx, farmerX, GROUND_Y, { frame: game.frame, reach: game.state === 'caught' ? 1 : 0.3 });
  drawTurkey(ctx, game.turkey.x, game.turkey.y, { frame: game.frame, ducking: game.state === 'caught', flapping: false });
  drawHud(ctx, game);
}

function drawButton(ctx, rect, label, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + 37, 21, '#ffffff');
}

export function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(10,8,6,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  text(ctx, 'PAUSED', VIEW_WIDTH / 2, 250, 44, '#ffd23e');
  text(ctx, 'Press P or Esc to keep running', VIEW_WIDTH / 2, 292, 18, '#ffffff', 'center', '600');
}
