# Rapporto giro 899 — alla chiusura della scheda la cronaca esce a gocce, non a valanga (PO-802)

Ramo `sviluppo/giro899-tetto-cronaca`, da `origin/main` (`bd7f6fd`). Non toccati: `GAME_VERSION`, `docs/governo/**`, BACKLOG,
ROSSI-DICHIARATI. Lavoro di notte: nessuna domanda ad Antonio, strada prudente (nessuna riga buttata, tetto piccolo e reversibile).

## 1. Misura (prima della correzione)

Guardiano nuovo `righe-899.mjs` = stessa macchina di `righe-cronaca-618` (partite vere a soli highlight, autoplay a seme fisso,
partita FERMA sulla scheda come nel gioco vero, scelta presa dal timer della scheda a 6 s), più il testimone alla sorgente
`__CPM_USC899` (ogni uscita dalle code della scheda: chiusura, goccia, fischio; quante righe escono insieme).

Braccio rosso `__CPM_NO_G899` = comportamento di main (giro 618), 6 partite: 5 chiusure, righe uscite insieme **0, 0, 0, 11, 12**.
Con le 12 partite del braccio verde (stessa partita fino alla chiusura) la distribuzione delle righe accodate per chiusura è:
**0 ×8 · 3 · 4 · 7 · 8 · 10 ×2 · 14 · 16** (16 chiusure). Cioè: metà delle schede non ne accoda nessuna, ma quando la scheda
arriva verso l'80' (la più frequente fra le lunghe) alla chiusura entravano nel banner da 7 a 16 righe nello stesso istante.
Il valore «2-11» del giro 618 era quindi basso: su queste 12 partite il massimo è 16.

## 2. Cosa cambia (`src/15-live-match.jsx`)

- Costante `GOCCIA899=2` accanto a `MATCH_TICK_MS`.
- `scegli681` (chiusura della scheda, ramo del giro 618): le righe in coda (piano/gol/altre, già ordinate per arrivo) si uniscono
  a quelle eventualmente rimaste da una chiusura precedente; ne escono **al più 2** (le più vecchie), le altre vanno in
  `goccia899Ref`.
- Battito del minuto (dopo la scelta automatica del giro 18): se la goccia ha righe, nessuna scheda è aperta e il minuto è
  successivo a quello della chiusura, ne escono **2**, in ordine d'arrivo e col loro minuto d'origine.
- Al fischio (`ended`/`ceremony`), in un effetto subito dopo quello del giro 44 che chiude la scheda, la goccia si svuota tutta:
  nessuna riga resta fuori.
- Una riga della goccia che trova una nuova scheda aperta viene rifiutata da `addCom` e rientra nella coda del 618: non si perde.
- Nessun sorteggio: la goccia dipende solo dal minuto, né `Math.random` né `_rndM` (non serve consumare estrazioni, che
  sposterebbero la cronaca: l'ordine dei sorteggi resta identico).
- Testimone solo collaudo `__CPM_USC899` (sotto `__CPM_REC`). Rosso `__CPM_NO_G899` = main.
- Guardiano `npm run righe-899` (riga `src/15` della MAPPA in `ci-runner.mjs`).

## 3. Cosa NON cambia

La regola 7.686 (con la scheda a schermo nessuno scrive sopra); le code e i tetti di 7.816/601/608/618; il freeze della partita
sulla scheda; il motore e i sorteggi; il testo e il minuto delle righe. Cambia solo QUANDO le righe arretrate entrano nel banner.

## 4. Esiti (ricomposto di questo ramo, `CPM_CHROME=/opt/pw-browsers/chromium`)

| controllo | esito |
|---|---|
| `righe-899` verde, 12 partite | ✅ **0 perse su 72 rifiutate**, 8 chiusure lunghe tutte a 2 righe, 29 gocce, nessuna uscita oltre 2, 12/12 al fischio |
| `righe-899` rosso `__CPM_NO_G899`, 6 partite | ✅ atteso rosso: 2 chiusure con 11 e 12 righe insieme |
| `match-sequence` | ✅ 1x/1x, 2x/2x, 1x/2x: 65/65 = 100%, 4/4 al 93' (un primo giro in parallelo con bg-sync aveva un giro 2x a 0 righe: rifatto da solo, verde) |
| `bg-sync` | ✅ «ogni riga racconta un fatto dove il pallone è adesso» |
| `bg-rhythm` | ✅ costruzione/sviluppo 1,52× (serve ≥ 1,3×; un primo giro in parallelo con match-sequence è morto per «browser chiuso», rifatto da solo) |
| `mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |

Non girati qui (li gira il trenino su GitHub Actions, riga `src/15`): `righe-cronaca-618`, `gol-cronaca-608`, `marcatore-325` e il
resto della riga. Ragionamento sul loro esito: il verde del 618 giudica «nessuna persa» e la goccia non ne perde (stessa misura
del 899 verde); i rossi di 608/618 spengono le code a monte, la goccia non le riaccende.

## 5. Aperto

- Il tetto 2 per uscita e 2 per minuto è una scelta prudente notturna, non una decisione di Antonio: con 16 righe accodate la
  coda si smaltisce in ~7 minuti di gioco (~12 s a 1x). Se gli sembra lento o veloce si cambia una costante.
- Al fischio la goccia si svuota tutta insieme: è voluto (nessuna riga persa), ma se la scheda chiude all'ultimo minuto le righe
  arretrate escono ancora in blocco. Misurato in queste 12 partite: 0 svuotamenti al fischio.
- Misura fatta sul percorso «soli highlight» del banco con l'autoplay; sul telefono a partita intera non posso confermarlo.
