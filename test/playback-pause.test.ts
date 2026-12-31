// Regression: pausing during the hold after a turn left the counter one move behind the cube.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Playback } from "../src/components/rubik-graph/playback.ts";

const advance = (p: Playback, ms: number) => { for (let t = 0; t < ms; t += 20) p.tick(20); };

for (const at of [100, 380, 440, 480]) {
  test(`pause at ${at} ms settles on the move that is on screen`, () => {
    const p = new Playback(40);
    p.play();
    advance(p, at);
    p.pause();
    advance(p, 2000);
    assert.deepEqual([p.index, p.progress, p.busy], [1, 0, false]);
  });
}
