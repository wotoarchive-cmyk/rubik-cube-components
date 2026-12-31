# Rubik graph widget (demo)

```bash
npm install
npm run dev     # http://localhost:4321/it/ and /en/
npm test
npm run build
```

## Integrazione nel tuo sito Astro

1. Copia la cartella `src/components/rubik-graph/`.
2. Usa il componente:

```astro
---
import RubikGraphWidget from "../../components/rubik-graph/RubikGraphWidget.astro";
---
<RubikGraphWidget locale="it" />
```

- **Testi:** quelli di default sono in `strings.ts`. La prop `text` li sostituisce, per esempio con dati da `src/content/`.
- **Tema:** sovrascrivi `--rg-bg`, `--rg-ink`, `--rg-accent`, `--rg-font-ui`, `--rg-font-mono`, `--rg-font-prose`. Il componente non carica font: usa quelli già presenti nella pagina.
- **Dipendenze:** solo Astro. Niente Tailwind, niente librerie 3D, nessuna modifica a Worker o API.
- **View Transitions:** il Web Component si riattiva da solo quando viene reinserito nella pagina.

| File | Cosa fa |
| --- | --- |
| `graph-engine.ts` | stati del cubo e sequenza del superflip |
| `graph-layout.ts` | posizioni di cerchi e nodi |
| `playback.ts` | orologio, play/pausa, passi |
| `cube-stage.ts` | cubo CSS 3D |
| `orbit-graph.ts` | grafo SVG |
| `rubik-graph-widget.ts` | Web Component che li collega |

## Rubik Playground (cubo interattivo)

Demo: `/it/playground/` e `/en/playground/`. Per usarlo nel tuo sito copia la cartella `src/components/rubik-playground/`:

```astro
---
import RubikCubePlayground from "../../components/rubik-playground/RubikCubePlayground.astro";
---
<RubikCubePlayground locale="it" />
```

- **Tasti:** W S A D Q E muovono le facce U D L R F B, con Maiusc fanno la mossa inversa. Le frecce ruotano la visuale.
- **Tema:** `--rp-bg`, `--rp-ink`, `--rp-focus`, `--rp-font`, `--rp-font-mono`.
- **Dipendenze:** solo Astro. È indipendente da `rubik-graph`.

## Avvio su Windows

Serve Node.js 22.18 o successivo.

```bash
git clone https://github.com/wotoarchive-cmyk/rubik-cube-components.git
cd rubik-cube-components
npm ci
npm run dev
```
