# Rapporto giro 529 — PO-722 parte b: lo sfondo nero del tunnel

Ramo `sviluppo/giro529-tunnel-nero` da main (e2317c5). Foto PO: `docs/collaudo-po/223-ingresso-volti-nero.webp` (7.999.223, telefono, notte, FC Hatay, Liga Anatolica).
Precisazione PO 01/12: «era uno sfondo nero nel tunnel molto invadente, non i volti neri». I volti (PO-736) non sono toccati.

## Causa misurata

Sonda nuova `tests/visual/misura-529.mjs`: percorso vero (salvataggio → partita → ingresso in campo), corpi accesi, notte congelata,
telefono 412x915, foto a 2 s di scena; su una griglia di 24 x 48 punti del quadro 3D il testimone nuovo `__CPM_T529(nx,ny)` (solo banco)
dice qual è il primo oggetto opaco sotto il punto, e la foto dice se il pixel è quasi nero (luminanza < 0,06). Si conta la quota di punti
neri che appartengono a oggetti di stadio diversi dal corridoio del tunnel (il buio voluto della bocca, giro 411) e dal cielo.

| stadio (notte) | prima | dopo |
|---|---|---|
| sudamericano (senza copertura) | **0,081** | 0,015 |
| catino (senza copertura) | **0,066** | 0 |
| comunale | 0 | 0 |
| moderno_it | 0,010 | 0,009 |

Il colpevole, nominato dalla scena (76 punti su 76 della parete): **il pannello LED col nome dello stadio** (`_mkStriscione` LED, 28 x 2,4,
fondo #0a0c10 a puntini, src/12). Negli stadi **senza copertura** (catino, sudamericano: proprio quelli della Liga Anatolica) la sua quota
scende a 2,42 (regola del 23/09, «si appoggia sul muretto») e sul lato Ovest sta a z -36,2: davanti al tubo del tunnel e alle panchine,
fra x -14 e 14. Di notte è un rettangolo nero a griglia sopra e ai lati della bocca: è la «parete nera» della foto. Attraversava anche
il varco del tunnel (invariante giro 245), ma non era etichettato `ost245` e quindi tunnel-245 non lo vedeva.
Residuo dopo (0,015 sudamericano, 0,009 moderno_it): la striscia LED a bordo campo quando la sua animazione è sul colore scuro, che c'era già.

## Cosa cambia

- `src/12-three-match-view.jsx`: quando il pannello del nome è basso (quota < 12, cioè stadio senza copertura) **non si disegna sul lato
  del tunnel** (Ovest); il nome resta sul pannello del lato Est. Rosso `window.__CPM_NO_G529`. Testimone `__CPM_LED529` {y, ovest}.
- Testimone di banco `__CPM_T529` (inerte, solo `?cpmtest=1`/`__CPM_REC`).
- Guardiano `npm run tunnel-529` (verde: quota ≤ 0,03 su sudamericano, catino, comunale, moderno_it · rosso: ≥ 0,04 su sudamericano e
  catino col pannello rimesso), riga nella MAPPA di `ci-runner.mjs` (src/12) e in `LENTI` (~3 min).

## Cosa NON cambia

- Stadi con copertura: il pannello sta a quota ≥ 12 su entrambi i lati, come prima.
- Il pannello del lato Est, i volti (PO-736), il tunnel e il suo buio (giro 411), le panchine, la striscia LED.
- Nessun cambio a motore, partita, carriera, salvataggio.

## Esiti dei controlli (catena grafica + guardiani del tunnel)

- `tunnel-529`: verde ✓ (4 stadi) · rosso ✓ (2/2 vede la parete).
- `tunnel-245`: verde 20 stadi 0 guasti · rosso 245 e rosso 255 visti.
- `tunnel-285`: verde · rosso visto 5/5.
- `tunnel-411`: verde 6 giri 0 guasti · rosso visto 3/3.
- `test:logic` 51/51 · `design-system` OK · `save-compat` 12/12 · `griglia-mobile` uscita 0 (14 schermate x 5 larghezze; le foto
  rigenerate in `docs/collaudo-grafico/g0` non sono committate) · `career-critical` PASS · `mappa-unica` verde.
- `check-src`: ricomposto identico ai frammenti.
- Non girati: gate completo e catena del motore (modifica di sola scenografia, direttiva PO 22/09).

Foto: `docs/sviluppo/giro529/prima-sudamericano.webp`, `dopo-sudamericano.webp` (stesso ingresso, notte, telefono).

## Cosa resta aperto

- Sul lato Est degli stadi senza copertura il pannello basso sta a z 36,2, cioè staccato ~10 u davanti alla tribuna (la faccia vera è
  a |z| 46-47 nel sudamericano): non era la richiesta, non l'ho toccato. Da collaudare a occhio.
- Il pannello negli stadi con copertura, sul lato Ovest, resta sospeso a quota ≥ 12 sopra il tunnel: non entra nel quadro dell'ingresso
  misurato, non posso confermare che non dia fastidio in altre inquadrature.
- Lo stadio esatto di FC Hatay non l'ho ricostruito (la Liga Anatolica pesca fra sudamericano e moderno_it, più borgo/catino/arena per
  hash): la parete si riproduce identica su sudamericano e catino; la conferma finale è il telefono del PO.
