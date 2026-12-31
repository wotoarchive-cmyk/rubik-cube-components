import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FACES, applyMove, applyMoves, format, invert, invertSequence, isSolved, parse, permutation, solvedCube,
  type Cube, type Move,
} from "../src/components/rubik-playground/cube-model.ts";

const ALL: Move[] = FACES.flatMap((face) => ([1, -1, 2] as const).map((turns) => ({ face, turns })));
/** Deterministic pseudo-random numbers, so failures can be replayed. */
const lcg = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const randomMoves = (n: number, seed: number) => {
  const r = lcg(seed);
  return Array.from({ length: n }, () => ALL[Math.floor(r() * ALL.length)]);
};
/** Every sticker tagged with its own index, to follow individual stickers. */
const tagged: Cube = Array.from({ length: 54 }, (_, i) => String(i)) as unknown as Cube;
const order = (moves: Move[]) => {
  let cube = applyMoves(tagged, moves), n = 1;
  while (cube.join() !== tagged.join()) { cube = applyMoves(cube, moves); n++; }
  return n;
};

test("solved cube: 6 faces of 9 stickers", () => {
  const cube = solvedCube();
  assert.equal(cube.length, 54);
  for (const [i, f] of FACES.entries()) assert.deepEqual(cube.slice(i * 9, i * 9 + 9), Array(9).fill(f));
  assert.ok(isSolved(cube));
});

for (const move of ALL) {
  test(`${format(move)}: bijection, fixed centres, inverse, order`, () => {
    const p = permutation(move);
    assert.equal(new Set(p).size, 54);
    const after = applyMove(tagged, move);
    assert.equal(new Set(after).size, 54);
    for (let c = 4; c < 54; c += 9) assert.equal(after[c], String(c));
    assert.equal(after.filter((v, i) => v !== String(i)).length, 20);
    assert.deepEqual(applyMove(after, invert(move)), tagged);
    assert.equal(order([move]), move.turns === 2 ? 2 : 4);
  });
}

test("quarter turns follow the usual clockwise convention", () => {
  const at = (m: string, i: number) => applyMoves(solvedCube(), parse(m))[i];
  assert.equal(at("U", 18), "R"); // right face top row comes to the front
  assert.equal(at("R", 2), "F"); // front goes up
  assert.equal(at("F", 9), "U"); // up goes right
  assert.equal(at("D", 15 + 9), "L"); // left bottom comes to the front
  assert.equal(at("L", 18), "U"); // up comes down to the front
  assert.equal(at("B", 0), "R"); // right goes up
});

test("known group facts: orders of R U and of the commutator", () => {
  assert.equal(order(parse("R U")), 105);
  assert.equal(order(parse("R U R' U'")), 6);
});

test("superflip commutes with every move (centre of the cube group)", () => {
  const superflip = parse("U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2");
  for (const move of ALL) {
    assert.deepEqual(applyMoves(tagged, [...superflip, move]), applyMoves(tagged, [move, ...superflip]), format(move));
  }
});

// Cubie facelets (Kociemba numbering): used to prove states are physically reachable.
const CORNERS = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
const EDGES = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];

function invariants(cube: Cube) {
  const solved = solvedCube();
  const place = (slots: number[][]) => slots.map((slot) => {
    const colors = slot.map((i) => cube[i]);
    const id = slots.findIndex((s) => s.every((i) => colors.includes(solved[i])));
    assert.ok(id >= 0, "impossible cubie");
    return { id, twist: colors.indexOf(solved[slots[id][0]]) };
  });
  const parity = (ids: number[]) => ids.reduce((n, v, i) => n + ids.slice(i + 1).filter((w) => w < v).length, 0) % 2;
  const corners = place(CORNERS), edges = place(EDGES);
  assert.equal(new Set(corners.map((c) => c.id)).size, 8);
  assert.equal(new Set(edges.map((e) => e.id)).size, 12);
  assert.equal(corners.reduce((n, c) => n + c.twist, 0) % 3, 0, "corner twist");
  assert.equal(edges.reduce((n, e) => n + e.twist, 0) % 2, 0, "edge flip");
  assert.equal(parity(corners.map((c) => c.id)), parity(edges.map((e) => e.id)), "permutation parity");
}

test("long random sequences stay physically reachable and fully invertible", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const moves = randomMoves(300, seed);
    const cube = applyMoves(solvedCube(), moves);
    invariants(cube);
    for (const f of FACES) assert.equal(cube.filter((c) => c === f).length, 9);
    assert.ok(isSolved(applyMoves(cube, invertSequence(moves))));
  }
});

test("composition is associative: applying in two halves equals applying at once", () => {
  const moves = randomMoves(200, 7);
  assert.deepEqual(applyMoves(applyMoves(tagged, moves.slice(0, 90)), moves.slice(90)), applyMoves(tagged, moves));
});

test("notation round-trips", () => {
  assert.deepEqual(parse("U R' F2").map(format), ["U", "R'", "F2"]);
});
