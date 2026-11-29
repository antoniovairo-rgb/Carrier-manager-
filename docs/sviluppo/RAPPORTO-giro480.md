# Rapporto giro 480 — PO-707: la riga della propria squadra in Classifica

Base: `main` 7.999.220. Ramo: `sviluppo/giro480-classifica-mia-riga`. GAME_VERSION e `docs/governo` non toccati.

## La voce del PO
Foto `docs/collaudo-po/220-classifica-rosso-eroe.png` (PC): AGS 14ª con barra rosso scuro e numero in un cerchio rosso; le righe 16-18
(retrocessione) con barra e numero rossi. «Sembra che è a rischio retrocessione, il rosso scuro confonde».

## 1. Misura: da dove veniva il rosso
Tabella della Classifica, scheda Stagione (`src/18-career-app.jsx`, intorno alla riga 10337). Il rosso della riga «mia» aveva **due
sorgenti diverse**:

| pezzo | sorgente | dipende dal club? | tinta | distanza dalla retrocessione |
|---|---|---|---|---|
| barra a sinistra | `TH.primary` = `#8e1f33` (cremisi del marchio) | **no, sempre** | 349° | **11°** da `#ef4444`/`#f87171` (0°) |
| cerchio del numero | `TH.primary` = `#8e1f33` | **no, sempre** | 349° | **11°** |
| fondo della riga (e colonna Pt) | `veloClub168(club.c, 0.28)` (giro 168, PO-363) | sì | quella del club | dipende dal club |

- **Con quali club diventa rosso**: barra e cerchio con **tutti** (non era il colore del club). Il fondo prendeva la tinta del club: sui
  236 club letti dal database (`mkT` in `src/02`; 16 scritti in un altro formato non letti dallo script) **82 hanno una tinta entro 22° dal
  rosso della retrocessione**, 40 dall'arancio/oro (Europa League / campione), 55 dal blu (Champions), 12 dal verde (Conference /
  promozione). Cioè 189 club su 236 coloravano la riga con la tinta di una zona.
- Fondo misurato a schermo (vecchio comportamento, club `#dc2626`): `rgb(58,30,37)` — rosso scuro, croma 0,11.
- **Schermate** (cercato nel codice, `grep` sui marcatori della riga propria):
  - **Stagione → Classifica** (PC e telefono): il caso della foto. **Corretto**.
  - **Coppe** (gironi, `src/18` ~10209, ~12859, ~12947, ~13203): la riga propria è in azzurro / colore della nazionale / ambra; lì le zone
    sono il verde dei qualificati. Nessun rosso. **Non toccate** (vedi dubbio 3).
  - **Fine stagione** (`src/16` ~3493, ~3835-3871): nome della propria squadra in `TH.primary` (cremisi) con 👈, ultime tre con fondo
    rosato. Stessa confusione, in piccolo. **Non toccata** (dubbio 2).
  - **Home, rassegna, Albo**: non ho trovato una tabella di classifica con un segno della riga propria colorato. **Non posso confermare**
    con una foto che non ci sia: ho cercato solo nel codice.

## 2. Correzione (alla fonte, `src/18`)
Regola: **i colori delle zone sono riservati alle zone**.
- **fondo** della riga propria: `TINTE.tasto` `#262b37` (il grigio dei tasti del tema, più chiaro delle righe pari/dispari), uguale per
  ogni club;
- **numero di posizione**: anello bianco (`TINTE.testo`, 2 px) senza riempimento; il numero resta del colore della zona se la squadra è in
  zona, bianco altrimenti. Sul podio la medaglia resta e prende l'anello bianco intorno;
- **barra**: solo se la squadra è in zona, ed è quella della zona (nessuna barra fuori dalle zone);
- **nome in oro con ★**: già così, invariato.
- Rosso: `window.__CPM_NO_G480` (barra e cerchio cremisi + velo del club, come prima).
- `data-zona480` sulle righe e `data-cpm="barra480"`/`"pos480"`: solo marcatori per il guardiano.

Il giro 456 (card «Prossima», dubbio 2: «riga mia della Classifica non toccata») aveva proposto «riga sul tasto del tema + filo nel colore
del club»: ho preso la prima metà (il tasto del tema) e **non** il filo del club, perché anche quello avrebbe la tinta di una zona per 189
club su 236.

## 3. Foto (prima = rosso `__CPM_NO_G480`, dopo = verde), club rosso `#dc2626`, scala 2
`docs/collaudo-po/480-{prima,dopo}-{pc1280,tel390}-{meta,retro,europa}.png` — PC 1280×800 e telefono 390×844:
- `meta`: squadra 14ª, fuori zona. Prima: barra e cerchio cremisi, fondo rosso scuro. Dopo: fondo grigio chiaro, «14» nell'anello bianco,
  nessuna barra, nome in oro con ★.
- `retro`: squadra 17ª. Dopo: barra rossa della retrocessione tenuta, numero rosso dentro l'anello bianco.
- `europa`: squadra 5ª. Dopo: barra arancio dell'Europa League tenuta, numero giallo nell'anello bianco. Prima: cerchio cremisi (tinta
  della retrocessione) su una riga di Europa League.
Guardate da me tutte e dodici (PC e telefono): leggibili, nessuna riga tagliata.

## 4. Guardiano `classifica-480` (`npm run classifica-480`, verde + rosso)
Lega A del database vero, squadra 14ª / 17ª / 5ª, tre colori di club (`#dc2626`, `#f59e0b`, `#1d4ed8`), PC 1280×800 e telefono 390×844 =
18 casi.
- **ZON**: in ogni riga fuori zona barra, fondo, numero, fondo/bordo/anello del numero non hanno una tinta di zona (croma ≥ 0,10 e tinta
  entro 22° da una delle dieci tinte di `ZONE_COLORS`/`NUMZ110`); in una riga in zona (dalla 4ª in giù) nessun pezzo ha la tinta di
  un'ALTRA zona.
- **MIA**: ★, nome in `TINTE.oro`, fondo neutro (croma < 0,08) e diverso dalle due righe vicine, anello neutro ≥ 3:1 sul fondo.
- **ZMI**: in zona la barra della riga propria è esattamente il colore della zona.
- **POS**: la squadra è davvero dove la mette il banco; altrimenti «non giudicato» = rosso.
- Misurato: **verde 18 casi, 270 righe giudicate, riga propria riconoscibile 18/18, barra di zona tenuta 12/12**; **rosso: ZON cade 12/12**
  (metà classifica ed Europa).
- Nota sull'anello: scritto a 2 px, misurato 1,79 px per lo zoom della pagina (giro 234); il guardiano accetta ≥ 1,5 px.
- Riga MAPPA: quella di `src/18-|src/10-` (prima voce). Anche nella catena `grafica`.

`grafica-168` pretendeva il fondo nel colore del club (PO-363): ora gira con `__CPM_NO_G480` acceso e continua a custodire
`veloClub168`, che vive solo dietro il rosso del 480. Verde misurato: 15 casi, contrasto minimo 5,16:1. `grafica-v2` controlla solo che il
fondo non sia uno dei due neutri delle righe (`26,30,39`/`13,15,20`): il nuovo `38,43,55` passa, ma il messaggio d'errore parla ancora di
«colore del club».

## 5. Catena
`node ci-runner.mjs giro classifica-480 griglia-mobile design-system career-critical test:logic save-compat classifica-259 grafica-168`
(+ 17 sentinelle). Esito: vedi sezione «Esito della catena» in fondo.

## Dubbi per il PO
**Dubbio 1 — il segno della riga propria** (consigliata applicata):
1. **(consigliata, APPLICATA)** fondo grigio dei tasti, numero in un anello bianco, nome in oro con ★; barra solo di zona.
2. Come la 1 più una barra bianca/grigio chiaro fuori dalle zone (più visibile, ma una barra «senza zona» può sembrare una zona in più).
3. Come la 1 con l'anello in oro: **sconsigliata**, l'oro è già il colore del numero del campione (`NUMZ110.champ` = `TINTE.oro`) e
   l'ambra `#f59e0b` è la zona campione.
4. Tornare al colore del club sul fondo (PO-363), solo per i club la cui tinta non è vicina a una zona (47 su 236).

**Dubbio 2 — il nome in oro**: il nome resta in `TINTE.oro`, la stessa tinta del numero del campione. Non è un segno di zona (le zone sono
barra e numero), e lo lascio. Alternative: (1, applicata) oro; (2) bianco grassetto; (3) oro solo sulla ★.

**Dubbio 3 — le altre schermate** (non toccate in questo giro):
1. **(consigliata)** applicare la stessa regola alla Fine stagione (`src/16`: nome in cremisi `TH.primary` accanto alle tre retrocesse
   rosate) in un giro a parte;
2. lasciarle così;
3. estendere anche ai gironi delle Coppe (oggi azzurro/ambra: nessun conflitto misurato con le loro zone verdi).

**Dubbio 4 — le medaglie del podio**: il bronzo `#b45309` (26°) ha la tinta dell'Europa League (`#f97316`, 25°) pur stando in zona
Champions. Il guardiano esclude le prime tre righe dal confronto fra zone e lo dichiara qui. Opzioni: (1, consigliata) lasciarle, sono un
disegno riconosciuto; (2) bronzo più scuro/neutro; (3) niente medaglie, solo numero.

**Dubbio 5 — PO-363 superata**: il giro 168 aveva messo il colore del club sulla riga su richiesta del PO. Questa correzione lo toglie
dalla Classifica. Se il colore del club deve restare da qualche parte, la proposta è lo stemma (già presente) e non il fondo.

## Esito della catena
Build 7.999.220 + commit del giro, `node ci-runner.mjs giro ...` (20 passi, nessun passo instabile):
```
✅ classifica-480 (145s)
✅ griglia-mobile (193s)
✅ design-system (1s)
✅ test:logic (3s)
✅ save-compat (1s)
✅ grafica-168 (116s)
✅ mappa-unica (0s)
✅ replay (48s)
✅ migrazione-194 (26s)
✅ tema-unico (15s)
✅ render-3d-023 (38s)
✅ tunnel-285 (196s)
✅ home-298 (121s)
✅ web-237 (64s)
✅ career-critical (312s)
✅ classifica-259 (137s)
✅ battito-264 (392s)
✅ partita-vera (686s)
✅ gk-dive-sync (190s)
✅ schermate-97 (120s)
✅ catena giro su 7.999.220: 20/20 verdi
```
