# Giro 563 — gol-eroe-154 giudica lo 0-0 (ripresa del giro 396)

Ramo `sviluppo/giro563-gol-eroe-zero` da main (7.999.244, `afd8476`). Solo `tests/visual`. GAME_VERSION non toccata.

## Il difetto, misurato su main

- Il registro gol del motore `_S._golLog` nasce al primo gol (`src/14`, `case 'gol'`: `(S._golLog=S._golLog||[]).push(...)`).
- Su main `gol-eroe-154.mjs` (riga 74) legge ancora `const log = (M && M._S && M._S._golLog) || null;`: su uno 0-0 il
  registro non esiste, `log` vale `null` e la partita esce «misura non valida (dato mancante)», poi riprova una volta e
  ricade uguale. È il caso k7 verde del treno 45787013506 descritto dal giro 396.
- **Prova su main, condizione provocata (non attesa):** la sonda apre una partita vera e legge il registro appena il motore
  è vivo, a inizio gara: tabellone `[0,0]`, registro assente. Con la regola di main (lettura B) il risultato è
  `log: null` → **il difetto c'è ancora**.
- Ho provato anche a ritrovare lo 0-0 naturale di k7 col guardiano intero di main (`K=7 SOLO=verde`): oggi k7 finisce **1-0**
  (il rigore provocato al 90' passa al compagno e segna), quindi quella partita non è più un 0-0. Lo 0-0 in partita intera
  dipende dal seme: per questo la prova si fa provocando la condizione, non aspettandola.

## Cosa cambia

Dal commit `65768cf` del giro 396 ho ripreso **solo la regola**, non il resto del ramo (che è fermo alla 7.999.216):

1. `tests/visual/registro-gol-563.mjs` (nuovo): la regola unica, una funzione autosufficiente che gira nella pagina.
   Registro assente vale `[]` (nessun gol) **solo** se il motore è vivo e il suo tabellone dice 0 gol per entrambe le
   squadre; altrimenti resta `null` (dato mancante = non valida). `CPM_NO_G563=1` = regola di prima.
2. `tests/visual/gol-eroe-154.mjs`: legge il registro con quella funzione (import, non copia); la riga di ogni partita
   dichiara «registro gol assente col tabellone del motore a 0-0», e il riepilogo VERDE conta le partite 0-0 senza registro.
3. `tests/visual/sonda-563.mjs` (nuovo, `npm run gol-zero-563`, ~65 s): guardiano dello 0-0. Differenza dal giro 396: la
   sonda di allora provava una **copia** della regola; questa importa la stessa funzione del guardiano, e aggiunge il caso C
   (tabellone non a 0-0 senza registro → deve restare dato mancante: la regola non deve nascondere un dato perso).
4. Riga nella MAPPA (`ci-runner.mjs`, riga `src/14-`, accanto a `gol-eroe-154`) e script in `package.json`.

## Cosa NON cambia

Il gioco (`src/`, `CARRIER-MANAGER-AV.html`), le soglie di gol-eroe-154 (NMIN, PMIN, fascia 0,2-1,2), il campione fisso,
il braccio rosso `__CPM_NO_G154`. Nessun altro guardiano toccato.

## Esiti

| Controllo | Esito |
|---|---|
| `npm run gol-zero-563` (verde) | ✅ A `log []` vuoto=true · B regola di prima `null` · C tabellone 1-0 finto senza registro `null` · D registro con un gol finto letto com'è · 65 s |
| `CPM_NO_G563=1 npm run gol-zero-563` (rosso) | ❌ atteso: «A: lo 0-0 senza registro non si legge come registro vuoto (log null)» · 65 s |
| `gol-eroe-154` completo, `PAR=3` (10+10 partite) | ✅ verde e rosso. VERDE 10/10 valide · rigori provocati passati al compagno 7/7 · gol/assist fluidi 0/0 · 0,50 gol eroe a partita · 0-0 senza registro 0. ROSSO 10/10 valide · 6 rigori all'eroe · 3 gol e 2 assist fluidi |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |
| `node --check` sui tre file | ✅ |

**Durata di gol-eroe-154:** qui **1.856 s (31 min)** con `PAR=3` su 4 processori, ~255-275 s a partita (le partite con
l'eroe sostituito ~26 s). In `docs/governo/DURATE-GUARDIANI.json` il runner ha 3.012 s (~50 min) e i rapporti 3.600 s.

Nel campione fisso **nessuna partita è finita 0-0**, quindi la corsa completa prova la non regressione, non il caso 0-0:
quello lo prova `gol-zero-563`.

## Cosa non ho girato

Catena completa / mirata: non girata. Ho toccato solo sonde e la MAPPA, nessun file di gioco; gli altri guardiani della riga
`src/14-` non leggono i file cambiati.

## Aperto

- Nel braccio rosso di gol-eroe-154 k6 e k22 hanno «registrato 1 assist ≠ pagella 2». Il braccio rosso non giudica quel
  confronto (lo fa solo il verde, dove torna sempre), quindi non è un rosso del guardiano; lo segnalo perché non l'ho indagato.
- Il ramo `sviluppo/giro396-gol-eroe` resta da archiviare: il suo contenuto utile è qui.
