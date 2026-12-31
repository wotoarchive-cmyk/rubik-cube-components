// Clock for the sequence: which step we are on and how far into its move.
export const MOVE_MS = 500;
const TURN_MS = 380; // the rest of MOVE_MS is a short hold
const MAX_DT = 100; // never catch up after a stalled or hidden tab

export class Playback {
  index = 0;
  /** 0..1 progress of the move leaving `index`. */
  progress = 0;
  playing = false;
  private elapsed = 0;
  private single: 1 | -1 | 0 = 0;
  private readonly length: number;

  /** @param length number of moves in the loop */
  constructor(length: number) {
    this.length = length;
  }

  get busy() {
    return this.playing || this.single !== 0;
  }

  play() {
    if (this.single === -1) this.seek(this.index);
    this.single = 0;
    this.playing = true;
  }

  pause() {
    // Let a move already under way finish instead of freezing mid-turn.
    // progress === 1 counts too: during the hold the move is drawn but not yet counted.
    if (this.playing && this.progress > 0) this.single = 1;
    this.playing = false;
  }

  seek(index: number) {
    this.index = index;
    this.progress = this.elapsed = 0;
    this.single = 0;
    this.playing = false;
  }

  stepForward() {
    this.seek(this.index % this.length);
    this.single = 1;
  }

  stepBack() {
    this.seek((this.index || this.length) - 1);
    this.single = -1;
    this.progress = 1;
  }

  tick(dt: number) {
    if (!this.busy) return;
    this.elapsed += Math.min(dt, MAX_DT);
    const t = Math.min(1, this.elapsed / TURN_MS);
    if (this.single === -1) {
      this.progress = 1 - t;
      if (t === 1) this.seek(this.index);
      return;
    }
    this.progress = t;
    if (this.elapsed >= (this.single ? TURN_MS : MOVE_MS)) {
      this.index = (this.index + 1) % this.length;
      this.progress = this.elapsed = 0;
      this.single = 0;
    }
  }
}
