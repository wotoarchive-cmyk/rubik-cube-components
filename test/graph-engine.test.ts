import { test } from "node:test";
import assert from "node:assert/strict";
import { SUPERFLIP, apply, buildSequence, inMove, parseMoves, solved, type Sticker } from "../src/components/rubik-graph/graph-engine.ts";

const key = (s: Sticker) => `${s.pos}|${s.normal}`;
const colors = (state: Sticker[]) => new Map(state.map((s) => [key(s), s.color]));
const run = (state: Sticker[], moves = SUPERFLIP) => moves.reduce(apply, state);

test("54 stickers, 9 per color", () => {
  const counts = new Map<string, number>();
  for (const s of solved()) counts.set(s.color, (counts.get(s.color) ?? 0) + 1);
  assert.deepEqual([...counts.values()], [9, 9, 9, 9, 9, 9]);
});

test("R turns clockwise: front goes up", () => {
  const front = colors(solved()).get("1,0,1|0,0,1");
  assert.equal(colors(run(solved(), parseMoves("R"))).get("1,1,0|0,1,0"), front);
});

test("four quarter turns of any face are identity", () => {
  for (const f of "UDRLFB") assert.deepEqual(colors(run(solved(), parseMoves(`${f} ${f} ${f} ${f}`))), colors(solved()));
});

test("a face turn displaces 20 stickers", () => {
  const [move] = parseMoves("F");
  const moved = solved().filter((s) => inMove(s, move));
  assert.equal(moved.length, 21); // 20 + the face centre, which spins in place
});

test("superflip: corners and centres solved, all 12 edges flipped", () => {
  assert.equal(SUPERFLIP.length, 20);
  const want = colors(solved());
  const got = colors(run(solved()));
  for (const s of solved()) {
    const zeros = s.pos.filter((v) => v === 0).length;
    if (zeros !== 1) assert.equal(got.get(key(s)), want.get(key(s)));
    else {
      const other = solved().find((o) => `${o.pos}` === `${s.pos}` && `${o.normal}` !== `${s.normal}`)!;
      assert.equal(got.get(key(s)), want.get(key(other)));
    }
  }
});

test("superflip twice is solved", () => {
  assert.deepEqual(colors(run(run(solved()))), colors(solved()));
});

test("sequence counts 20 → 0 → 20 and closes the loop", () => {
  const seq = buildSequence();
  assert.equal(seq.length, 41);
  assert.deepEqual(seq.map((s) => s.movesFromSolved), Array.from({ length: 41 }, (_, i) => Math.abs(20 - i)));
  assert.deepEqual(colors(seq[20].state), colors(solved()));
  assert.deepEqual(colors(seq[40].state), colors(seq[0].state));
  assert.equal(seq[40].move, null);
});
