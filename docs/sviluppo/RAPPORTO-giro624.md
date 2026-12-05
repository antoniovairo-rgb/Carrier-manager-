# Rapporto giro 624 — PO-776 «capelli lunghi e caschetti, volti femminili» (con le parole di Antonio 05/12: «Occhio ai volti femminili e capelli lunghi»)

Ramo `sviluppo/giro624-capelli-lunghi`, creato dalla punta di `sviluppo/giro597-testa-brizzolati` (`a5afe91`, che contiene il 589):
il 597 non e' ancora su `main` e la tenda si appoggia alla sua catena di interruttori. Non toccati: `GAME_VERSION`, `main`, `docs/governo`,
`ROSSI-DICHIARATI`, BACKLOG.

Rosso del giro: `window.__CPM_NO_G624` (nessuna tenda: la testa torna quella del 597; si spegne anche con i rossi dei giri precedenti).

**Tutte le misure sono sul banco delle teste (`teste-470.html`: corpo CGTrader vero + blocco TESTE470 vero di src/16, cottura vera, luce
piatta, rendering software headless). Non sono misure del telefono del PO.**

## Misura prima

Nel catalogo le figurine con i capelli sciolti che scendono sotto le orecchie sono la classe **F**: **12**, tutte donne (caschetti lisci
230, 416, 516, 630, 716, 844, 918; lunghi mossi 116, 130, 444, 936; ricci lunghi 8). I «lunghi raccolti» (L, 122, quasi tutti uomini col
codino) hanno gia' il loro nodo dietro e non sono toccati.

`teste-624.mjs`, camera di fronte quasi ortografica (come `misura-568`), unita' u = occhi→bocca, striscia ai lati fra 1,22 e 1,65 u
dall'asse (fuori dalle orecchie 3D, che arrivano a 1,19 u): fin dove scendono i capelli sotto gli occhi.

- figurine F: i capelli ai lati arrivano a **0,84-1,90 u** sotto gli occhi (mascella, collo, spalle);
- resa 3D, tutte e 12: **nessun capello sotto gli occhi** nella striscia. Scarto mediano **1,89 u**.

**Causa:** dal giro 470 la chioma 3D e' la sola maglia del cranio («nessun guscio»): i vertici del cuoio capelluto si spostano verso la
sagoma della figurina, ma il cuoio capelluto finisce sopra l'orecchio. Non esiste geometria per capelli che scendono: un caschetto
diventava un taglio corto da uomo, ed e' questo che rende maschili i volti femminili (foto, colonne «prima»).

## Cosa cambia (src/16)

Solo per la classe F, una **tenda** di capelli (`_tenda624`), figlia dell'osso della testa come i riccioli del 478:
- parte dalla nuca alta (12 mm sopra il centro della testa: aderisce al cranio, niente scalino), gira dietro da una guancia all'altra
  (dai ~70° davanti all'orecchio) e scende **fin dove la figurina ha ancora capelli ai lati**, letto sul ritratto per lato
  (`_lung624`: riga piu' bassa con «pelo» fra 8,8 e 12 cm dall'asse, scendendo dagli occhi senza buchi; si legge in `_leggi470` perche'
  dopo la cottura il ritratto non c'e' piu', e va nel salvataggio su disco del 502 insieme al modello);
- raggio = la chioma piu' larga sopra quel punto + 1→4 mm (i capelli cadono diritti e coprono le orecchie), in fondo rientra del 7 % come
  le punte di un caschetto;
- tagliata a 5 cm sotto il mento: i capelli sulle spalle non hanno ancora un corpo su cui posarsi (i lunghi 8, 116, 130, 444, 936
  finiscono li', la figurina va oltre);
- materiale = quello della testa (tinta 225, luci 240, correzione uK470) con una trama di fili verticali e punte sfrangiate per alfa,
  colore per vertice = colore della chioma letto dal ritratto (con la lettura dei grigi del 597).

Costo: lod0 40x14 quadrilateri (**1.120 triangoli**), lod1 432, lod2 168; una chiamata di disegno in piu' per testa F; nessun costo per
le altre 988 figurine. Trama 128x256 una sola per tutto il gioco.

## Misura dopo

| | 597 (`__CPM_NO_G624`) | giro 624 |
|---|---|---|
| figurine F con capelli 3D sotto gli occhi | **0 su 12** | **12 su 12** |
| scarto mediano fondo resa − figurina (u) | **1,89** | **0,30** |
| controlli di altre classi con tenda o capelli 3D sotto 0,3 u (8) | 0 | 0 |

Per testa (u sotto gli occhi, figurina → resa): 8 1,89→1,60 · 116 1,90→1,60 · 130 1,89→1,60 · 230 1,90→1,03 · 416 1,75→1,44 ·
444 1,90→1,60 · 516 1,16→0,95 · 630 1,29→1,03 · 716 1,67→1,43 · 844 0,84→0,62 · 918 1,89→1,14 · 936 1,90→1,60.
I lunghi si fermano a 1,60 (il taglio sotto il mento); i caschetti restano un po' piu' corti della figurina perche' le punte rientrano
sotto gli 8,8 cm dall'asse dove la lettura si ferma.

Foto: `624-capelli-lunghi-prima-dopo.jpg` — per riga (le 12 F): figurina · di fronte prima · dopo · tre quarti prima · dopo · dietro
prima · dopo.

## Guardiano `npm run teste-624`

`teste-624.mjs` (soglie in `teste-624-soglie.json`, fissate dopo aver visto i due bracci): L scarto mediano <= 0,5 u · C tende sulle F
>= 11 su 12 · K nessuna tenda e nessun capello 3D sotto 0,3 u su 8 controlli. Verde: 0,30 · 12 · 0 → VERDE; rosso (`CPM_NO624=1`):
1,89 ✗ · 0 ✗ · 0 → «ROSSO come atteso». ~60 s a braccio. Riga della MAPPA di `src/16` in `ci-runner.mjs` (`npm run mappa-unica` verde).

## Catena

`node ci-runner.mjs giro teste-624 teste-597 teste-568 barba-589 stempiati-554 capelli-526 volti-507 teste-chiare-532 teste-502 teste-470
teste-496` (+ 17 sentinelle), dentro il turno con attese in primo piano, sul codice finale (build ricomposto, `check-src` ok): **27/28 verdi**.
Verdi: teste-624 57 s · teste-597 69 s · teste-568 56 s · barba-589 127 s · stempiati-554 34 s · capelli-526 416 s · volti-507 752 s ·
teste-chiare-532 403 s · teste-502 209 s · teste-496 228 s · mappa-unica · test:logic · save-compat 113 s · replay · migrazione-194 ·
design-system · tema-unico · griglia-mobile 195 s · render-3d-023 · tunnel-285 201 s · home-298 · web-237 · career-critical 443 s ·
battito-264 319 s · partita-vera 388 s · gk-dive-sync · schermate-97.

**Rosso: teste-470 (3 su 3), NON di questo giro.** Stesse 9 prove fallite + 1 non giudicata del rapporto 597 («barba di lato presente»,
«pelle di lato», D4 non giudicato): vengono dalla basetta del giro 589 (verde con `__CPM_NO_G589`, identico col 597 spento; misurato
nel giro 597 e segnalato al treno). Nessuna di quelle prove guarda i capelli lunghi.

I file che la catena riscrive da se' (`docs/collaudo-grafico/`, `docs/governo/STABILITA.json`) riportati com'erano. Non girati qui: gli altri
guardiani della riga di src/16 (serata, ritiro, volti-neri-515, ...): li gira il trenino. In partita la tenda non e' stata misurata a parte.

## Cosa resta aperto (al PO)

- **Spalle:** i capelli lunghi si fermano 5 cm sotto il mento; per farli posare sulle spalle serve che seguano il corpo (non solo la testa).
- **Forma:** la tenda e' liscia; i lunghi mossi e i ricci lunghi (8, 444, 936) hanno fili diritti, non onde o riccioli.
- **Movimento:** la tenda e' rigida con la testa; girando molto la testa le punte possono entrare nel colletto (non misurato in partita).
- Non posso confermare l'effetto sul telefono: misure solo sul banco.
