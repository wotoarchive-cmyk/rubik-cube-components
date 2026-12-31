// Pure cube logic: a state is a list of 54 stickers. No DOM here.
// Axes: x → right, y → up, z → towards the viewer.

export type Vec = readonly [number, number, number];
export type Color = "U" | "D" | "R" | "L" | "F" | "B";
export interface Sticker { pos: Vec; normal: Vec; color: Color }
export interface Move { face: Color; turns: 1 | -1 | 2; name: string }
export interface Step {
  state: Sticker[];
  movesFromSolved: number;
  /** Move leading to the next step, null on the last one. */
  move: Move | null;
}

export const FACES: Record<Color, { axis: 0 | 1 | 2; sign: 1 | -1; normal: Vec }> = {
  U: { axis: 1, sign: 1, normal: [0, 1, 0] },
  D: { axis: 1, sign: -1, normal: [0, -1, 0] },
  R: { axis: 0, sign: 1, normal: [1, 0, 0] },
  L: { axis: 0, sign: -1, normal: [-1, 0, 0] },
  F: { axis: 2, sign: 1, normal: [0, 0, 1] },
  B: { axis: 2, sign: -1, normal: [0, 0, -1] },
};

export function parseMoves(text: string): Move[] {
  return text.trim().split(/\s+/).map((name) => ({
    face: name[0] as Color,
    turns: name.endsWith("2") ? 2 : name.endsWith("'") ? -1 : 1,
    name,
  }));
}

/** 20-move maneuver for the superflip (half-turn metric). */
export const SUPERFLIP = parseMoves("U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2");

/** Rotation angle in degrees about the positive axis (right-hand rule). */
export const axisAngle = (move: Move) => -90 * move.turns * FACES[move.face].sign;

export const inMove = (sticker: Sticker, move: Move) => {
  const { axis, sign } = FACES[move.face];
  return sticker.pos[axis] === sign;
};

export function solved(): Sticker[] {
  const stickers: Sticker[] = [];
  for (const [color, { axis, sign, normal }] of Object.entries(FACES)) {
    for (const a of [-1, 0, 1]) {
      for (const b of [-1, 0, 1]) {
        const pos: number[] = [a, b];
        pos.splice(axis, 0, sign);
        stickers.push({ pos: pos as unknown as Vec, normal, color: color as Color });
      }
    }
  }
  return stickers;
}

/** Rotates a vector by a multiple of 90° about a coordinate axis. */
function rotate(v: Vec, axis: number, degrees: number): Vec {
  const out = [...v] as [number, number, number];
  const i = (axis + 1) % 3;
  const j = (axis + 2) % 3;
  const quarters = (((degrees / 90) % 4) + 4) % 4;
  for (let q = 0; q < quarters; q++) [out[i], out[j]] = [0 - out[j], out[i]];
  return out;
}

export function apply(state: Sticker[], move: Move): Sticker[] {
  const { axis } = FACES[move.face];
  const angle = axisAngle(move);
  return state.map((s) =>
    inMove(s, move) ? { pos: rotate(s.pos, axis, angle), normal: rotate(s.normal, axis, angle), color: s.color } : s,
  );
}

/** Superflip → solved → superflip: the maneuver applied twice. */
export function buildSequence(): Step[] {
  const moves = [...SUPERFLIP, ...SUPERFLIP];
  let state = SUPERFLIP.reduce(apply, solved());
  return Array.from({ length: moves.length + 1 }, (_, i) => {
    const step: Step = { state, movesFromSolved: Math.abs(SUPERFLIP.length - i), move: moves[i] ?? null };
    if (step.move) state = apply(state, step.move);
    return step;
  });
}
