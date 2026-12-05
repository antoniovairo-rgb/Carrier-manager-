# Rapporto giro 601 — i gol dell'eroe in scena, voce per voce (PO-628)

Ramo `sviluppo/giro601-marcatori-scena`, partito da `sviluppo/giro600-event-ledger` (65b5cc04d, = main 7.999.250 + giro 600).
Non toccati: `GAME_VERSION`, `docs/governo/**`, BACKLOG, ROSSI-DICHIARATI.

## 0. Il lavoro c'era già: giro 437, mai unito

La voce PO-628 era stata consegnata dal **giro 437** (27-28/11, ramo `sviluppo/giro437-gol-eroe-coerenza`, sulla 7.999.218):
il BACKLOG la segna «CONSEGNATO SUL RAMO — giro 437, attende treno», ma sulla base di oggi non c'è nulla
(`grep G437` su `src/14`, `src/15`, `marcatore-325.mjs`: 0). Come il giro 600 col 436, **riprendo quei due commit**
(`89fa2653`, `ba6c98a4`) invece di riscriverli, li porto sulla base di oggi e li rimisuro. Il rapporto del giro 437
(`RAPPORTO-giro437.md`, causa e misure di allora) e la sua sonda `misura-437.mjs` entrano con lui.

Conflitti risolti a mano:
- `src/15-live-match.jsx`: la riga di chiamata del motore (`risolviEroe.eventi`) ha preso nel frattempo `punto389` (giro 389):
  tenuto, e aggiunto `nome437` accanto; la rilettura dal motore e lo spegnimento col rosso del giro 98 (`ba6c98a4`) applicati
  sulla riga di oggi.
- `tests/visual/marcatore-325.mjs`: tenuti insieme partita intera a 360×360 2× (giri 436/600) e il giudizio dei gol dell'eroe
  coi corpi accesi (437).
- `ci-runner.mjs`: `marcatore-325` aggiunto in testa alla riga `src/14` di oggi.

## 1. Cosa fa il giro 437 (riportato)

Il gioco passa al motore il nome scelto per l'assist (gol dell'eroe) o per il marcatore (assist dell'eroe); il motore lo prende se
è in campo, altrimenti il compagno più vicino; poi il gioco rilegge dal fatto del motore chi segna e chi serve. Così riga «X segna
su assist di Y», momento chiave, pagella e tabellino hanno una sola fonte. Rosso `__CPM_NO_G437`.

## 2. Due difetti nuovi trovati e corretti

### 2a. Il caso aperto del giro 574: la scena di cross che vale «Tuo gol» (rosso `__CPM_NO_G601`)

Enumerazione delle situazioni (estrattore di `situations-3d-validation.js`): due azioni con premio «goal» hanno la famiglia di un
passaggio: **gi 57 k2 «💥 Tiro cross teso»** (cross, `cross_low_driven`) e **gi 152 k0 «Schema a tre — dai, ricevi, tira»**
(passaggio; fuori catena diventa «chance», 7.8.10).

Sonda e guardiano `gol-cross-601.mjs`: partita vera avviata (il motore nasce al calcio d'inizio), poi scena forzata, esito
riuscito forzato. Misurato sulla base, «Tiro cross teso» riuscito: riquadro «Destro perfetto», momento chiave «⚽ Tuo gol al 2'»,
e il motore scrive **solo `cross`**: nessun gol nel motore, pagella dell'eroe ferma a 0 gol. Con un ricevente nel cast il ramo
avrebbe invece fatto segnare il ricevente con l'assist all'eroe (è il caso descritto dal giro 574; non l'ho provocato).

Correzione (`src/14`, `risolviEroe.eventi`, prima del ramo del passaggio): con esito `goal` riuscito il gol è dell'eroe. Sul cross
teso tira lui (assist come nel gol normale, dal nome del gioco); sul «dai e vai» di catena il compagno gli ridà il pallone e
l'assist è suo. Nessun `rnd()` nuovo.

| braccio | gol provocati | discordanti |
|---|---|---|
| verde | 2 | **0** (pagella eroe 0 → 1, fatto del motore «{EROE}») |
| rosso `__CPM_NO_G601` | 2 | **2** («il motore non ha scritto il gol») |

### 2b. La riga «X segna su assist di …» persa con una scheda di cronaca aperta (rosso `__CPM_NO_G601B`)

Il primo giro di `marcatore-325` sulla base portata usciva **non giudicato**: 2 assist dell'eroe su 8 (partita 1 al 61', partita
7 all'89') senza la riga «segna», uguali nei due bracci. Testimone nuovo `__CPM_RIF601` (righe rifiutate da `addCom`, solo con
`__CPM_REC`): «⚽ Neri segna su assist di Marcatore5! 1-0.» e «⚽ Ferrari segna su assist di Marcatore83! 1-1.» erano state
**rifiutate** perché era aperta una scheda di scelta della cronaca (regola 7.686: con una domanda aperta la cronaca non scrive).
Momento chiave, motore e pagella c'erano; la riga del fatto no.

Correzione (`src/15`): quella riga passa `{gol601:true}` ad `addCom`; se la scheda è aperta si accoda (`codaGol601Ref`) ed esce,
tutta e senza tetto, quando la scheda si chiude (stesso punto delle battute di piano del 7.816). La regola 7.686 non cambia.
Rifatte le due partite: 0 non giudicati, 0 discordanze su 8 gol/assist.

## 3. Guardiani

- `marcatore-325` (riga `src/14` e `src/15` della MAPPA): ambientali + eroe in scena, 16 partite per braccio, corpi accesi; braccio
  rosso `__CPM_NO_G325`+`__CPM_NO_G437`; **terzo braccio `rosso601b`** sulle partite 0 e 6 (`CPM_P601B`) con `__CPM_NO_G601B`: deve
  ritrovare la riga persa. Stampa a richiesta `CPM_DUMP325=1` (cronaca, righe rifiutate, fatti del motore per le partite non
  giudicate).
- `gol-cross-601` (nuovo, riga `src/14`): verde + rosso nella stessa esecuzione, almeno 2 gol provocati per braccio, altrimenti non
  giudicato = rosso.

## 4. Esiti

Tutti sul ricomposto di questo ramo (`CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs`: identico byte per
byte), `CPM_CHROME=/opt/pw-browsers/chromium`.

| controllo | esito |
|---|---|
| `npm run marcatore-325` verde (tre bracci in una corsa, ~30 min) | ✅ 16/16 al fischio (intere 4/4) · ambientali **0 su 20** · eroe **0 su 6 gol (5 su assist) + 8 assist**, 0 non giudicati |
| `npm run marcatore-325` rosso | ✅ atteso rosso: ambientali **19 su 20** · eroe **10 su 14** (es. «Marcatore122 segna su assist di Pellegrini», motore senza assist, Pellegrini senza assist in pagella) |
| `npm run marcatore-325` rosso601b | ✅ atteso rosso: **2 righe «segna» perse su 4** gol/assist dell'eroe (61' e 89', le stesse del primo giro) |
| `npm run gol-cross-601` | ✅ verde 0 su 2 · rosso 2 su 2 («il motore non ha scritto il gol»), 42 s |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |
| giro mirato | ✅ `node ci-runner.mjs giro gol-cross-601`: **18/18 verdi** (gol-cross-601 42 s · mappa-unica · test:logic · save-compat 108 s · replay 45 s · migrazione-194 · design-system · tema-unico · griglia-mobile 176 s · render-3d-023 · tunnel-285 166 s · home-298 · web-237 · career-critical 376 s · battito-264 345 s · partita-vera 398 s · gk-dive-sync 180 s · schermate-97). Foto di `docs/collaudo-grafico/` e `docs/governo/STABILITA.json` riscritte dal runner rimesse com'erano |

## 5. Cosa NON cambia

Le soglie e il numero di partite dei guardiani; la regola 7.686 (la scheda aperta resta protetta); l'avviso del gol («Lascia così»,
decisione PO); la partita (nessun sorteggio nuovo nel motore).

## 6. Aperto

- I casi del giro 437 restano: gol dell'eroe su piazzato solo contati; assist nel recupero a partita finita; copertura sottile dei
  gol «su assist di» (qui 5 per braccio).
- Il ramo cross/passaggio con un ricevente nel cast ora fa segnare l'eroe per costruzione; quel cast non l'ho provocato (non posso
  confermarlo con una misura).

**Voce nuova: le righe dei gol AMBIENTALI (anche avversari) si perdono con una scheda di cronaca aperta.** Misurato con
`__CPM_RIF601` su 7 partite: «😞 Marchetti (POL) segna su assist di Santoro (POL): gol degli avversari.» rifiutata al 60'; insieme
a esiti di scena e righe di gioco. `marcatore-325` non lo vede perché il suo testimone legge la riga alla sorgente, prima del
rifiuto. Correzione possibile: accodare anche quelle righe come la riga del gol dell'eroe; da decidere con un guardiano che legga la
cronaca davvero scritta.
