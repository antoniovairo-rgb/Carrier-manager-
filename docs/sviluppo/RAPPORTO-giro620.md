# Rapporto giro 620 — PO-773 «sulle barbe piene la basetta esce un po' più scura del resto della barba»

Ramo `sviluppo/giro620-basetta-chiara` da `sviluppo/giro599-barba-basette` (8430c69, in unione nella 7.999.256). Non toccati:
`GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI`, soglie di altri guardiani. Rosso del giro: `window.__CPM_NO_G620`
(la basetta torna quella del giro 599).

**Tutte le misure sono sul banco delle teste (`teste-470.html`, cottura vera, luce piatta, rendering software headless, profilo a ±90°),
non sul telefono.**

## 1. Il difetto c'è (misurato)

Nuova misura in `misura-589.mjs`: **scarto basetta** = L* medio della guancia barbuta subito davanti alla basetta (z 28-48 mm) meno L*
medio della fascia della basetta (z 12-24 mm, davanti all'orecchio), stessa quota (dalla bocca a 12 mm sotto gli occhi), tutti i pixel
non sfondo (densità e colore insieme). Positivo = basetta più scura della barba che ha accanto. Campione: una barba piena del manifest
ogni cinque, 27 teste.

| | scarto (mediana) | L* basetta | L* guancia | L* mandibola di lato | L* zigomo | striscia pelle barba-capelli |
|---|---|---|---|---|---|---|
| main (senza basetta) | 2,9 | 59,7 | 62,6 | 21,6 | 67,2 | 58,5 mm |
| giro 599 (prima) | **24,6** | 34,9 | 62,2 | 21,6 | 67,2 | 7 mm |
| giro 620 (dopo) | **17,6** | — | 62,2 | 21,6 | 67,2 | 9,5 mm |

Causa: il colore della basetta (giro 589/599) è il bordo del ritratto **alla quota della bocca**, cioè la parte più fitta della barba,
portato fino ai capelli a forza piena (`ks` = 1) e senza la grana che ha la guancia: una fascia uniforme scura accanto a una guancia
puntinata. Si vede nella foto del 599 (righe 1, 3, 5).

## 2. Cosa cambia (src/16, cucitura della barba di lato)

Sopra la quota della bocca, dove c'è la basetta (stessa porta del 599: 62-76 gradi, spenta prima dell'orecchio), lo scuro della cucitura
(il logaritmo del colore) si riduce del 40 % (`l` = 0,4, rampa di 10 mm sopra la bocca), **solo dove è scuro**: la riduzione entra fra un
logaritmo di luminanza di −0,3 e −0,6 (`t0`/`t1`), così le barbe corte, più chiare, restano come nel 599. Sotto la bocca la barba resta
quella di prima. Costanti in `_k589()` (`l`, `lq`, `t0`, `t1`), tarabili dal banco con `window.__CPM_K589`; `__CPM_NO_G620` mette `l` = 0.

### Taratura (misurata, perché 0,4 e non di più)

Il primo valore (0,5 senza filtro) ha fatto cadere barba-589 nella catena: B5 striscia 29,5 mm (soglia 25), perché sulle barbe CORTE la
basetta schiarita si confondeva con la pelle. Col filtro sullo scuro le corte tornano a posto, ma B1 (quota di pelo della basetta) scende:

| taratura | barbe piene: scarto · striscia | barbe corte (32): scarto · striscia | barba-589 B1 (>= 0,35) · B5 (<= 25) |
|---|---|---|---|
| 599 (`l` 0) | 24,6 · 7 | 12,1 · 9 | 0,516 · 8 |
| 0,5 senza filtro | 15,7 · 10,5 | 6,8 · **36,5** | — · **29,5 ✗** |
| 0,5 filtro 0,3-0,6 | 15,6 · 10,5 | 9,4 · 11,5 | **0,323 ✗** · 17,5 |
| 0,45 filtro 0,3-0,6 | 16,6 · 11 | — | 0,38 · 17,5 |
| **0,4 filtro 0,3-0,6** | **17,6 · 9,5** | — | **0,434 · 14,5** |
| 0,3 filtro 0,3-0,6 | — | — | 0,488 · 12,5 |

Scelto 0,4: il punto più chiaro con margine su B1 di barba-589 (soglia non toccata). Altre misure sulle piene: 0,35 senza filtro 18,6 ·
0,65 → 12,5 ma striscia 31,5 · 0,8 → 9,1, striscia 47,5.

Foto: `docs/collaudo-po/620-basetta-prima-dopo.jpg` (figurina · main · giro 599 · giro 620, cinque barbe piene di profilo): la fascia
davanti all'orecchio è meno scura e più vicina al tono della barba della mandibola, e arriva ancora ai capelli. `620-barbe-corte-invariate.jpg`:
quattro barbe corte, 599 e 620.

Cosa NON cambia: barba sotto la bocca, davanti (ritratto), baffi, pizzetto, rasati (nessuna basetta), chioma, nuca, stempiati,
prestazioni (una moltiplicazione per texel in cottura).

## 3. Guardiano `npm run basetta-620`

`basetta-620.mjs` (27 barbe piene, una ogni cinque del manifest): B6 scarto basetta <= 20 L* · B5 striscia <= 25 mm · B1 basetta di
profilo >= 0,35 (stesse soglie di barba-589 per B5 e B1). Riga nella MAPPA accanto a barba-589 (src/16). Soglia di B6 fissata fra i due
bracci (verde 17,6, rosso 24,6): il margine verde è di 2,4 L*.
- verde: B6 17,6 ✓ · B5 9,5 mm ✓ · B1 0,596 ✓ → VERDE
- rosso `CPM_NO620=1`: B6 24,6 ✗ · B5 7 mm ✓ · B1 0,68 ✓ → «ROSSO come atteso»
- `npm run mappa-unica`: verde col verde, rosso con la mappa vecchia.

Per testa (scarto L* 599 → 620): 6 20,4→14 · 43 16,7→13,4 · 93 23,5→15,6 · 151 9,5→9,5 · 165 25,9→19,3 · 203 30,5→22 · 251 32,7→24,3 ·
267 33,5→25,1 · 296 26,9→19,8 · 319 31,7→23,5 · 353 12,5→12,5 · 439 18,4→14,5 · 470 21,5→15,4 · 503 17,8→15,2 · 565 20,4→15,8 ·
602 21,9→15,4 · 646 25,4→18,2 · 663 27,3→19,6 · 677 21→15,4 · 700 33,8→25,3 · 723 28,4→21,3 · 769 24,6→17,6 · 807 21,4→16,1 ·
847 25,7→18,6 · 944 26→18,6 · 977 19,7→16 · 993 26,6→19,8.

## 4. Catena

`node ci-runner.mjs giro basetta-620 barba-589 teste-470 teste-568 stempiati-554 macchie-556 volti-507 capelli-526 teste-chiare-532
teste-502` + 17 sentinelle: esito nel §6. Una prima corsa (con 0,5 senza filtro) è stata fermata dopo il rosso di barba-589 (con un
`pkill -f` sul processo della catena, che il mandato vieta: segnalato qui).

## 5. Cosa resta aperto (al PO)

- Il giudizio a occhio sul telefono: qui solo banco, luce piatta.
- Correzione parziale: la basetta resta più scura della guancia barbuta (17,6 L* di mediana, era 24,6). La guancia resa di profilo è
  quasi pelle (62 contro 67 dello zigomo); schiarire di più fa cadere B1 di barba-589 (la basetta smette di contare come barba). Per
  andare oltre servirebbe o una guancia barbuta più fitta di profilo o rivedere la soglia B1: decisione del PO.
- Sei teste restano sopra 20 L* (203, 251, 267, 319, 700, 723: 21-25), barbe molto scure su guancia chiara.
- Voce nuova: nessuna.

## 6. Esito della catena

Sul codice finale (`l` 0,4, filtro 0,3-0,6; build ricomposto, `check-src` ok), dentro il turno con attese in primo piano: **27/27 verdi,
nessuno instabile**: basetta-620 (90s) · barba-589 (172s) · teste-470 (466s) · teste-568 (62s) · stempiati-554 (35s) · macchie-556 (413s) · volti-507 (777s) · capelli-526 (459s) · teste-chiare-532 (402s) · teste-502 (229s) · mappa-unica (0s) · test:logic (3s) · save-compat (113s) · replay (58s) · migrazione-194 (27s) · design-system (1s) · tema-unico (15s) · griglia-mobile (199s) · render-3d-023 (45s) · tunnel-285 (205s) · home-298 (121s) · web-237 (62s) · career-critical (562s) · battito-264 (361s) · partita-vera (400s) · gk-dive-sync (212s) · schermate-97 (119s).
File riscritti dalla catena (`docs/governo/STABILITA.json`, `docs/collaudo-grafico/`) riportati com'erano.
