// Gobble & Bolt — The Great Turkey Escape.
// Boot, the game loop, and every rule of the run: jumping and flapping,
// ducking and hiding, dashing, tripping, munching corn, the farmer's
// pursuit, and the two ways a run can end — caught, or through the gate.

import {
  VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y, ESCAPE_DISTANCE, START_LIVES,
  GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, FAST_FALL_VELOCITY,
  BASE_SPEED, MAX_SPEED, SPEED_RAMP, DASH_MULTIPLIER, DASH_SECONDS, DASH_COOLDOWN,
  FARMER_START_GAP, FARMER_BASE_GAIN, FARMER_STUMBLE_COST, FARMER_HIDE_REGAIN,
  FARMER_DASH_REGAIN, SCORE_PER_METRE, CORN_SCORE, PUMPKIN_SCORE,
} from './config.js';
import { Input, pointInRect } from './input.js';
import { SoundEffects } from './audio.js';
import { World } from './world.js';
import { drawPlayScene, drawTitleScreen, drawEndScreen, drawPausedOverlay, START_BUTTON, RESTART_BUTTON } from './render.js';
import { readShotRequest, stageShotScene } from './shots.js';

const HAZARDS = new Set(['oven', 'knife', 'pitchfork', 'fence']);

export class TurkeyEscapeGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new SoundEffects();
    this.world = new World(1);
    this.state = 'title'; // title | playing | paused | caught | escaped
    this.best = 0;
    this.frame = 0;
    this.resetRun(1);
    this.state = 'title';
  }

  resetRun(seed) {
    this.world.reset(seed * 7919 + 13);
    this.distance = 0;
    this.score = 0;
    this.lives = START_LIVES;
    this.cornEaten = 0;
    this.scrollX = 0;
    this.farmerGap = FARMER_START_GAP;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.invulnerable = 0;
    this.flashText = '';
    this.flashTime = 0;
    this.hiding = false;
    this.turkey = {
      x: 330, y: GROUND_Y, vy: 0,
      jumpsUsed: 0, ducking: false, flapping: false,
    };
    if (this.state !== 'title') this.state = 'playing';
  }

  startRun() {
    this.sound.unlock();
    this.resetRun(Math.floor(Math.random() * 100000) + 1);
    this.state = 'playing';
    this.sound.gobble();
  }

  speed() {
    // The scroll starts at a trot and builds to a sprint: SPEED_RAMP is
    // per-metre, so by the kitchen door the world is moving twice as fast.
    const base = Math.min(MAX_SPEED, BASE_SPEED + this.distance * SPEED_RAMP * 10);
    return this.dashTime > 0 ? base * DASH_MULTIPLIER : base;
  }

  turkeyBox() {
    const ducking = this.turkey.ducking;
    return {
      x: this.turkey.x - 22,
      y: this.turkey.y - (ducking ? 40 : 62),
      w: 58,
      h: ducking ? 40 : 62,
    };
  }

  update(dt) {
    this.frame += dt * 60;
    if (this.flashTime > 0) {
      this.flashTime -= dt;
      if (this.flashTime <= 0) this.flashText = '';
    }
    if (this.state !== 'playing') return;
    const input = this.input;
    const turkey = this.turkey;

    // --- dash ---
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (input.wasPressed('dash') && this.dashCooldown <= 0 && !this.hiding) {
      this.dashTime = DASH_SECONDS;
      this.dashCooldown = DASH_COOLDOWN;
      this.sound.flap();
    }
    this.dashTime = Math.max(0, this.dashTime - dt);

    // --- vertical: jump, double-jump flap, fast fall, duck ---
    const onGround = turkey.y >= GROUND_Y;
    turkey.ducking = onGround && input.isHeld('duck') && !this.hiding;
    if (input.wasPressed('jump') && !this.hiding) {
      if (onGround) {
        turkey.vy = JUMP_VELOCITY;
        turkey.jumpsUsed = 1;
        this.sound.gobble();
      } else if (turkey.jumpsUsed < 2) {
        turkey.vy = DOUBLE_JUMP_VELOCITY;
        turkey.jumpsUsed = 2;
        turkey.flapping = true;
        this.sound.flap();
      }
    }
    if (!onGround && input.isHeld('duck')) turkey.vy = Math.max(turkey.vy, FAST_FALL_VELOCITY);
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.jumpsUsed = 0;
      turkey.flapping = false;
    }

    // --- the world scrolls; distance and score tick up ---
    const scroll = this.speed();
    if (!this.hiding) {
      this.scrollX += scroll * dt;
      this.distance += (scroll * dt) / 46; // px to metres
      this.score += (scroll * dt) / 46 * SCORE_PER_METRE;
    }
    this.world.update(dt, this.hiding ? scroll * 0.25 : scroll, this.distance);

    this.handleEntities(dt, scroll);
    this.updateFarmer(dt);
    this.invulnerable = Math.max(0, this.invulnerable - dt);

    if (this.distance >= ESCAPE_DISTANCE) this.endRun('escaped');
  }

  handleEntities(dt, scroll) {
    const box = this.turkeyBox();
    let nearHay = false;
    for (const entity of [...this.world.entities]) {
      if (entity.kind === 'hay' && Math.abs(entity.x - this.turkey.x) < 52 && this.turkey.y >= GROUND_Y) nearHay = true;
      if (!this.world.overlaps(entity, box)) continue;
      if (entity.kind === 'corn') {
        this.world.remove(entity);
        this.score += CORN_SCORE;
        this.cornEaten += 1;
        this.world.burst(entity.x, entity.y, '#f6c945', 7);
        this.sound.munch();
      } else if (entity.kind === 'pumpkin') {
        this.world.remove(entity);
        this.score += PUMPKIN_SCORE;
        this.farmerGap = Math.min(1, this.farmerGap + 0.13); // a breather: the farmer trips on the patch
        this.world.burst(entity.x, GROUND_Y - 16, '#e07a1f', 10);
        this.flash('PUMPKIN PAUSE! +100');
        this.sound.munch();
      } else if (entity.kind === 'gate') {
        this.endRun('escaped');
      } else if (HAZARDS.has(entity.kind) && this.invulnerable <= 0 && !this.hiding) {
        this.trip(entity);
      }
    }
    // hiding: hold Down beside a hay bale and the farmer loses the trail
    const wantHide = this.input.isHeld('duck') && nearHay && this.turkey.y >= GROUND_Y;
    if (wantHide && !this.hiding) {
      this.hiding = true;
      this.flash('HIDDEN IN THE HAY…');
    } else if (!wantHide && this.hiding) {
      this.hiding = false;
    }
  }

  trip(entity) {
    this.lives -= 1;
    this.invulnerable = 1.4;
    this.farmerGap = Math.max(0, this.farmerGap - FARMER_STUMBLE_COST);
    this.world.burst(this.turkey.x, this.turkey.y - 30, '#d96c2c', 12);
    this.sound.thud();
    if (entity.kind === 'knife') this.sound.whistle();
    if (this.lives <= 0) {
      this.endRun('caught');
    } else {
      this.flash(this.lives === 1 ? 'ONE LIFE LEFT!' : 'OUCH! KEEP RUNNING!');
      if (entity.kind !== 'knife') this.world.remove(entity); // you crash through it, dazed
    }
  }

  updateFarmer(dt) {
    if (this.hiding) {
      this.farmerGap = Math.min(1, this.farmerGap + FARMER_HIDE_REGAIN * dt);
      return;
    }
    const pressure = FARMER_BASE_GAIN * (1 + this.distance / ESCAPE_DISTANCE * 1.6);
    this.farmerGap -= pressure * dt;
    if (this.dashTime > 0) this.farmerGap = Math.min(1, this.farmerGap + FARMER_DASH_REGAIN * dt);
    if (this.farmerGap <= 0.30 && this.farmerGap + pressure * dt > 0.30) this.sound.alarm();
    if (this.farmerGap <= 0) this.endRun('caught');
  }

  flash(message) {
    this.flashText = message;
    this.flashTime = 1.1;
  }

  endRun(result) {
    if (this.state !== 'playing') return;
    this.state = result;
    this.best = Math.max(this.best, this.score);
    if (result === 'escaped') this.sound.fanfare();
    else this.sound.alarm();
  }

  handleClicksAndKeys() {
    const clicks = this.input.takeClicks();
    if (this.state === 'title') {
      if (this.input.wasPressed('confirm') || this.input.wasPressed('jump')) this.startRun();
      for (const click of clicks) if (pointInRect(click, START_BUTTON)) this.startRun();
    } else if (this.state === 'caught' || this.state === 'escaped') {
      if (this.input.wasPressed('restart') || this.input.wasPressed('confirm')) this.startRun();
      for (const click of clicks) if (pointInRect(click, RESTART_BUTTON)) this.startRun();
    } else if (this.state === 'playing' || this.state === 'paused') {
      if (this.input.wasPressed('mute')) {
        this.sound.muted = !this.sound.muted;
        this.flash(this.sound.muted ? 'SOUND OFF' : 'SOUND ON');
      }
      if (this.input.wasPressed('pause')) {
        this.sound.unlock();
        this.state = this.state === 'playing' ? 'paused' : 'playing';
      }
      if (clicks.length) this.sound.unlock();
    }
  }

  render(time) {
    const ctx = this.ctx;
    if (this.state === 'title') drawTitleScreen(ctx, this, time);
    else if (this.state === 'caught' || this.state === 'escaped') drawEndScreen(ctx, this, time);
    else {
      drawPlayScene(ctx, this, time);
      if (this.state === 'paused') drawPausedOverlay(ctx);
    }
  }
}

function boot() {
  const canvas = document.getElementById('game');
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  const game = new TurkeyEscapeGame(canvas);
  window.__gobbleBolt = game; // a handle for play-testers and screenshot tools
  const shotRequest = readShotRequest();
  if (shotRequest) stageShotScene(game, shotRequest);
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (!shotRequest) {
      game.handleClicksAndKeys();
      if (game.state !== 'paused') game.update(dt);
    }
    game.render(now);
    game.input.endFrame();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

boot();
