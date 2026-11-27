// Gobble & Bolt — keyboard and mouse input.
// Keys are tracked as held-state plus an edge-triggered press queue, so a
// jump tapped between frames is never lost. Mouse clicks land on the big
// on-screen buttons the renderer draws (title, pause, restart).

const KEYMAP = {
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ArrowDown: 'duck', KeyS: 'duck',
  ArrowRight: 'dash', KeyD: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash',
  Enter: 'confirm', KeyR: 'restart', KeyP: 'pause', Escape: 'pause', KeyM: 'mute',
};

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.clicks = [];
    window.addEventListener('keydown', (event) => {
      const action = KEYMAP[event.code];
      if (!action) return;
      event.preventDefault();
      if (!event.repeat) this.pressed.add(action);
      this.held.add(action);
    });
    window.addEventListener('keyup', (event) => {
      const action = KEYMAP[event.code];
      if (action) this.held.delete(action);
    });
    window.addEventListener('blur', () => this.held.clear());
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clicks.push({
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      });
    });
  }

  isHeld(action) {
    return this.held.has(action);
  }

  // Edge-triggered: true once per physical press, then consumed by endFrame.
  wasPressed(action) {
    return this.pressed.has(action);
  }

  takeClicks() {
    const clicks = this.clicks;
    this.clicks = [];
    return clicks;
  }

  endFrame() {
    this.pressed.clear();
  }
}

export function pointInRect(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}
