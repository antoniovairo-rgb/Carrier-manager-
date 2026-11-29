# Rapporto giro 464 — PO-698 «Solo la Championship»: fuori dalla Championship i club tornano ai nomi di prima del 453

**Base:** `sviluppo/giro460-soprannomi` (lavoro/205 + giro 460) · **Ramo:** `sviluppo/giro464-solo-championship` ·
GAME_VERSION e `docs/governo` non toccati. Sostituisce il giro 463 («solo Salernum»): il suo ramo non l'ho usato.
Il guardiano `rigori-296` non l'ho toccato (lo ripara il giro 462).

**Voce:** PO-698. Il PO, 28/11: «no ma che merda di nome è FC Costiera! FC Salernum 1919 andava benissimo» · «vanno cambiati solo
i nomi palesemente uguali es. Stoke, Norwich ecc» · alla domanda su quali nomi restano cambiati: «Solo la Championship».

## ⚠️ Una scelta da confermare: 14 club della Championship restano di fantasia, non 12

La consegna parlava dei «12 club della classe C», ma nella classe C del rapporto 453 non ci sono **`wba`** e **`sto`**: il 453 li
aveva messi in classe A («FC West Bromwich», «FC Stoke»). Tutti e due però giocano in Championship. La consegna cita `wba` fra gli
esempi, e il PO cita «Stoke» per nome fra i nomi da cambiare. Per questo li ho **lasciati di fantasia** (FC Tipworth, FC Kilnford):
in Championship restano cambiati 14 club, cioè i 12 della classe C più questi due. Se il PO vuole proprio 12, basta aggiungere
`wba` e `sto` a `NOMI_VERI_464` in `src/02`.

## 1. Club tornati come in main 7.999.220 (12, classe A fuori dalla Championship)

Nome e sigla vengono da `main` 7.999.220 (`PR` del guardiano 453, confrontati in pagina con `CLUBS`).

| id | lega | nome del giro 453 (sigla) | torna a (sigla) | parola ammessa nell'audit |
|---|---|---|---|---|
| `avl` | Premier Division | FC Heathmoor (HTM) | **FC Aston** (AST) | Aston |
| `rsoc` | Liga Ibérica | FC Donostiarra (DNS) | **FC Sociedad** (SOC) | Sociedad |
| `atm` | Liga Ibérica | FC Meseta Sur (MSU) | **AT Manzanares** (ATM) | Manzanares |
| `bay` | Deutsche Liga | FC Alpenland (APL) | **FC Munchen** (MUC) | Munchen, e München nel suo stadio |
| `kol` | Deutsche Liga | FC Rheinbogen (RHB) | **FC Koln** (KLN) | Koln |
| `s04` | Deutsche Liga 2 | FC Emschertal (EMT) | **FC Emscher 04** (EMS) | Emscher 04 |
| `mon` | Ligue Nationale | FC Rocher (ROC) | **FC Monaco** (MCO) | Monaco |
| `pau` | Ligue Nationale 2 | FC Béarnais (BEA) | **FC Pau** (PAU) | FC Pau |
| `farense` | Liga Lusitana | FC Algarvio (AGV) | **FC Farense** (FAR) | Farense |
| `ant` | Liga Belga | FC Schelde (SCD) | **FC Antwerp** (ANT) | Antwerp |
| `kas` | Liga Anatolica | FC Haliç (HLC) | **FC Kasimpasa** (KAS) | Kasimpasa |
| `sal` | Lega B | FC Costiera (CST) | **FC Salernum 1919** (SLR) | 1919 |

Le altre classi A (whu, lei, vill, bres, vld) e tutta la classe B erano già tornate col giro 460 e restano come sono.

- **Stadi:** tornano «Aston Park» (avl), «Stadio Salernum» (sal) e «München Arena» (bay e la sua riga nel pool).
- **Albo:** «AT Manzanares» torna da solo, perché passa da `_nc251`.
- **Nomi corti** (`CLUB_CORTI_296`): `sal` torna a «Salernum» e `rsoc` torna senza voce, come in 7.999.220. Gli altri dieci non
  avevano un nome corto del 453. Il guardiano misura che i 26 club tornati abbiano un nome corto di 10 caratteri al massimo e che
  fra i 252 club non ci siano doppioni.

## 2. Club che restano di fantasia (14, tutti in Championship)

| id | prima (sigla) | resta (sigla) | classe del 453 |
|---|---|---|---|
| `lut` | FC Luton (LUT) | FC Dunmere (DMR) | C |
| `cov` | FC Coventry (COV) | FC Spirewell (SPW) | C |
| `swn` | FC Swansea (SWS) | FC Gowerhaven (GWH) | C |
| `shu` | FC Sheffield South (SHS) | FC Forgeham (FGH) | C |
| `ips` | FC Ipswich (IPS) | FC Orwick (ORK) | C |
| `lee` | FC Leeds (LEE) | FC Wharfholm (WHM) | C |
| `bur` | FC Burnley (BNL) | FC Pendleby (PDY) | C |
| `nor` | FC Norwich (NRW) | FC Broadmere (BMR) | C |
| `bri` | FC Bristol (BRS) | FC Brigport (BGP) | C |
| `bla` | FC Blackburn (BBR) | FC Cottonford (CTF) | C |
| `pre` | FC Preston (PRE) | FC Ribblemead (RBM) | C |
| `car` | FC Cardiff (CDF) | FC Llanmere (LMR) | C |
| `wba` | FC West Bromwich (WBR) | FC Tipworth (TPW) | A, ma in Championship: vedi sopra |
| `sto` | FC Stoke (SKE) | FC Kilnford (KLF) | A, ma in Championship: il PO lo cita |

Le Championship classe B (`mid` Teesside, `qpr` Queensway, `wat` Hornets, `milw` Bermondsey) le aveva già rimesse il 460 e
restano come sono.

**Derby:** i cinque nomi dei derby veri cambiati dal 453 («El Clásico» → «El Duelo del Siglo», «Der Klassiker» → «Der Gipfel»,
«Le Classique» → «Le Grand Choc», «De Klassieker» → «De Grote Strijd», «Derbi Madrileño» → «Derbi de la Meseta») **restano come li
ha messi il 453**. Non sono nomi di club, e la decisione spetta al PO.

## 3. Correzione

- **`src/02`**: `NOMI_VERI_464` (id → parola dell'audit) toglie i 12 id da `CLUB_NOMI_453` al caricamento, come il 460. I valori
  tolti finiscono in `_RIT464`. `_g464(nuovo, prima)` riporta i tre stadi. I nomi corti di `sal` e `rsoc` tornano come in 220.
  Il rosso è `window.__CPM_NO_G464`, che riporta allo stato del giro 460.
- **`src/05`**: gli stadi di avl, sal e bay passano da `_g464`.
- **`src/09` (migrazione)**: `_DEF464` porta il nome del 453 al nome di prima, per esempio «FC Costiera» → «FC Salernum 1919»,
  anche con Primavera/U19, passando da `CLUB_RENAME_6`. La sigla segue il nome (`_CLUB_ABBR_248`). `_STADI_248` ora porta gli stadi
  del 453 a quelli di prima («Stadio della Costiera» → «Stadio Salernum»…). La migrazione è idempotente e non perde righe.
- **`src/09` (audit)**: la lista `_CR_ZONE453` **resta completa**, con tutte e 59 le parole. L'eccezione dichiarata `_CR_ECC464`
  (scelta PO 28/11, PO-698) ammette ciascuna parola che sta nel nome del 7.999.220 **solo** in due posti: nel nome del proprio club
  (scheda club, albo, record) e nel suo stadio. Fuori da questi posti l'audit la segnala ancora.

## 4. Audit copyright

| `node tools/audit-copyright.mjs` | risultato |
|---|---|
| verde | **0** riferimenti |
| `CPM_AUDIT_FLAG=__CPM_NO_G453` (nomi di prima di tutti) | **25**: i **14 club della Championship** (FC Luton … FC Stoke), i 5 derby (10 righe, una per verso) e 1 record (FC Norwich). Nessuno dei 12 tornati |
| `CPM_AUDIT_FLAG=__CPM_NO_G464` | 0 (i 12 hanno i nomi del 453) |
| guardiano `soprannomi-460`, braccio rosso (NO_G453 + NO_G460 + NO_G464, eccezioni spente) | l'audit vede **26/26** parole dei club tornati e **14/14** club della Championship |

## 5. Foto (telefono 390×844, deviceScaleFactor 2)

`docs/collaudo-po/464-classifica-<lega>.png` e `…-fondo.png` per: premier, championship, liga-iberica, deutsche-liga,
ligue-nationale, lega-b, liga-belga, liga-lusitana, liga-anatolica. Le ho guardate.
- Lega B: FC SALERNUM 1919 / SLR in testata, LNS in classifica.
- Premier: FC ASTON / AST, con STA, HAM e GDS.
- Liga Ibérica: FC SOCIEDAD / SOC, con ATM e SUB; nel fondo SRR.
- Deutsche Liga: FC MUNCHEN / MUC.
- Ligue Nationale: FC MONACO / MCO.
- Liga Belga: FC ANTWERP / ANT.
- Liga Lusitana: FC FARENSE / FAR.
- Liga Anatolica: FC KASIMPASA / KAS.
- Championship: DMR, WHM, SPW, GWH, FGH, ORK, PDY, BMR, TPW e BGP restano di fantasia, accanto a TES (tornato col 460).

In nessuna foto ci sono testi tagliati o sovrapposti. La testata mostra «v 7.999.220» perché GAME_VERSION non si tocca.

## 6. Guardiani

- **`soprannomi-460`** ora giudica i 26 club tornati: i 14 del 460 e i 12 del 464. Controlla nomi, sigle, i tre stadi, i nomi
  corti, l'audit con le eccezioni, la lista che non si svuota, la Championship ancora vista dall'audit coi nomi di prima, la
  migrazione e le nove classifiche. Il rosso `CPM_ROSSO460=1` accende anche `__CPM_NO_G464`. Il prefisso delle foto si sceglie con
  `CPM_FOTO_PREF`.
  Misurato: **verde 31 ok / 0 ko · rosso 31 ok / 0 ko**.
- **`nomi-453`** ora giudica i 14 club della Championship che restano di fantasia: nomi, sigle, corti, derby, audit, migrazione e
  la classifica Championship. Gli stadi del 453 non sono più fra i suoi attesi. Le soglie non sono cambiate.
  Misurato: **verde 15 ok / 0 ko · rosso 16 ok / 0 ko**.

### Rituali
`node ci-runner.mjs giro soprannomi-460 nomi-453 nomi-368 rigori-296 save-compat` (+ le 17 sentinelle) sul build di questo ramo:
**21/21 verdi**, al primo tentativo e senza ripetizioni. I passi: soprannomi-460, nomi-453, nomi-368, **rigori-296**, save-compat,
mappa-unica, test:logic, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298,
web-237, career-critical, battito-264, partita-vera, gk-dive-sync e schermate-97. `node tools/audit-copyright.mjs`: **0**.

**`rigori-296` è tornato verde** (879 s). Al giro 460 era rosso 3 su 3 per «"Salernum" non è nella scala» e «B5: nessuna sigla
doppia in cerimonia». Erano i due difetti del nome «FC Costiera»: con «FC Salernum 1919» di nuovo al suo posto, e il nome corto
«Salernum», passa senza che io abbia toccato il guardiano. La sua riparazione resta del giro 462.
