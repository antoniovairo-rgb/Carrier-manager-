# Rapporto giro 739 (PO-984) — cancellato il codice del vecchio replay 3D

Decisione tua (08/12 01:08): «Cancella il codice dormiente».

## Causa misurata
Il riavvolgimento a fine esito (Sprint 3D-8b: anello di posizioni, `driveReplay`, camera alta laterale,
letterbox «⏺ REPLAY») era spento dalla 6.38 su tua richiesta, ma il codice restava in src/12:
`replaying` non diventava mai vero (nessuno lo metteva a `true`), quindi 23 guardie `!replaying` erano sempre vere,
il ramo `else if(replaying)` del ciclo, la camera del replay e l'overlay non partivano mai.

## Cosa cambia
- src/12: tolti stato `replayOn`, anello e macchina (`recordSnap`, `_legFromSpeed`, `_applyFrame`, `driveReplay`),
  il reset al cambio di fase, il ramo del ciclo, la camera del replay, l'overlay JSX, il commento del 6.38,
  le 23 guardie `&&!replaying`; i due testimoni che riportavano `rp` scrivono `rp:0` (forma invariata). −72 righe nette.
- src/11: solo il commento di testa ora dice che il replay è stato cancellato.
- Guardiano `npm run replay-739` (statico, ~1 s): nessuno dei 13 simboli in src/12 né nella pagina ricomposta.
  Rosso `CPM_NO_G739=1`: rimette in memoria un pezzo della vecchia macchina e deve vederlo (visto). Riga nella MAPPA (src/12-13).
- Sonda `misura-739.mjs`: stessa partita intera (banco, autoplay a seme fisso, 2x) sulla pagina di main e su questa.

## Cosa NON cambia
Niente di visibile al giocatore. «Rivedi l'intro» e il controllo `npm run replay` (replay DATI del banco, lib/replay.mjs) intatti.
Non toccati GAME_VERSION, main, docs/governo.

## Prova che il gioco è identico (misura-739, main bb57546 contro il ramo)
| seme | righe di cronaca | esiti highlight | risultato |
|---|---|---|---|
| 11 | 62 = 62 | 7 = 7 | 1-1 = 1-1 |
| 222 | 66 = 66 | 7 = 7 | 0-1 = 0-1 |
| 3333 | 64 = 64 | 9 = 9 | 5-0 = 5-0 |
Sequenze identiche riga per riga, fischio finale su tutte e 6, 0 errori di pagina.

## Controlli (tutti verdi)
build-src + check-src · replay-739 (verde + rosso) · mappa-unica (verde + rosso) · validate-situations (776 s) ·
le 17 sentinelle: test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile,
career-critical, battito-264, partita-vera (12 bande, 2/2 partite), render-3d-023, tunnel-285, gk-dive-sync, home-298, schermate-97, web-237.
Nota: la catena è stata interrotta due volte dal riavvio del container; i passi mancanti li ho rifatti uno per uno, stesso build.

## Resta aperto
Nulla dal giro. L'unione e il rilascio li fa la madre.
