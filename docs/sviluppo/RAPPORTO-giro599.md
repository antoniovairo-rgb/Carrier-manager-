# Rapporto giro 599 — PO-686 «la barba sale fino alle basette» (ripresa del giro 589)

Ramo `sviluppo/giro599-barba-basette` da `main` (05caafd, 7.999.250), con i due commit del giro 589 riportati sopra (cherry-pick di
ba351a4 e fcfda81: conflitti solo nella riga della MAPPA di `ci-runner.mjs` e in `package.json`, tenute entrambe le voci). Non toccati:
`GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI`, le teste del giro 597 (larghezza e brizzolati: questo giro tocca solo la
cucitura della barba di lato e le misure). Rosso del giro: `window.__CPM_NO_G589` (la barba di lato torna quella di main).

**Tutte le misure sono sul banco delle teste (`teste-470.html`, cottura vera, luce piatta, rendering software headless), non sul telefono.**

## 1. Perche' il 589 era caduto su teste-470 (misurato)

Riprodotto sul ramo: `teste-470` col 589 acceso → 9 prove fallite + 1 non giudicata, tutte sulle quattro figurine barbute (12, 32, 6, 773):
pelle di lato 17 / 30,8 (soglia 8), barba di lato 5,8 / 5,1 (soglia >= 8), D4 non giudicato. Con `__CPM_NO_G589` verde.

Due cause, separate con l'attribuzione (taratura dal banco `window.__CPM_K589`):
- **la finestra del 470 sta sulla basetta.** «Guancia di lato» = zz 12-45 mm, y 1,598-1,626: subito davanti all'orecchio, sotto lo
  zigomo (foto `599-finestra-470.jpg`, riquadro rosso). Su una figurina con barba corta o piena li' c'e' barba che sale ai capelli; il 470
  la usa come PELLE di riferimento per tutti. Qualunque basetta che chiuda la striscia di pelle sta li' dentro: provate 12 varianti, quelle
  che restano verdi sul 470 vecchio lasciano la striscia a 26-36 mm (main 54,5).
- **il 589 era anche troppo largo.** Col solo colore preso alla quota della bocca da 42° (porta della barba ferma) la pelle di lato di 6 va
  gia' a 23,8: il 589 scuriva la guancia davanti alla basetta, fino a zz 60 mm, dove la figurina ha pelle. Si vede nelle foto: una toppa
  dallo zigomo all'orecchio, gia' segnalata nel rapporto 589 (§4).

## 2. Misura nuova: la striscia di pelle fra barba e capelli

`misura-589.mjs` ora misura anche la **striscia** (mm): sei colonne verticali davanti all'orecchio (z 12-22 mm, ~68-76°), dalla barba
(prima corsa di pelo di 3 mm dal basso) ai capelli (corsa di pelo di 3 mm sopra la pelle), quanti mm di pelle; mediana delle colonne.
E' il difetto della voce detto in millimetri. Sui 16 barbuti del campione, mediana: **main 54,5 · giro 589 15 · giro 599 8**.
(Le colonne messe piu' indietro, z 4-14 mm, cadono sull'orecchio, che e' color pelle: 35 mm in tutti i bracci, inutili. Scartate.)

## 3. Cosa cambia nel gioco (src/16, cucitura della barba di lato)

Stessa meccanica del 589, ristretta: colore preso alla quota della bocca fra **58° e 68°** (era 42-70), porta della barba che sale alla
linea dei capelli fra **62° e 76°** (era 54-86), spegnimento prima dell'orecchio 86-94° invariato. Le costanti stanno in `_k589()`, che
accetta `window.__CPM_K589` solo sotto `?cpmtest=1` o sul banco. Solo chi ha la barba sulla mandibola (catalogo); rasati, baffi, pizzetto
senza basetta (B2 0 su 24). Foto: `docs/collaudo-po/599-basetta-prima-dopo.jpg` (figurina · main · 589 · 599, sei barbuti di profilo):
la basetta e' una fascia stretta davanti all'orecchio che arriva ai capelli; la toppa larga del 589 non c'e' piu'.

Cosa NON cambia: davanti (ritratto), baffi, pizzetto, chioma e tagli, nuca, stempiati, prestazioni (stesso conto per texel in cottura).

## 4. Ritaratura di teste-470 e teste-488-volti, solo per i barbuti (foto: `599-finestra-470.jpg`)

Il mandato chiedeva di ritarare il 470 solo con foto che lo dimostrino: la foto mostra il riquadro rosso (finestra del 470) sulla
basetta, e accanto la figurina con la barba fino ai capelli in quel punto. Per le figurine con barba corta o piena (stessa regola del
manifest che il 470 gia' usa per «barba di lato presente») e solo sulle teste che hanno la basetta (volto del 488 acceso):
- `teste-470` B · pelle di lato: zigomo di lato davanti alla basetta (zz 44-72 mm, y 1,618-1,632; riquadro giallo, la stessa zona di
  riferimento di misura-589); la barba di lato si confronta con quella.
- `teste-470` D4 · larghezza della sfumatura: colonne zz 40-60 mm; linea del bordo: 11 colonne spostate di 6 mm in avanti (zz 18-51):
  accanto all'orecchio la basetta sale ai capelli e un bordo non c'e'. Con zz 30 il braccio rosso 474 restava con un «non giudicato».
- `teste-488-volti` E2 · cucitura guancia-orecchio: fasce 34-66° invece di 34-90°: da 62° c'e' il bordo della barba, non una cucitura.
- Chi non ha la barba e' misurato come prima; i bracci rossi piu' vecchi del 488 (NO474, NO478, NO488) restano sulle finestre del 470.
- `CPM_G470_VECCHIO=1` rimette le finestre del 470 a tutti (rosso della ritaratura).

| figurina (barbuti di teste-470) | 12 | 32 | 6 | 773 |
|---|---|---|---|---|
| pelle di lato, main (finestra 470) | 0,6 | 1,0 | 4,8 | 1,4 |
| pelle di lato, 599 (zigomo) / soglia 8 | 4,0 | 1,5 | 4,8 | 4,3 |
| barba di lato, main / 599 (soglia >= 8) | 27,5 / 24,8 | 11,7 / 13,4 | 37,4 / 37,7 | 9,4 / 10,4 |
| D4 linea del bordo, 599 verde / rosso 474 (soglia >= 1,1) | 2,8 / 0,95 | 3,2 / 0,4 | 5,1 / 0,93 | 2,8 / 1,8 |
E2 di teste-488-volti sui suoi barbuti 858 · 12 · 773 (soglia 8,6): main 3,2 · 6,6 · 7,1 · giro 599 sulle fasce 34-66° 3,2 · 6,6 · 7,1
(identici: la guancia davanti alla basetta non cambia) · giro 599 sulle sette fasce 13,4 · 21,2 · 8,4 (il bordo della basetta). Il giro
589 sulle sette fasce dava 8,2 · 15,8 · 7,1: nemmeno lui passava questa prova, che la sua catena non girava.

Su 773 il rosso 474 di D4 resta sopra soglia (1,8): il braccio chiede che D4 cada su almeno una figurina, e cade su tre.

## 5. Guardiano `npm run barba-589` (esteso)

`barba-589.mjs`: B1-B4 come nel 589 + **B5 striscia di pelle barba-capelli, barbuti, mediana <= 25 mm** (soglia fra 8 e 54,5).
Poi `teste-470-barbuti-599.mjs`: verde con le finestre 599 sui quattro barbuti di teste-470 e sui tre di teste-488-volti; rosso con
`CPM_G470_VECCHIO=1` (devono cadere pelle/barba di lato o D4, ed E2). Misurato sul codice finale:
- verde: B1 0,516 · B2 0 · B3 1 / 0,02 · B4 0,818 / 0,009 · B5 8 mm → VERDE
- rosso `CPM_NO589=1`: B1 0 ✗ · B5 54,5 ✗, B2-B4 verdi → «ROSSO come atteso»
- ritaratura: finestre 599 verdi (0 fallite) · finestre del 470 10 fallite + 2 non giudicate (pelle di lato 13,1 / 24, barba di lato
  6,9, D4 non giudicato); teste-488-volti verde · sette fasce: E2 13,4 e 21,2 → «VERDE (finestre vecchie rosse come atteso)».

## 6. Catena

`npm run teste-470` intero sul codice finale: **verde in tutti i bracci** (verde 0 fallite · rosso testa di main 127 fallite come atteso ·
rosso 474 D1-D5 · rosso 478 D6-D7, altre 0 · verde senza 488 · volti 488 verde · rosso 488 E1-E6 · volto-478 verde e rosso).
`npm run teste-568`: verde + «ROSSO come atteso». Catena del giro (`node ci-runner.mjs giro barba-589 teste-470 teste-568 stempiati-554
macchie-556 volti-507 capelli-526 teste-chiare-532 teste-502` + 17 sentinelle): esito nel §8.

## 7. Cosa resta aperto (al PO)

- Il giudizio a occhio della basetta sul telefono: qui solo banco, luce piatta.
- La ritaratura cambia due misure di guardiani di altri giri (470, 488) per i soli barbuti: e' una decisione da confermare.
- Pizzetto con meno mento della figurina (dal 589, non toccato).
- Voce nuova: nessuna.

## 8. Esito della catena

`node ci-runner.mjs giro barba-589 teste-470 teste-568 stempiati-554 macchie-556 volti-507 capelli-526 teste-chiare-532 teste-502`
sul codice finale (build ricomposto, `check-src` ok), dentro il turno con attese in primo piano: **26/26 verdi, nessuno instabile**
(barba-589 190 s · teste-470 427 s · teste-568 56 s · stempiati-554 32 s · macchie-556 394 s · volti-507 666 s · capelli-526 409 s alla
prima prova · teste-chiare-532 382 s · teste-502 228 s · mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system ·
tema-unico · griglia-mobile 198 s · render-3d-023 · tunnel-285 205 s · home-298 121 s · web-237 · career-critical 318 s · battito-264 363 s ·
partita-vera 398 s · gk-dive-sync 216 s · schermate-97 117 s). capelli-526, che nel 589 era instabile, qui e' verde alla prima prova
(non ho misurato il suo margine a parte). File riscritti dalla catena (`docs/governo/STABILITA.json`, `docs/collaudo-grafico/`)
riportati com'erano.
