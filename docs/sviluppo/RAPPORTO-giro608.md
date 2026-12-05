# Rapporto giro 608 — la riga del gol ambientale non si perde con una scheda aperta (PO-781)

Ramo `sviluppo/giro608-gol-cronaca`, partito da `sviluppo/giro601-marcatori-scena` (`ba3134c`): il giro 601 non è ancora su main
e questo giro estende la sua coda (`codaGol601Ref`). Va unito **dopo** (o insieme a) il giro 601.
Non toccati: `GAME_VERSION`, `docs/governo/**`, BACKLOG, ROSSI-DICHIARATI.

## 1. Causa misurata

Regola 7.686: con una scheda di scelta della cronaca aperta, `addCom` rifiuta ogni riga senza scelta. Il giro 601 aveva salvato
solo la riga «X segna su assist di…» del gol dell'eroe (la accoda e la fa uscire alla chiusura della scheda). La riga del gol
**ambientale** (narratore del motore o cronaca, nostro o loro: `ev.ef` `team_goal`/`opp_goal`) passava dal punto di emissione
della cronaca in `src/15` senza quel segnale e veniva rifiutata: gol in tabellone e nei momenti chiave, nessuna riga.

Sonda/guardiano nuovo `gol-cronaca-608.mjs`: partite vere a soli highlight (autoplay a seme fisso). Testimone alla sorgente
`__CPM_GL608` (ogni riga di gol emessa) contro le righe davvero entrate nel banner (`__CPM_CRO802`); il motivo della perdita
dal testimone del giro 601 `__CPM_RIF601`.

Sulla base (= braccio rosso `__CPM_NO_G608`), 10 partite: **5 righe di gol perse su 12**, tutte «rifiutate dalla scheda», 4 su 5
avversarie (es. 78' «😞 Marchetti (POL) segna su assist di Rinaldi (POL): gol degli avversari.»; 28' «⚽ GOOOL! Ferrari (GRA)
insacca…» nostro). Partita 4: 3 righe perse su 3.

⚠️ Tutte e cinque erano emesse con la scheda **già aperta**. Questo succede sotto autoplay, dove il cronometro non si ferma sulla
scheda (giro 18) e i minuti scorrono per ~21 minuti di gioco. Nel gioco vero la partita è ferma sulla scheda: lì la riga del gol
può perdersi solo se esce dal timer dell'arco (metà della durata del tiro) dopo che la scheda si è aperta. La correzione copre
entrambi i percorsi, ma **non posso confermare con una misura quanto spesso accada sul telefono**.

## 2. Cosa cambia (`src/15-live-match.jsx`, punto di emissione della cronaca)

- La riga con `ev.ef` `team_goal`/`opp_goal` passa `{gol601:true}` ad `addCom`, sia dal timer dell'arco sia dal ramo diretto:
  con la scheda aperta si accoda nella coda del giro 601 ed esce, tutta e senza tetto, quando la scheda si chiude (scelta,
  scadenza, o fischio finale col giro 44).
- Una riga del gol che è anche battuta di piano (`piano:1`) non entra due volte: va solo nella coda del gol (quella di piano ha
  il tetto di tre e avrebbe potuto scartarla).
- Testimone di solo collaudo `__CPM_GL608` (con `__CPM_REC`, in entrambi i bracci).
- Rosso `__CPM_NO_G608` = comportamento di prima.

## 3. Cosa NON cambia

La regola 7.686 (la scheda aperta resta protetta: nessuna riga sopra la domanda); la coda e la regola del giro 601; le battute di
piano (7.816); il motore e i sorteggi (nessun `rnd` nuovo: la riga è la stessa, cambia solo quando entra); le altre righe
rifiutate dalla scheda (esiti di scena, righe di gioco), che restano fuori ambito.

## 4. Esiti

Sul ricomposto di questo ramo (`CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs`),
`CPM_CHROME=/opt/pw-browsers/chromium`.

| controllo | esito |
|---|---|
| `gol-cronaca-608` verde (10 partite) | ✅ **0 righe perse su 12** (5 emesse a scheda aperta), 10/10 al fischio |
| `gol-cronaca-608` rosso `__CPM_NO_G608` (10 partite) | ✅ atteso rosso: **5 perse su 12**, tutte rifiutate dalla scheda |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia (riga `src/15`) |
| giro mirato `node ci-runner.mjs giro gol-cronaca-608` | ✅ **18/18 verdi** (gol-cronaca-608 651 s · mappa-unica · test:logic · save-compat 115 s · replay 63 s · migrazione-194 · design-system · tema-unico · griglia-mobile 204 s · render-3d-023 · tunnel-285 208 s · home-298 · web-237 · career-critical 361 s · battito-264 360 s · partita-vera 399 s · gk-dive-sync 195 s · schermate-97). Foto di `docs/collaudo-grafico/` e file di `docs/governo/` riscritti dal runner rimessi com'erano |

## 5. Aperto

- Frequenza sul telefono non misurata (vedi la nota in 1).
- Le altre righe rifiutate a scheda aperta (esiti di scena, righe di gioco, viste dal giro 601) si perdono ancora.
  **Voce nuova: con una scheda di cronaca aperta si perdono ancora le righe non di gol (esiti di scena e righe di gioco con
  statistiche): decidere quali accodare, con un guardiano che legga la cronaca davvero scritta.**
- `marcatore-325` resta cieco su questo difetto (legge la riga alla sorgente); lo giudica `gol-cronaca-608`.
