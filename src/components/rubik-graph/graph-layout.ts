// Flat picture of the cube: one circle per layer (3 axes × 3 layers).
// A sticker sits where the circles of its two layers cross; the two crossing
// points are the two opposite faces.
import { FACES, apply, axisAngle, inMove, type Move, type Sticker, type Vec } from "./graph-engine.ts";

export type Point = [number, number];
export interface Circle { axis: number; layer: number; center: Point; r: number }

const SIDE = 160;
const H = (SIDE * Math.sqrt(3)) / 2;
/** Family centres for the x, y, z axes: left, top, right. */
const CENTERS: Point[] = [[-SIDE / 2, H / 3], [0, (-2 * H) / 3], [SIDE / 2, H / 3]];
const radius = (layer: number) => 152 + 34 * layer;

export const CIRCLES: Circle[] = CENTERS.flatMap((center, axis) =>
  [-1, 0, 1].map((layer) => ({ axis, layer, center, r: radius(layer) })),
);

export const circleOf = (move: Move) => {
  const { axis, sign } = FACES[move.face];
  return axis * 3 + sign + 1;
};

export function nodeXY(pos: Vec, normal: Vec): Point {
  const n = normal.findIndex((v) => v !== 0);
  const a = (n + 1) % 3;
  const b = (n + 2) % 3;
  const [ca, cb] = [CENTERS[a], CENTERS[b]];
  const [ra, rb] = [radius(pos[a]), radius(pos[b])];
  const dx = cb[0] - ca[0];
  const dy = cb[1] - ca[1];
  const d = Math.hypot(dx, dy);
  const along = (d * d + ra * ra - rb * rb) / (2 * d);
  const off = Math.sqrt(ra * ra - along * along);
  const mx = ca[0] + (dx * along) / d;
  const my = ca[1] + (dy * along) / d;
  // Positive faces take the crossing nearer to the third centre (inside).
  const third = CENTERS[n];
  const side = Math.sign((third[0] - mx) * -dy + (third[1] - my) * dx) * normal[n];
  return [mx - (side * off * dy) / d, my + (side * off * dx) / d];
}

const angleFrom = (c: Point, p: Point) => Math.atan2(p[1] - c[1], p[0] - c[0]);
const TAU = Math.PI * 2;

/** One quarter turn (or less than half a revolution) of a moving sticker. */
function quarterPoint(sticker: Sticker, move: Move, t: number): Point {
  const next = apply([sticker], move)[0];
  const from = nodeXY(sticker.pos, sticker.normal);
  const to = nodeXY(next.pos, next.normal);
  const { axis } = FACES[move.face];
  const onCircle = sticker.normal[axis] === 0;
  // Side stickers go round the layer's circle; face stickers round the face centre.
  const center: Point = onCircle
    ? CENTERS[axis]
    : nodeXY(FACES[move.face].normal, FACES[move.face].normal);
  const a0 = angleFrom(center, from);
  let delta = angleFrom(center, to) - a0;
  if (onCircle) {
    const dir = Math.sign(axisAngle(move));
    delta = dir * ((((delta * dir) % TAU) + TAU) % TAU);
  } else {
    delta -= TAU * Math.round(delta / TAU);
  }
  const r0 = Math.hypot(from[0] - center[0], from[1] - center[1]);
  const r1 = Math.hypot(to[0] - center[0], to[1] - center[1]);
  const r = r0 + (r1 - r0) * t;
  return [center[0] + r * Math.cos(a0 + delta * t), center[1] + r * Math.sin(a0 + delta * t)];
}

/** Position of a sticker while `move` is at progress t (0..1). */
export function pointDuring(sticker: Sticker, move: Move, t: number): Point {
  if (!inMove(sticker, move)) return nodeXY(sticker.pos, sticker.normal);
  if (move.turns !== 2) return quarterPoint(sticker, move, t);
  const quarter: Move = { ...move, turns: 1 };
  return t < 0.5
    ? quarterPoint(sticker, quarter, t * 2)
    : quarterPoint(apply([sticker], quarter)[0], quarter, t * 2 - 1);
}
