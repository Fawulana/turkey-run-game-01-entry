// Gobble & Bolt — tiny synthesized sound effects.
// No audio files: every blip is an oscillator shaped in code, created lazily
// on the first user gesture so the browser autoplay rules are respected.

export class SoundEffects {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) this.context = new AudioCtor();
  }

  tone(frequency, seconds, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds);
  }

  gobble() { this.tone(320, 0.09, 'square', 0.05, 190); this.tone(430, 0.07, 'square', 0.04, 240); }
  flap() { this.tone(210, 0.12, 'triangle', 0.06, 420); }
  munch() { this.tone(660, 0.06, 'sine', 0.08, 990); }
  thud() { this.tone(120, 0.16, 'sawtooth', 0.09, 55); }
  whistle() { this.tone(1400, 0.14, 'sine', 0.05, 700); } // a knife whistling past
  alarm() { this.tone(520, 0.12, 'square', 0.06, 520); this.tone(392, 0.16, 'square', 0.06, 392); }
  fanfare() {
    this.tone(523, 0.14, 'triangle', 0.09);
    setTimeout(() => this.tone(659, 0.14, 'triangle', 0.09), 110);
    setTimeout(() => this.tone(784, 0.3, 'triangle', 0.1), 220);
  }
}
