# Rapporto giro 606 — PO-780: il viso di Keith Carr in partita

Ramo `sviluppo/giro606-viso-carr`, da main 7.999.253 (d318b6e). Nessun file di gioco toccato (src/ e CARRIER-MANAGER-AV.html
identici a main), GAME_VERSION e docs/governo non toccati.

## Il difetto c'è su main?

Sì, con il metro di pelle-240: notte, scena di gioco, Keith Carr reso **199,138,105** contro figurina **237,176,143 → 14,0**
(il giro 602 aveva 14,5). Su otto passate a gioco vivo il suo viso sta fra 194 e 213 di rosso, sempre oltre 12. Gli altri visi
tengono la quota, quindi pelle-240 è verde (8/9).

## Causa misurata

In gioco i corpi portano la **testa cotta** (giri 470/502/507: il ritratto della figurina proiettato sulla testa); all'ingresso,
nelle mie corse, avevano ancora la testa del pacchetto (sonda `misura-606.mjs`, colonna COTTA/pacchetto). Per decisione del PO
del 02/12 (giro 532) la testa cotta va confrontata con la **stessa zona del ritratto** (testimone `_rif532`: stessa camera, stessi
pixel, ritratto senza luci né compensazioni). Messi a confronto i tre colori di ogni viso in gioco (mediane di 6 passate):

| viso | figurina → ritratto (stessa zona) | ritratto → resa | figurina → resa |
|---|---|---|---|
| Keith Carr | **8,2** (dL −7,7) | 5,6 (dL −4,4) | 12,2 |
| Noah Marshall | 10,6 (dL −10,4) | 4,8 (dL +4,6) | 6,5 |
| Samuelito Vairo | 3,4 | 4,0 | 6,4 |
| Gary Howard | 4,0 | 3,3 | 6,6 |
| Carter Spencer | 5,2 | 1,6 | 4,7 |
| Reece Pearce | 4,2 | 2,2 | 5,8 |
| Aaron Lane | 3,3 | 2,2 | 5,4 |
| Donald Wright | 4,5 | 0,9 | 3,7 |

- Il riquadro della figurina che usa pelle-240 (x 40-60 %, y 36-50 %) per Keith Carr cade su occhi e dorso del naso, la parte più
  illuminata del ritratto: è 8,2 più chiaro della zona del viso che il primo piano 3D inquadra (guance, barba corta, ombre). **Più di
  metà dei 14 punti sta dentro il suo stesso ritratto**, non nella resa.
- La resa contro il suo ritratto sta a 3,4-5,6 (due corse), dentro lo stesso rumore degli altri visi (Noah Marshall esce più chiaro
  di 4,6, Keith Carr più scuro di 4,4). La mediana delle differenze di luce sui visi cotti è circa 0: nessuno spostamento comune.
- Prova che la compensazione lavora: moltiplicando la K della sua testa cotta per 1,3 il viso sale da 206 a 220 di rosso.

**Conclusione:** non ho trovato una resa sbagliata da correggere nel gioco. Schiarire Keith Carr fino al riquadro della figurina
vorrebbe dire rendere il suo viso più chiaro del suo ritratto, contro la decisione del 02/12. Non ho cambiato il gioco
(No Blind Fix). Non posso confermare come appare sul telefono: la misura è del banco, di notte, 800x450.

## Cosa cambia

- Guardiano nuovo **`npm run pelle-606`**: in gioco, notte, ogni viso con testa cotta deve stare entro **10** dal **suo**
  ritratto, uno per uno (almeno 4 visi). È il controllo per singolo viso che la quota di pelle-240 non fa.
  - Verde: 7 visi, massimo 6,3 (Rupert Hammond), Keith Carr 3,4.
  - Rosso (`__CPM_NO_G606`, provocato dalla sonda perché il gioco non ha un ramo di prima: la K della testa cotta dell'eroe × 0,6,
    cioè un viso scuro fra visi giusti): eroe **14,4 > 10**, il rosso si vede. Sugli stessi visi la quota di pelle-240 avrebbe detto
    **verde** (6 su 7 entro 12): è esattamente la classe di PO-780.
  - Soglia 10 fissata dopo la misura dei due bracci (verde max 6,3 · rosso 14,4). Durata ~5,5 min (due partite).
- Riga nella MAPPA (`src/16-`, accanto a teste-chiare-532) e script npm.
- Sonda `misura-606.mjs` (non è un guardiano): per corpo testa cotta o del pacchetto, resa, ritratto, provocazione della K.

## Cosa NON cambia

Il gioco (nessun file in src/), pelle-240 e le sue soglie, RESA240, D532, teste-chiare-532.

## Controlli

| controllo | esito |
|---|---|
| pelle-240 in misura (partita, notte, verde) | riproduce: gioco Keith Carr 14,0 · quota verde |
| pelle-606 verde + rosso | ✅ verde (max 6,3), rosso 14,4 |
| mappa-unica | ✅ |
| test:logic | ✅ 51/51 |

Non girati: catena grafica e completa (nessun file di gioco toccato), treno.

## Cosa resta aperto

- Voce nuova: pelle-240 confronta le teste cotte col riquadro naso-occhi della figurina, mentre la decisione PO del 02/12 le
  vuole uguali alla stessa zona del ritratto: per i visi con riquadro molto più chiaro del viso (Keith Carr 8,2, Noah Marshall 10,6)
  il metro di pelle-240 segna come scuro un viso fedele. Da decidere se pelle-240 debba usare il ritratto come riferimento per le
  teste cotte (proposta: sì, come pelle-606).
- Festa: nelle mie corse Keith Carr sta a 8,4 (il giro 602 aveva 14,1); i visi dello staff arrivano a 13,3 per le luci della festa,
  che il giro 240 ha dichiarato non compensate. pelle-606 non giudica la festa.
