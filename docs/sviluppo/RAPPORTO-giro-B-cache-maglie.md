# Rapporto: cache delle maglie fra una partita e l'altra (giro B dei rallentamenti, 12/12/2026)

Voce nuova: «Dopo diverse partite tende molto a rallentare e a bloccare il cellulare» (Antonio, 10/12 18:13), parte B del rapporto
`giri/rallentamenti/RAPPORTO-rallentamenti.md`. Ramo `claude/project-thread-18dzqp`, base main 063d8c0 (7.999.282). Modello: Opus.
Numero di giro/PO: da assegnare dal treno.

## Causa (MISURATA)
`_kitTexCache` (src/13): una tela 512x512 per maglia/numero. A fine partita la texture veniva liberata in GPU (giro 53) ma la voce
restava in cache con la sua tela: +10-11 tele 512x512 per ogni partita nuova, mai piu' liberate.

## Cosa cambia
- src/12, smontaggio della partita (passo 2): dopo il dispose le voci di `_kitTexCache` si tolgono. Le scene ancora montate (cerimonie)
  tengono la loro texture; la partita dopo ridisegna le sue maglie (13 tele). Rosso `__CPM_NO_KITB` (comportamento di prima).
- `tests/visual/memoria-275.mjs`: a ogni tappa stampa anche voci della cache maglie, tele vive per misura (Mpx) e RSS di tutti i processi
  del browser. Il guardiano ora pretende anche cache maglie all'avvio dell'ultima partita <= 1,3 x quella della 1ª.
- `package.json`: `memoria-275:rossokit` (braccio rosso).

## Cosa NON cambia
Aspetto delle maglie, GAME_VERSION, docs/governo, il resto dello smontaggio.

## Numeri (Chromium headless, GC forzato, 3 partite di fila, tappa «avvio 3ª senza agganci __CPM»)
| | cache maglie | tele 512x512 | tele (Mpx) | heap dopo GC | RSS browser |
|---|---|---|---|---|---|
| avvio 1ª (riferimento) | 13 | 87 | 33,0 | 297-338 MB | 2.079-2.100 MB |
| avvio 3ª, PRIMA | 34 | 148 | 49,6 | 430 MB | 2.292 MB |
| avvio 3ª, DOPO | 13 | 127 | 44,1 | 441 MB | 2.255 MB |

- La cache non cresce piu' (34 → 13 voci, -21 tele 512x512, -5,5 Mpx ≈ -22 MB di pixel fuori dall'heap JS).
- **L'heap JS non cambia** (430 → 441, dentro il rumore fra corse): i +100-140 MB di heap fra 1ª e 3ª partita NON vengono dalla cache
  delle maglie, contrariamente a quanto ipotizzato nel rapporto A. RSS -37 MB, ma fra due corse l'avvio 1ª varia gia' di 20 MB: non posso
  dire quanto di quel -37 sia la correzione.
- ESITI guardiano: vedi in fondo.

## Cosa resta aperto (misurato, non risolto)
- Dopo la correzione restano +40 tele 512x512 (87 → 127) e +11 Mpx all'avvio della 3ª partita: non sono della cache maglie, chi le tiene
  non e' identificato.
- Heap JS +100-140 MB fra 1ª e 3ª partita, chi lo tiene non e' identificato. Serve uno snapshot dell'heap a confronto (lib/heap-retainers.mjs +
  CPM_SNAP275), prova pesante: da fare su GitHub Actions o in un giro dedicato.
  Voce nuova: «trovare chi trattiene +40 tele 512x512 e +100 MB di heap dopo 3 partite» (Opus).
- Catena completa e trenino NON girati in sessione (pausa crediti): li fa il treno su GitHub Actions. Girati: build-src, check-src,
  memoria-275 (3 partite prima/dopo, guardiano verde e rosso).
- I MB assoluti del telefono non si deducono da qui (grafica software headless); il confronto fra tappe regge.

## Esiti dei controlli (2 partite, guardiano)
- `npm run memoria-275`: ✅ PASS — scene 1 · renderer 2→2 · corpi 869→883 · cache maglie 13→13 · tele 33→40,9 Mpx · heap 405 MB.
- `npm run memoria-275:rossokit` (`__CPM_NO_KITB`): ✅ ROSSO come atteso — cache maglie 13→24 · tele 33→43,8 Mpx.
- `build-src` + `check-src`: ok. `npm run mappa-unica`: non girato (memoria-275 ha gia' la sua riga, nessun guardiano nuovo).
