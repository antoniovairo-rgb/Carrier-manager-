# Rapporto giro 609 — ball-jump-census rosso anche sulle versioni vecchie (PO-643)

Ramo `sviluppo/giro609-censimento-salti` da `main` (punta 60b96a0, 7.999.253). Toccati **solo** `tests/visual/ball-jump-census.mjs`
(correzione del giro 446, ripresa con cherry-pick) e `tests/visual/ci-runner.mjs` (riga nella MAPPA). Gioco, `GAME_VERSION`,
`docs/governo/*`, soglie: **non toccati**.

## 1. Lo strumento, non il gioco
La correzione esisteva già: giro 446 (ramo `sviluppo/giro446-censimento-salti`, commit 57b3c74, rapporto
`docs/sviluppo/RAPPORTO-giro446.md`, incluso in questo ramo). **Non era mai stata unita a main** (verificato con
`git merge-base --is-ancestor` dopo `--unshallow`). Per questo il censimento restava rosso su ogni versione.

Causa (giro 446, ricontrollata sul codice di oggi): sui piazzati (`lockMovement` / `maxMoves===0`) il timer di pressione che porta
`hl_move`→`hl_choose` non parte (src/15-live-match.jsx:4910, «no pressure on penalty/free kick»): il gioco aspetta che il giocatore
prema «Tira» o 0. La sonda aspettava solo `hl_choose`, quindi il primo piazzato inchiodava la partita fino alla fine del budget.
Non è un difetto del gioco: in partita vera il pulsante c'è.

## 2. Misure su questa base (7.999.253, sessione cloud, una corsa per braccio)
| Braccio | Copertura | Partite | Tasto 0 | Attese 30 s | Esito |
|---|---|---|---|---|---|
| script di main invariato (GLB spento, 1x) | 4/26 | 1 | — | — | ❌ uscita 2 |
| **correzione 446 (GLB acceso, 2x)** | **22/26** | **4** | **11** | 16 | **✅** (0/26 salti scoperti, tutti dentro lo stacco) |
| rosso `CPM_NO_G446=1` (GLB acceso, 2x) | 4/26 | 1 | 0 | 27 | ❌ uscita 2 |

Bersaglio 26, minimo 13, budget 900 s: invariati.

## 3. Cosa cambia
- La sonda preme 0 se resta in `hl_move` oltre 9 s (solo i piazzati); GLB acceso di default (`CPM_GLB=0` lo spegne); velocità 2x
  (`CPM_SPEED=1` torna a 1x). Dettagli e scelte nel rapporto 446 (D1-D3, consigliate applicate).
- `ball-jump-census` entra nella riga `src/12-|src/13-` della MAPPA (prima non era in nessuna catena né riga, quindi il treno non lo
  girava mai). `npm run mappa-unica` verde col verde, rosso con la mappa vecchia.

## 4. Cosa NON ho girato
- Non ho girato `node ci-runner.mjs giro ball-jump-census` (17 sentinelle, ~50 min): il gioco non è toccato. Il giro 446 l'aveva
  girato verde 18/18 su 7.999.219.
- Durata del guardiano (~15 min) non ancora in `docs/governo/DURATE-GUARDIANI.json` (governo, non tocco): da aggiungere al rilascio.

## 5. Aperto
- Le 16 attese da 30 s senza scena nel braccio verde sono gioco fluido fra un highlight e l'altro (la sonda va avanti da sola):
  limitano la copertura a ~22, non la fanno fallire. Arrivare a 26/26 resta la D1 del giro 446 (budget più lungo), decisione del PO.
- La copertura varia fra corse (giro 446: 19 e 23; qui 22). Stabile è la causa: braccio rosso inchiodato a 4 scene su 1 partita.
- Voce nuova: un giro consegnato sul ramo (446) è rimasto fuori da main per una settimana con la voce segnata «attende treno»;
  controllare se altre voci «CONSEGNATO SUL RAMO» hanno lo stesso destino.
