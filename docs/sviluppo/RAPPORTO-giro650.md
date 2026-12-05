# Rapporto giro 650 — PO-834 «l'intervento difensivo dell'eroe non deve essere mai da tergo»

Parole del PO (05/12 18:57): «l'intervento difensivo dell'eroe non deve essere mai da tergo, l'eroe deve essere rivolto verso il pallone e l'avversario».
Ramo `sviluppo/giro650-interventi-fronte`, da main 7.999.259. GAME_VERSION non toccata.

## Misura prima (difetto riprodotto)
Sonda nuova `tests/visual/misura-650.mjs` + testimone `__CPM_TERGO650` (src/12, solo banco). Tutte le 30 scene difensive
(`SITUATIONS` con type `def`), esito riuscito e fallito, corpi GLB accesi, teatro acceso. Al contatto (piede dell'eroe più vicino al
pallone mentre suona la clip di contrasto) si misura il facing del CORPO disegnato (media spalle + anche, non la radice):
- **palla** = angolo fra il corpo dell'eroe e la direzione eroe → pallone;
- **tergo** = angolo fra il facing del portatore e la direzione portatore → eroe (180° = eroe alle spalle).

Su main: corpo oltre 60° dal pallone in **30 contatti su 60**; intercetto gi31 con la **schiena al pallone (172°)**; colpi di testa
difensivi gi36/44/134 a 120-177°; contrasti da tergo (portatore entro 2,5 u, > 120°) circa 1 su 4 (gi31, gi54, gi135, gi137, gi168).

Causa: il corpo GLB dell'eroe gira col proprio movimento (la spinta della scivolata 7.420 verso la linea di passaggio) o con la mira
7.517/7.636, che sul contrasto punta il bersaglio dell'arco; sull'intercetto quel bersaglio è l'eroe stesso, quindi una direzione
qualsiasi. Nessuna regola girava il portatore verso il difensore che arriva.

## Cosa cambia (src/12, facing dei corpi GLB, rosso `window.__CPM_NO_G650`)
1. Nella scena difensiva dell'eroe (`hl_result`, `hlDef`, gesto `tackle` o `header`) il corpo dell'eroe si gira verso il pallone
   (dt·10), misurando il facing sul corpo disegnato (alcune clip, come `slide-tackle`, girano il bacino di 90° rispetto alla radice);
   entro 0,45 u dal pallone la direzione resta quella raggiunta (niente piroetta sul pallone che passa fra i piedi). Anche la mira del
   gesto prende quella direzione. Escluso l'allungo sul gol subito del giro 629, che punta il piede sul pallone.
2. Il portatore del duello (memorizzato per la scena in `sr.current._tc650`), finché ha il pallone ai piedi (entro 1,5 u) e l'eroe è
   entro 7 u, si gira verso l'eroe (dt·8), come il difensore del tunnel del giro 585: l'attaccante affronta il difensore che arriva.

## Cosa NON cambia
Esiti, pallone, archi, posizioni dei corpi, scelta delle clip, scivolate degli avversari (opp_tackle), allungo 629, colpo di testa
offensivo 419. Nessun cambio a carriera o salvataggi.

## Misura dopo (stessa sonda, 30 scene × 2)
Corpo oltre 60° dal pallone in **5 contatti su 60** (gi36 riuscito testa 61°, gi132 riuscito 83° e gi157 riuscito 61° col pallone che
arriva addosso all'eroe a 0-0,05 u, gi136 senza clip né contatto vero, piede a 1,5-5 u); da tergo sui contrasti a terra: 1 (gi157 riuscito).

## Guardiano `npm run interventi-650` (riga nella MAPPA src/12|src/13)
8 scene (31, 34, 44, 54, 129, 135, 137, 168) × riuscito/fallito, i due bracci insieme su due browser (~9 min).
- verde: contatti 15 · mediana palla **10°** · entro 45° 14/15 · contrasti col portatore vicino 11, **da tergo 0**, mediana tergo 9°.
- rosso (`__CPM_NO_G650`): mediana palla **64°** · entro 45° 2/15 · **da tergo 6/12**, mediana tergo 133°.
Esito: ✅ VERDE (verde + rosso).

## Altri controlli
- `npm run mappa-unica`: ✅.
- `node tools/check-src.mjs`: ✅ identico byte per byte.
- gate `validate-situations`: ✅ PASS 14/14, fingerprint 00001505, 0 failure.
- `interventi-650` rigirato dopo l'ultima ripulitura (helper `_yaw650` spostato fuori dal ciclo dei corpi, zero allocazioni per
  fotogramma): ✅ verde + rosso.
- `piede-598` (braccio verde): **ROSSO 4 volte su 4 sul ramo**, verde 2 su 2 su main girato nelle stesse condizioni. Motivi: «giro 626 non
  giudicato: 2 archi del taglio (servono 3)», mediana 0,73-0,74 u, entro 1,0 u 6-8/10-11. I difetti cadono su gi18 (intercetto
  avversario, 3,8-4,3 u in 3 corse) e gi150 riuscito (fallo, 3,1-3,4 u, ma 3,44 anche con `__CPM_NO_G650`). MISURATO che la correzione
  NON si attiva in quelle scene: contatore sui due rami nuovi = 0 attivazioni su gi18; misura-650 = 0 fotogrammi di scena difensiva in
  18, 47, 111, 158, 30, 150, 53. Una corsa del ramo con `__CPM_NO_G650` ha dato 3 archi e gi18 a 0,19 u. Non posso confermare la causa:
  la logica nuova è provata spenta lì, restano solo differenze di tempo per fotogramma (il guardiano è dichiarato sensibile al carico,
  PO-827). Va giudicato dal treno prima dell'unione.
- `allungo-629` e il resto della catena completa (motore): NON girati in questo giro; li giudica il treno.

## Foto
`docs/sviluppo/foto-giro650/650-prima-dopo-gi31.jpg` (gi31 intercetto riuscito, fermo al contatto; sinistra rosso, destra verde).
Onestà: su questa scena e in questa corsa la differenza a occhio è piccola (19° → 34° calcolati sul fotogramma fermato, il facing al
contatto varia da corsa a corsa); i numeri del guardiano sono la prova, la foto mostra solo che la scivolata resta credibile.

## Resta aperto
- piede-598 rosso sul ramo (sopra): da giudicare sul treno.
- Voce nuova: sui contatti col pallone che arriva addosso all'eroe (gi132, gi157 riusciti, distanza 0-0,05 u) il corpo resta a 60-83°:
  la direzione si blocca a 0,45 u e il pallone arriva da un fianco; non posso confermare se a occhio si nota.
- Voce nuova: gi136 (gesto «lunge» con `actType` cross/null) non ha un contatto vero (piede a 1,5-5 u dal pallone): scena difensiva senza intervento.
- Il collaudo sul telefono resta del PO.
