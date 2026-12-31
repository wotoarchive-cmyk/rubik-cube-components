// State and history. The cube always equals the solved cube plus `history`, so
// undo and solve work on the real state and never need a solver.
import { FACES, applyMove, invert, invertSequence, solvedCube, type Cube, type Face, type Move } from "./cube-model.ts";

export interface Entry { move: Move; source: "scramble" | "manual" }
export const SCRAMBLE_LENGTH = 20;

const OPPOSITE: Record<Face, Face> = { U: "D", D: "U", R: "L", L: "R", F: "B", B: "F" };

/** Random moves without the obvious redundancies (R R', R L R …). */
export function scrambleMoves(length = SCRAMBLE_LENGTH, random: () => number = Math.random): Move[] {
  const moves: Move[] = [];
  while (moves.length < length) {
    const prev = moves.at(-1)?.face;
    const before = moves.at(-2)?.face;
    const faces = FACES.filter((f) => f !== prev && !(prev === OPPOSITE[f] && before === f));
    const face = faces[Math.floor(random() * faces.length)];
    moves.push({ face, turns: ([1, -1, 2] as const)[Math.floor(random() * 3)] });
  }
  return moves;
}

export class Session {
  /** Every session starts from the solved cube. */
  readonly initial: Cube = solvedCube();
  cube: Cube = this.initial;
  history: Entry[] = [];
  /** The scramble as generated, kept even if some of it is undone. */
  scrambleSequence: Move[] = [];
  private readonly random: () => number;

  constructor(random: () => number = Math.random) {
    this.random = random;
  }

  get manualCount() {
    return this.history.filter((e) => e.source === "manual").length;
  }

  move(move: Move, source: Entry["source"] = "manual") {
    this.cube = applyMove(this.cube, move);
    this.history.push({ move, source });
  }

  /** Starts a new session and returns the moves applied to the solved cube. */
  scramble(length = SCRAMBLE_LENGTH) {
    this.reset();
    this.scrambleSequence = scrambleMoves(length, this.random);
    for (const move of this.scrambleSequence) this.move(move, "scramble");
    return [...this.scrambleSequence];
  }

  /** Reverts the last move and returns the move that was applied to do so. */
  undo(): Move | null {
    const last = this.history.pop();
    if (!last) return null;
    const back = invert(last.move);
    this.cube = applyMove(this.cube, back);
    return back;
  }

  /**
   * Inverts the whole history: the manual moves first, then the scramble
   * (with no manual moves this is exactly the inverted scramble).
   */
  solve(): Move[] {
    const moves = invertSequence(this.history.map((e) => e.move));
    this.cube = moves.reduce(applyMove, this.cube);
    this.history = [];
    this.scrambleSequence = [];
    return moves;
  }

  reset() {
    this.cube = this.initial;
    this.history = [];
    this.scrambleSequence = [];
  }
}
