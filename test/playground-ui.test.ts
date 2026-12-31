// Pure parts of the interface: 3D mapping, animation queue, input mapping, strings.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FACES, applyMove, applyMoves, parse, permutation, solvedCube, type Move } from "../src/components/rubik-playground/cube-model.ts";
import { FACELETS, LAYERS, cssRotation, rotateCss } from "../src/components/rubik-playground/geometry.ts";
import { Animator } from "../src/components/rubik-playground/animator.ts";
import { clampPitch, dragView, keyAction } from "../src/components/rubik-playground/input.ts";
import { strings } from "../src/components/rubik-playground/i18n.ts";

const ALL: Move[] = FACES.flatMap((face) => ([1, -1, 2] as const).map((turns) => ({ face, turns })));

test("54 facelets on distinct places", () => {
  assert.equal(new Set(FACELETS.map((f) => `${f.pos}|${f.normal}`)).size, 54);
});

test("the on-screen rotation lands every sticker where the model puts it", () => {
  for (const move of ALL) {
    const { axis, layer } = LAYERS[move.face];
    const to = permutation(move);
    FACELETS.forEach((f, i) => {
      if (f.pos[axis] !== layer) return assert.equal(to[i], i);
      const { degrees } = cssRotation(move);
      // FACELETS are in CSS coordinates, so this is exactly what the browser draws.
      const turned = `${rotateCss(f.pos, axis, degrees)}|${rotateCss(f.normal, axis, degrees)}`;
      assert.equal(turned, `${FACELETS[to[i]].pos}|${FACELETS[to[i]].normal}`);
    });
  }
});

const run = (a: Animator, ms: number) => { for (let t = 0; t < ms; t += 16) a.tick(16); };

test("animator ends on the logical state, however fast moves arrive", () => {
  const a = new Animator(solvedCube(), 180);
  let logical = solvedCube();
  for (const move of parse("R U R' U' F2 L D' B R U")) {
    logical = applyMove(logical, move);
    a.push(move, logical);
    a.tick(16);
  }
  run(a, 3000);
  assert.ok(!a.busy);
  assert.deepEqual(a.shown, logical);
});

test("animator shows the state before the move while it turns", () => {
  const a = new Animator(solvedCube(), 180);
  const [r] = parse("R");
  a.push(r, applyMove(solvedCube(), r));
  a.tick(90);
  assert.deepEqual(a.shown, solvedCube());
  assert.equal(a.current?.move.face, "R");
  assert.ok(a.current!.progress > 0 && a.current!.progress < 1);
});

test("zero duration (reduced motion) applies at once; flush drops the queue", () => {
  const moves = parse("R U F");
  const still = new Animator(solvedCube(), 0);
  still.push(moves[0], applyMoves(solvedCube(), [moves[0]]));
  assert.ok(!still.busy);
  assert.deepEqual(still.shown, applyMoves(solvedCube(), [moves[0]]));
  const a = new Animator(solvedCube(), 180);
  for (let i = 0; i < 3; i++) a.push(moves[i], applyMoves(solvedCube(), moves.slice(0, i + 1)));
  a.flush(solvedCube());
  assert.ok(!a.busy);
  assert.deepEqual(a.shown, solvedCube());
});

test("WASD maps to U L D R, Shift inverts, arrows move the view", () => {
  const key = (k: string, shiftKey = false) => keyAction({ key: k, shiftKey, ctrlKey: false, metaKey: false, altKey: false, repeat: false });
  assert.deepEqual(["w", "a", "s", "d"].map((k) => key(k)), ["U", "L", "D", "R"].map((face) => ({ type: "move", move: { face, turns: 1 } })));
  assert.deepEqual(key("W", true), { type: "move", move: { face: "U", turns: -1 } });
  assert.deepEqual(key("ArrowUp"), { type: "view", yaw: 0, pitch: 10 });
  assert.deepEqual(key("ArrowDown"), { type: "view", yaw: 0, pitch: -10 });
  assert.deepEqual(key("ArrowLeft"), { type: "view", yaw: -10, pitch: 0 });
  assert.deepEqual(key("ArrowRight"), { type: "view", yaw: 10, pitch: 0 });
  assert.equal(key("x"), null);
  assert.equal(keyAction({ key: "d", shiftKey: false, ctrlKey: true, metaKey: false, altKey: false, repeat: false }), null);
  assert.equal(keyAction({ key: "d", shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, repeat: true }), null);
});

test("drag changes only the view and pitch is clamped", () => {
  assert.deepEqual(dragView({ yaw: -35, pitch: -25 }, 20, 0), { yaw: -25, pitch: -25 });
  assert.deepEqual(dragView({ yaw: 0, pitch: 0 }, 0, 40), { yaw: 0, pitch: -20 });
  assert.equal(clampPitch(400), 89);
  assert.equal(clampPitch(-400), -89);
});

test("both languages translate every string", () => {
  assert.deepEqual(Object.keys(strings.it).sort(), Object.keys(strings.en).sort());
  for (const locale of [strings.it, strings.en]) for (const v of Object.values(locale)) assert.ok(String(v).length > 0);
});
