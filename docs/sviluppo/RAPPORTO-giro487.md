# Giro 487 — `home-opening` rosso su main: era lo strumento

**Esito: chiuso.** Causa nello strumento, non nel gioco; guardiano corretto con verde e rosso; catena 18/18 verde.

Ramo `sviluppo/giro487-home-opening` (da main `2ca2f72`). Non toccati: main, `lavoro/**`, `GAME_VERSION`, `docs/governo`, il gioco (`src/`).

## 1. Causa (misurata)

Riprodotto su main `2ca2f72`: `node home-opening-test.mjs` → «❌ Vivi la Settimana non apre il wizard d'apertura».

Il guardiano sceglieva **l'ultimo** elemento cliccabile il cui testo intero conteneva `Vivi la Settimana|Avvia Stagione`.
Sonda sulla home del caso di prova (stagione 6, settimana 1, apertura pendente) — candidati trovati:

| ordine | tasto | `data-cpm` | testo |
|---|---|---|---|
| 1 | CTA vera | `avanza23` | «🏁 Avvia Stagione · ritiro, raduno e presentazioni» |
| 2 | Simula, **disabilitato** | `simula-v2` | «Simula · prima vivi la settimana» |

Il guardiano prendeva il secondo: il sottotitolo di Simula («prima vivi la settimana», `src/18-career-app.jsx:8636`, motivo per cui
è spento a settimana non vissuta) corrispondeva all'espressione, e il clic su un tasto disabilitato non fa nulla. La frase è entrata
nel ramo principale col commit `7cf3332` (7.999.220): da lì il guardiano è rosso su un gioco sano.

**Non è un difetto del gioco.** Con la scheda «Offerta di sponsor» presente in cima alla Home (scheda «Da decidere»), il clic sul
tasto `avanza23` apre il wizard: «SETTIMANA DI APERTURA · STAGIONE 6 · Passo 1 di 6 — 🏕️ Ritiro pre-campionato». Lo sponsor non
blocca né copre l'apertura. Sulla card presentazione di PO-711: in questo caso di prova non compare in cima alla Home
(foto della sonda), quindi non è coinvolta; se in altri stati della carriera interferisca: **Non posso confermarlo**, non l'ho misurato.

## 2. Correzione (solo `tests/visual/home-opening-test.mjs`)

- La corrispondenza si fa sul **titolo** del tasto (`[data-p263=titolo]`, o tutto il testo se il tasto non ha titolo separato), non sul sottotitolo.
- Sono esclusi i tasti `disabled` / `aria-disabled="true"`.
- Il log stampa quale tasto è stato cliccato (`data-cpm` e titolo), così un clic sbagliato si vede.
- **Nuova prova del rosso del secondo controllo**, `CPM_ROSSO487=1`: la sonda inghiotte (fase di cattura) il clic sulla CTA prima che
  arrivi a React — è il difetto sorvegliato («la CTA non apre il wizard»), provocato senza toccare il gioco. Prima il guardiano aveva
  una prova del rosso solo per il primo controllo (card sulla home, `__CPM_HOMECARDS`).

Criteri del wizard (`SETTIMANA DI APERTURA|Passo 1 di` o un titolo d'apertura a schermo) **invariati**: il guardiano non è indebolito.

## 3. Esito

- `node home-opening-test.mjs` → **verde**, uscita 0 (clic su `avanza23` «🏁 Avvia Stagione», wizard al Passo 1 di 6; prova del rosso delle card 4/4).
- `CPM_ROSSO487=1 node home-opening-test.mjs` → **rosso**, uscita 2 («non apre il wizard»): il guardiano vede ancora il difetto.
- Guardiani home vicini (main + questa modifica, che non li tocca):
  - `home-298` verde (+ rosso atteso), `home-335` verde, `home-066` verde, `home-199` verde.
  - `home-riquadri` **rosso** (3 rilievi) e `numeri-home` **rosso** (cifre a 32 px sopra il tetto di 24 a 360/412 px):
    entrambi **già dichiarati** in `docs/governo/ROSSI-DICHIARATI.json` («già rosso nel treno della 7.999.200»). Nessuno dei due usa
    il clic sulla CTA: non hanno la stessa causa. Lasciati fuori ambito.
- Catena di chiusura `node ci-runner.mjs giro home-opening`: **18/18 verdi** (§4).

## 4. Catena di chiusura

`node ci-runner.mjs giro home-opening` (29/11, sul ramo, build 7.999.220): **18/18 verdi**, nessun passo instabile —
home-opening · mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico · griglia-mobile ·
render-3d-023 · tunnel-285 · home-298 · web-237 · career-critical · battito-264 · partita-vera · gk-dive-sync · schermate-97.

Il runner ha scritto il giro in `docs/governo/STABILITA.json`: **non committato** (regola del giro: `docs/governo` non si tocca).
Le foto e i censimenti riscritti dai guardiani lanciati (`docs/sviluppo/giro199|giro335|foto/home066`, `docs/collaudo-grafico/g0`,
`tests/character-lab/home-riquadri-30.png`) sono stati ripristinati: sono uscite di prova, non modifiche del giro.

## 5. Ramo e commit

- Ramo: `sviluppo/giro487-home-opening`
- Commit della correzione: `fc10859`
- Ultimo commit: quello che aggiunge questo rapporto (vedi `git log -1` sul ramo).
