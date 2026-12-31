// Pure mapping from keys and drags to actions.
import type { Face, Move } from "./cube-model.ts";

export interface View { yaw: number; pitch: number }
export type Action = { type: "move"; move: Move } | { type: "view"; yaw: number; pitch: number };

export const KEY_STEP = 10;
const DRAG_DEGREES_PER_PIXEL = 0.5;
const MOVE_KEYS: Record<string, Face> = { w: "U", s: "D", a: "L", d: "R", q: "F", e: "B" };
const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
};

export function keyAction(e: Pick<KeyboardEvent, "key" | "shiftKey" | "ctrlKey" | "metaKey" | "altKey" | "repeat">): Action | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const arrow = ARROWS[e.key];
  if (arrow) return { type: "view", yaw: arrow[0], pitch: arrow[1] };
  const face = MOVE_KEYS[e.key.toLowerCase()];
  // Holding a letter must not fire a burst of turns.
  if (!face || e.repeat) return null;
  return { type: "move", move: { face, turns: e.shiftKey ? -1 : 1 } };
}

export const clampPitch = (pitch: number) => Math.max(-89, Math.min(89, pitch));

/** Horizontal drag turns (yaw), vertical drag tilts (pitch). The cube state is untouched. */
export const dragView = (view: View, dx: number, dy: number): View => ({
  yaw: view.yaw + dx * DRAG_DEGREES_PER_PIXEL,
  pitch: clampPitch(view.pitch - dy * DRAG_DEGREES_PER_PIXEL),
});
