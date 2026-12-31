# Rubik graph widget: design (breve, approvato in chat)

## Scopo
Demo Astro in questa cartella con un componente da copiare in un sito Astro (it/en): cubo 3D, contatore e grafo sincronizzati, più spiegazione. Riferimento visivo: `document_5875004091100307685.mp4` (20 s, 720x900).

## Obiettivi
- Superflip in 20 mosse: contatore 20 → 0, poi le stesse 20 mosse 0 → 20, in ciclo, circa 0,5 s per mossa.
- Cubo che ruota il singolo strato; grafo con 9 cerchi e 54 nodi, cerchio attivo evidenziato, nodi che scorrono.
- Play/pausa, passo avanti/indietro, slider, preset Superflip / Risolto.
- Si avvia solo quando è visibile; fermo se `prefers-reduced-motion`.
- Testi it/en scritti con parole nostre, con credito a thecosmosarcive.

## Non obiettivi
Risolutore, mosse inserite dall'utente, modifiche a Worker/API, ricalco del testo della didascalia.

## Approcci
1. CSS 3D, 27 cubetti, nessuna libreria (scelto).
2. Three.js: più realistico, molto più pesante.
3. Incorporare il video: non interattivo e non nostro.

## Struttura
`src/components/rubik-graph/` autonomo (CSS proprio, senza Tailwind, font ereditabili via variabili CSS). Un motore TypeScript puro e testato calcola stati e mosse; le viste lo leggono soltanto.

## Scelte lasciate a chi costruisce
Raggi e centri dei cerchi, colori, easing, dettagli dei controlli.
