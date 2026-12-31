// Visual state only. The logical cube changes immediately; this replays the
// moves on screen and always ends on the state it was given.
import type { Cube, Move } from "./cube-model.ts";

export const TURN_MS = 300;

/** CSS-style cubic-bezier(x1, y1, x2, y2) as a function of time 0..1. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (s: number, a: number, b: number) => 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * b + s ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (curve(mid, x1, x2) < x) low = mid;
      else high = mid;
    }
    return curve((low + high) / 2, y1, y2);
  };
}

export const ease = cubicBezier(0.22, 1, 0.36, 1);

export class Animator {
  /** State the stickers are painted with: the one before the turning move. */
  shown: Cube;
  /** Milliseconds per move; 0 disables animation. */
  duration: number;
  private queue: { move: Move; after: Cube }[] = [];
  private elapsed = 0;

  constructor(initial: Cube, duration: number) {
    this.shown = initial;
    this.duration = duration;
  }

  get busy() {
    return this.queue.length > 0;
  }

  get current() {
    const head = this.queue[0];
    return head ? { move: head.move, progress: ease(this.elapsed / this.duration) } : null;
  }

  push(move: Move, after: Cube) {
    if (this.duration <= 0) return this.flush(after);
    this.queue.push({ move, after });
  }

  flush(state: Cube) {
    this.queue = [];
    this.elapsed = 0;
    this.shown = state;
  }

  tick(dt: number) {
    if (!this.busy) return;
    // One turn at a time at constant duration: queued moves wait, they never overlap.
    // The first rAF timestamp can precede the clock read before it, hence the floor at 0.
    this.elapsed += Math.max(0, Math.min(dt, 100));
    if (this.elapsed >= this.duration) {
      this.shown = this.queue.shift()!.after;
      // Carry the overshoot so a queue lasts exactly n × duration.
      this.elapsed = this.busy ? this.elapsed - this.duration : 0;
    }
  }
}
