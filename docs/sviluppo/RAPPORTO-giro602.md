# Rapporto giro 602 — PO-632: ritaratura della pelle nella parata

Base: `main` 7.999.251 (193749e). Ramo: `sviluppo/giro602-resa-parata`. `GAME_VERSION`, `main` e `docs/governo` non toccati.

## Cosa ha chiesto il PO

Dubbio 3 del giro 331, scelta del PO «Media e ritaratura»: ritarare `RESA240.parata` con la misura nuova (riquadro del viso
di lato 36%, giro 331). `walkout-fermi-197` resta com'e' (media della finestra peggiore di 0,5 s): non toccato.

## Precedente: il giro 438 non e' mai arrivato su main

Lo stesso lavoro era stato fatto dal giro 438 (ramo `sviluppo/giro438-resa-parata`, commit e68cb2d, base 7.999.218), ma
quel commit non e' antenato di `main` (verificato con `git merge-base --is-ancestor` dopo `--unshallow`): su `main` la parata
aveva ancora i valori del riquadro piccolo. Nel frattempo sono arrivati il giro 433 (carnagione scura) e i ritocchi della
testa (giro 470): i numeri del 438 non valevano piu', quindi ho rimisurato su main e ritarato da capo con lo stesso metodo.
Il ramo del 438 si puo' archiviare senza unirlo.

## Misura prima (No Blind Fix), main 7.999.251

`CPM_SCENE=parata CPM_SOLO=verde CPM_MISURA=1 CPM_TOD=night node pelle-240.mjs`, GLB acceso: **mediana 9,3 · massima 11**
(soglia 12). Scarto sistematico per lato:

- eroe: reso 228,191,164 contro figurina 225,173,141 (troppo giallo/chiaro su verde e blu), dE 9,2;
- tetto-dx (4 corpi): tutti piu' scuri della figurina (es. 190,125,90 contro 219,153,116, dE 10,5);
- tetto-sx (3 corpi): piu' scuri, soprattutto sul rosso (134,81,51 contro 164,95,59, dE 11).

## Correzione (solo la parata)

`src/16-scene-3d-cerimonie.jsx`, `RESA240.parata`: per ogni lato fattore nuovo = fattore vecchio × media geometrica di
`fL(figurina)/fL(reso)` per canale (fL = sRGB → lineare) sui corpi misurati. Una sola iterazione.

| lato | prima | dopo |
|---|---|---|
| eroe | 0,362 · 0,267 · 0,255 | 0,351 · 0,214 · 0,183 |
| tetto-sx | 0,47 · 0,37 · 0,355 | 0,656 · 0,444 · 0,411 |
| tetto-dx | 0,179 · 0,111 · 0,090 | 0,239 · 0,150 · 0,118 |

Rosso: `window.__CPM_NO_G602` fa leggere a `resa240` i valori di prima (`RESA240_PARATA_331`), solo per la scena `parata`.
Partita, serata e ritiro non cambiano nel codice (stesso oggetto, stesse chiavi). `ESP240` non toccato.

## Misura dopo

| ora | verde mediana / massima | rosso `__CPM_NO_G602` mediana / massima |
|---|---|---|
| notte | 3,0 / 4,5 | 9,3 / 10,7 |
| tramonto | 3,0 / 4,9 | 9,2 / 10,5 |
| giorno | 3,0 / 4,8 | 9,3 / 10,5 |

Dettaglio notte (dopo): eroe 2,3 · tetto-dx 4,5 / 3,1 / 4,5 / 2,9 · tetto-sx 3,0 / 1,7 / 2,9.
Un secondo giro di taratura avrebbe limato ancora (fattori residui 0,93-1,08), ma su 8 corpi sarebbe adattarsi al campione:
fermato alla prima iterazione.

## Guardiano

`npm run pelle-240` (gia' nella MAPPA, nessuna riga nuova): braccio `rosso602` (solo parata, con `__CPM_NO_G602`) e controllo
in piu' «mediana dei visi della parata <= DE_PELLE/2 = 6» sul verde, con il rosso che deve starci sopra. La soglia di
accettazione dei visi (12) non cambia. Ripreso dal giro 438 con il numero 602.

## Controlli eseguiti (catena grafica: si tocca solo la tinta di una cerimonia)

| controllo | esito |
|---|---|
| pelle-240 completo, notte (tutte le scene, verde + rosso + rosso602) | ✅ verde, 6 min 17 s |
| pelle-240 parata, giorno | ✅ verde |
| pelle-240 parata, tramonto | ✅ verde |
| build-src + check-src | ✅ ricomposto, privacy ok |
| mappa-unica | ✅ |
| test:logic | ✅ |
| save-compat | ✅ 15/15 |
| design-system | ✅ |
| griglia-mobile | ✅ 14 schermate × 5 larghezze (foto rigenerate in docs/collaudo-grafico/g0 riportate a main, non committate) |
| career-critical | ✅ |

Non girati: catena completa e treno (il motore, la partita e la carriera non sono toccati).

## Cosa NON cambia

Le altre scene della pelle (ingresso, gioco, premiazione, festa, serata, ritiro), `ESP240`, la soglia 12, `walkout-fermi-197`.

## Cosa resta aperto

- Nella corsa di notte, in gioco e festa (scene della partita, non toccate) un viso sta oltre soglia: Keith Carr, reso
  196,137,106 contro figurina 237,176,143 → 14,5 (gioco) e 14,1 (festa). Il guardiano passa per la quota (8/9 e 5/6), ma il
  viso e' scuro. Non posso confermare se e' lo stesso su main senza questo giro: la parata non tocca la partita, quindi con
  ogni probabilita' e' pre-esistente.
  Voce nuova: un viso chiaro (Keith Carr, figurina 237,176,143) in partita esce piu' scuro di 14 punti nelle scene gioco e festa.
- Decisione presa di notte senza domande, come da mandato: ritaratura con l'opzione scelta dal PO («Media e ritaratura»),
  una sola iterazione.
