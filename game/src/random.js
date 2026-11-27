// Gobble & Bolt — a small seedable random generator.
// A mulberry32 stream: the same seed always grows the same run, which is
// what makes the screenshot scenes reproducible.

export class SeededRandom {
  constructor(seed) {
    this.state = (seed >>> 0) || 1;
  }

  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + this.next() * (max - min);
  }

  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
}
