// Where each facelet sits in CSS coordinates (x right, y DOWN, z towards viewer)
// and how a move turns there.
import { FACES, type Face, type Move } from "./cube-model.ts";

export type Vec = [number, number, number];

/** For each face: normal, plus the directions of increasing column and row. */
const BASIS: Record<Face, [Vec, Vec, Vec]> = {
  U: [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  R: [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  F: [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  D: [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  L: [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  B: [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
};

export const FACELETS = FACES.flatMap((face) => {
  const [normal, col, row] = BASIS[face];
  return Array.from({ length: 9 }, (_, i) => ({
    normal,
    pos: normal.map((n, a) => n + col[a] * ((i % 3) - 1) + row[a] * (Math.floor(i / 3) - 1)) as Vec,
  }));
});

export const LAYERS = Object.fromEntries(
  FACES.map((face) => {
    const normal = BASIS[face][0];
    const axis = normal.findIndex((v) => v !== 0) as 0 | 1 | 2;
    return [face, { axis, layer: normal[axis] }];
  }),
) as Record<Face, { axis: 0 | 1 | 2; layer: number }>;

/** CSS rotateX/Y/Z angle that draws `move` (clockwise seen from its face). */
export function cssRotation(move: Move) {
  const { axis, layer } = LAYERS[move.face];
  return { fn: (["rotateX", "rotateY", "rotateZ"] as const)[axis], degrees: 90 * move.turns * layer };
}

/** What CSS does to a point for a multiple of 90° about one axis. */
export function rotateCss(v: Vec, axis: number, degrees: number): Vec {
  const out = [...v] as Vec;
  const i = (axis + 1) % 3;
  const j = (axis + 2) % 3;
  for (let q = (((degrees / 90) % 4) + 4) % 4; q > 0; q--) [out[i], out[j]] = [0 - out[j], out[i]];
  return out;
}
