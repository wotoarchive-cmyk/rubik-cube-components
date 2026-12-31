# Rubik Graph Widget Implementation Plan

**Goal:** demo Astro con widget cubo + grafo + controlli, it/en.
**Architecture:** motore puro (`graph-engine.ts`) con stato a 54 sticker; layout puro del grafo e orologio puro (`playback.ts`); viste DOM (cubo CSS 3D, grafo SVG); un Web Component coordina.
**Tech Stack:** Astro, TypeScript, `node --test`.
**Spec:** `docs/superpowers/specs/2026-12-27-rubik-graph-design.md`

## Global Constraints
- Nessuna libreria runtime oltre ad Astro; componente senza Tailwind.
- 0,5 s per mossa; 20 → 0 → 20 in ciclo.

## Review Focus
- Slider o "avanti" durante un'animazione: cubo e grafo mostrano il nuovo indice.
- Fine ciclo (indice 40 → 0): stesso stato, nessun salto.
- Scheda in background o widget fuori schermo: niente mosse accumulate.
- `prefers-reduced-motion`: nessun autoplay, i passi restano usabili.
- Due widget nella stessa pagina: indipendenti (nessun id globale).

## Task 1: progetto e motore
Files: `package.json`, `tsconfig.json`, `astro.config.mjs`, `src/components/rubik-graph/graph-engine.ts`, `test/graph-engine.test.ts`.
Produces: `Sticker {pos, normal, color}`, `Move {face, turns}`, `parseMoves`, `solved()`, `apply`, `inMove`, `SUPERFLIP`, `buildSequence(): Step[]` (41 stati).
Test: 4 quarti = identità; una mossa sposta 20 sticker; il superflip lascia angoli e centri e inverte 12 spigoli; due volte risolve; contatore 20..0..20.

## Task 2: geometria del grafo e orologio
Files: `graph-layout.ts`, `playback.ts`, `test/graph-layout.test.ts`, `test/playback.test.ts`.
Produces: `CIRCLES` (9), `nodeXY(pos, normal)`, `circleOf(move)`, `pointDuring(sticker, move, t)`, `Playback`.
Test: 54 punti distinti su due cerchi ciascuno; i 12 sticker laterali restano sul cerchio attivo; arrivo coincide con lo stato dopo la mossa; seek annulla l'animazione; dt enorme non accumula; ciclo 40 → 0.

## Task 3: viste, controlli, pagine
Files: `cube-stage.ts`, `orbit-graph.ts`, `rubik-graph-widget.ts`, `RubikGraphWidget.astro`, `strings.ts`, `src/pages/{index,it/index,en/index}.astro`, `README.md`.
Verifica: `npm test`, `npm run build`, controllo nel browser (desktop e mobile, console pulita).
