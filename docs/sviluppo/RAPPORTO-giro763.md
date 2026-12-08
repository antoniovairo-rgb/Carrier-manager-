# Rapporto giro 763 — PO-876: tackle-3 fuori dal fallo

Decisione di Antonio (07/12): «Togliere quella scivolata dal fallo».

## Causa misurata (main 7.999.272)
Scena 150 riuscita (fallo cercato), corpi accesi, sorteggio vero del gioco (nessuna clip imposta), due nomi:
- sul fallo il difensore suona **sempre `mx-soccer-tackle-3`** (2/2 pagine), rosa del sorteggio: slide-tackle, tackle, tackle-2, tackle-3;
- piedi del difensore prima del tocco fino a **1,37 u** da terra (il volo sopra le gambe dell'eroe).

## Cosa cambia
`src/12` `_scegliGesto23`: quando il gesto è `tackle` e il difensore è marcato `_src598 = ['fallo', scena]`, `mx-soccer-tackle-3` esce dalla rosa. Testimone `__CPM_G763` (rosa e scelta, in entrambi i bracci). Rosso `__CPM_NO_G763`.

Dopo: sul fallo esce `mx-soccer-tackle-2` (2/2 pagine), piedi prima del tocco fino a **0,36-0,37 u**.

## Cosa NON cambia
- Le altre scivolate (palla persa, muro, cronaca, eroe) tengono tackle-3 nel sorteggio.
- La forzatura delle sonde (`__CPM_VAR23_FORZA`) pesca ancora fra tutte: `tocco-670` continua a misurare tackle-3 sul fallo.
- Nessun GAME_VERSION, nessun docs/governo.

## Guardiano
`npm run fallo-763` (riga nella MAPPA src/12|13): verde = nessuna rosa del fallo con tackle-3 e nessun fotogramma con tackle-3; rosso = tackle-3 nella rosa. Esito: **verde + rosso** (3 min 30 s).
`misura-598.mjs`: opzione additiva `leggi` (testimoni letti a fine pagina).

## Controlli
`node ci-runner.mjs giro fallo-763 tocco-670 fallo-631` + 17 sentinelle: **19/20 verdi**.
- fallo-763 ✅ · fallo-631 ✅ · mappa-unica ✅ · test:logic ✅ · sentinelle ✅ (fra cui partita-vera, career-critical, gk-dive-sync, griglia-mobile, design-system).
- **tocco-670 ❌ solo nel braccio rosso** («il rosso non riproduce»): braccio verde verde. Rifatto su **main senza questo giro**: una volta riproduce (2/3), una volta no (0/3). Sul ramo anche con `__CPM_NO_G763` acceso: 1/3. Il braccio rosso di tocco-670 è quindi instabile già su main e non dipende da questa modifica (la clip imposta resta tackle-3 in entrambi).

Voce nuova: il braccio rosso di tocco-670 (giro 670) è instabile su main (riproduce 1 volta su 2: piede al tocco 0,16-0,87 u fra un giro e l'altro); va reso stabile o ritarato.

## Foto
`docs/sviluppo/giro763/763-prima-tackle3.jpg` (rosso: difensore in volo, piedi fino a 1,29 u) · `763-dopo-tackle2.jpg` (verde: scivolata radente, piedi ≤ 0,44 u). Nome di prova «Fallo763a», nessun nome vero.

## Resta aperto
- Misura solo sulla scena 150 (l'unico fallo provocabile dal banco); nelle partite vere non posso confermarlo con numeri, ma la regola è la stessa per ogni fallo.
