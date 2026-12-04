# Giro 575 — PO-755: rientro e finta di corpo «fatti da noi»

Ramo `claude/project-thread-pvj9lx`, creato dal ramo del giro 572 (`sviluppo/giro572-doppio-passo`, commit 82be7ce, che contiene
anche il 570), perché nessuno dei due è ancora su main e la funzione da riusare (`_sterzata570` con la tabella come parametro) sta lì.
Richiesta: censimento gesti del 04/12 (PO-754, `censimento-gesti/CENSIMENTO-gesti.md`), domanda del PO «ci sono anche nuovi gesti da
migliorare? ad esempio esultanze, finte, …»; il censimento mette rientro e finta di corpo come primo giro consigliato.

## Cosa ho misurato prima (comportamento del ramo 572 = braccio rosso)

- Tabella GESTI: `dribble_inside → change`, `dribble_feint → feint`, e nel corpo `feint` è la stessa clip `change-direction`.
  Nel doppio gesto (`_fnt39.c`) la preparazione «rientro» e «finta» montava `change`.
- `change-direction` sul corpo (provini-575, vista da davanti): il bacino gira di **179,5 gradi** (un giro su se stessi) e il busto
  si piega di 73 gradi di lato. È lo stesso gesto per due giocate diverse.
- In partita: 6 scene su 6 di rientro e di finta montano `change-direction` (braccio rosso del guardiano, sotto).

## Cosa cambia (solo `src/12-three-match-view.jsx`, più il ricomposto)

1. **`CHIAVI575R` + `_rientro575`** e **`CHIAVI575F` + `_finta575`** (marcatori `RIENTROFINTA575-INIZIO/FINE`, subito dopo il blocco
   del 572): stessa funzione `_sterzata570`, base la conduzione (`dribble`), due tabelle nuove.
   - Rientro (destro): 0,16 piccola apertura verso l'esterno · 0,36 tocco d'INTERNO col destro, la gamba attraversa davanti al corpo con
     la punta in fuori · 0,56 il bacino si gira verso dentro (sinistra) e spinge il sinistro · 0,78 uscita · 1,00 ritorno alla conduzione.
   - Finta di corpo (destro): 0,14 baricentro giù · 0,32 passo e spalla a SINISTRA senza toccare il pallone · 0,48 il peso torna ·
     0,66 spinta a destra col destro d'esterno · 0,84 uscita · 1,00 ritorno.
   - Lato −1 = specchio (mancino). 9 ossa, 42 fotogrammi, 1,375 s ciascuna. Nessun asset nuovo, nessuna licenza nuova.
2. **`_mkGestures`**: ogni corpo con `change` e `dribble` riceve i gesti `rientro` e `finta` (destri) e `_gRientroL575` /
   `_gFintaL575` (specchiati), costruiti una volta per pacchetto. Blocco a parte, dopo quello del 572.
3. **GESTI** `dribble_inside → rientro`, `dribble_feint → finta`; **`_scegliGesto23`**: l'eroe mancino usa lo specchio, il testimone
   `__CPM_VAR23.rientro` / `.finta` porta il nome vero della clip; **doppio gesto** (`_fnt39.c`): la preparazione «rientro» monta
   `rientro`, la preparazione «finta/dribbling» generica monta `finta`.

**Rosso `__CPM_NO_G575`**: le clip non si costruiscono, i gesti `rientro` e `finta` sono la vecchia `change-direction`.

## Cosa NON cambia

- Il gesto generico `feint` (ripiego della roulette senza clip, e la finta quando l'etichetta non promette nulla) resta `change`.
- Sterzata (570) e doppio passo (572): nessuna riga toccata. Posizioni, pallone, esiti, camera: nessuna riga.
- GAME_VERSION, docs/governo, main: non toccati.

## Misure (provini sul corpo CGTrader LOD1, `provini-575.mjs`, sorgente = src/12)

Imbardata = rotazione del bacino attorno alla verticale; «dentro» = verso il centro (sinistra per il destro). Piede dentro = quanto il
piede del tocco passa oltre il bacino verso l'altro piede. Busto finta/uscita = inclinazione massima di lato verso la finta e verso
l'uscita, con il momento (u = frazione del gesto).

| clip | imbardata max (dentro / fuori) | piede dentro | busto finta @u | busto uscita @u | sotto il prato |
|---|---|---|---|---|---|
| dribble (base) | 10,2° (4,2 / 10,2) | −1,7 cm | 5,8° @0,17 | 3,1° @0,51 | 0 |
| change-direction (prima) | **179,5°** (176,6 / 179,5) | 30,9 cm | 73,2° @0,50 | 9,1° @0,88 | 0 |
| **rientro575** | **23,4°** (23,4 / 10,3) | **18,4 cm** | 6,8° | 0,8° | 0 |
| **rientro575~m** | **37,8°** (37,8 / 3,4) | **26,9 cm** | 7,7° | 7,5° | 0 |
| **finta575** | **29,4°** (18,9 / 29,4) | −1,2 cm | **17,2° @0,29** | **9,6° @0,61** | 0 |
| **finta575~m** | **13,3°** (11,8 / 13,3) | −4,4 cm | **10,2° @0,34** | **12,2° @0,68** | 0 |

Destro e sinistro non sono simmetrici perché la conduzione di base non lo è (già visto nel 572). La prima tabella della finta dava
12,5° e 5,5° di busto verso la finta: l'ho rinforzata una volta (busto −28/+22, bacino ±16/20) prima di fissare le soglie.

Foto per il collaudo a occhio (12 fotogrammi, vista da davanti, dal lato del difensore; nessun nome di giocatore), in
`docs/sviluppo/giro575/` e nella cartella del progetto `giro575/`: `prima-change-direction.jpg`, `dopo-rientro-destro.jpg`,
`dopo-rientro-sinistro.jpg`, `dopo-finta-destro.jpg`, `dopo-finta-sinistro.jpg`.

## Guardiano `npm run rientro-575` (corpi accesi)

- A. tabella `dribble_inside → rientro`, `dribble_feint → finta`.
- B. provini: le quattro clip esistono; tutte con imbardata ≤ 60° e ≤ 2 cm sotto il prato; rientro con imbardata verso dentro ≥ 15°
  (e più che verso fuori) e piede del tocco dentro ≥ 10 cm; finta con busto verso la finta ≥ 8° e poi verso l'uscita ≥ 8°, in
  quest'ordine. **Soglie fissate dopo la prima misura** (dichiarato): separano `change-direction` (179,5°) e la conduzione (busto
  d'uscita 3,1°, piede dentro −1,7 cm) dalle clip nuove.
- C. partita: 6 scene del catalogo (rientro: gi12 «Rientra e tira» e gi164 «Rientra e tira col sinistro» col destro, gi12 col mancino
  forzato; finta: gi3 «Dribbling portiere e tiro» e gi82 «Dribbling e cross in area» col destro, gi3 col mancino) devono montare
  `rientro575` / `finta575` (`~m` per il mancino), mai `change-direction`.
- Esiti: vedi «Controlli».

## Controlli

- **`npm run rientro-575`**: verde A ✓ · B ✓ · C 6/6 scene con le clip nuove; rosso (`__CPM_NO_G575` + `CPM_ROSSO575`) B senza clip,
  C 0/6 con `change-direction` su tutte. `✅ PASS rientro-575` (235 s). Riga nella MAPPA esistente di src/12-13, `mappa-unica` verde.
- **Catena** `node ci-runner.mjs giro rientro-575 doppio-572 sterzata-570 dribbling-226` (i quattro guardiani dei dribbling + 17
  sentinelle): **21/21 verdi** su 7.999.246 + rami 570/572 + questo giro, nessun passo ripetuto: rientro-575 (231 s), doppio-572 (214 s),
  sterzata-570 (202 s), dribbling-226 (648 s), mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico,
  griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
  Le foto rigenerate da griglia-mobile (`docs/collaudo-grafico`) e la riga di `STABILITA.json` le ho rimesse com'erano.
- Non girati qui (li gira il treno con la mappa intera, decisione PO 20/11): il gate `validate-situations` e gli altri guardiani della
  riga di src/12.

## Cosa resta aperto

- **Giudizio a occhio del PO**: le pose sono mie, misurate ma non confrontate con un calciatore vero. La finta di corpo è moderata
  (10-17° di busto): se al telefono non «si legge», si alza la tabella.
- Il gesto è sovrapposto alla conduzione: le gambe portano ancora un po' della corsa di base. Non misurato a schermo in partita.
- In headless il tempo-scena scorre lento: il guardiano giudica QUALE clip monta, non il tempismo a schermo.
- Il catalogo ha solo 4 azioni di rientro (2 usate) e 39 di finta/dribbling generico (2 usate). Le varianti sorteggiate dal motore senza
  etichetta usano la stessa tabella GESTI: non posso confermarlo con una scena del motore puro.
- Il ramo porta con sé 570 e 572: va unito dopo di loro (o al loro posto).
