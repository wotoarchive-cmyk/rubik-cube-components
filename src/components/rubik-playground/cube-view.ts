// CSS 3D rendering. It draws whatever it is told; it holds no cube state.
import type { Cube, Move } from "./cube-model.ts";
import { FACELETS, LAYERS, cssRotation, type Vec } from "./geometry.ts";
import type { View } from "./input.ts";

/** How to orient a sticker plane (which faces +z by default) towards a normal. */
const orient = ([x, y]: Vec, z: number) =>
  x ? `rotateY(${90 * x}deg)` : y ? `rotateX(${-90 * y}deg)` : z < 0 ? "rotateY(180deg)" : "";

const place = ([x, y, z]: Vec) =>
  `translate3d(calc(var(--size) * ${x}), calc(var(--size) * ${y}), calc(var(--size) * ${z}))`;

export class CubeView {
  private readonly root: HTMLElement;
  private readonly cubies: { el: HTMLElement; pos: Vec }[] = [];
  private readonly stickers: HTMLElement[] = [];

  constructor(root: HTMLElement) {
    this.root = root;
    const byPosition = new Map<string, HTMLElement>();
    for (const x of [-1, 0, 1]) {
      for (const y of [-1, 0, 1]) {
        for (const z of [-1, 0, 1]) {
          const pos: Vec = [x, y, z];
          const el = document.createElement("div");
          el.className = "cubie";
          el.style.transform = place(pos);
          // Dark inner faces so a turning layer never shows holes.
          for (const n of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as Vec[]) {
            const face = document.createElement("div");
            face.className = "face";
            face.style.transform = `${orient(n, n[2])} translateZ(calc(var(--size) / 2))`;
            face.dataset.normal = String(n);
            el.append(face);
          }
          byPosition.set(String(pos), el);
          this.cubies.push({ el, pos });
          root.append(el);
        }
      }
    }
    for (const { pos, normal } of FACELETS) {
      const sticker = document.createElement("i");
      byPosition.get(String(pos))!.querySelector(`[data-normal="${normal}"]`)!.append(sticker);
      this.stickers.push(sticker);
    }
  }

  paint(cube: Cube) {
    cube.forEach((face, i) => (this.stickers[i].dataset.face = face));
  }

  turn(current: { move: Move; progress: number } | null) {
    const layer = current && LAYERS[current.move.face];
    const rotation = current && cssRotation(current.move);
    for (const { el, pos } of this.cubies) {
      const spin =
        current && layer && rotation && pos[layer.axis] === layer.layer
          ? `${rotation.fn}(${rotation.degrees * current.progress}deg) `
          : "";
      el.style.transform = spin + place(pos);
    }
  }

  look({ yaw, pitch }: View) {
    this.root.style.transform = `rotateX(${pitch}deg) rotateY(${yaw}deg)`;
  }
}
