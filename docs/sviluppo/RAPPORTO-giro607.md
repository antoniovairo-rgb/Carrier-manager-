# Giro 607 — PO-779: l'intercetto di gi158 arriva al pallone

Ramo `sviluppo/giro607-intercetto-gi158`, creato da main (60b96a0). GAME_VERSION e docs/governo non toccati.
Punto aperto dal giro 598: «resta un caso a 1,3-1,5 u (gi158 esito ok) in tutte le corse».

## Causa misurata (prima, su main)
- Su **pagina nuova** gi158/ok arriva a 0,10 u (clip `mx-soccer-tackle-2`). Nella **sequenza del guardiano** (gi158 dopo 18, 47, 111)
  resta a **1,42-1,46 u** con la clip `mx-soccer-tackle-3`. La clip della scivolata la sceglie un contatore per corpo (`_gN23`, src/12):
  cambia con le scene giocate prima, quindi il difetto dipendeva dalla clip, non dalla scena.
- Fotogramma per fotogramma (testimone temporaneo nell'attesa `_w598`, poi tolto): il difensore parte a **25 u** dal taglio e nell'attesa
  corre accelerando fino a ~15 u/s; quando la clip parte gli restano **~9,7 u** in ~0,85 s. Il blocco 598 lo porta col passo **tappato a
  9 u/s** (0,45 u per fotogramma nel dump). In `tackle-2` la clip porta il piede fino a 4,5 u davanti alla radice e compensa; in `tackle-3`
  il piede resta a ~0,3 u dalla radice, quindi il corpo arriva tardi: pallone sul taglio col piede a 1,4 u.

## Cosa cambia (solo src/12 + strumenti)
Nel blocco «giro 598» della scivolata `opp_tackle`: sul taglio il passo del corpo è quello che serve per arrivare col pallone
(distanza dal bersaglio / tempo d'arco che resta), **fra 9 e 15 u/s** (15 = la corsa che il difensore aveva già nell'attesa, mai oltre),
e una volta salito resta tale fino al tocco (anche nell'ultimo tratto, quando si passa al pallone vero). Fuori dal taglio resta 9 u/s.
Rosso `__CPM_NO_G607`: passo tappato a 9 u/s come prima.

Strumenti: `misura-598.mjs` accetta `forza` (impone la clip con `__CPM_VAR23_FORZA`, già esistente); sonda nuova `misura-607.mjs`
(4 clip × scene, una pagina nuova per clip, intercetto).

## Cosa NON cambia
Scelta del difensore, scelta della clip, attesa `_w598`, gamba distesa tenuta, vita di `opp_tackle`, esiti, archi, tabella GESTI,
salvataggi. Le altre scivolate (passaggio perso, persa, muro, fallo) non passano dal ramo del taglio: passo invariato.

## Misure (dopo) — misura-607, clip imposta, intercetto, piede-pallone 3D

| clip imposta | gi158 ok verde | gi158 fail verde | gi158 ok rosso | gi158 fail rosso |
|---|---|---|---|---|
| slide-tackle | 0,09 | 0,07 | 0,38 | 0,47 |
| mx-soccer-tackle | 0,07 | 0,20 | 0,28 | 0,15 |
| mx-soccer-tackle-2 | 0,10 | 0,07 | 0,16 | 0,14 |
| **mx-soccer-tackle-3** | **0,01** | **0,07** | **1,51** | **1,13** |

Bracci 607 del guardiano, ripetuti: verde 0,18/0,12 u; rosso (peggiore) 1,00 · 0,91 · 1,93 u.
Sulle altre scene (18, 47, 111) × 4 clip, verde: 22 intercetti su 24 entro 0,52 u.

## Guardiano
`npm run piede-598` ha due bracci in più: **verde607** (gi158 con `mx-soccer-tackle-3` imposta, ok e fallito, entrambi <= 0,5 u) e
**rosso607** (`__CPM_NO_G607`, peggiore >= 0,7 u). Riga della MAPPA esistente (src/12), commento aggiornato.

## Controlli girati
Catena `node ci-runner.mjs giro piede-598 validate-situations scivolate-381 difesa-582 difesa-343 gesto-vocabolario` sul codice finale:
**23/23 verdi** (piede-598 467 s, con i bracci 607 · validate-situations **14/14, impronta 00001505** · scivolate-381 · difesa-582 ·
difesa-343 · gesto-vocabolario · le 17 sentinelle: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system,
tema-unico, griglia-mobile, career-critical, battito-264, partita-vera, render-3d-023, tunnel-285, gk-dive-sync, home-298, schermate-97,
web-237). `check-src` verde.

Rossi incontrati (dichiarati): il primo braccio rosso607 con soglia 1,0 u è uscito a 1,00 (non riprodotto per un soffio); misurato il
rosso altre due volte (0,91 · 1,93) e fissate le soglie a verde <= 0,5 / rosso >= 0,7 (verde misurato 0,01-0,18). Nessuna soglia di altri
guardiani toccata. Non girati: catena `notte` e mappa intera (le fa il treno).

## Resta aperto
- **gi47/fail** oscilla in **entrambi** i bracci (verde 1,52/1,75 con slide-tackle e mx-soccer-tackle in una corsa, 0,38 in un'altra;
  rosso fino a 2,05): pallone a pallonetto (fino a 1,28 u di quota) sull'intercetto. Non è la causa di gi158 e non l'ho chiuso.
- Il resto dei dichiarati del giro 598 (reazione al tiro 519, allungo dell'eroe) è invariato.

## Voce nuova
- Voce nuova: l'intercetto di gi47 con esito fallito arriva a volte a 1,5-2 u dal pallone (pallone a pallonetto), con e senza il giro 607.
