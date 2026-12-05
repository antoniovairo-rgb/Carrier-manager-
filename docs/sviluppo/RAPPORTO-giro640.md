# Giro 640 — PO-807: dopo l'intercetto il pallone resta al difensore

Ramo `claude/project-thread-33voqs` (creato da main fb0cbbd, 7.999.257). GAME_VERSION, main e docs/governo non toccati.
Scelta del PO (questionario 05/12, 15:32 ora di Roma): dopo un passaggio intercettato il pallone resta al difensore che l'ha
intercettato e la seconda scivolata non parte.

## Misura prima (main, sonda nuova `misura-640.mjs`)
Sequenza del guardiano 626: 18, 47, 111, 158, 47, 47, 47, solo esito fallito, corpi accesi. Testimone nuovo `__CPM_INT640`
(src/12, ramo del passaggio perso): per ogni passaggio perso dice se c'era un intercettore, se parte una seconda scivolata, che
spinta riceve il pallone e quanto si sposta di lato.

| corsa (main / rosso) | intercetti | seconde scivolate | spinta di lato al pallone | piede-pallone della seconda scivolata |
|---|---|---|---|---|
| misura-626 su main | 7 | 7 | — | 0,10 · 1,41 · 0,50 · 0,25 · 0,09 · 1,01 · 1,09 u |
| misura-640 rosso | 7 | 7 | 12,4 · 9,2 · 11,7 · 8,7 · 13,1 · 11,5 · 9,1 u/s (in alto 2,9-4,3) | 1,44 · 1,32 · 0,70 · 1,26 · 0,28 · 0,12 · 1,05 u |

Su 7 intercetti su 7 il difetto c'è: in un'altra corsa del rosso la seconda scivolata è arrivata fino a 3,91 u dal pallone.

## Causa
In src/12, a fine arco di un passaggio fallito:
1. il ramo generico del post-arco dà al pallone una deviazione a caso (`hlPostVZ` 8-14 u/s di lato, `hlPostVY` 2,5-4,5);
2. il ramo «5.43.2 fail passaggio» riarma `opp_tackle` con `oppActT=0` sull'avversario più vicino al pallone, cioè quasi sempre
   lo stesso difensore che aveva appena intercettato: è la seconda scivolata, che insegue un pallone già deviato;
3. il pallone poi scivolava verso un punto d'assestamento (regola 7.403, tetto x 10) e l'intercettore gli correva dietro
   (gi111: da x 43,4 a 38).

## Cosa cambia (src/12, solo lì)
- Quando l'intercetto del passaggio (scivolata `intercetto`, 7.999.10) arma il volo, il difensore viene ricordato
  (`sr.current._int640`, chiave di scena).
- A fine arco, se quella scena ha un intercettore: spinta del pallone a zero (niente deviazione, niente rimbalzo), nessuna seconda
  scivolata, e lui diventa il raccoglitore (`_pkCol415`, il driver del 7.415 lo porta a 1,2 u dal pallone quando la sua scivolata
  è finita).
- Nel post-arco della stessa scena il pallone non scivola più verso il punto d'assestamento: resta dove l'ha fermato.
- Rosso `__CPM_NO_G640` = comportamento di main. Testimone solo-sonde `__CPM_INT640`, in entrambi i bracci.

Visto nelle tracce: dopo l'intercetto spesso il difensore riparte e porta il pallone (pallone a 0,11-0,14 u da lui mentre si
sposta di 5-8 u verso la nostra porta). Lo considero corretto (ha il pallone e gioca), ma non è una cosa che ho deciso io: è il
comportamento già esistente del raccoglitore.

## Cosa NON cambia
Scelta del difensore e del punto di taglio, scivolata dell'intercetto (598/607/626), esiti, il compagno che fa comunque il
movimento in profondità, il passaggio fallito senza intercettore (nessun avversario a portata: ramo di prima), i rami di tiro,
cross, dribbling e difesa. A corpi spenti (gate) la logica vale uguale, la firma golden non cambia (impronta 00001505).

## Misure dopo (stessa sonda)
| braccio | intercetti | seconde scivolate (testimone / ossa) | spinta al pallone |
|---|---|---|---|
| verde | 7 | 0 / 0 | 0,0 u/s su tutti e 7 |

Spostamento di lato del pallone nel verde: 0,46 · 0,09 · 0,15 · 1,01 · 0,31 · 0,01 · 3,84 u; l'ultimo valore è il difensore che
corre col pallone in diagonale (pallone a 0,14 u da lui), non una deviazione.

## Guardiano
`npm run piede-598` (riga della MAPPA esistente, src/12), due bracci nuovi:
- **verde640**: almeno 5 intercetti, nessuna seconda scivolata né nel testimone né nelle ossa, spinta al pallone 0 su tutti;
- **rosso640** (`__CPM_NO_G640`): seconda scivolata su almeno 5 e spinta di lato mediana >= 8 u/s.
Esiti a parte, sul codice finale: verde640 ✓ · rosso640 ✓ (7 su 7, mediana 11,5 u/s).
`misura-598.mjs` ora azzera e restituisce anche `__CPM_INT640` (per gli altri bracci nessun effetto).

## Controlli girati
Catena `node ci-runner.mjs giro validate-situations piede-598 scivolate-381 difesa-582 difesa-343` sul codice finale:
**22/22 verdi**, nessuna ripetizione: validate-situations **14/14, impronta 00001505** (878 s) · piede-598 (812 s, tutti e sette i
bracci, compresi verde640 e rosso640) · scivolate-381 (852 s) · difesa-582 (367 s) · difesa-343 (275 s) · le 17 sentinelle (mappa-unica,
test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237,
career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). Nessuna soglia di altri guardiani toccata.
`docs/governo/STABILITA.json`, se scritto dal runner, resta fuori dal commit. Non girati: catena `notte`, mappa intera (le fa il treno).
`check-src` verde.

## Foto
`docs/sviluppo/giro640-prima-dopo.jpg`: gi47, esito fallito, corpi accesi, prima (rosso) sopra e dopo sotto, tre momenti dopo
la fine dell'arco. ⚠️ In headless il tempo di scena scorre molto più lento del reale: i tre momenti sono in tempo di parete.

Nella foto «prima», al centro, il difensore è a terra nella seconda scivolata; «dopo» è in piedi col pallone.

## Coordinamento col giro 638
Le righe di `_ruba92` (ripartenza «dai e vai» dell'intercettore, 7.999.92) **non le ho toccate**: nessun conflitto atteso su
quelle righe. È probabile che la corsa col pallone vista nelle tracce sia proprio quella ripartenza.

## Resta aperto (dichiarato)
- Il corpo del difensore che torna indietro di scatto di 3,4-3,7 u (voce del giro 626): non misurato qui. Senza seconda scivolata
  quel caso potrebbe non presentarsi più, ma non posso confermarlo.
- Sul passaggio «murato» (blocked/wall_blocked/dispossessed/beaten) l'intercettore è lo stesso canale: anche lì ora il pallone
  resta a lui. Non ho una sonda dedicata a quegli esiti.
- Il fallo (gi150/success) del giro 619, invariato.

## Voci nuove
Nessuna.
