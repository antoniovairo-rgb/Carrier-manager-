# Giro 656 — PO-843 e PO-842: fine dell'esultanza pulita e nessuno davanti all'eroe

Seguito del giro 651 (inquadratura stretta nelle esultanze corali dei gol decisivi, guardiano `esultanza-651`).
Ramo `sviluppo/giro656-fine-esultanza`, **creato dalla punta di `sviluppo/giro651-inquadratura-esultanza`** (2bf92cf, un commit sopra main
7.999.259): il 651 non è ancora su main e questo giro modifica il suo codice. Unendo il 656 si unisce anche il 651.
Toccati `src/12` (regia dell'esultanza corale, correzione del fotogramma, testimone), guardiano `tests/visual/esultanza-656.mjs`, sonda
`tests/visual/misura-656.mjs`, una riga in `package.json` e una nella MAPPA di `ci-runner.mjs`, foto in `docs/sviluppo/giro656/`.
`GAME_VERSION`, main e `docs/governo` non toccati.

## Causa misurata

Sonda `misura-656` e guardiano `esultanza-656`: gol decisivo forzato (intensità 3, piano corale del giro 637), corpi accesi, vista telefono
412x600, di giorno. Testimone nuovo `__CPM_G656W`: dalla prima esultanza corale al cambio di scena, un campione per fotogramma della camera
**disegnata** (dopo la correzione del giro 96a), col tempo di scena.

**PO-843, uscita.** A fine esultanza la passata del 651 si spegneva in un fotogramma: la regia dell'esito (pallone in rete, lontano) riprendeva
il bersaglio e la correzione del fotogramma del 96a tornava di colpo al suo modo normale. Lo sguardo disegnato girava di 5-9 gradi nel primo
fotogramma e poi di 8-11 gradi a fotogramma per circa 0,6 s di scena: **picco 90-270 gradi al secondo** (guardiano, braccio rosso: 91 · 195 ·
270 gradi/s su corsa sotto la curva, stemma, aeroplano). Una frustata, non un taglio e non una dissolvenza.

**PO-842, compagno davanti.** La misura del 651 (compagno entro 0,6 u dalla linea camera-eroe **in pianta**) conta anche chi sta sotto il
raggio di vista: con la camera a 3-4 u d'altezza chi è vicino alla camera è fuori dal quadro, e chi è a 0,5 u di lato non tocca la sagoma
dell'eroe. Ho misurato la copertura **in 3D**: quindici punti dell'eroe (cinque altezze per tre posizioni di lato, centro e spalle), coperti
se il raggio dalla camera passa nel cilindro di un altro giocatore (raggio 0,30 u, alto 1,85 u) prima dell'eroe; tutti i giocatori, non solo
i quattro del coro. Sul ramo del 651: un punto coperto nello **0-9% dei fotogrammi** (dopo 1,2 s di esultanza), fino al 27% in una corsa
della scivolata in ginocchio; i coprenti erano compagni del coro in arrivo e, in un caso, un avversario.

## Cosa cambia (src/12)

1. **Dissolvenza d'uscita** (rosso `__CPM_NO_G656`): finché dura la stessa scena d'esito, il bersaglio di camera e sguardo resta quello
   dell'ultimo fotogramma dell'esultanza e lo si lascia in 1,6 s di scena, con una curva morbida ai due capi (parte e arriva ferma). Cambio
   di scena, cerimonia, rigori o replay: nessuna dissolvenza.
2. **Correzione del fotogramma in dissolvenza**: durante l'esultanza si conserva la correzione che il 96a dà (rotazione e ottica rispetto
   alla camera della regia); in uscita il 96a lavora nel suo modo normale e il fotogramma disegnato è la miscela delle due col peso della
   dissolvenza. Misurato: lasciando il 96a nel modo dell'esultanza durante l'uscita lo sguardo saltava di 9-14 gradi in un fotogramma a metà
   (il 96a è una funzione a soglia); spegnendolo di colpo saltava di 3-7 gradi al primo fotogramma.
3. **Lato della camera scelto su chi copre davvero**: alla scelta del lato del 651 (corridoio in pianta sui quattro del coro) si aggiunge una
   penalità per la quota dell'eroe coperta in 3D dal punto camera candidato, da parte di chiunque.
4. **La camera sale se qualcuno copre ancora**: misurata dalla camera vera (in ritardo sul bersaglio), se un punto dell'eroe è coperto la
   camera sale fino a 1,6 u (in 0,4 s; ridiscende in 1,5 s), così il raggio passa sopra le spalle di chi sta davanti.
5. Testimone solo collaudo `__CPM_G656W` (in entrambi i bracci).

## Cosa NON cambia

Scelta, durata e coreografia delle esultanze (giri 577, 637), braccia in corsa (152), corsa verso i propri tifosi (420), la stretta del 651
(distanza, ottica, sguardo sul gruppo), gol normali (intensità 0-1), festa di fine partita, cerimonie, rigori, replay, la regia di tutte le
altre scene. La correzione del fotogramma del 96a fuori dalla dissolvenza.

## Misure (guardiano `npm run esultanza-656`, corsa finale)

| | rosso `__CPM_NO_G656` (= giro 651) | verde |
|---|---|---|
| picco di rotazione dello sguardo nei 2 s dopo la fine (corsa · stemma · aeroplano) | 91 · 195 · 270 gradi/s | 20 · 56 · 37 gradi/s |
| dissolvenza | assente | 31-32 fotogrammi, finita a 1,54-1,55 s |
| fotogrammi con un punto dell'eroe coperto (dopo 1,2 s) | 0 · 4,6 · 9,2% | 0,9 · 0 · 3,7% |
| quota media coperta | 0 · 0,026 · 0,031 | 0,001 · 0 · 0,005 |
| eroe, mediana 2ª metà · intero nel quadro | 0,27 · 100% | 0,26-0,27 · 100% |
| errori di pagina | 0 | 0 |

Soglie: verde picco ≤ 90 gradi/s (solo coppie di fotogrammi a ≤ 0,1 s), dissolvenza ≥ 10 fotogrammi e finita entro 2 s, punto coperto
≤ 10% dei fotogrammi e quota media ≤ 0,03, stretta del 651 (≥ 0,24, dentro ≥ 90%); rosso cade se almeno un picco supera 110 gradi/s.
Corse di taratura con la sonda (quattro esultanze, anche la scivolata): verde picco 1,1-3,5 gradi a fotogramma, rosso 5-28.

## Foto

`docs/sviluppo/giro656/656-prima-dopo-badge_tap.jpg` e `656-prima-dopo-airplane.jpg`: stesso gol decisivo forzato, fotogrammi a -0,4 · +0,1 ·
+0,25 · +0,4 · +0,6 · +0,9 · +1,3 · +1,8 s dalla fine dell'esultanza, vista telefono ritagliata sul campo. Sopra il 651, sotto il giro. Prima:
già a +0,1 s la camera è sulla regia larga. Dopo: dal primo piano dell'abbraccio la camera si allarga in circa 1,3 s. Nel braccio di prima
il fotogramma «-0,4 s» è scattato su una stima della durata e cade già dopo lo stacco. Nome visibile: giocatore di prova «Esulta656».

## Controlli

- `npm run esultanza-656`: **verde e rosso come attesi** (tabella sopra).
- `node ci-runner.mjs giro esultanza-656` su 7.999.259 + 651: **18/18 verdi** (esultanza-656, mappa-unica, test:logic, save-compat, replay,
  migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264,
  partita-vera, gk-dive-sync, schermate-97). La catena ha riscritto foto in `docs/collaudo-grafico` e `docs/governo/STABILITA.json`:
  ripristinati, non committati.
- `npm run mappa-unica`: verde (riga nella MAPPA di src/12 accanto a esultanza-651).
- `node tools/check-src.mjs`: ricomposto coerente coi frammenti.
- `npm run esultanza-651` sul ramo: **verde e rosso come attesi** (verde mediana 0,258/0,269, compagno davanti in pianta 0/0,144; rosso
  0,205/0,127 e 0,254/0,741): la stretta del 651 non regredisce con la camera che sale.
- Non girati: `esultanze-637`, `esultanze-577`, `esultanza-152`, `esultanza-420`, `camera-241`, `framing-guard`, la mappa intera (la gira il
  treno). Le passate nuove valgono solo con l'esultanza corale attiva o appena finita nella stessa scena d'esito.

## Cosa resta aperto

- Il gate e le sonde forzano il gol: **nessuna prova in partita vera** con un derby o una finale; nel gioco vero dopo l'esultanza la scena
  d'esito può chiudersi prima che la dissolvenza finisca (allora comanda lo stacco della scena dopo). Non posso confermare l'effetto in una
  stagione giocata.
- La copertura residua (0-4%) è di passaggio: un compagno o un avversario che attraversa la linea mentre la camera arriva sull'abbraccio.
- La misura in pianta del 651 resta nel suo guardiano: non è cambiata qui ed è più severa della copertura in 3D (conta chi è sotto il raggio).
- Quadro largo (PC, tablet) non misurato. **Collaudo sul telefono non fatto.**
