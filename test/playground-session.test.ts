import { test } from "node:test";
import assert from "node:assert/strict";
import { applyMoves, format, invertSequence, isSolved, parse, solvedCube } from "../src/components/rubik-playground/cube-model.ts";
import { Session, scrambleMoves } from "../src/components/rubik-playground/session.ts";

const lcg = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const opposite: Record<string, string> = { U: "D", D: "U", R: "L", L: "R", F: "B", B: "F" };

test("scrambles never repeat a face or sandwich an opposite face", () => {
  for (let seed = 1; seed <= 500; seed++) {
    const m = scrambleMoves(25, lcg(seed));
    assert.equal(m.length, 25);
    for (let i = 1; i < m.length; i++) {
      assert.notEqual(m[i].face, m[i - 1].face);
      if (i > 1 && m[i - 1].face === opposite[m[i].face]) assert.notEqual(m[i - 2].face, m[i].face);
    }
  }
});

test("scramble really applies its moves and keeps the sequence", () => {
  const s = new Session(lcg(3));
  s.move({ face: "U", turns: 1 }); // earlier state is discarded
  const moves = s.scramble();
  assert.deepEqual(s.cube, applyMoves(solvedCube(), moves));
  assert.deepEqual(s.scrambleSequence, moves);
  assert.equal(s.manualCount, 0);
  assert.ok(!isSolved(s.cube));
});

test("solve after a scramble applies exactly the inverted scramble", () => {
  const s = new Session(lcg(5));
  const moves = s.scramble();
  const applied = s.solve();
  assert.deepEqual(applied.map(format), invertSequence(moves).map(format));
  assert.ok(isSolved(s.cube));
  assert.deepEqual([s.history.length, s.scrambleSequence.length, s.manualCount], [0, 0, 0]);
});

test("solve accounts for manual moves made after the scramble", () => {
  const s = new Session(lcg(9));
  const scramble = s.scramble();
  for (const m of parse("R U F' L D B")) s.move(m);
  assert.equal(s.manualCount, 6);
  // Inverting only the scramble would not be enough here.
  assert.ok(!isSolved(applyMoves(s.cube, invertSequence(scramble))));
  const applied = s.solve();
  assert.equal(applied.length, scramble.length + 6);
  assert.ok(isSolved(s.cube));
});

test("undo restores each previous state, manual and scramble moves alike", () => {
  const s = new Session(lcg(11));
  s.scramble(5);
  const states = [s.cube];
  for (const m of parse("R U' F2 L")) { s.move(m); states.push(s.cube); }
  for (let i = 3; i >= 0; i--) {
    assert.ok(s.undo());
    assert.deepEqual(s.cube, states[i]);
    assert.equal(s.manualCount, i);
    assert.equal(s.history.length, 5 + i);
  }
  while (s.undo());
  assert.ok(isSolved(s.cube));
  assert.equal(s.undo(), null);
  assert.equal(s.scrambleSequence.length, 5, "original sequence is kept until reset");
});

test("solve still works after undoing part of the scramble", () => {
  const s = new Session(lcg(13));
  s.scramble(8);
  s.undo(); s.undo(); s.move(parse("B")[0]);
  s.solve();
  assert.ok(isSolved(s.cube));
});

test("reset clears everything", () => {
  const s = new Session(lcg(17));
  s.scramble();
  s.move(parse("R")[0]);
  s.reset();
  assert.ok(isSolved(s.cube));
  assert.deepEqual([s.history.length, s.scrambleSequence.length, s.manualCount], [0, 0, 0]);
  assert.equal(s.undo(), null);
  assert.deepEqual(s.solve(), []);
});

test("random mix of actions: state always equals the replayed history", () => {
  const random = lcg(23);
  const s = new Session(random);
  for (let i = 0; i < 2000; i++) {
    const r = random();
    if (r < 0.6) s.move(scrambleMoves(1, random)[0]);
    else if (r < 0.85) s.undo();
    else if (r < 0.9) s.scramble(10);
    else if (r < 0.95) s.solve();
    else s.reset();
    assert.deepEqual(s.cube, applyMoves(solvedCube(), s.history.map((e) => e.move)));
  }
});
