import { test } from "node:test";
import assert from "node:assert/strict";
import { apply, inMove, parseMoves, solved, type Sticker } from "../src/components/rubik-graph/graph-engine.ts";
import { CIRCLES, circleOf, nodeXY, pointDuring } from "../src/components/rubik-graph/graph-layout.ts";

const near = (a: number, b: number, msg?: string) => assert.ok(Math.abs(a - b) < 1e-6, msg ?? `${a} != ${b}`);
const dist = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const ALL = parseMoves("U D R L F B U' D' R' L' F' B' U2 D2 R2 L2 F2 B2");

test("54 distinct nodes, each on exactly two of the 9 circles", () => {
  assert.equal(CIRCLES.length, 9);
  const points = solved().map((s) => nodeXY(s.pos, s.normal));
  points.forEach((p, i) => {
    assert.equal(CIRCLES.filter((c) => Math.abs(dist(p, c.center) - c.r) < 1e-6).length, 2);
    points.slice(i + 1).forEach((q) => assert.ok(dist(p, q) > 20, "nodes overlap"));
  });
});

test("every move starts and ends on the sticker's real nodes", () => {
  for (const move of ALL) {
    for (const s of solved().filter((s) => inMove(s, move))) {
      const [after] = apply([s], move);
      const a = pointDuring(s, move, 0), b = pointDuring(s, move, 1);
      nodeXY(s.pos, s.normal).forEach((v, i) => near(a[i], v));
      nodeXY(after.pos, after.normal).forEach((v, i) => near(b[i], v));
    }
  }
});

test("the 12 side stickers slide along the active circle", () => {
  for (const move of ALL) {
    const circle = CIRCLES[circleOf(move)];
    const side = (s: Sticker) => inMove(s, move) && s.normal[circle.axis] === 0;
    const stickers = solved().filter(side);
    assert.equal(stickers.length, 12);
    for (const s of stickers) for (const t of [0.25, 0.5, 0.75]) near(dist(pointDuring(s, move, t), circle.center), circle.r);
  }
});

test("stickers on the circle keep their order while turning (no overtaking)", () => {
  for (const move of ALL) {
    const circle = CIRCLES[circleOf(move)];
    const side = solved().filter((s) => inMove(s, move) && s.normal[circle.axis] === 0);
    for (const t of [0.2, 0.4, 0.6, 0.8]) {
      const pts = side.map((s) => pointDuring(s, move, t));
      pts.forEach((p, i) => pts.slice(i + 1).forEach((q) => assert.ok(dist(p, q) > 5)));
    }
  }
});
