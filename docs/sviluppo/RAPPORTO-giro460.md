# Rapporto giro 460 — PO-695 «i soprannomi vanno bene»: 14 club tornano ai nomi di prima del 453

**Base:** `lavoro/205` (treno 221, contiene il giro 453) · **Ramo:** `sviluppo/giro460-soprannomi` · GAME_VERSION e `docs/governo` non toccati.
Sostituisce il giro 459 («solo Hornets»), fermato: il suo ramo non l'ho usato.

**Voce:** PO-695. Decisione del PO del 28/11, in tre passi: «Torno a FC Hornets», poi «I soprannomi vanno bene», poi alla domanda
su quali club «Tutti i 14». Il rischio di copyright su questi nomi è **a carico del PO**, come per le città del 17/11.

## 1. I 14 club tornati come prima (classe B del rapporto 453)

Nome e sigla sono quelli di `main` 7.999.220: li ho confrontati riga per riga con `git show origin/main:src/02-club-leghe-albo.jsx`
e il guardiano li legge da `CLUBS` nel gioco.

| id | lega | nome del giro 453 (sigla) | torna a (sigla) | parola ammessa nell'audit |
|---|---|---|---|---|
| `wat` | Championship | FC Colnemead (CNM) | **FC Hornets** (HOR) | Hornets |
| `qpr` | Championship | FC Whitlock (WTK) | **FC Queensway** (QUE) | Queensway |
| `milw` | Championship | FC Riverlane (RVL) | **FC Bermondsey** (BMD) | Bermondsey |
| `mid` | Championship | FC Ironmouth (IRM) | **FC Teesside** (TES) | Teesside |
| `che` | Premier Division | FC Kingsreach (KGR) | **FC Stamford** (STA) | Stamford |
| `whu` | Premier Division | FC Eastwharf (EWF) | **FC Hammers** (HAM) | Hammers |
| `eve` | Premier Division | FC Northdock (NDK) | **FC Goodison** (GDS) | Goodison |
| `lei` | Premier Division | FC Soarvale (SRV) | **FC Foxshire** (FOX) | Foxshire |
| `ful` | Premier Division | FC Millbourne (MLB) | **FC Craven** (CRA) | Craven |
| `bre` | Premier Division | FC Bransholt (BHT) | **FC Griffin** (GRI) | Griffin |
| `vill` | Liga Ibérica | FC Naranjal (NRJ) | **FC Submarino** (SUB) | Submarino |
| `esp` | Liga Ibérica | FC Tibidabo (TBD) | **FC Sarrià** (SRR) | Sarrià |
| `vld` | Liga Ibérica 2 | FC Vallisoletano (VLS) | **FC Pucela** (PUC) | Pucela |
| `bres` | Lega B | FC Cidneo (CDN) | **FC Leonessa** (LNS) | Leonessa |

Gli altri **26** del giro 453 restano coi nomi di fantasia. Sono le classi A (FC Heathmoor, FC Donostiarra, FC Alpenland,
FC Rheinbogen, FC Rocher, FC Schelde, FC Algarvio, FC Haliç, FC Costiera, FC Meseta Sur…) e C (tutta la Championship con città e
sigla vere: FC Dunmere, FC Orwick, FC Wharfholm…).
**Stadi e derby:** il 453 non aveva cambiato stadi o derby di questi 14 club (aveva cambiato solo avl, sal e bay, e cinque derby di
altri club), quindi qui non c'era niente da riportare indietro. Nell'**albo** e nei **record** le citazioni (FC Stamford ×4,
FC Foxshire, FC Submarino, FC Hammers, FC Sarrià) passano da `_nc251` e tornano da sole al nome di prima.

## 2. Correzione

- **`src/02`**: `SOPRANNOMI_460` (id → parola) toglie i 14 id da `CLUB_NOMI_453` al caricamento. Così valgono di nuovo la tabella 251
  o la riga `mkT` (`mid`). I valori tolti finiscono in `_RIT460`, che serve alla migrazione. **Nome corto** (`CLUB_CORTI_296`):
  `vld` torna senza voce, perché «Pucela» sta già nei 10 caratteri. Gli altri 13 non avevano un nome corto del 453. Il guardiano
  misura che i 14 abbiano un nome corto di 10 caratteri al massimo e che non ci siano doppioni fra i 252 club.
- **`src/09` (migrazione)**: `_DEF460` porta il nome del 453 al nome di prima (es. «FC Colnemead» → «FC Hornets», anche con
  Primavera/U19) e passa da `CLUB_RENAME_6`. La sigla accanto segue il nome (`_CLUB_ABBR_248`), anche per `mid`, che non è nella
  tabella 251. La migrazione è idempotente e non perde righe.
- **`src/09` (audit)**: `_CR_ZONE453` **non è stata svuotata**: contiene ancora tutte e 59 le parole, comprese le 14. L'eccezione
  dichiarata `_CR_ECC460` ammette ciascuna parola **solo dentro il nome del proprio club**: nella scheda club, nell'albo europeo e
  nei record che lo citano. Se la stessa parola compare in un altro club, in uno stadio o in un derby, l'audit la segnala ancora.
- **Rosso**: `window.__CPM_NO_G460` riporta i nomi del giro 453 e spegne l'eccezione.

## 3. Audit copyright

| `node tools/audit-copyright.mjs` | risultato |
|---|---|
| verde | **0** riferimenti |
| `CPM_AUDIT_FLAG=__CPM_NO_G453` (nomi di prima di tutti i 40, eccezione 460 accesa) | **40** riferimenti, tutti delle classi A e C (FC Aston, FC Monaco, FC Luton, FC Ipswich, Aston Park…), **0** dei 14 soprannomi |
| `CPM_AUDIT_FLAG=__CPM_NO_G460` | 0 (i 14 hanno i nomi del 453) |
| guardiano, braccio rosso (`__CPM_NO_G453` + `__CPM_NO_G460`, eccezione spenta) | l'audit vede **14/14** soprannomi |

## 4. Foto (telefono 390×844, deviceScaleFactor 2)

La classifica scorre dentro un riquadro, quindi per ogni lega ci sono due foto: l'inizio e il fondo.
- `docs/collaudo-po/460-classifica-premier.png` e `…-premier-fondo.png`: STA, HAM, GDS, FOX, CRA, GRI;
- `docs/collaudo-po/460-classifica-championship.png` e `…-championship-fondo.png`: TES, HOR, BMD, QUE accanto a DMR, WHM, SPW,
  ORK… (Championship di fantasia);
- `docs/collaudo-po/460-classifica-liga-iberica.png` e `…-liga-iberica-fondo.png`: SRR (SUB nella parte alta);
- `docs/collaudo-po/460-classifica-lega-b.png` e `…-lega-b-fondo.png`: LNS accanto a CST (Costiera, che resta di fantasia).

Le ho guardate tutte prima della consegna. Nessun nome o sigla del 453 dei 14 è a schermo, e non ci sono testi tagliati né
sovrapposti.

## 5. Guardiani

- **`soprannomi-460`** (nuovo, `npm run soprannomi-460` = verde + rosso `CPM_ROSSO460=1`). Giudica quattro cose:
  - A: nomi e sigle dei 14, i campioni di fantasia che restano, i doppioni, i nomi corti;
  - B: audit a 0, la lista che non si svuota, l'eccezione;
  - C: la migrazione da un salvataggio col nome del 453;
  - D: le quattro classifiche a schermo.

  Misurato: **verde 19 ok / 0 ko · rosso 19 ok / 0 ko**. Il guardiano entra nelle righe MAPPA `src/0[0-8]-` e `src/05-|src/09-` e
  nell'elenco `carriera` di `ci-runner.mjs`, accanto a `nomi-453`. `mappa-unica` è verde.
- **`nomi-453`** ora giudica i 26 club che restano di fantasia. I 14 li toglie dalle sue tabelle e li lascia a `soprannomi-460`.
  Il club di prova della migrazione passa da `wat` a `lut`. Nelle classifiche, i club dell'eroe diventano avl e rsoc, perché che e
  vill sono tornati. Le soglie non sono cambiate.

### Rituali
`node ci-runner.mjs giro soprannomi-460 nomi-453 nomi-368 rigori-296 save-compat` (+ le 17 sentinelle) sul build di questo ramo:
**20/21 verdi**. Verdi: soprannomi-460, nomi-453, nomi-368, save-compat, mappa-unica, test:logic, replay, migrazione-194,
design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264,
partita-vera, gk-dive-sync e schermate-97. `node tools/audit-copyright.mjs`: 0.

**❌ `rigori-296`: rosso preesistente, viene dal giro 453 e non da questo giro.** È rosso su 3 tentativi su 3, con due difetti:
- «A verde: "Salernum" non è nella scala» di `FC Salernum 1919`;
- «B5 rosso: nessuna sigla doppia in cerimonia».

Tutti e due riguardano `sal`, che il 453 ha rinominato FC Costiera (classe A) e che questo giro non tocca: il diff di `src/` non ha
nessuna riga su `sal` o «Salernum». Ho rifatto la prova sulla base `lavoro/205` **senza** il giro 460
(`CPM_PARTI=A,B CPM_CORSE296=B5 node rigori-296.mjs` in un worktree): escono gli **stessi due difetti**, con lo stesso testo.
Il guardiano usa «FC Salernum 1919» come dato fisso, mentre dal 453 quel club si chiama FC Costiera e il nome corto è «Costiera».
Va riallineato al nome nuovo, senza abbassare soglie, da chi possiede il 453 o in un giro dedicato. Non l'ho riparato qui per non
uscire dall'ambito, e non l'ho dichiarato in `ROSSI-DICHIARATI` perché `docs/governo` non si tocca.
