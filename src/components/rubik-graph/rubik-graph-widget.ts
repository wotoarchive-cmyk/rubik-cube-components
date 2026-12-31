// <rubik-graph-widget>: one clock drives counter, cube, graph and controls.
import { CubeStage } from "./cube-stage.ts";
import { buildSequence, type Step } from "./graph-engine.ts";
import { OrbitGraph } from "./orbit-graph.ts";
import { Playback } from "./playback.ts";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

class RubikGraphWidget extends HTMLElement {
  private sequence: Step[] = [];
  private playback!: Playback;
  private cube!: CubeStage;
  private graph!: OrbitGraph;
  private shown = -1;
  private visible = false;
  private frame = 0;
  private last = 0;
  private observer?: IntersectionObserver;

  connectedCallback() {
    if (!this.playback) this.setUp();
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.run();
    }, { threshold: 0.2 });
    this.observer.observe(this.querySelector(".rg-stage")!);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private $<T extends Element = HTMLElement>(selector: string) {
    return this.querySelector<T>(selector)!;
  }

  private setUp() {
    this.sequence = buildSequence();
    this.playback = new Playback(this.sequence.length - 1);
    this.cube = new CubeStage(this.$("[data-cube]"));
    this.graph = new OrbitGraph(this.$<SVGSVGElement>("[data-graph]"));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) this.playback.play();

    const on = (selector: string, action: () => void) =>
      this.$(selector).addEventListener("click", () => {
        action();
        this.render();
        this.run();
      });
    on("[data-toggle]", () => (this.playback.playing ? this.playback.pause() : this.playback.play()));
    on("[data-prev]", () => this.playback.stepBack());
    on("[data-next]", () => this.playback.stepForward());
    on("[data-superflip]", () => this.playback.seek(0));
    on("[data-solved]", () => this.playback.seek((this.sequence.length - 1) / 2));

    const slider = this.$<HTMLInputElement>("[data-slider]");
    slider.max = String(this.sequence.length - 1);
    slider.addEventListener("input", () => {
      this.playback.seek(Number(slider.value));
      this.render();
    });

    this.render();
  }

  /** Runs frames only while there is something to animate and it is on screen. */
  private run() {
    if (this.frame || !this.visible || !this.playback.busy) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.playback.tick(now - this.last);
      this.last = now;
      this.render();
      this.frame = this.visible && this.playback.busy ? requestAnimationFrame(loop) : 0;
    };
    this.frame = requestAnimationFrame(loop);
  }

  private render() {
    const { index, progress, playing } = this.playback;
    const step = this.sequence[index];
    if (index !== this.shown) {
      this.shown = index;
      this.cube.paint(step.state);
      this.graph.paint(step.state);
      this.$("[data-counter]").textContent = String(step.movesFromSolved);
      this.$<HTMLInputElement>("[data-slider]").value = String(index);
    }
    this.cube.turn(step.move, ease(progress));
    this.graph.turn(step.move, ease(progress));

    const toggle = this.$("[data-toggle]");
    const label = playing ? this.dataset.pause! : this.dataset.play!;
    if (toggle.getAttribute("aria-label") !== label) {
      toggle.setAttribute("aria-label", label);
      toggle.textContent = playing ? "❚❚" : "▶";
    }
  }
}

if (!customElements.get("rubik-graph-widget")) customElements.define("rubik-graph-widget", RubikGraphWidget);
