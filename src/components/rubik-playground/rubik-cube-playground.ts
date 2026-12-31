// <rubik-cube-playground locale="it|en" aria-label="…">
// Wires the session (truth) to the animator and view (picture) and to the inputs.
import { Animator, TURN_MS } from "./animator.ts";
import { applyMove,format, isSolved, solvedCube, type Cube, type Face, type Move } from "./cube-model.ts";
import { CubeView } from "./cube-view.ts";
import { strings, toLocale, type Key } from "./i18n.ts";
import { dragView, keyAction, clampPitch, type View } from "./input.ts";
import { Session } from "./session.ts";
import { styles } from "./styles.ts";

const HOME: View = { yaw: -35, pitch: -28 };
const BUTTON_ORDER: Face[] = ["U", "D", "L", "R", "F", "B"];
const KEY_LEGEND: [string, Face][] = [["W", "U"], ["S", "D"], ["A", "L"], ["D", "R"], ["Q", "F"], ["E", "B"]];

const TEMPLATE = `
<style>${styles}</style>
<div class="root" role="group">
  <h2 data-text="title"></h2>
  <div class="stage" tabindex="0" role="group"><div class="cube"></div></div>
  <p class="status" role="status"></p>
  <p class="sequence"></p>
  <div class="row faces" role="group">
    ${BUTTON_ORDER.map((f) => `<button type="button" data-face="${f}">${f}</button>`).join("")}
    <button type="button" data-action="inverse" aria-pressed="false" data-text="inverse"></button>
  </div>
  <div class="row">
    ${["scramble", "undo", "reset", "solve", "view"].map((a) => `<button type="button" data-action="${a}" data-text="${a}"></button>`).join("")}
  </div>
  <div class="legend">
    <p data-text="keysTitle"></p>
    <ul>
      ${KEY_LEGEND.map(([k, f]) => `<li><kbd>${k}</kbd><span><b>${f}</b> <span data-text="${f}"></span></span></li>`).join("")}
    </ul>
    <p><kbd data-text="shift"></kbd> + <span data-text="keyShift"></span></p>
    <p><kbd>← ↑ ↓ →</kbd> <span data-text="keyArrows"></span></p>
  </div>
</div>`;

class RubikCubePlayground extends HTMLElement {
  static observedAttributes = ["locale", "aria-label"];

  readonly session = new Session();
  readonly animator = new Animator(solvedCube(), TURN_MS);
  view: View = { ...HOME };

  private renderer!: CubeView;
  private listeners: AbortController | null = null;
  private frame = 0;
  private last = 0;
  private inverse = false;
  private drag: { id: number; x: number; y: number } | null = null;

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML = TEMPLATE;
      this.renderer = new CubeView(this.$(".cube"));
    }
    this.listeners?.abort();
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const stage = this.$(".stage");

    this.shadowRoot!.addEventListener("click", (e) => this.onClick(e as MouseEvent), { signal });
    this.addEventListener("keydown", (e) => this.onKey(e), { signal });
    stage.addEventListener("pointerdown", (e) => this.onPointerDown(e), { signal });
    stage.addEventListener("pointermove", (e) => this.onPointerMove(e), { signal });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
      stage.addEventListener(type, (e) => this.onPointerEnd(e), { signal });
    }

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotion = () => {
      this.animator.duration = motion.matches ? 0 : TURN_MS;
      if (motion.matches) this.animator.flush(this.session.cube);
      this.draw();
    };
    motion.addEventListener("change", applyMotion, { signal });
    applyMotion();
    this.texts();
  }

  disconnectedCallback() {
    this.listeners?.abort();
    this.listeners = null;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.drag = null;
    this.animator.flush(this.session.cube);
  }

  attributeChangedCallback() {
    if (this.shadowRoot) this.texts();
  }

  private $<T extends HTMLElement = HTMLElement>(selector: string) {
    return this.shadowRoot!.querySelector<T>(selector)!;
  }

  private t(key: Key) {
    return strings[toLocale(this.getAttribute("locale"))][key];
  }

  private texts() {
    this.shadowRoot!.querySelectorAll<HTMLElement>("[data-text]").forEach((el) => (el.textContent = this.t(el.dataset.text as Key)));
    const root = this.$(".root");
    root.lang = toLocale(this.getAttribute("locale"));
    root.setAttribute("aria-label", this.getAttribute("aria-label") ?? this.t("label"));
    this.$(".stage").setAttribute("aria-label", this.t("stage"));
    this.$(".faces").setAttribute("aria-label", this.t("faces"));
    const inverse = this.$("[data-action=inverse]");
    inverse.setAttribute("aria-pressed", String(this.inverse));
    this.shadowRoot!.querySelectorAll<HTMLElement>("[data-face]:is(button)").forEach((button) => {
      const face = button.dataset.face as Face;
      button.textContent = face + (this.inverse ? "′" : "");
      button.setAttribute("aria-label", `${this.t("turn")} ${this.t(face)} ${this.t(this.inverse ? "counter" : "clockwise")}`);
    });
    this.report();
  }

  /** Status reflects the logical cube, never the animation. */
  private report() {
    const { session } = this;
    const state = this.t(isSolved(session.cube) ? "solved" : "unsolved");
    this.$(".status").textContent = `${this.t("moves")}: ${session.manualCount} · ${state}`;
    this.$(".sequence").textContent = session.scrambleSequence.length
      ? `${this.t("sequence")}: ${session.scrambleSequence.map(format).join(" ")}`
      : "";
    const focused = this.shadowRoot!.activeElement as HTMLButtonElement | null;
    this.$<HTMLButtonElement>("[data-action=undo]").disabled = session.history.length === 0;
    this.$<HTMLButtonElement>("[data-action=solve]").disabled = session.history.length === 0;
    // A button that disables itself would drop focus, and with it the keyboard controls.
    if (focused?.disabled) this.$(".stage").focus({ preventScroll: true });
  }

  private draw() {
    this.renderer.paint(this.animator.shown);
    this.renderer.turn(this.animator.current);
    this.renderer.look(this.view);
  }

  private run() {
    this.draw();
    if (this.frame || !this.animator.busy || !this.isConnected) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.animator.tick(now - this.last);
      this.last = now;
      this.draw();
      this.frame = this.animator.busy ? requestAnimationFrame(loop) : 0;
    };
    this.frame = requestAnimationFrame(loop);
  }

  private turnFace(move: Move) {
    this.session.move(move);
    this.animator.push(move, this.session.cube);
    this.changed();
  }

  /** Queues the pictures of several moves already applied to the session. */
  private replay(from: Cube, moves: Move[]) {
    let cube = from;
    for (const move of moves) this.animator.push(move, (cube = applyMove(cube, move)));
  }

  private changed() {
    this.report();
    this.run();
  }

  private onClick(e: MouseEvent) {
    const button = (e.target as Element).closest("button");
    if (!button) return;
    const face = button.dataset.face as Face | undefined;
    if (face) return this.turnFace({ face, turns: e.shiftKey !== this.inverse ? -1 : 1 });

    const { session, animator } = this;
    switch (button.dataset.action) {
      case "inverse":
        this.inverse = !this.inverse;
        this.texts();
        return;
      case "scramble": {
        const moves = session.scramble();
        animator.flush(solvedCube());
        this.replay(solvedCube(), moves);
        break;
      }
      case "solve": {
        const from = session.cube;
        this.replay(from, session.solve());
        break;
      }
      case "undo": {
        const back = session.undo();
        if (back) animator.push(back, session.cube);
        break;
      }
      case "reset":
        session.reset();
        animator.flush(session.cube);
        break;
      case "view":
        this.view = { ...HOME };
        break;
    }
    this.changed();
  }

  private onKey(e: KeyboardEvent) {
    const origin = e.composedPath()[0];
    // Editability is not inherited across the shadow boundary, so ask the host too.
    if (this.isContentEditable) return;
    if (origin instanceof HTMLElement && (origin.isContentEditable || origin.matches("input, textarea, select"))) return;
    const action = keyAction(e);
    if (!action) return;
    e.preventDefault();
    if (action.type === "move") return this.turnFace(action.move);
    this.view = { yaw: this.view.yaw + action.yaw, pitch: clampPitch(this.view.pitch + action.pitch) };
    this.draw();
  }

  private onPointerDown(e: PointerEvent) {
    if (this.drag || !e.isPrimary || e.button !== 0) return;
    const stage = e.currentTarget as HTMLElement;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("dragging");
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }

  private onPointerMove(e: PointerEvent) {
    if (e.pointerId !== this.drag?.id) return;
    this.view = dragView(this.view, e.clientX - this.drag.x, e.clientY - this.drag.y);
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    this.draw();
  }

  private onPointerEnd(e: PointerEvent) {
    if (e.pointerId !== this.drag?.id) return;
    this.drag = null;
    (e.currentTarget as HTMLElement).classList.remove("dragging");
  }
}

if (!customElements.get("rubik-cube-playground")) customElements.define("rubik-cube-playground", RubikCubePlayground);
