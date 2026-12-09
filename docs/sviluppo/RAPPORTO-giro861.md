# Rapporto giro 861 — PO-1088 «La luce giusta ai visi scuri nello spogliatoio»

Ramo `sviluppo/giro861-luce-visi-scuri`, base `sviluppo/giro858-spogliatoio-2` (83f7e64). GAME_VERSION e docs/governo non toccati.

## In breve
Il 26-28 del viso scuro (Leone) non era un difetto della luce sui visi scuri: era un errore della misura. Rifatta la misura come fa pelle-240, il difetto vero era un altro: nello spogliatoio **tutti** i visi uscivano troppo chiari e slavati (compagni 12-21, eroe 30,6). Corretto solo sulla pelle delle teste definitive e solo nello spogliatoio. Adesso i 17 visi misurati (dal chiaro al molto scuro) stanno tutti entro la soglia 12, il peggiore a 7,2.

## Causa misurata (sonda `tests/visual/misura-861.mjs`)
1. **Teste provvisorie.** La misura del giro 858 partiva 8,5 s dopo l'apertura. In quel momento la cottura delle teste (una figurina alla volta, `_turno496`) aveva finito **solo il primo corpo**: gli altri avevano ancora la testa del pacchetto. Con i soli corpi già pronti il dE di Greco oscillava da 12 a 19 fra una corsa e l'altra. In partita le teste le prepara `preparaTeste502` già nelle formazioni, quindi nello spogliatoio il giocatore vede quelle **definitive**. Sul banco servono circa 40 s perché siano pronte tutte e sette.
2. **Metro vecchio.** La misura leggeva un riquadro del 5% (sulle labbra) e lo confrontava col riquadro della figurina (occhi e naso). pelle-240 dal giro 331 usa un riquadro 0,18 e dal giro 630 (decisione tua del 05/12) confronta la testa cotta col **suo ritratto ridisegnato sugli stessi pixel**. Col metro vecchio lo stesso viso poteva cambiare di 15-20 punti. Con lo scambio di posti fra due compagni, il dE seguiva la persona e non il posto.
3. **Il difetto vero.** Col metro di pelle-240 e tutte le teste pronte (rosa di prova + 5 visi di controprova):

| viso | prima | dopo |
|---|---|---|
| Conti · Greco · Riva (chiari) | 19,0 · 19,3 · 20,6 | 1,9 · 2,8 · 3,9 |
| Leone · Sala (scuri) | 18,8 · 12,3 | 2,6 · 5,0 |
| Kouame · Ba (molto scuri) | 16,6 · 14,4 | 1,4 · 1,5 |
| Moreno · Johnson · Boateng | 14,6 · 18,7 · 21,5 | 3,0 · 4,5 · 5,5 |
| eroe | 30,6 | 0,9 |
| mister | 4,6-8,7 | 1,1-3,6 |

   Terza rosa, mai usata per la taratura (Mensah, Diallo, Costa, Amrani, Ferri): 6,2 · 6,8 · 5,6 · 7,2 · 5,1, con l'eroe a 1,4 e 0,6 su due avatar.
   Perché succedeva: la testa cotta riceve la stessa compensazione delle luci del corpo (`RESA240.spogliatoio` del ruolo). Quel valore è stato tarato nei giri 854/858 sulla testa del pacchetto, che ha bisogno di fattori alti (2-5). Il ritratto cotto ne vuole meno: con 2-5 esce chiaro, giallino e slavato. L'eroe era il caso peggiore perché nel 858 il suo fattore era stato alzato apposta.

## Cosa cambia
- `src/16` `_materiale470`: solo nello spogliatoio, il fattore della pelle della testa cotta (quello che nelle altre scene è `D532`) viene da `_spog861`. La formula è `D × (RESA compagno / RESA del ruolo) × fL(colore della figurina)^E` per canale, con `SPOG861 = {e: [-0,20, -0,12, -0,16], D: [0,686, 0,442, 0,446]}`. È una sola regola per tutti i ruoli: tarata a iterazioni su 10 visi, l'eroe misurato cade sulla regola dei compagni entro il 5%. L'esponente leggermente negativo schiarisce un po' di più i visi scuri.
- Rosso `window.__CPM_NO_G861`, che si accende anche col rosso 858. Gancio di prova `window.__CPM_SPOG861`, attivo solo con `?cpmtest=1`.

## Cosa NON cambia
Restano com'erano corpo, collo e braccia (`RESA240.spogliatoio` invariata), capelli, la testa provvisoria e tutte le altre scene: il ramo vale solo con `scena240 === 'spogliatoio'`. Restano invariati anche il testimone 240 e la luce della stanza.

## Guardiano `npm run spogliatoio-854` (stessa riga src/16 della MAPPA)
- PELLE ed EROE ora usano il metro di pelle-240 (riquadro 0,18 e ritratto sugli stessi pixel) e **aspettano le teste definitive** di tutti i corpi. PELLE vuole anche la massima entro soglia.
- Nuovo **14) SCURI**: si riapre la stanza con cinque visi scuri seduti (Kouame, Ba, Moreno, Johnson, Costa) e tutti devono stare entro 12.
- Nuovo braccio **rosso861**: PELLE, EROE e SCURI devono uscire rossi.

Esito (una corsa, 4 bracci): `PASS (verde VERDE · rosso ROSSO · rosso858 ROSSO su CAMMINA/TESTE/EROE · rosso861 ROSSO su PELLE/EROE/SCURI)`.
- verde: PELLE 7/7 teste definitive, mediana 3,4, massima 6,8 · EROE 0,9 · SCURI 1,4 / 1,8 / 3,0 / 5,3 / 5,9 · tutti gli altri controlli del 854/858 verdi.
- rosso861: PELLE mediana 18,1, massima 30,6 · EROE 30,6 · SCURI 10,8-18,5.

Foto GLB accesa, telefono 412x915 a 2x, stanza ferma a 2,5 s con le teste pronte: `docs/sviluppo/giro861/861-visi-spogliatoio-prima-dopo.jpg`.

## Catena (solo grafica: src/16 tocca il colore di una scena 3D)
check-src identico · mappa-unica verde · design-system OK · test:logic 51/0 · save-compat 15/0 · griglia-mobile uscita 0. Gli scatti che griglia-mobile riscrive in `docs/collaudo-grafico` li ho rimessi com'erano.
NON girati qui (al trenino): career-critical, pelle-240 e la catena completa. Sulle altre scene non posso confermarlo senza la corsa di pelle-240, ma il codice cambia solo dentro `sc === 'spogliatoio'`.

## Scelte notturne (la più sobria)
1. Ho corretto la testa definitiva invece di aggiungere una luce per i visi scuri. Misurato, una luce in più non serviva: anche i visi scuri erano troppo chiari, non troppo scuri.
2. Il corpo resta com'è (la RESA del 858 è tarata su collo e braccia, e non l'ho rimisurata).
3. Un'unica regola per tutti invece di un valore per viso.
4. Non ho toccato il testimone condiviso 240, ho cambiato solo il modo in cui il guardiano lo arma.

## Cosa resta aperto
- **Testa provvisoria**: se su un telefono lento la cottura non è finita prima dello spogliatoio, per qualche secondo si vede la testa del pacchetto, ancora tarata sulla RESA del 858. Non l'ho misurato su telefono: non posso confermarlo.
- Il collo e le braccia rispetto al nuovo viso non sono misurati (a occhio nella foto non stacca, ma non è una misura).
- Mister: la sua misura cambia di circa 10 punti fra un fotogramma e l'altro, perché si muove. Con la regola sta a 1,1-3,6, senza stava a 4,6-8,7.
- Voce nuova: «Il metro di pelle nei guardiani di scena (spogliatoio-854 lo usava vecchio): controllare che gli altri guardiani di cerimonia aspettino le teste definitive e usino riquadro 0,18 + ritratto».
