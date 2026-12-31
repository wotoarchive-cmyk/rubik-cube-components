// CSS 3D cube: 27 cubies; only the turning layer gets an extra rotation.
import { FACES, axisAngle, solved, type Move, type Sticker, type Vec } from "./graph-engine.ts";

const key = (pos: Vec, normal: Vec) => `${pos}|${normal}`;

/** CSS y points down, which flips the sense of rotations about x and z. */
const CSS_AXES = [["rotateX", -1], ["rotateY", 1], ["rotateZ", -1]] as const;

const FACE_CSS: Record<string, string> = {
  U: "rotateX(90deg)",
  D: "rotateX(-90deg)",
  R: "rotateY(90deg)",
  L: "rotateY(-90deg)",
  F: "",
  B: "rotateY(180deg)",
};

export class CubeStage {
  private cubies: { el: HTMLElement; pos: Vec }[] = [];
  private stickers = new Map<string, HTMLElement>();

  constructor(host: HTMLElement) {
    const cube = document.createElement("div");
    cube.className = "rg-cube";
    const real = new Set(solved().map((s) => key(s.pos, s.normal)));
    for (const x of [-1, 0, 1]) {
      for (const y of [-1, 0, 1]) {
        for (const z of [-1, 0, 1]) {
          const pos: Vec = [x, y, z];
          const el = document.createElement("div");
          el.className = "rg-cubie";
          for (const [name, { normal }] of Object.entries(FACES)) {
            const face = document.createElement("div");
            face.className = "rg-face";
            face.style.transform = `${FACE_CSS[name]} translateZ(calc(var(--rg-cubie) / 2))`;
            if (real.has(key(pos, normal))) {
              const sticker = document.createElement("i");
              face.append(sticker);
              this.stickers.set(key(pos, normal), sticker);
            }
            el.append(face);
          }
          cube.append(el);
          this.cubies.push({ el, pos });
        }
      }
    }
    host.append(cube);
    this.turn(null, 0);
  }

  paint(state: Sticker[]) {
    for (const s of state) this.stickers.get(key(s.pos, s.normal))!.dataset.color = s.color;
  }

  turn(move: Move | null, progress: number) {
    const face = move && FACES[move.face];
    for (const { el, pos } of this.cubies) {
      let spin = "";
      if (move && face && pos[face.axis] === face.sign) {
        const [fn, flip] = CSS_AXES[face.axis];
        spin = `${fn}(${axisAngle(move) * flip * progress}deg) `;
      }
      const [x, y, z] = pos;
      el.style.transform = `${spin}translate3d(calc(var(--rg-cubie) * ${x}), calc(var(--rg-cubie) * ${-y}), calc(var(--rg-cubie) * ${z}))`;
    }
  }
}
