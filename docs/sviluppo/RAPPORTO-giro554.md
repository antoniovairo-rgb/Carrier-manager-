# Rapporto giro 554 — PO-693 «Somiglianza alla figurina» + PO-696 «stempiati con tempie scoperte»

Ramo `sviluppo/giro554-barba-capelli-figurina` da `main` (a067ee9, 7.999.242). Non toccati: `GAME_VERSION`, `main`, `docs/governo`,
`ROSSI-DICHIARATI`. Rosso del giro: `window.__CPM_NO_G554` (la testa torna quella di main).

**Tutte le misure sono sul banco delle teste (`teste-470.html`: corpo CGTrader vero + blocco TESTE470 vero di src/16, cottura vera, luce
piatta, rendering software headless). Non sono misure del telefono del PO.** I giri 432 → 440 → 445 → 454 → 461 lavoravano sui gusci sopra la
testa del pacchetto, che su main non esistono piu' (teste 470/502/507/526/532): non ho riportato codice da quei rami. Ho preso solo le
GRANDEZZE della sonda del 454 (attaccatura al centro, arretramento delle tempie, copertura della barba per zona, colore capelli−pelle,
sagoma) e le ho rifatte sulle teste nuove.

## 1. Misura su main (prima di toccare) — sonda nuova `tests/visual/misura-554.mjs`

37 figurine (14 stempiate con barbe diverse, 3 per ognuno degli altri tagli: rasati, corti lisci, mossi, ricci corti, ricci medi, afro,
raccolti, brizzolati). Figurina e resa DI FRONTE nella stessa scala (origine fra gli occhi, unita' u = occhi→bocca; occhi e bocca della
figurina letti dal gioco, quelli della resa proiettati dall'osso della testa, come `volti-507` F). Regola indipendente dal gioco, uguale
sulle due immagini: pelle = mediana sulla guancia alta, «pelo» = 16 L* piu' scuro della pelle o 16 di tinta lontano. Piu' la NUCA (resa
vista da dietro contro il pelo della figurina) e le viste di tre quarti (±35°) per le foto.

| grandezza (resa − figurina, mediana) | stempiati (14) | altri (23) |
|---|---|---|
| attaccatura al centro (u) | −0,041 (\|Δ\| 0,055) | −0,036 (\|Δ\| 0,041) |
| stempiatura di fronte, tempie − centro (u) | −0,043 | −0,019 |
| colore della chioma (capelli − pelle), ΔE76 | 10 | 5,4 |
| densita' (quota di pelo da 0,6 u alla cima) | −0,046 | −0,029 |
| barba: guance / mento / baffi (quota di pelo) | −0,11 / −0,02 / +0,04 | −0,09 / −0,03 / −0,01 |
| cima della testa (u) | −0,07 | −0,13 |
| larghezza a 0,9 u sopra gli occhi (resa/figurina) | 0,78 | 0,76 |
| nuca: colore resa contro pelo della figurina, ΔE76 (tutte e 37) | 4,9 (dL −2,0 · a* +2,1 · b* +2,3) | |

Foto affiancate (figurina · resa di fronte · tre quarti · tre quarti, senza nomi): `docs/collaudo-po/554-somiglianza-37-main.jpg`.

Lettura, guardando foto e numeri insieme:
- **di fronte la resa somiglia alla figurina**: attaccatura entro 0,04-0,06 u (3-4 mm), barba senza scarto sistematico (le guance −0,1 sono in
  gran parte lo strumento: la regola conta come «pelo» anche le ombre ai bordi del viso della figurina, 0,2-0,4 anche sui rasati), colore
  della nuca entro ΔE 5. Non ho inventato correzioni per queste voci.
- **di tre quarti gli stempiati hanno uno SCALINO dietro la tempia** (foto, colonne 3-4): dopo la tempia scoperta la chioma di lato torna avanti
  come un blocco con lo spigolo. E' il difetto PO-696 rivisto sulle teste nuove. Misurato col modello del gioco (§2): la linea dei capelli
  cade di **38-73 mm in 8°** (media 49) contro **19-38 mm** dei capelli pieni.
- la testa 3D e' piu' stretta della figurina (0,76-0,78 della larghezza a quota tempie, anche sui rasati): e' la forma del cranio del
  pacchetto, non dei capelli. Fuori ambito, lo segnalo.
- nuca: i neri e castani scuri escono un filo piu' caldi (a*, b* +2); brizzolati e ricci medi piu' scuri (dL −8,5…−10,7 su 5, 16, 230: e'
  il «fondo in ombra» dei riccioli del 478 e il grigio che si perde); rasati piu' chiari (+9…+15: la pelle tra i capelli rasi). Non toccati.

## 2. Causa misurata dello scalino — sonda `tests/visual/linea-554.mjs`

Per ogni figurina la copertura dei capelli del gioco (`M.cop`, la stessa che si cuoce) sui punti della testa, per fascia d'azimut di 4°:
quota dell'attaccatura. La stempiatura letta sul ritratto alla tempia (`M.dTemp`, 48-60°, +17…+56 mm sugli stempiati) si spegneva fra **54° e
74°**, dove la linea del pacchetto e' gia' all'altezza della basetta: 29 sx 100 mm sopra gli occhi a 56° → 1,8 a 72°. Oltre i 60° il
ritratto non si puo' leggere (vede il lato di taglio: misurato su 16 figurine, letture a −72…−82 mm, fuori scala), quindi la forma dietro
la tempia non viene dalla figurina ma da quella regola.

## 3. Cosa cambia (src/16, una riga nel blocco TESTE470 + tre funzioni)

`_dT554(d, az)`: **solo per chi e' stempiato** (spostamento della tempia positivo) lo spostamento si spegne fra **50° e 100°** invece che
fra 54° e 74°: la tempia scoperta scende in diagonale verso l'orecchio. Capelli pieni (spostamento ≤ 0): identici, bit per bit.
Rosso `window.__CPM_NO_G554`; banco `window.__CPM_K554 {a0,a1}` (solo sotto `cpmtest`/banco). Provati anche 44-100 (peggio: 39-51 mm) e
50-115 (gradino 32-41 ma alza di 10 mm i capelli sopra l'orecchio): scelto 50-100.

Cosa NON cambia: fronte (attaccatura, naso, volto del 507), capelli pieni, barba, colore, ricci, nuca, cottura, prestazioni (stessa
funzione chiamata per punto, nessun calcolo in piu' per fotogramma).

## 4. Prima / dopo

| | main (`__CPM_NO_G554`) | giro 554 |
|---|---|---|
| G1 gradino dietro la tempia, stempiati, media su 19 lati (mm) | **49,0** | **38,1** |
| G2 gradino, capelli pieni, mediana (mm) | 27,5 | 27,5 |
| F1 foto di fronte, attaccatura al centro \|resa − figurina\| (u) | 0,072 | 0,072 |
| F2 foto di fronte, stempiatura resa − figurina (u) | −0,045 | −0,045 |

Foto: `docs/collaudo-po/554-stempiati-prima-dopo.png` (6 stempiati; a sinistra main, a destra il giro). ⚠️ Il miglioramento si vede ma e'
piccolo: lo scalino si ammorbidisce e arretra, non sparisce del tutto (resta un gradino di ~35-45 mm in 8° vicino ai 56°, dove il ritratto
smette di comandare, `wf` 50-64°).

## 5. Guardiano `npm run stempiati-554`

`stempiati-554.mjs` (soglie in `stempiati-554-soglie.json`): G1 media ≤ 43 · G2 mediana ≤ 40 · F1 ≤ 0,08 u · F2 ≥ −0,08 u. Verde col giro;
rosso con `CPM_NO554=1` (deve cadere G1 e restare verdi G2/F1/F2; «non giudicato» = rosso). Misurato: verde 38,1 / 27,5 / 0,072 / −0,045;
rosso 49,0 ✗ / 27,5 / 0,072 / −0,045 → «ROSSO come atteso». ~35 s a braccio. Riga della MAPPA di `src/16` in `ci-runner.mjs`
(`npm run mappa-unica` verde).

## 6. Catena

`node ci-runner.mjs giro stempiati-554 capelli-526 volti-507 teste-chiare-532 teste-502 teste-496 teste-470` (+ 17 sentinelle), dentro il
turno con attese in primo piano, sul codice finale (build ricomposto, `check-src` ok): **24/24 verdi al primo giro, nessun passo ripetuto**.
stempiati-554 33 s · capelli-526 351 s · volti-507 697 s · teste-chiare-532 375 s · teste-502 184 s · teste-496 214 s · teste-470 417 s ·
mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico · griglia-mobile · render-3d-023 · tunnel-285 ·
home-298 · web-237 · career-critical 316 s · battito-264 419 s · partita-vera 795 s · gk-dive-sync · schermate-97.
I file che la catena riscrive da se' (`docs/collaudo-grafico/`, `docs/governo/STABILITA.json`) riportati com'erano. Non girati qui: gli altri
guardiani della riga di src/16 (serata, ritiro, volti-neri-515, ...): li gira il trenino.

## 7. Cosa resta aperto (al PO)

- Lo scalino degli stempiati e' piu' morbido ma non sparito: il resto sta nel passaggio ritratto → linea anatomica (50-64°), da guardare
  sulla foto prima di decidere un altro giro.
- Testa 3D piu' stretta della figurina (0,76-0,78), per tutti: forma del cranio, non dei capelli.
- Colore: neri un filo caldi dietro; brizzolati e ricci medi piu' scuri dietro (−9…−11 L*). Non corretto qui.
- Non posso confermare l'effetto sul telefono: misure solo sul banco.
