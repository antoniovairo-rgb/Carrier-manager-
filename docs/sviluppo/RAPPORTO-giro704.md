# Rapporto giro 704 — PO-908 «l'eroe aveva le braccia alzate e volava invece che correre, fino al termine»

Base `main` (punta `064481f`), ramo `sviluppo/giro704-braccia-alzate`. `GAME_VERSION` e `docs/governo` non toccati.

Parole del PO (06/12 17:55, ora di Roma): «l'eroe in una partita ed in diverse azioni consecutive fino al termine della stessa aveva le braccia
alzate e volava invece che correre, non faceva altri gesti!». Precedenti: PO-355 (giro 152, esultanza in corsa), PO-709 (giro 482,
pugno di vittoria congelato).

## Risposta in breve
- **Riprodotto e corretto.** Se l'eroe segna con un'esultanza a braccia al cielo e la partita finisce mentre esulta (1-1 all'ultimo
  highlight → serie dei rigori), la serie dei rigori spegne l'esultanza ma **non** la bandiera `_celLift371` («braccia al cielo»).
  Nella scelta del gesto dell'eroe quella bandiera viene **prima di ogni altro gesto**: per tutta la serie l'eroe resta con la clip
  `lift` in pausa all'apice (braccia al cielo), il corpo sospeso a 0,88 u da terra (suola fino a 1,03 u) e nessun altro gesto.
  È esattamente «diverse azioni consecutive fino al termine»: i rigori sono le ultime azioni della partita.
- **Non posso confermare** che la partita del PO sia finita ai rigori: la nota non ha taccuino né foto. Ho cercato anche nelle partite
  normali (3 partite vere intere coi corpi 3D, pilota automatico): nessun caso; le braccia sopra la testa compaiono solo nel breve
  «disappunto» dopo un errore, che è voluto.

## Causa (No Blind Fix)
1. Lettura del codice (src/12): `celebT=-1` (fine esultanza) è scritto in cinque punti. Tre azzerano anche `_celLift371`
   (fine naturale, stacco di scena, …); due no: **l'inizio della serie dei rigori** (blocco `P.shootout`, a ogni fotogramma) e
   **l'inizio della cerimonia** (blocco `ceremonyT`).
2. Sonda `tests/visual/sonda-704-rigori.mjs`: partita di Coppa (salvataggio sintetico di lotteria-191), corpi GLB accesi, scena da gol
   con esultanza imposta `arms_up`, e quando l'eroe ha le braccia al cielo fine partita 1-1 col varco `__CPM_SO_FORCE`. Testimone nuovo
   `__CPM_W704` (solo collaudo): fotogrammi in cui la scelta del gesto dell'eroe dà le braccia al cielo **senza** esultanza né cerimonia
   («orfani»), più le ossa disegnate di mani e testa (`__CPM_VOLA366`).
3. Prima (codice di main, rosso `__CPM_NO_G704`): 67 campioni su 67 della serie con le mani sopra la testa, 131 fotogrammi orfani,
   clip `lift`, quota del corpo 0,875 u. Ripetuto 5 volte, sempre uguale (58/58, 74/74, 35/37, 76/77).

## Correzione (src/12-three-match-view.jsx, rosso `window.__CPM_NO_G704`)
- **Punto unico** prima della scelta del gesto dell'eroe: fuori da un'esultanza (`celebT<0`) la bandiera `_celLift371` vale 0.
  Copre qualunque uscita dall'esultanza, anche future.
- Serie dei rigori e inizio cerimonia: chi chiude l'esultanza dall'esterno la chiude intera (bandiera a 0 e quota del salto a 0),
  solo nel fotogramma in cui l'esultanza era ancora viva.
- Testimone `__CPM_W704` (solo `?cpmtest=1`, solo se armato dalla sonda).

Cosa NON cambia: le esultanze (durata, clip, corsa, salto), la serie dei rigori (rincorsa, tiri, esultanza del rigorista), la
cerimonia, la regola del giro 152, il motore, i salvataggi.

## Misure prima / dopo (guardiano `npm run braccia-704`, due pagine in parallelo)
| | campioni nella serie | orfani | mani sopra la testa | quota max del corpo | suola max | clip |
|---|---|---|---|---|---|---|
| prima (rosso) | 67 | 131 | **67** | **0,875 u** | 1,027 u | `lift` |
| dopo (verde) | 67 | **0** | **0** | **0** | 0,111 u | nessuna clip ferma |

Si giudicano solo i campioni col 3D già nella serie (sotto carico il 3D ci arriva qualche fotogramma dopo la partita e lì
l'esultanza vera è ancora in corso: la prima stesura contava quei 2 campioni e dava un falso rosso nel verde).

Foto (camera di prova a 6 u dall'eroe, stesso momento della serie):
- prima: `docs/sviluppo/giro704/704-prima-rigori-braccia-alzate.jpg` — braccia al cielo, corpo staccato dalla sua ombra
- dopo: `docs/sviluppo/giro704/704-dopo-rigori-corre.jpg` — l'eroe corre coi piedi sul prato

## Controlli
- `npm run braccia-704`: ✅ verde + rosso (tre volte).
- `npm run mappa-unica`: ✅ (riga nella MAPPA di `src/12-|src/13-`).
- `node tools/check-src.mjs`: ✅ ricomposto identico.
- Catena del giro (`node ci-runner.mjs giro braccia-704`): vedi sotto.

**Catena del giro su 7.999.265 (base main + questo ramo): 18/18 verdi** — braccia-704, mappa-unica, test:logic, save-compat, replay,
migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264,
partita-vera, gk-dive-sync, schermate-97. Nessun rosso, nessuna ripetizione. Non girati qui: la mappa intera (la gira il treno) e il
gate `validate-situations` completo, che non è fra le sentinelle del giro.

## Cosa resta aperto
- La cerimonia a fine partita con esultanza interrotta è coperta dalla stessa correzione ma **non misurata** da un braccio dedicato.
- Partite vere: 3 partite intere (sonda `misura-704.mjs`) senza il difetto; la fine ai rigori con un gol dell'eroe all'ultimo
  highlight è rara e il pilota automatico non l'ha prodotta da sé: per questo il guardiano la provoca.
