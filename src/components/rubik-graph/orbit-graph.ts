// SVG view of the 9 circles and 54 nodes. Nodes follow stickers through a move.
import type { Move, Sticker } from "./graph-engine.ts";
import { CIRCLES, circleOf, pointDuring, nodeXY } from "./graph-layout.ts";

const NS = "http://www.w3.org/2000/svg";

function circle(parent: SVGElement, cx: number, cy: number, r: number, className: string) {
  const el = document.createElementNS(NS, "circle");
  el.setAttribute("cx", String(cx));
  el.setAttribute("cy", String(cy));
  el.setAttribute("r", String(r));
  el.setAttribute("class", className);
  parent.append(el);
  return el;
}

export class OrbitGraph {
  private rings: SVGCircleElement[];
  private nodes: SVGCircleElement[];
  private state: Sticker[] = [];

  constructor(svg: SVGSVGElement) {
    this.rings = CIRCLES.map((c) => circle(svg, c.center[0], c.center[1], c.r, "rg-ring"));
    this.nodes = Array.from({ length: 54 }, () => circle(svg, 0, 0, 12, "rg-node"));
  }

  paint(state: Sticker[]) {
    this.state = state;
    state.forEach((s, i) => (this.nodes[i].dataset.color = s.color));
  }

  turn(move: Move | null, progress: number) {
    const active = move ? circleOf(move) : -1;
    this.rings.forEach((ring, i) => ring.classList.toggle("is-active", i === active));
    this.state.forEach((s, i) => {
      const [x, y] = move && progress > 0 ? pointDuring(s, move, progress) : nodeXY(s.pos, s.normal);
      this.nodes[i].setAttribute("cx", x.toFixed(2));
      this.nodes[i].setAttribute("cy", y.toFixed(2));
    });
  }
}
