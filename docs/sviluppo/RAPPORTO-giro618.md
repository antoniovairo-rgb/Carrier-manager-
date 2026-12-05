# Rapporto giro 618 — con una scheda di scelta a schermo nessuna riga di cronaca si perde (PO-784)

Ramo `sviluppo/giro618-righe-cronaca`, partito da `sviluppo/giro608-gol-cronaca` (`23df5ac`, che contiene il 601): né il 601 né il
608 sono ancora su main e questo giro estende le loro code. Va unito **dopo** (o insieme a) 601 e 608.
Non toccati: `GAME_VERSION`, `docs/governo/**`, BACKLOG, ROSSI-DICHIARATI.
⚠️ Il ramo del 608 è indietro rispetto a main: un'unione di prova con `origin/main` dà conflitto solo in `tests/visual/package.json`
(righe di script in coda, da tenere tutte).

## 1. Causa misurata

Regola 7.686: finché la scheda della cronaca aspetta risposta, `addCom` rifiuta ogni riga senza scelta. Avevano una coda che esce
alla chiusura solo le battute di piano (7.816, al massimo tre) e le righe del gol (giri 601/608). Tutte le altre righe rifiutate
(tiri, parate, falli, rimesse, intercetti, seconda voce del telecronista, cambi tattici) sparivano.

Misura (guardiano nuovo `righe-cronaca-618.mjs`, partite vere a soli highlight con la **partita ferma sulla scheda** come nel gioco
vero: `__CPM_SCFREEZE_TEST` + scelta presa dal timer della scheda `__CPM_NO_ORD18`, scheda 6 s). Testimone alla sorgente
`__CPM_RIF601` (righe rifiutate, ora con `vis`) contro le righe davvero entrate nel banner `__CPM_CRO802`.

Base (= braccio rosso `__CPM_NO_G618`): prima sonda 12 rifiutate / 12 perse su 6 partite; nel guardiano **28 perse su 32**
(le 4 «non perse» sono righe uguali uscite di nuovo più tardi, es. «↔️ … allarga troppo: la palla esce»). Esempi:
«💥 Santoro (POL) si gira e lascia partire il destro dal vertice!», «🧤 Presa sicura di Fontana (GRA)…», «🟡 Fischia l'arbitro:
fallo di Bruno (GRA)…», «✋ Vallone (POL) legge il passaggio… e intercetta!», «🎧 Bruno Cascioli: «…»».

Con l'autoplay a cronometro libero (il tempo non si ferma sulla scheda, giro 18) le righe rifiutate salgono a 12-38 per partita
(una partita: 38 rifiutate, 31 perse anche su `[hl_result]` come «😬 Tiro fuori!»): è un artefatto dell'autoplay, ma la correzione
copre anche quello (misurato: 48 rifiutate, 0 perse su 4 partite).

Ipotesi verificata e **scartata**: che il sospeso della scheda restasse orfano (la riga con la scelta esce dal timer dell'arco, che
muore all'ingresso in un highlight). Misurato: 0 sospesi orfani e 0 righe rifiutate con la scheda non ancora a schermo, in 10
partite. Nessuna correzione per quello.

## 2. Cosa cambia (`src/15-live-match.jsx`)

- `addCom`, ramo del rifiuto: ogni riga rifiutata che non va già nella coda del gol (601/608) o di piano (7.816) entra in una terza
  coda (`codaAltre618Ref`). Ogni riga in coda porta il suo numero d'arrivo.
- `scegli681` (chiusura della scheda: scelta, scadenza, fischio finale col giro 44): le tre code escono **insieme e nell'ordine in
  cui le righe erano arrivate** (prima uscivano piano poi gol). Tetti invariati: piano al massimo tre, gol e altre tutte.
- Testimoni di solo collaudo (con `__CPM_REC`): `vis` su `__CPM_RIF601`, `__CPM_USC618` (righe uscite dalle code).
- Rosso `__CPM_NO_G618` = comportamento di prima (code di piano e gol come nel 608, nessuna terza coda).

## 3. Cosa NON cambia

La regola 7.686 (sopra la domanda non scrive nessuno: le righe aspettano, non scavalcano); il freeze della partita sulla scheda;
le code e i tetti di 7.816/601/608; il motore e i sorteggi (nessun `rnd` nuovo: le righe sono le stesse, cambia solo quando entrano);
i minuti delle righe (escono col minuto in cui erano nate).

## 4. Esiti

Sul ricomposto di questo ramo (`CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs`),
`CPM_CHROME=/opt/pw-browsers/chromium`.

| controllo | esito |
|---|---|
| `righe-cronaca-618` verde (6 partite) | ✅ **0 perse su 32 rifiutate**, 6/6 al fischio |
| `righe-cronaca-618` rosso `__CPM_NO_G618` (6 partite) | ✅ atteso rosso: **28 perse su 32** |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia (riga `src/15`, guardiano aggiunto in testa) |
| giro mirato `node ci-runner.mjs giro righe-cronaca-618` | ✅ **18/18 verdi** (righe-cronaca-618 338 s · mappa-unica · test:logic · save-compat 113 s · replay 58 s · migrazione-194 · design-system · tema-unico · griglia-mobile 199 s · render-3d-023 · tunnel-285 204 s · home-298 · web-237 · career-critical 326 s · battito-264 361 s · partita-vera 401 s · gk-dive-sync 175 s · schermate-97). Foto di `docs/collaudo-grafico/` e file di `docs/governo/` riscritti dal runner rimessi com'erano |
| `gol-cronaca-608` dopo la modifica | ⚠️ primo giro **rosso**: verde 0 perse su 12, ma il braccio rosso `__CPM_NO_G608` trovava 0 perse, perché la terza coda accoda la riga del gol anche senza il segnale del 608. Riparato il braccio rosso del guardiano (accende anche `__CPM_NO_G618` = comportamento di prima di entrambi): ✅ rosso 5 perse su 12 |
| `marcatore-325` braccio `rosso601b` | stessa riparazione (`__CPM_NO_G601B` + `__CPM_NO_G618`): ✅ 2 righe «segna» perse su 4, come atteso. Bracci verde/rosso di marcatore-325 non rigirati (li gira il treno, riga `src/15`) |

## 5. Aperto

- Quante righe si perdessero davvero sul telefono non posso confermarlo: nel gioco vero la partita è ferma sulla scheda e le righe
  rifiutate sono quelle già in viaggio (timer dell'arco, seconda voce) o nate nei minuti a cavallo della scheda; il guardiano le
  provoca con la partita ferma, ma col seme fisso dell'autoplay.
- Alla chiusura di una scheda possono uscire più righe insieme (2-11 col tempo fermo; fino a 38 sotto autoplay libero): il banner
  le mostra tutte in fila, la più recente in cima. Se al PO sembra troppo, si può decidere un tetto (ma vorrebbe dire perderne).
- I bracci rossi di `gol-cronaca-608` e `marcatore-325` ora spengono anche il 618: chi aggiunge un altro guardiano su una coda della scheda deve fare lo stesso.
