# Giro 655 — PO-844: il guardiano scatto-638 riallineato al giro 640

Ramo `sviluppo/giro655-scatto-638-dopo-640`, creato da main 3ec03a5 (7.999.259). GAME_VERSION, main e docs/governo non toccati.

## Base del ramo
Né il giro 638 (PO-808) né il 640 (PO-807) sono su main: il ramo li unisce entrambi (commit «Unione giro 638…» e «Unione giro 640…»).
Conflitti risolti a mano: `tests/visual/package.json` (scatto-638 accanto a deviazione-628), riga della MAPPA in `ci-runner.mjs`
(scatto-638 in testa alla riga src/12 di main, che ha già allungo-629 e deviazione-628), `misura-598.mjs` (azzera e restituisce
insieme `__CPM_R638`, `__CPM_INT640` e `__CPM_DEV628`). Il codice di gioco dei due giri si è unito da solo (righe diverse di src/12).
⚠️ Il commit di unione del 638 contiene ancora i marcatori di conflitto nella riga della MAPPA; il commit successivo li toglie.
Contano la punta del ramo e l'ordine delle unioni, non quel commit intermedio.

## Misura prima (638 + 640 uniti, guardiano del 638 com'era)
| braccio | esito | numeri |
|---|---|---|
| verde | ✗ | salto max 0,25 u ✓, ma **radice in passfail: 0 coppie** (servivano 15): la seconda scivolata non esiste più |
| rosso (`__CPM_NO_G638`) | ✗ | salto max **0,64 u** (serviva >= 1,0): il rosso non riproduce più |

## Causa misurata
Testimone `__CPM_R638` con attribuzione aggiunta (solo sonde): `sv` scivolata viva sul fotogramma della scrittura, `svn`
fotogrammi di scivolata visti nell'esito, `src`, `t`.
- Durante le scritture della ripartenza nessuna scivolata è viva (sv = 0 su tutte le 79-109 scritture): il 640 ha tolto la seconda.
- Ma la **coda della prima scivolata** (quella dell'intercetto) è ancora viva 1-4 fotogrammi dentro l'esito, prima dei 0,3 s della
  ripartenza, e sposta il difensore verso il punto di taglio. Senza il 638 la prima scrittura lo riporta indietro:
  0,54 · 2,66 · 0,79 u (scene con svn 2-4); col 638 la prima scrittura è il passo normale (0,25 u).
- Anche in scene senza coda di scivolata (svn 0) il rosso ha salti di 0,45-0,46 u: un'altra guida lo sposta nei primi 0,3 s.
  Non ho attribuito quale (non posso confermarlo); il 638 copre anche quel caso, perché la base segue il corpo comunque.

Quindi la parte che resta viva del 638 non è la seconda scivolata, ma la coda della prima e ogni altra guida dei primi 0,3 s.

## Cosa cambia
- `tests/visual/scatto-638.mjs`, nuove grandezze:
  - salto di scrittura (tutte le scritture): VERDE <= 0,30 u (passo normale 5 u/s × dt tappato a 0,05 = 0,25);
  - scene con la coda della scivolata dentro l'esito (svn > 0): nel VERDE almeno 2, altrimenti NON GIUDICATO;
  - radice dell'intercettore nella scivolata «intercetto» (prima era «passfail»): almeno 15 coppie < 400 ms, massimo <= 2,0 u;
  - ROSSO (`__CPM_NO_G638`): almeno 2 scene in cui la **prima** scrittura sposta il corpo oltre 0,30 u.
  - sequenza allungata da 9 a 13 scene (la coda della scivolata non c'è in ogni scena).
- `src/12` (ricomposto in CARRIER-MANAGER-AV.html): solo il testimone `__CPM_R638` (campi sv/svn/src/t, armato sotto
  `_CPM_TEST`/`__CPM_REC`) e il commento del 638. Nessun comportamento del gioco cambia.

## Cosa NON cambia
Il codice di gioco del 638 e del 640, piede-598 e i suoi bracci (compresi verde640/rosso640), le soglie di ogni altro guardiano,
la riga della MAPPA (scatto-638 resta dov'era).

## Misure dopo (guardiano nuovo, codice finale)
| braccio | esito | numeri |
|---|---|---|
| verde | ✓ | salto max 0,25 u · radice intercetto 348 coppie, max 0,86 u · coda di scivolata in 5 scene su 11 · prime scritture oltre 0,30: nessuna · 174 scritture |
| rosso | ✓ | 8 scene con la prima scrittura oltre il passo: 0,39 · 0,52 · 0,31 · 1,34 · 0,46 · 0,54 · 0,76 · 0,79 u · coda in 5 scene su 12 · 182 scritture |

Taratura: nelle tre corse del rosso misurate in questo giro (due con la sonda di attribuzione, 9 scene) il rosso aveva almeno 2
scene oltre 0,30 u in tutte e tre (0,43/0,46 · 0,54/2,66/0,79/0,45 · la corsa qui sopra). Il margine più stretto (0,31 u) è vicino
alla soglia: per questo la soglia chiede due scene e non una sola.

## Controlli girati
`node ci-runner.mjs giro scatto-638 piede-598 validate-situations` sul codice finale: **19/20 verdi**.
- scatto-638 ✓ (392 s, verde + rosso) · validate-situations **14/14, impronta 00001505** (940 s) · le 17 sentinelle tutte verdi
  (mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023,
  tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97).
- **piede-598 ✗** (rosso due volte su due, 1714 s): braccio **verde** «giro 626 non giudicato: 2 archi del taglio (servono 3)»,
  con gi18/fail intercetto a 5,57 e 7,30 u dal pallone. I bracci 640 (verde640, rosso640) e 607 verdi; rosso626 verde in una corsa
  e «non riproduce» (mediana 0,32 < 0,4) nell'altra.
  **Non lo porta questo ramo:** lo stesso braccio verde su **main pulito 3ec03a5** (worktree a parte) è rosso uguale:
  «giro 626 non giudicato: 2 archi del taglio (servono 3) · entro 1,0 u solo 7/10», gi18/fail a 3,83 u. piede-598 non è in
  ROSSI-DICHIARATI. → voce nuova qui sotto.
`docs/governo/STABILITA.json` resta fuori dal commit. Non girati: catena notte, mappa intera (le fa il treno). `check-src` verde.

## Resta aperto
- Quale guida sposta il difensore nei primi 0,3 s dell'esito nelle scene senza coda di scivolata (salti 0,45 u nel rosso): non
  attribuito.
- La riga di PO-808 nel backlog parla di seconda scivolata: dopo il 640 il caso è la coda della prima. La madre può aggiornare la voce.

## Voci nuove
- Voce nuova: piede-598 è rosso anche su main 7.999.259 (3ec03a5): il braccio verde vede solo 2 archi del taglio del giro 626 su 3
  e su gi18/fail l'intercetto resta a 3,8-7,3 u dal pallone (tre corse: una su main, due su questo ramo); rosso626 instabile
  (0,32 contro 0,4 in una corsa). Da capire se gi18 ha smesso di produrre l'arco del taglio dopo deviazione-628/allungo-629.
