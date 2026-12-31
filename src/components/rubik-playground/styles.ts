/** Lives in the shadow root: nothing leaks in or out. Theme it with the --rp-* properties. */
export const styles = `
:host {
  display: block;
  container-type: inline-size;
  max-width: 36rem;
  margin-inline: auto;
}
.root {
  box-sizing: border-box;
  padding: 1.25rem 1rem;
  border-radius: 1rem;
  background: var(--rp-bg, #f5f6ef);
  color: var(--rp-ink, #151a2e);
  font: 1rem/1.5 var(--rp-font, Inter, system-ui, sans-serif);
  text-align: center;
}
h2 { margin: 0; font-size: 1.5rem; line-height: 1.2; }
.stage {
  --size: min(15cqi, 4.5rem);
  display: grid;
  place-items: center;
  height: calc(var(--size) * 5.6);
  perspective: calc(var(--size) * 22);
  touch-action: none;
  user-select: none;
  cursor: grab;
  border-radius: 0.75rem;
  overflow: hidden;
}
.stage.dragging { cursor: grabbing; }
.cube { position: relative; width: 0; height: 0; transform-style: preserve-3d; }
.cubie { position: absolute; transform-style: preserve-3d; }
.face {
  position: absolute;
  width: var(--size);
  height: var(--size);
  margin: calc(var(--size) / -2) 0 0 calc(var(--size) / -2);
  box-sizing: border-box;
  padding: calc(var(--size) * 0.06);
  background: #111936;
  backface-visibility: hidden;
}
i { display: block; width: 100%; height: 100%; border-radius: 16%; }
i[data-face="U"] { background: #f5c93a; }
i[data-face="D"] { background: #ffffff; }
i[data-face="R"] { background: #cf3529; }
i[data-face="L"] { background: #ec8128; }
i[data-face="F"] { background: #2f66b8; }
i[data-face="B"] { background: #2c9257; }
.status { margin: 0.5rem 0; font-weight: 600; }
.sequence { margin: 0 0 0.75rem; min-height: 1.5em; font-family: var(--rp-font-mono, "IBM Plex Mono", ui-monospace, monospace); font-size: 0.85rem; overflow-wrap: anywhere; }
.row { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; margin-bottom: 0.75rem; }
button {
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0 0.8rem;
  border: 1px solid color-mix(in srgb, var(--rp-ink, #151a2e) 55%, transparent);
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;
  touch-action: manipulation;
}
button[aria-pressed="true"] { background: var(--rp-ink, #151a2e); color: var(--rp-bg, #f5f6ef); }
button:disabled { opacity: 0.45; cursor: default; }
button:focus-visible, .stage:focus-visible { outline: 3px solid var(--rp-focus, #2a5ea8); outline-offset: 2px; }
.legend { font-size: 0.85rem; }
.legend p { margin: 0.4rem 0 0; }
.legend ul { display: grid; grid-template-columns: repeat(2, max-content); justify-content: center; gap: 0.35rem 1.5rem; margin: 0.5rem 0; padding: 0; list-style: none; text-align: left; }
.legend li { display: flex; align-items: center; gap: 0.5rem; }
kbd { display: inline-block; min-width: 1.6em; padding: 0 0.35em; border: 1px solid currentColor; border-bottom-width: 3px; border-radius: 0.3rem; font-family: var(--rp-font-mono, "IBM Plex Mono", ui-monospace, monospace); font-weight: 600; text-align: center; }
`;
