# Giro 572 — PO-505: il doppio passo «fatto da noi»

Ramo `sviluppo/giro572-doppio-passo`, creato dal ramo del giro 570 (`sviluppo/giro570-sterzata`, commit ec6616888), perché il 570
non è ancora su main e la funzione da riusare sta lì. Decisione PO 18/11 07:10 (BACKLOG PO-505): «Fatta da noi», doppio passo a
fotogrammi chiave, niente clip CMU.

## Cosa ho misurato prima (comportamento di main = braccio rosso)

- Tabella GESTI: `double_step → change`. Nel doppio gesto («Doppio passo e tiro», «Step-over e cross») la preparazione montava `change`.
- `change-direction` sul corpo (provini, vista da davanti): un giro su se stessi; il piede destro **non passa mai dentro e poi fuori**
  (escursione dentro→fuori 1,8 cm destro, 15,5 cm sinistro). Non è un doppio passo.
- In partita: 5 scene su 5 di doppio passo montano `change-direction` (braccio rosso del guardiano, sotto).

## Cosa cambia (solo `src/12-three-match-view.jsx`)

1. **`_sterzata570` prende la tabella come parametro** (`K`, se manca vale `CHIAVI570`): tre righe toccate dentro la funzione del 570
   (firma e due letture della tabella). La sterzata non cambia: stessa tabella, stesso risultato.
2. **`CHIAVI572` + `_doppio572`** (marcatori `DOPPIOPASSO572-INIZIO/FINE`, subito dopo il blocco del 570): base la conduzione
   (`dribble`), dieci pose chiave. 0,10 caricamento · 0,20 il destro passa **dentro**, davanti al pallone · 0,31 il destro gira
   **sopra** il pallone, alzato · 0,42 appoggia **fuori** a destra e il busto finta a destra · 0,55-0,77 lo stesso giro col sinistro
   verso sinistra · 0,89 uscita · 1,00 ritorno alla conduzione. Lato −1 = specchio (si comincia col sinistro). 10 ossa, 42 fotogrammi,
   1,375 s (il gioco la adatta alla finestra del gesto come le altre clip). Nessun file nuovo negli asset.
3. **`_mkGestures`**: ogni corpo con `change` e `dribble` riceve il gesto `doppio` (destro) e `_gDoppioL572` (sinistro), costruiti
   una volta per pacchetto. Blocco a parte, dopo quello del 570.
4. **GESTI** `double_step → doppio`; **`_scegliGesto23`**: l'eroe mancino comincia col sinistro, il testimone `__CPM_VAR23.doppio`
   porta il nome vero della clip; **doppio gesto** (`_fnt39.c`): la preparazione «doppio passo» monta `doppio`.

**Rosso `__CPM_NO_G572`**: la clip non si costruisce, il gesto `doppio` è la vecchia `change-direction` (comportamento di main).

## Cosa NON cambia

- Rientro (`dribble_inside`) e finta restano su `change` / `feint`. Posizioni, pallone, esiti, camera: nessuna riga.
- Non toccate le zone dei giri 567 (rigori) e 569 (pallone sulla testa); del 570 solo la firma della funzione (punto 1).
- GAME_VERSION, docs/governo, main: non toccati. Nessun asset nuovo, nessuna licenza nuova (la clip nasce dalla conduzione del pacchetto).

## Misure (provini sul corpo CGTrader LOD1, `provini-572.mjs`, sorgente = src/12)

Per ogni piede, nella sua metà del gesto: quanto passa dentro (oltre la linea del bacino, verso l'altro piede), quanto va fuori dopo,
escursione dentro→fuori, quota massima del piede sopra il piede fermo.

| clip | 1° piede dentro / fuori / escursione / alzato | 2° piede dentro / fuori / escursione / alzato | sotto il prato |
|---|---|---|---|
| dribble (base) | −2,1 / 14,0 / 11,9 / 19,4 cm | 0,9 / 19,1 / 20,0 / 28,3 cm | 0 |
| change-direction (prima) | 17,2 / −15,4 / 1,8 / 46,4 cm | 19,0 / −3,5 / 15,5 / 38,0 cm | 0 |
| **doppio572** (destro poi sinistro) | **16,2 / 53,1 / 69,3 / 46,4 cm** | **14,1 / 39,1 / 53,2 / 50,7 cm** | 0 |
| **doppio572~m** (sinistro poi destro) | **23,1 / 40,5 / 63,7 / 44,7 cm** | **26,6 / 39,4 / 66,0 / 50,6 cm** | 0 |

Busto: oscilla 9,6° a destra e 9,3° a sinistra (la conduzione 3,1° e 5,8°). Destro e sinistro non sono simmetrici perché la conduzione
di base non lo è.

Foto per il collaudo a occhio (12 fotogrammi, vista da davanti, dal lato del difensore; nessun nome di giocatore):
`giro572/dopo-doppio-passo-destro.jpg`, `giro572/dopo-doppio-passo-sinistro.jpg`, `giro572/prima-change-direction.jpg`.

## Guardiano `npm run doppio-572` (corpi accesi, ~4 min)

- A. tabella `double_step → doppio`; B. provini: clip destra e specchiata, ogni piede dentro ≥ 5 cm ed escursione ≥ 35 cm, ≤ 2 cm
  sotto il prato; C. partita: 5 scene del catalogo (gi21 «Doppio passo esplosivo e tiro», gi94 «Step-over e scatto e tiro» e «Step-over
  e cross» col destro, le due gi94 col mancino forzato) devono montare `doppio572` / `doppio572~m`, mai `change-direction`.
- **Verde**: A ✓ · B ✓ · C 5/5 (124 s). **Rosso** (`__CPM_NO_G572` + `CPM_ROSSO572`): B senza clip, C 0/5 con `change-direction`
  su tutte (113 s). Esito `✅ PASS doppio-572`. Riga nella MAPPA esistente di src/12-13 (ci-runner.mjs), `mappa-unica` verde.

## Catena

`node ci-runner.mjs giro doppio-572 sterzata-570 dribbling-226` (i tre guardiani + 17 sentinelle): **20/20 verdi** su 7.999.246 +
ramo, nessun passo ripetuto: doppio-572 (223 s), sterzata-570 (211 s, la funzione del 570 ora prende la tabella come parametro:
la sterzata resta verde), dribbling-226 (673 s), mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system,
tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync,
schermate-97. Le foto rigenerate da griglia-mobile e la riga di `STABILITA.json` le ho rimesse com'erano (docs/governo non si tocca).
Non girati qui (li gira il treno con la mappa intera, decisione PO 20/11): il gate `validate-situations` e gli altri guardiani della riga di src/12.

## Cosa resta aperto

- **Giudizio a occhio del PO**: le pose sono mie, misurate ma non confrontate con un calciatore vero. I numeri dicono che ogni piede
  passa dentro e poi fuori, alzato; se «sembra un doppio passo» lo dice il telefono.
- Il gesto è sovrapposto alla conduzione: le gambe portano ancora un po' della corsa di base sotto le pose. Non misurato a schermo in partita.
- In headless il tempo-scena scorre lento: il guardiano giudica QUALE clip monta, non il tempismo a schermo.
- La variante `double_step` sorteggiata dal motore (senza etichetta) usa la stessa tabella GESTI; il catalogo copre il doppio gesto.
  Non posso confermarlo con una scena del motore puro.
