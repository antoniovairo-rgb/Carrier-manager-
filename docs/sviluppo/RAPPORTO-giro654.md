# Giro 654 — PO-837: dopo il fallo subito la caduta ferma l'eroe

Ramo `sviluppo/giro654-caduta-ferma`, creato dalla punta di `sviluppo/giro631-fallo-gi150` (41fcf81 = main 7.999.259 + giri 631 e 640):
il giro 631 non è ancora su main (main è a 3ec03a5, 7.999.259) e questa correzione parte dal momento della caduta che il 631 ha spostato
al tocco. **Va unito dopo (o insieme a) il giro 631.** GAME_VERSION, main, docs/governo e ROSSI-DICHIARATI non toccati.
Decisione di Antonio, 5/12 19:43 ora di Roma: «Sì, la caduta lo ferma».

## Causa misurata (prima)
Testimone nuovo `__CPM_G654` (src/12, solo banco, scritto dal GIOCO in tempo di scena, uguale nei due bracci): dal fotogramma in cui
l'orologio della caduta (7.999.8) parte fino a fine «a terra» (2,45 s), lo spostamento in pianta della radice dell'eroe e del suo bacino.
Scena 150 «Dribbling provocatorio — il fallo c'è!» riuscita (`win_freekick`), corpi accesi, teatro acceso, una pagina nuova per ognuna
delle quattro clip della scivolata (pilota `misura-598`, come `fallo-631`).

- **Spostamento della radice durante la caduta: 9,40 · 9,51 · 9,66 · 9,40 u** (4 clip su 4; secondo giro 8,40-9,71). Il giro 631 aveva
  visto ~5 u in 0,9 s: misurato fino a fine «a terra» è quasi il doppio.
- Tracciato per fotogramma (`__CPM_G654TR`, solo sonda): l'eroe continua a correre a passo pieno (0,4-0,5 u per fotogramma da 0,05 s)
  da x 33 fino a x 42,8 mentre l'orologio della caduta va da 0 a 1,75 s, poi torna indietro a x 42,02 e si ferma lì. 42 è il tetto del
  bersaglio dell'eroe nell'esito (`_cap58` = AWAY_GOAL_X − 4): **la caduta cambia solo la clip, la guida dell'eroe continua a portarlo
  verso il bersaglio della scena**. Quanto scorre dipende da dove l'eroe è caduto rispetto a quel tetto: nelle foto, su altre corse,
  2,5 u e 0,65 u (caduta arrivata più vicina al tetto).

## Cosa cambia (src/12, un blocco), rosso `__CPM_NO_G654`
Subito prima del ciclo che copia la posizione sui corpi disegnati (dopo TUTTE le guide dell'eroe: driver ordinario, copione, esultanza):
dall'inizio della caduta (orologio > 0) a fine rialzata (orologio 4,4 s), nell'esito, la posizione dell'eroe è fissata al punto in cui è
caduto più una scivolata che si spegne in fretta: velocità del momento × 0,12 s × (1 − e^(−t/0,12)), tetto 0,6 u. È l'inerzia di chi
inciampa, non la corsa. La velocità del driver (`_hvx/_hvz`) è azzerata finché dura, così alla fine della rialzata la guida riparte da
ferma. Solo coi corpi accesi (`hero._glbDriven`), come il giro 631.

## Cosa NON cambia
- Quando l'eroe cade (giro 631: al tocco della scivolata), le clip della caduta (trip/fallen/standUp), esito, fischio, punto della
  punizione, cartellino, pallone, camera, difensore.
- Dopo la rialzata (orologio ≥ 4,4 s) la guida dell'eroe torna quella di prima.
- A corpi spenti (banco del gate, GLB OFF) il blocco non fa nulla: gate bit-identico.
- Nessun salvataggio toccato. Il resto del testimone esistente non cambia.

## Misure (dopo) — guardiano `npm run caduta-654` (riga nella MAPPA di src/12)
| braccio | spostamento della radice dall'inizio caduta a fine «a terra» (4 clip) |
|---|---|
| verde | **0,60 · 0,34 · 0,20 · 0,60 u** (bacino 0,23-0,94 u: la clip stessa muove il bacino) |
| rosso `__CPM_NO_G654` | **9,40 · 9,51 · 9,66 · 9,40 u** (secondo giro 8,40-9,71) |

Soglie: verde ≤ 0,8 u su 4 clip su 4 con l'orologio oltre 1,0 s; rosso ≥ 2,0 u su almeno 3; meno di 4 cadute misurate = non giudicato
= rosso.

## Foto
`docs/sviluppo/giro654/654-prima-dopo-caduta.jpg` (anche in /mnt/project-files/giro654/), sonda `tests/visual/foto-654.mjs`, clip
mx-soccer-tackle: quattro fotogrammi per braccio all'orologio della caduta 0 · 0,7 · 1,4 · 2,2 s, con la scena ferma durante lo scatto.
Sopra (prima) l'eroe corre via e cade vicino all'area, 9,40 u avanti, con il difensore rimasto indietro a terra; sotto (dopo) cade sul
posto, 0,34 u. Nomi in scena: solo il nome di prova «FOTO654» e nomi inventati. La camera segue l'eroe: lo spostamento si legge sulle
linee del campo e sulla distanza dal difensore.

## Controlli girati
Catena `node ci-runner.mjs giro caduta-654 fallo-631 piede-598 caduta-eroe validate-situations` (5 + 17 sentinelle) sul codice finale:
**21/22 verdi** — caduta-654 · fallo-631 · caduta-eroe · validate-situations **14/14, impronta 00001505** · le 17 sentinelle
(mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285,
home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). `check-src` verde.

**Rosso: `piede-598`, solo il braccio `rosso607`** (gi158, intercetto con mx-soccer-tackle-3, rosso `__CPM_NO_G607`): «il rosso non
riproduce: peggiore 0,44 u (atteso ≥ 0,7)», 2 corse su 2 nella catena (0,44 e 0,38). Tutti gli altri bracci verdi (verde, rosso, rosso626,
verde607, verde640, rosso640). **Rosso anche senza il mio giro**: stesso braccio sulla base (`sviluppo/giro631-fallo-gi150`, 41fcf81, in
una copia pulita), peggiore 0,51 u. Il mio blocco vale solo durante la caduta dopo un fallo subito, gi158 è un intercetto. → voce nuova.

Prima della catena, a parte: `fallo-631` girato in parallelo a `caduta-654` aveva dato 0,53 u contro 0,5 su mx-soccer-tackle-2 (gioco;
sonda 0,14); rifatto da solo verde (0,05-0,20 u) e verde anche nella catena. Il mio blocco parte nel fotogramma della caduta, dopo il
punto in cui il 631 scrive la sua misura: non la tocca.

## Cosa resta aperto
- Voce nuova: nella fase «a terra» (orologio 1,45-2,45 s) il bacino dell'eroe sale fino a 0,92 (testimone `__CPM_CADUTA8.bacino.fallen`
  [0,17 · 0,92], uguale nei due bracci) e nelle foto a 2,2 s l'eroe è già in piedi col pallone: la fase «a terra» non sembra tenerlo a
  terra. Non toccato qui (riguarda le clip della caduta, 7.999.8); non posso confermare se è voluto.
- Voce nuova: la velocità dell'eroe all'inizio della caduta, stimata sul fotogramma, varia molto fra corse (1,6-9 u/s): la scivolata
  breve è quindi fra 0,2 e 0,6 u. Se Antonio la vuole sempre uguale, si può fissare.
- Voce nuova: `piede-598` braccio `rosso607` rosso anche sulla base del giro 631 (peggiore 0,38-0,51 u contro ≥ 0,7): il rosso del
  giro 607 non riproduce più; da guardare col giro 607 (forse i giri 626/640 hanno cambiato il passo del taglio).
- Resa sul telefono: non posso confermarla, misurata solo sul banco. Non girate la catena `notte` e la mappa intera (le fa il treno).
