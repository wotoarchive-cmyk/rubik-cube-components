import { test } from "node:test";
import assert from "node:assert/strict";
import { MOVE_MS, Playback } from "../src/components/rubik-graph/playback.ts";

const advance = (p: Playback, ms: number) => { for (let t = 0; t < ms; t += 50) p.tick(50); };

test("one move every 500 ms while playing", () => {
  const p = new Playback(40);
  p.play();
  advance(p, MOVE_MS * 3);
  assert.equal(p.index, 3);
});

test("paused: nothing moves", () => {
  const p = new Playback(40);
  advance(p, 2000);
  assert.deepEqual([p.index, p.progress], [0, 0]);
});

test("loops from the last state back to the first", () => {
  const p = new Playback(40);
  p.seek(39);
  p.play();
  advance(p, MOVE_MS);
  assert.equal(p.index, 0);
});

test("a huge gap (background tab) does not skip moves", () => {
  const p = new Playback(40);
  p.play();
  p.tick(60_000);
  assert.equal(p.index, 0);
});

test("seek cancels a running animation and pauses", () => {
  const p = new Playback(40);
  p.play();
  advance(p, 200);
  p.seek(12);
  assert.deepEqual([p.index, p.progress, p.playing], [12, 0, false]);
});

test("single steps animate one move, both directions, then stop", () => {
  const p = new Playback(40);
  p.stepForward();
  p.tick(50);
  assert.ok(p.progress > 0 && p.index === 0);
  advance(p, 1000);
  assert.deepEqual([p.index, p.progress], [1, 0]);
  p.stepBack();
  p.tick(50);
  assert.ok(p.index === 0 && p.progress > 0 && p.progress < 1);
  advance(p, 1000);
  assert.deepEqual([p.index, p.progress], [0, 0]);
});

test("step back from the first state wraps to the end of the loop", () => {
  const p = new Playback(40);
  p.stepBack();
  advance(p, 1000);
  assert.equal(p.index, 39);
});
