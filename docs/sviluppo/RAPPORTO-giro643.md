# Giro 643 · PO-822 — pelle-606 diventa un controllo dentro pelle-240

Ramo `sviluppo/giro643-pelle-606-in-240`, da main 7.999.258 (6df009d). Solo controlli: nessun file di gioco toccato (src/, CARRIER-MANAGER-AV.html, GAME_VERSION invariati).

## Perché
Dal giro 630 pelle-240 confronta le teste cotte col ritratto (testimone `rif532`), lo stesso riferimento di pelle-606. I due guardiani aprivano ciascuno la loro partita (pelle-606: due pagine, una per braccio) per misurare gli stessi visi.

## Cosa cambia
- `tests/visual/pelle-240.mjs`: nuovo `controllo606` eseguito nella partita del **braccio verde**, subito dopo la misura «gioco». Misura identica a pelle-606: 3 giri × 6 passate con `misuraScena` di `misura-532.mjs`, per corpo la mediana delle passate, CIE76 resa ↔ ritratto.
  - **verde**: almeno 4 visi cotti, OGNI viso entro 10 (soglie invariate);
  - **rosso** (provocato dalla sonda, `window.__CPM_NO_G606`): K della testa cotta dell'eroe × 0,6; deve uscire > 10. Dopo la misura K torna com'era (contati i materiali ripristinati: se non coincidono con quelli provocati il guardiano esce rosso), così festa e premiazione del verde non ne risentono.
  - le righe per viso di verde e rosso si stampano per esteso, come in pelle-606 («CONTROLLO 606 · VERDE / ROSSO»).
- `tests/visual/pelle-606.mjs` tolto; `npm run pelle-606` resta come scorciatoia: `CPM_SCENE=partita CPM_SOLO=verde,rosso606 node pelle-240.mjs` (partita del verde con 240+630+606, senza serata/parata e senza il braccio rosso di 240).
- `ci-runner.mjs`: `pelle-606` tolto dalla riga src/16 della MAPPA (pelle-240 c'era già). `CPM_NO606=1` salta il controllo (solo misura).

## Cosa NON cambia
Soglie e criteri di pelle-240 (12, quota 75%, 602, 630) e di pelle-606 (10 per viso, minimo 4 visi, K 0,6); nessun file di gioco; docs/governo non toccato (la riga `pelle-606` in DURATE-GUARDIANI non c'è; in ULTIMO-RILASCIO compare nel dettaglio dell'ultimo giro, storico).

## Esiti (banco cloud, notte)
| controllo | esito |
|---|---|
| `node pelle-240.mjs` (intero) | ✅ in 7 min 56 s. Verde: gioco mediana 5,1 max 9,4 · premiazione 5,1/9,3 · festa 4,8/5,7 · serata 5,8/7,3 · parata 2,8/4,8. Rosso 240: tutte le scene rosse (gioco 20,2/36,2, parata 35,6). Rosso602: parata 9,3 > 6. Rosso630: Keith Carr 14,7 col riquadro, 9,4 col ritratto |
| controllo 606 verde | ✅ 7 visi cotti, peggiore Aaron Lane 7,8 ≤ 10 |
| controllo 606 rosso | ✅ Samuelito Vairo (eroe, K×0,6 su 3 materiali) 14,1 > 10; K ripristinato su 3 materiali |
| `npm run pelle-606` (scorciatoia) | ✅ in 3 min 12 s; rosso606 12,9 > 10. Premiazione 15 visi su 18 entro 12 (fuori Sebastian Maxwell 15,4, il vice 14,9 e il mister 17,2): verde per quota, come prevede pelle-240; non sono l'eroe, quindi non legati alla provocazione |
| `npm run mappa-unica` | ✅ |

Il tempo risparmiato nel treno non l'ho misurato sul runner: sul banco il controllo aggiunge circa 1-2 minuti alla partita del verde e toglie a pelle-606 due caricamenti di pagina con avvio di partita. Non posso confermare i ~5 min della voce finché il treno non scrive le durate nuove.

Catena: ho toccato solo due script di controllo e package.json, girati i guardiani coinvolti (pelle-240 intero, scorciatoia, mappa-unica); nessuna catena grafica/completa perché non c'è codice di gioco nel diff.

## Resta aperto
- DURATE-GUARDIANI.json (docs/governo) andrà aggiornato dal treno con il tempo nuovo di pelle-240.
