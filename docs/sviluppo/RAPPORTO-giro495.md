# Giro 495 — PO-718 «riparare i rossi dichiarati della 7.999.221 (nomi, grafica-v2, pc-tablet-292)»

Base: `main` 7.999.221 (c53d28b) · ramo `sviluppo/giro495-rossi-nomi` · GAME_VERSION, `main` e `docs/governo` non toccati.

Otto guardiani rossi anche su `main`. Tre cause distinte: **un difetto vero del gioco** (la barra della partita),
**un buco dell'audit** (eccezione dichiarata applicata a metà) e **tre guardiani rimasti indietro** rispetto a cambi voluti e
documentati. Nessuna soglia abbassata, nessuna lista di «noti» allargata.

## Riepilogo

| Guardiano | Prima (main 7.999.221) | Causa | Giro colpevole | Tipo di correzione | Dopo |
|---|---|---|---|---|---|
| `nomi-190` | ROSSO 15 ok · 8 ko | barra partita: nomi da 10-16 px | 475 (entrato col 490) | **gioco** (src/15) | VERDE ×2 · rosso `__CPM_NO_G495` cade (15 · 8) |
| `nomi-182` | ROSSO 27 ok · 2 ko | stessa causa | 475 | gioco (stessa correzione) | VERDE ×2 · rossi 258/332 cadono |
| `nomi-248` | ROSSO (audit 4836 hit) | a) eccezione 460/464 assente nella scansione striscioni del 458 · b) filtro del guardiano indietro sul 458 | 458 + 460/464 | **gioco** (audit, src/09) + guardiano | VERDE · rosso 248 cade |
| `nomi-251` | ROSSO (audit 4836 hit) | idem | idem | idem | VERDE · rosso 251 cade |
| `nomi-453` | ROSSO (dichiarato) | a) | 458 + 460/464 | gioco (audit) | VERDE · rosso 453 cade |
| `soprannomi-460` | ROSSO (dichiarato) | a) | 458 + 460/464 | gioco (audit) | VERDE · rosso 460 cade |
| `grafica-v2` | ROSSO «prossima partita non nel colore del club (26,30,39)» | card «Prossima» cambiata apposta | 456 (PO-667) | guardiano + rosso nuovo | VERDE · rossi tema/269/**456** cadono |
| `pc-tablet-292` | ROSSO «scheda non misurabile», rosso che non cade | tasto pausa diventato icona SVG | 475 | guardiano (selettore) | VERDE · rosso (la 177) cade |

«×2» = verde in due esecuzioni separate (giro di misura + catena del runner, vedi in fondo).

## 1. `nomi-190` / `nomi-182` — difetto VERO del gioco (barra della partita)

**Misura** (sonda `tests/visual/misura-495.mjs`, larghezze dal DOM, provino):

| vista | strisce stemma prima del 475 (`__CPM_NO_G475`) | 7.999.221 | dopo il 495 |
|---|---|---|---|
| 375 mouse | 106 px | 47 px (nome: **10-11 px**, «GRA» non ci sta) | 59 px (nome 53 px) |
| 390 mouse | 120 px | 61 px (nome 16 px) | 73 px (nome 67 px) |
| 390 dito | 72 px | 61 px | 73 px |
| 412 dito (telefono del PO) | 83 px | 72 px (nome ~20 px: solo sigle) | 84 px (nome 78 px: «SEL. GRANATA · POL. CENTRO») |
| 1280 mouse | 565 px | 506 px | 506 px (invariato) |

**Causa:** il giro 475 (PO-705, entrato nella 221 dentro l'unione del giro 490) mette pausa · velocità · audio · (posto del
taccuino) come quattro quadrati da 28 px a passo 44 **ai lati del punteggio, con ogni puntatore**: il centro della barra passa da
117 a 234 px. La regola del giro 203 che mette lo stemma sopra il nome valeva solo col dito, con la motivazione scritta «col mouse il
centro è largo ~126 px» — premessa che il 475 ha reso falsa. Prova: con `__CPM_NO_G475` `nomi-190` torna VERDE (375: 58 px, sigla 55;
390: 72 px, sigla 5). Il rapporto del 475 dichiarava «nomi come prima» misurando solo il dito a 390.

**Correzione (src/15, barra della partita):** sotto i 600 px, con **ogni** puntatore, stemma sopra e nome sotto su tutta la striscia
(la regola del 203, già approvata per il telefono stretto), margine della barra 10→4 px, margine del centro 6→0 px. Pulsanti, passo
44 e punteggio del 475 invariati (l'area di tocco dei tasti sporge 9 px e resta sopra la striscia, non sopra un altro tasto).
Rosso `window.__CPM_NO_G495` = barra della 221.

**Esiti:** `nomi-190` 375: sigla 90 (< 108 della soglia, che non ho toccato) · nessuno 0; 390: intero 143 · sigla 6 · nessuno 0 →
**VERDE 23 ok · 0 ko**, due volte; rosso `CPM_ROSSO495=1` → **15 ok · 8 ko**, identico al difetto di partenza. Lo script npm
`nomi-190` ora gira verde + rosso. `nomi-182` **VERDE 29 · 0**, due volte (412 provino: da «0/3/293» con sigla a nomi che ci stanno).

**Foto** (412×915, dito, deviceScaleFactor 2, guardate): `docs/collaudo-po/495-barra-412-prima.png` («GRA · POL» con le strisce
strette) · `495-barra-412-dopo.png` («SEL. GRANATA · POL. CENTRO», stemma sopra). Sonda `tests/visual/foto-495.mjs`.

**Non verificato / dubbi per il PO:**
- A 375 col mouse le sigle restano 90 contro le 55 di prima del 475: il guardiano passa (< 108) ma è peggio di prima. Per tornare a
  55 bisognerebbe toccare il disegno del 475 (togliere il posto vuoto del taccuino a destra, o i tasti sulla riga del minuto): è una
  scelta di disegno che lascio al PO.
- Sul telefono il nome sta ora SOTTO lo stemma anche fra 390 e 599 px (prima del 475 lo stemma era accanto): l'altezza della barra
  (60 px) non cambia. Non provato su dispositivo vero.
- Non ho aggiunto un braccio `__CPM_NO_G495` a `nomi-182` (il rosso del 495 sta in `nomi-190`).

## 2. `nomi-453` / `soprannomi-460` (e metà di `nomi-248`/`nomi-251`) — buco dell'AUDIT nel gioco

**Misura:** `_auditCopyright()` su 7.999.221 = **3197-4836 hit**, tutti `STADIO-458 (<id>)` sui 26 club che il PO ha riportato ai
nomi di prima: es. `STADIO-458 (che): "FORZA STAMFORD" ~ Stamford`, 123 striscioni per club (248 per `bay`/`kol`).

**Causa:** il giro 458 (a794856, PO-593) ha aggiunto all'audit la scansione delle scritte dello stadio (striscioni costruiti dal
NOME del club) cercando le parole della lista del 453. Poco dopo i giri 460 (aba8279) e 464 (e74d405) — decisione PO «Torno a FC
Hornets», «Solo la Championship» — hanno riportato 26 club ai nomi veri con un'**eccezione dichiarata** (`_CR_ECC460`, `_CR_ECC464`:
la parola solo dentro il proprio club), ma l'hanno applicata solo alla scansione del 453, non a quella del 458. Le due parti sono
entrate insieme nella 221 senza treno.

**Correzione (src/09, `_auditCopyrightSafety`):** nella scansione degli striscioni del 458 vale la stessa eccezione, con le stesse
regole: la parola del club si ammette **solo negli striscioni del proprio club**; per i 14 del 460 non nel nome dello stadio, per i
12 del 464 anche nel suo stadio (come scritto nei due giri). La parola nello striscione di un ALTRO club resta un hit; le righe 458
«nome di prima» e «anno di fondazione» non cambiano. Rosso `window.__CPM_NO_G495B` (eccezione tolta): **3197 hit**, tutti dei 26
club. Le liste `_CR_ZONE453`, `_CR_ECC460`, `_CR_ECC464` non sono cambiate.

**Esiti:** audit **0 hit**. `nomi-453` VERDE 15 · 0, rosso 453 16 · 0; `soprannomi-460` VERDE 31 · 0, rosso 460 31 · 0.

## 3. `nomi-248` / `nomi-251` — guardiano rimasto indietro sul giro 458

Dopo il punto 2 restavano **1639 hit** `STADIO-458 (lut): "FORZA LUTON" ~ Luton` ecc. Questi due guardiani spengono apposta il 453
(`__CPM_NO_G453`, nomi veri della Championship) e filtravano «le parole del 453 le giudica nomi-453» solo sulle righe `-453:`; il 458
ha portato le stesse parole con l'etichetta `STADIO-458`. Il filtro ora esclude anche le righe `STADIO-458` che **finiscono con una
parola della lista 453** (non le righe «nome di prima» né «anno di fondazione»). Quelle parole le giudica `nomi-453`, che pretende 0
hit su tutto con il 453 acceso (verificato nel codice, riga 72, e verde sopra).
**Esiti:** `nomi-248` VERDE 20 · 0, rosso 248 cade (31 hit); `nomi-251` VERDE 24 · 0, rosso 251 cade (11 hit).

## 4. `grafica-v2` — guardiano rimasto indietro sul giro 456

Il controllo HOME pretendeva «prossima partita nel colore del club, mai 26,30,39». Il giro 456 (c55c4cf, PO-667 «Evitiamo colori
così brutti», `docs/sviluppo/RAPPORTO-giro456.md`) ha messo apposta la card sul token `TINTE.sup` (26,30,39) per tutti i club, col
club come filetto in testa (`data-cpm="accento456"`) e senza strisce: 270 squadre su 298 erano sotto 4,5:1. Il controllo ora chiede
il disegno del 456: fondo `TINTE.sup`, filetto presente, niente strisce. **Rosso nuovo** `CPM_ROSSO456=1` (= `__CPM_NO_G456`, card del
giro 106) che deve far cadere HOME **in ogni formato**: cade (fondo 108,31,46, filetto assente) su tel/tabv/tabo/pc. Script npm
`grafica-v2` = verde + rosso tema + rosso 269 + rosso 456.
**Esiti:** VERDE 4 formati, contrasto minimo 6,12:1; «ROSSO 456 OK».

## 5. `pc-tablet-292` — guardiano rimasto indietro sul giro 475

Sintomo: «scheda della partita non misurabile» su **ogni** formato (anche il «Tablet 1024x768: 1» del treno) e braccio rosso che «non
cade su tocco/tasti/Esc». Causa: la sonda trovava il tasto pausa solo dal testo «⏸/▶»; dal 475 è un'icona SVG (`data-cpm="pausa475"`).
Senza scheda il giudizio usciva subito (`return ko`), quindi nemmeno il rosso veniva giudicato. Correzione: il selettore accetta anche
`data-pausa475` (stessa correzione che il rapporto del 475 indicava per `misura-417`).
**Esiti:** verde, ogni formato senza ❌ (scheda PC 1270/1366, 1824/1920; tablet 768/768 e 976/1024; telefono identico con e senza
interruttori); rosso (la 177) cade su 1,6,2,8,9,5 (PC) · 1,6,3,4 e 1,6,2,3 (tablet) → **PC-TABLET-292 VERDE**. Durata ~11 min:
supera la finestra di una chiamata, eseguito in primo piano con attesa sul file.

## 6. Catena

Misure singole (in questo turno, sul build del ramo): tutti gli esiti sopra.
Catena del runner: `node ci-runner.mjs giro nomi-190 nomi-182 nomi-248 nomi-251 nomi-453 soprannomi-460 grafica-v2 pc-tablet-292
testata-475 griglia-mobile design-system` (+ 17 sentinelle, 26 passi) — esito qui sotto.

**Esito: «catena giro su 7.999.221: 26/26 verdi»** (nessun passo instabile): nomi-190 (42s) · nomi-182 (272s) · nomi-248 (47s) · nomi-251 (46s) · nomi-453 (21s) · soprannomi-460 (129s) · grafica-v2 (157s) · testata-475 (124s) · griglia-mobile (183s) · design-system (0s) · mappa-unica (0s) · test:logic (3s) · save-compat (1s) · replay (44s) · migrazione-194 (25s) · tema-unico (14s) · render-3d-023 (36s) · tunnel-285 (185s) · home-298 (120s) · web-237 (53s) · pc-tablet-292 (653s) · career-critical (356s) · battito-264 (398s) · partita-vera (670s) · gk-dive-sync (198s) · schermate-97 (125s).

`docs/governo/STABILITA.json` scritto dal runner NON è committato (governo fuori ambito).

## Cosa NON è verificato

- Nessuna prova su dispositivo vero (telefono/tablet): solo Chromium headless.
- La scelta di disegno per riportare le sigle a 375 px col mouse ai numeri di prima del 475 (vedi punto 1).
- `docs/governo/ROSSI-DICHIARATI.json` e la roadmap non sono toccati: togliere da lì gli otto guardiani spetta al governo dopo il treno.
