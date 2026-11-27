// Gobble & Bolt — the world: spawning, moving and colliding with
// everything that is not the turkey or the farmer. Obstacles scroll in
// from the right; the mix gets meaner the further the turkey runs.

import { GROUND_Y, ESCAPE_DISTANCE } from './config.js';
import { SeededRandom } from './random.js';

// kind: oven | knife | pitchfork | fence | hay | corn | pumpkin | gate
export class World {
  constructor(seed) {
    this.random = new SeededRandom(seed);
    this.entities = [];
    this.particles = [];
    this.nextSpawnIn = 340; // px of scroll until the next spawn roll
    this.gateSpawned = false;
  }

  reset(seed) {
    this.random = new SeededRandom(seed);
    this.entities = [];
    this.particles = [];
    this.nextSpawnIn = 340;
    this.gateSpawned = false;
  }

  // Difficulty 0..1 across the whole escape: more knives, tighter gaps.
  difficulty(distance) {
    return Math.min(1, distance / ESCAPE_DISTANCE);
  }

  update(dt, scroll, distance) {
    for (const entity of this.entities) {
      entity.x -= scroll * dt;
      if (entity.kind === 'knife') entity.x -= 130 * dt; // knives fly at the turkey
      if (entity.spin !== undefined) entity.spin += dt * 9;
    }
    this.entities = this.entities.filter((e) => e.x > -90);
    for (const particle of this.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 900 * dt;
      particle.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    if (distance >= ESCAPE_DISTANCE - 26 && !this.gateSpawned) {
      this.gateSpawned = true;
      this.entities.push({ kind: 'gate', x: 1010, w: 96 });
      return;
    }
    if (this.gateSpawned) return;
    this.nextSpawnIn -= scroll * dt;
    if (this.nextSpawnIn <= 0) {
      this.spawn(distance);
      const gap = this.random.range(430, 640) - this.difficulty(distance) * 150;
      this.nextSpawnIn = Math.max(265, gap);
    }
  }

  spawn(distance) {
    const roll = this.random.next();
    const hard = this.difficulty(distance);
    const x = 1010;
    if (roll < 0.16) {
      this.entities.push({ kind: 'oven', x, w: 62 });
    } else if (roll < 0.16 + 0.13 + hard * 0.10) {
      this.entities.push({ kind: 'knife', x, w: 40, y: GROUND_Y - 74, spin: 0 });
    } else if (roll < 0.46) {
      this.entities.push({ kind: 'pitchfork', x, w: 26 });
    } else if (roll < 0.58) {
      this.entities.push({ kind: 'fence', x, w: 50 });
    } else if (roll < 0.70) {
      this.entities.push({ kind: 'hay', x, w: 68 });
    } else if (roll < 0.87) {
      // a little trail of corn, low or in a jump arc
      const arc = this.random.next() < 0.5;
      for (let i = 0; i < 3; i++) {
        const lift = arc ? Math.sin((i / 2) * Math.PI) * 62 : 0;
        this.entities.push({ kind: 'corn', x: x + i * 44, w: 20, y: GROUND_Y - 26 - lift });
      }
    } else {
      this.entities.push({ kind: 'pumpkin', x, w: 34, y: GROUND_Y });
    }
  }

  burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y,
        vx: this.random.range(-140, 190),
        vy: this.random.range(-320, -40),
        life: this.random.range(0.3, 0.7),
        color,
        size: this.random.range(2.5, 5.5),
      });
    }
  }

  // Is the turkey's box overlapping this entity's box?
  overlaps(entity, box) {
    const boxFor = {
      oven: { x: entity.x - 28, y: GROUND_Y - 62, w: 56, h: 62 },
      knife: { x: entity.x - 6, y: entity.y - 8, w: 42, h: 16 },
      pitchfork: { x: entity.x - 11, y: GROUND_Y - 64, w: 22, h: 64 },
      fence: { x: entity.x - 23, y: GROUND_Y - 42, w: 46, h: 42 },
      hay: { x: entity.x - 32, y: GROUND_Y - 44, w: 64, h: 44 },
      corn: { x: entity.x - 10, y: entity.y - 15, w: 20, h: 30 },
      pumpkin: { x: entity.x - 16, y: GROUND_Y - 26, w: 32, h: 26 },
      gate: { x: entity.x, y: GROUND_Y - 160, w: 90, h: 160 },
    }[entity.kind];
    return box.x < boxFor.x + boxFor.w && box.x + box.w > boxFor.x
      && box.y < boxFor.y + boxFor.h && box.y + box.h > boxFor.y;
  }

  remove(entity) {
    this.entities = this.entities.filter((e) => e !== entity);
  }
}
