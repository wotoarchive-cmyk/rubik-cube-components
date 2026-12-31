# Audit di rubik-graph e consegna di rubik-playground (27/12/2026)

## A. Audit di rubik-graph

### Stato iniziale
- Git non inizializzato: `status`, `branch` e `diff` non disponibili. Al loro posto, impronta SHA-256 dei 24 file esistenti (esclusi `node_modules`, `dist`, `.astro`), confrontata a fine lavoro.
- `npm test`: 18/18. `npm run build`: riuscita, 3 pagine.
- TypeScript: nessun controllo possibile all'inizio (né `typescript` né `@astrojs/check` installati); eseguito a fine lavoro, con download autorizzato, sul codice finale. Non esiste quindi un risultato iniziale da confrontare.
- Sul progetto così com'è, `astro check` darebbe 14 errori, tutti nei file di test, per la sola mancanza di `@types/node`; in `src/` nessuno.

### Bug confermati
| # | Bug | Gravità | Esito |
|---|---|---|---|
| 1 | Pausa durante la sosta di 120 ms dopo una rotazione: cubo e grafo mostrano la mossa, contatore e indice restano indietro di uno | critica (dato mostrato errato) | **corretto** |
| 2 | Con «riduci movimento» il passo avanti/indietro resta animato | non critica | non corretto |
| 3 | «Riduci movimento» attivato durante la riproduzione non la ferma (letto solo al caricamento) | non critica (c'è la pausa) | non corretto |
| 4 | «Play» con lo slider al massimo (40) salta l'animazione della prima mossa | non critica | non corretto |
| 5 | Due clic rapidi su «avanti» avanzano di una sola mossa | non critica | non corretto |
| 6 | La parte `12! · 2^10` della formula ha contrasto 4,23:1 (sotto 4,5:1 per testo piccolo) | non critica | non corretto |

### Correzione applicata
`src/components/rubik-graph/playback.ts`, metodo `pause()`: tolta la condizione `this.progress < 1`. Test di regressione: `test/playback-pause.test.ts` (falliva in 3 casi su 4 prima della correzione).

### Matematica
Verificata contro un'implementazione indipendente (tabelle di permutazione sui 54 adesivi, `rubik-playground`): 500 sequenze casuali fino a 60 mosse più i 41 stati e i 41 contatori della dimostrazione, 582 controlli, 0 differenze. Che il superflip richieda almeno 20 mosse è un risultato pubblicato (Reid, 1995): qui non è stato ricalcolato.

### Problemi potenziali non riprodotti
- Il componente non usa Shadow DOM: stili globali del sito (`h2`, `button`, `p`) possono alterarlo.
- Il bordo dei pulsanti (inchiostro al 30%) è probabilmente sotto il 3:1 per i contorni; non misurato.
- Le informazioni del grafo passano solo dal colore; lo slider non ha `aria-valuetext`.
- Se l'elemento venisse creato via JavaScript senza i figli, `connectedCallback` andrebbe in errore.

## B. rubik-playground

### Architettura (`src/components/rubik-playground/`)
| File | Ruolo |
|---|---|
| `cube-model.ts` | tipi, 54 facelet, permutazioni, notazione, inverse |
| `session.ts` | stato, cronologia, scramble, undo, solve, reset |
| `geometry.ts` | posizione 3D dei facelet e angoli CSS |
| `animator.ts` | coda visiva, separata dallo stato logico |
| `input.ts` | tasti e trascinamento |
| `cube-view.ts` | cubo CSS 3D |
| `rubik-cube-playground.ts` | Web Component (Shadow DOM) |
| `i18n.ts`, `styles.ts`, `RubikCubePlayground.astro` | testi, stili, integrazione |

### Modello
Numerazione Kociemba: U 0–8, R 9–17, F 18–26, D 27–35, L 36–44, B 45–53. Ogni faccia si legge per righe guardandola dall'esterno. Una mossa è oraria guardando la faccia. Geometria in coordinate CSS (x destra, y in basso, z verso chi guarda). Colori: U giallo, D bianco, F blu, B verde, R rosso, L arancione.

### Cronologia e funzioni
- Il cubo è sempre «risolto + cronologia»: nessun solver.
- **Mescola:** riparte da risolto, 20 mosse casuali senza ripetizioni della stessa faccia né schemi tipo `R L R`; la sequenza resta mostrata.
- **Annulla:** toglie l'ultima mossa, anche di scramble quando non ci sono più mosse manuali.
- **Risolvi (inverti):** applica l'inverso di tutta la cronologia, cioè prima le mosse manuali e poi lo scramble. Senza mosse manuali coincide con lo scramble invertito. Poi la sessione è vuota (non annullabile).
- **Azzera:** cubo risolto, cronologia e scramble cancellati.
- «Risolto» è calcolato dallo stato reale, non da un flag.

### Controlli
- Pulsanti `U D L R F B`; Maiusc + clic inverte; il pulsante «Senso inverso» serve a chi usa il touch.
- Tastiera, solo con il focus nel componente: W = U, S = D, A = L, D = R, Q = F, E = B, Maiusc inverte (si usa la lettera digitata). La legenda è visibile nel componente. Frecce: inclinazione e rotazione della vista, 10° per pressione.
- Ignorata in `input`, `textarea`, `select` e contenuti modificabili. Con Ctrl, Cmd o Alt non fa nulla; tenere premuta una lettera non ripete la mossa.
- Trascinamento (mouse, touch): orizzontale = yaw, verticale = pitch limitato a ±89°.

### Lingue e animazioni
`locale="it"` (predefinito) o `"en"`, modificabile a runtime; valori sconosciuti → italiano. Lo stato logico cambia subito; l'animazione lo insegue: 300 ms per mossa, `cubic-bezier(0.22, 1, 0.36, 1)`, una mossa alla volta e senza accelerare quando c'è coda. Con «riduci movimento» le mosse sono istantanee, anche se l'opzione cambia a pagina aperta.

### Bug trovati e corretti durante lo sviluppo
- WASD muoveva il cubo dentro un antenato `contenteditable` (la proprietà non attraversa lo Shadow DOM).
- «Risolvi» e «Annulla», disabilitandosi, facevano perdere il focus e quindi la tastiera.

## C. File
1. **In `rubik-graph`:** `playback.ts` (una condizione e un commento).
2. **Nuovi in `rubik-playground`:** i 10 file della tabella sopra.
3. **Altri, nuovi:**
   - `src/pages/it/playground.astro`, `src/pages/en/playground.astro`: pagine per usare il componente e provare le View Transitions.
   - `test/playground-model.test.ts`, `playground-session.test.ts`, `playground-ui.test.ts`, `playback-pause.test.ts`: in `test/` perché `npm test` cerca lì.
4. **Documentazione:** questo file. Design, piano e README esistenti non sono stati toccati.

`package.json`, `package-lock.json` e configurazioni invariati; nessuna dipendenza aggiunta. `dist/` è stato rigenerato dalle build.

## D. Risultati
| Test | Esito | Evidenza | Limiti |
|---|---|---|---|
| `npm test` | PASS 63/63 | inizio 18/18 | |
| `npm run build` | PASS | 5 pagine (inizio 3) | non controlla i tipi |
| Controllo TypeScript (`astro check`) | PASS 0 errori su 33 file | `@astrojs/check` 0.9.12 e TypeScript 6.0.3 in una copia temporanea; un errore introdotto apposta viene segnalato | senza `@types/node`: moduli `node:test` e `node:assert` dichiarati a mano nella copia |
| Confronto fra i due motori | PASS 582/582 | script temporaneo | |
| Pulsanti, Maiusc, `′` (mouse reale) | PASS | colori letti dalle trasformazioni 3D del DOM | |
| Mescola, Annulla, Azzera, Risolvi | PASS | idem | |
| 60 mosse nello stesso istante | PASS | DOM = modello | |
| WASD, frecce, focus, `preventDefault` | PASS | eventi di tastiera del browser | |
| Trascinamento mouse | PASS | yaw e pitch cambiano, cubo no | |
| Touch: trascinamento, annullamento, tocco | PASS | touch **emulato** | nessun dispositivo reale |
| Mobile 375 px | PASS | nessuno scorrimento orizzontale, pulsanti ≥ 44 px | emulato |
| Lingua e `aria-label` | PASS | | |
| Disconnessione e riconnessione | PASS | una pressione = una mossa | |
| View Transitions (playground e graph) | PASS | navigazione senza ricarica | solo Chromium |
| Reduced motion, playground | PASS | preferenza **emulata** | |
| Reduced motion, graph: passo singolo | FAIL | bug 2 | |
| Reduced motion, graph: cambio a runtime | FAIL | bug 3 | |
| Errori o avvisi in console | PASS | nessuno | |
| Safari, Firefox, screen reader | NOT RUN | non disponibili in automatico | |

Browser: Chromium headless già presente (cache di Playwright), guidato via DevTools Protocol; 70 prove su 72 superate. La build provata era una copia temporanea di `src/` identica al progetto, più due pagine per le View Transitions di `rubik-graph`. Lo script delle prove è temporaneo e non fa parte del progetto.

## E. Isolamento
Ispezione degli import: ciascun modulo importa solo file della propria cartella. Nessun riferimento incrociato a nomi, classi o variabili CSS. Il playground ha stili nello Shadow DOM; il grafo usa regole con prefisso `rubik-graph-widget`. Nessuno stato condiviso. L'unico cambiamento funzionale alla demo preesistente è la correzione del bug 1.

## F. Uso
```bash
npm run dev
```
Pagine: `/it/playground/`, `/en/playground/` (demo del grafo: `/it/`, `/en/`).

```astro
---
import RubikCubePlayground from "../../components/rubik-playground/RubikCubePlayground.astro";
---
<RubikCubePlayground locale="it" label="Cubo interattivo" />
```

Elemento: `<rubik-cube-playground>`; attributi `locale` (`it`, `en`) e `aria-label`. Tema: `--rp-bg`, `--rp-ink`, `--rp-font`, `--rp-font-mono`, `--rp-focus`. Per integrarlo basta copiare la cartella `rubik-playground`.

## Revisione UX (controlli e animazioni)
File modificati: `input.ts`, `animator.ts`, `rubik-cube-playground.ts`, `i18n.ts`, `styles.ts`; nuovo `test/playground-ux.test.ts`. `rubik-graph`, motore matematico e cronologia invariati.

Risultati: `npm test` 67/67; build riuscita; `astro check` 0 errori su 34 file (stessa copia temporanea e stessa riserva su `@types/node`); Chromium headless 91/93, le due fallite sono i bug 2 e 3 di `rubik-graph`. Durata misurata per una mossa: 300–316 ms; 5 mosse in coda 1516 ms, 8 mosse 2415 ms.

Problemi residui: la coda non ha limite (mescola + risolvi richiede circa 12 s; «Azzera» la interrompe); con questa curva circa 20° dei 90° avvengono nel primo fotogramma; «Mescola» e «Azzera» riportano il cubo a risolto senza transizione; una mezza rotazione (`U2`) dura 300 ms come un quarto; il contorno di focus del cubo sfiora il titolo.
