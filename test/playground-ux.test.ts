// UX revision: WASD + QE mapping, 300 ms eased turns, no speed-up, no overlap.
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyMove, parse, solvedCube } from "../src/components/rubik-playground/cube-model.ts";
import { Animator, TURN_MS, ease } from "../src/components/rubik-playground/animator.ts";
import { keyAction } from "../src/components/rubik-playground/input.ts";

const key = (k: string, shiftKey = false) => keyAction({ key: k, shiftKey, ctrlKey: false, metaKey: false, altKey: false, repeat: false });

test("W S A D Q E reach all six faces; Shift inverts each", () => {
  for (const [k, face] of [["w", "U"], ["s", "D"], ["a", "L"], ["d", "R"], ["q", "F"], ["e", "B"]]) {
    assert.deepEqual(key(k), { type: "move", move: { face, turns: 1 } });
    assert.deepEqual(key(k.toUpperCase(), true), { type: "move", move: { face, turns: -1 } });
  }
  assert.equal(key("'"), null);
});

test("easing is cubic-bezier(0.22, 1, 0.36, 1)", () => {
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  // reference points from the parametric curve at s = 0.25 and s = 0.5
  const at = (s: number) => [0, 1].map((i) => 3 * (1 - s) ** 2 * s * [0.22, 1][i] + 3 * (1 - s) * s * s * [0.36, 1][i] + s ** 3);
  for (const s of [0.25, 0.5]) {
    const [x, y] = at(s);
    assert.ok(Math.abs(ease(x) - y) < 1e-4);
  }
  for (let x = 0, last = 0; x <= 1; x += 0.01) {
    assert.ok(ease(x) >= last && ease(x) <= 1);
    last = ease(x);
  }
});

const moves = parse("R R R R U F' L D2 B U");
const queued = (frame: number) => {
  const a = new Animator(solvedCube(), TURN_MS);
  let cube = solvedCube();
  for (const m of moves) a.push(m, (cube = applyMove(cube, m)));
  let ms = 0;
  while (a.busy) {
    a.tick(frame);
    ms += frame;
  }
  return { ms, a, cube };
};

test("every turn lasts 300 ms, even with a long queue", () => {
  assert.equal(TURN_MS, 300);
  for (const frame of [10, 16, 50]) {
    const { ms, a, cube } = queued(frame);
    assert.ok(Math.abs(ms - moves.length * 300) < frame + 1, `${ms} ms at ${frame} ms frames`);
    assert.deepEqual(a.shown, cube);
  }
});

test("a negative first frame delta never turns backwards", () => {
  const a = new Animator(solvedCube(), TURN_MS);
  const [r] = parse("R");
  a.push(r, applyMove(solvedCube(), r));
  a.tick(-8);
  assert.equal(a.current!.progress, 0);
});
