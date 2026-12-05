# Giro 615 — Il rivale dice le stagioni vere, ripreso sopra main (PO-656 · PO-657)

**Base:** `main` 60b96a01 (GAME_VERSION 7.999.253) · **Ramo:** `sviluppo/giro615-rivale-stagioni`
**Origine:** lavoro del giro 378 (`sviluppo/giro378-rivale`, commit 4152c5a6, rapporto `docs/sviluppo/RAPPORTO-giro378.md`,
riportato qui), mai arrivato su main; trovato dal giro 611 (`docs/sviluppo/RAPPORTO-giro611.md` sul ramo
`sviluppo/giro611-rami-fuori-main`).
GAME_VERSION e `docs/governo` non toccati. Nessun campo nuovo nel salvataggio.

## Cosa è stato fatto

- Cherry-pick del commit 4152c5a6 sopra main. `src/07`, `src/18`, `package.json`, `rivale-378.mjs` entrati senza conflitti
  (main non aveva nessuna delle tre frasi corrette: «il tuo rivale di sempre», «Fuori dal campo ormai», «Col tempo tra voi»
  erano ancora tutte e tre in src/07 e src/18).
- **Unico conflitto: `tests/visual/ci-runner.mjs`, righe della MAPPA.** Risolto tenendo la MAPPA di main e aggiungendo
  `rivale-378` in testa alle due righe che lo avevano nel 378: `src/18|src/10` e `src/0[0-8]` (dove vive src/07).
- `CARRIER-MANAGER-AV.html` ricomposto da main (`CPM_FORZA_BUILD=1 node tools/build-src.mjs`): `check-src` IDENTICO byte per byte.
- Le scelte e i dubbi per il PO restano quelli del rapporto 378 (consigliate già applicate).

## Misura sul build di questo ramo (prima = braccio rosso `__CPM_NO_G378`)

Guardiano `npm run rivale-378`: funzioni vere del gioco (`intervista183`, `storyChapter`) su carriere sintetiche (dichiarato):
48 rivali × 6 stagioni da pro, 1.440 capitoli della storia.

| | interviste del rivale | «di sempre» | «di sempre» in 1ª stagione | frasi amico/rispetto | «ormai»/«col tempo» | numeri giudicati (iv · storia) |
|---|---|---|---|---|---|---|
| prima (rosso) | 576 | violazioni intervista 1.152 | **96** | 385 | violazioni storia 770 | — |
| dopo (verde) | 576 | **0** | **0** | 385 | **0** | 384 · 288, tutti uguali alle stagioni vere |

Memoria della stagione: 0 domande ripetute su 576. Numeri identici a quelli misurati dal giro 378 sulla base vecchia.

## Guardiani girati (sul build del ramo)

- `rivale-378` verde + rosso (il rosso cade come deve).
- `storia-362` verde (+ rosso), `interviste-183` verde + rosso, `mappa-unica` verde + rosso.
- `node ci-runner.mjs giro rivale-378` (guardiano + 17 sentinelle): esito in fondo.

## Non girati (li giudica il treno)

`intervista-231`, `coerenza-235`, `storia-355`, `interviste-211/222/239` e il resto delle righe src/07 e src/18 della MAPPA.

## Esito del giro
