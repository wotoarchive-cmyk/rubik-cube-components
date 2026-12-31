// Mathematical model of the 3×3 cube: 54 facelets and one permutation per move.
// No DOM and no 3D here.
//
// Facelet numbering (Kociemba): U 0–8, R 9–17, F 18–26, D 27–35, L 36–44, B 45–53,
// each face read row by row as seen from outside, with this net:
//           U
//        L  F  R  B        (U's top edge touches B, D's top edge touches F)
//           D
// A move is clockwise as seen looking straight at that face.

export const FACES = ["U", "R", "F", "D", "L", "B"] as const;
export type Face = (typeof FACES)[number];
export type Turns = 1 | -1 | 2;
export interface Move { face: Face; turns: Turns }
/** Colour (= home face) of the sticker on each of the 54 places. */
export type Cube = readonly Face[];

/** Side strips of a clockwise turn: stickers go strip 0 → 1 → 2 → 3 → 0. */
const STRIPS: Record<Face, number[][]> = {
  U: [[18, 19, 20], [36, 37, 38], [45, 46, 47], [9, 10, 11]],
  R: [[20, 23, 26], [2, 5, 8], [51, 48, 45], [29, 32, 35]],
  F: [[6, 7, 8], [9, 12, 15], [29, 28, 27], [44, 41, 38]],
  D: [[24, 25, 26], [15, 16, 17], [51, 52, 53], [42, 43, 44]],
  L: [[0, 3, 6], [18, 21, 24], [27, 30, 33], [53, 50, 47]],
  B: [[2, 1, 0], [36, 39, 42], [33, 34, 35], [17, 14, 11]],
};
/** Cycles of the turning face itself (corners, then edges). */
const FACE_CYCLES = [[0, 2, 8, 6], [1, 5, 7, 3]];

function quarter(face: Face): number[] {
  const to = Array.from({ length: 54 }, (_, i) => i);
  const base = FACES.indexOf(face) * 9;
  for (const cycle of FACE_CYCLES) cycle.forEach((from, i) => (to[base + from] = base + cycle[(i + 1) % 4]));
  const strips = STRIPS[face];
  strips.forEach((strip, s) => strip.forEach((from, i) => (to[from] = strips[(s + 1) % 4][i])));
  return to;
}

const compose = (a: number[], b: number[]) => a.map((i) => b[i]);

const TABLE = Object.fromEntries(
  FACES.map((face) => {
    const one = quarter(face);
    const two = compose(one, one);
    return [face, { 1: one, 2: two, [-1]: compose(two, one) }];
  }),
) as Record<Face, Record<Turns, number[]>>;

/** `permutation(m)[i]` is where the sticker at place `i` ends up. */
export const permutation = (move: Move): readonly number[] => TABLE[move.face][move.turns];

export const solvedCube = (): Cube => FACES.flatMap((face) => Array<Face>(9).fill(face));

export function applyMove(cube: Cube, move: Move): Cube {
  const to = permutation(move);
  const next = new Array<Face>(54);
  cube.forEach((color, i) => (next[to[i]] = color));
  return next;
}

export const applyMoves = (cube: Cube, moves: readonly Move[]) => moves.reduce(applyMove, cube);

export const isSolved = (cube: Cube) => cube.every((color, i) => color === cube[i - (i % 9) + 4]);

export const invert = ({ face, turns }: Move): Move => ({ face, turns: turns === 2 ? 2 : turns === 1 ? -1 : 1 });

/** Inverse of a sequence: inverse moves in reverse order. */
export const invertSequence = (moves: readonly Move[]) => [...moves].reverse().map(invert);

export const format = ({ face, turns }: Move) => face + (turns === 2 ? "2" : turns === -1 ? "'" : "");

export const parse = (text: string): Move[] =>
  text.trim().split(/\s+/).map((word) => ({
    face: word[0] as Face,
    turns: word.endsWith("2") ? 2 : word.endsWith("'") ? -1 : 1,
  }));
