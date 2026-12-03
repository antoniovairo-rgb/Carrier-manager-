# Rapporto giro 521 — PO-593 «il tabellone delle curve è troppo grande e nasconde le coreografie»

**Base:** `origin/main` b6905b3 (GAME_VERSION 7.999.228) · **Ramo:** `sviluppo/giro521-tabellone-curve`.
GAME_VERSION, main, `docs/governo` e ROSSI-DICHIARATI non toccati. **Il gioco non è stato modificato** (nessun file in `src/`,
nessuna ricomposizione).

## 1. Esito in una riga

**Il difetto non si riproduce sulla versione attuale.** Su tutte le 14 tipologie di stadio il maxischermo copre lo **0,00 %**
della coreografia di casa. La correzione l'aveva già fatta il giro 458 (28/11). Per questo non ho inventato una correzione: lascio
la misura su 14 tipologie come guardiano permanente.

Letti prima di misurare:
- riga PO-593 di `docs/governo/BACKLOG.md`;
- `docs/sviluppo/RAPPORTO-giro458.md`;
- la foto del PO `docs/collaudo-po/220-tabellone-ingresso.jpg`.

PO-593 non ha foto proprie: la foto è quella che il PO ha mandato il 28/11 per la stessa richiesta.

## 2. Misura (No Blind Fix)

**Strumento.** È il testimone del giro 458 `__CPM_COPRE458`. Usa il renderer e la camera veri del gioco e fa maschere di render:
**copertura** = pixel della coreografia di casa sotto il pannello ÷ pixel della coreografia.

**Condizioni della sonda nuova** `tests/visual/sonda-521.mjs`:
- percorso vero: salvataggio, partita, ingresso, inno;
- ingresso da **finale**, cioè con la coreografia più grande;
- notte, corpi 3D accesi;
- telefono 390×844, dpr 2.

Il guardiano del 458 giudica solo 3 tipologie. Qui le ho misurate tutte e 14.

**Pannello** = area del maxischermo in percentuale dello schermo, valore massimo fra i campioni. La larghezza è in unità di scena.

| Tipologia : capienza | campioni con coreografia | copertura max | pannello coperto da gradinate | pannello | larghezza |
|---|---|---|---|---|---|
| provincia 3.000 | 46 | **0,00 %** | 0,00 % | 1,81 % | 12 |
| borgo 2.000 | 43 | **0,00 %** | 0,00 % | 1,71 % | 12 |
| comunale 9.000 | 46 | **0,00 %** | 0,00 % | 1,92 % | 12 |
| catino 15.000 | 50 | **0,00 %** | 0,00 % | 1,78 % | 13 |
| mattoni 20.000 | 47 | **0,00 %** | 0,00 % | 2,08 % | 13 |
| storico_it 30.000 | 48 | **0,00 %** | 0,00 % | 1,93 % | 14 |
| inglese 30.000 | 53 | **0,00 %** | 0,00 % | 2,52 % | 14 |
| olandese 30.000 | 49 | **0,00 %** | 0,00 % | 2,33 % | 14 |
| moderno_it 35.000 | 49 | **0,00 %** | 0,00 % | 2,26 % | 14 |
| sudamericano 40.000 | 49 | **0,00 %** | 0,00 % | 1,94 % | 15 |
| francese 40.000 | 46 | **0,00 %** | 0,00 % | 2,40 % | 15 |
| tedesco 50.000 | 55 | **0,00 %** | 0,00 % | 1,99 % | 15 |
| spagnolo 60.000 | 52 | **0,00 %** | 0,00 % | 1,60 % | 15 |
| arena 70.000 | 51 | **0,00 %** | 0,00 % | 1,87 % | 15 |
| **rosso** `__CPM_NO_G458`, provincia 3.000 | 45 | **11,37 %** | 96,36 % | 0,45 % | 5,48 |
| **rosso** `__CPM_NO_G458`, arena 70.000 | 52 | **18,68 %** | 0,00 % | 4,31 % | 17 |

Il rosso rimette il pannello com'era prima del 458: incastonato al centro della curva. Così il difetto del PO ricompare, quindi lo
strumento lo vede.

**Foto** (guardate da me), in `docs/collaudo-po/`:
- `521-provincia-ingresso.png`
- `521-tedesco-ingresso.png`
- `521-arena-ingresso.png`

In tutte e tre la coreografia è intera e il pannello sta sopra la curva o sul filo del tetto. Le foto non mostrano il nome del
giocatore né figurine: si vedono solo i nomi di fantasia dei club (FC Merseyside, FC Hornets).

## 3. Cosa cambia (solo banco di prova)

- **`tests/visual/tabellone-521.mjs`**: guardiano nuovo, `npm run tabellone-521`.
  - **Verde, per ognuna delle 14 tipologie:**
    - almeno 5 campioni con la coreografia in quadro;
    - copertura ≤ 5 % in ogni campione;
    - pannello coperto da gradinate o tifosi ≤ 2 %;
    - pannello ≤ 3,5 % dello schermo;
    - larghezza secondo il livello dell'impianto: 12 / 13 / 14 / 15, mai oltre 15.
  - **Rosso** `__CPM_NO_G458` su provincia e arena: la copertura deve superare il 5 % su entrambe.
  - «Non giudicato» vale rosso. Una corsa parziale (`CPM_TIPI`) è rossa per costruzione.
- **Interruttore rosso.** Il gioco non è cambiato, quindi un interruttore `__CPM_NO_G521` non avrebbe niente da spegnere. Il braccio
  rosso usa l'interruttore che già esiste e rimette il comportamento difettoso: `__CPM_NO_G458`.
- **MAPPA** (`ci-runner.mjs`): `tabellone-521` è nella riga `src/12|src/13`, accanto a `maxischermo-458`, e fra i `LENTI`.
  `npm run mappa-unica`: verde.
- **`tests/visual/sonda-458.mjs`**: nuova opzione `maxCoreo`, che di base è spenta. La misura si ferma dopo N campioni con
  coreografia e pannello in quadro. Senza l'opzione il comportamento è identico, quindi `maxischermo-458` non cambia.
- **`tests/visual/sonda-521.mjs`**: sonda della tabella qui sopra. Non giudica.

## 4. Cosa NON cambia

- Il gioco (`src/`, `CARRIER-MANAGER-AV.html`).
- Posizione e taglia del maxischermo: restano quelle del 458.
- Le soglie degli altri guardiani.

## 5. Esiti dei controlli

Tutti i controlli sono stati eseguiti sul ramo, sopra la 7.999.228, con `CPM_CHROME=/opt/pw-browsers/chromium`.

**`npm run maxischermo-458`, prima corsa: ROSSO, ma non è una misura.** È uscita alla prima partita con
`browser.newContext: Target page, context or browser has been closed`, senza nessun campione. L'ho lanciata dentro un `timeout 590`
del comando, con il browser messo in sottofondo dalla sessione. **La causa esatta non posso confermarla.** Rilanciata dopo, con le
modifiche di questo giro: **VERDE in 1.030 s**, e tutti i rossi si vedono:
- copertura 0,00 % su provincia, inglese, tedesco e partita della foto del PO;
- rosso 28,69 %;
- goccia di pioggia piena al 10,9 % (il rosso dà 100 %);
- audit 0 voci (i rossi ne danno 1 e 3.197).

**`npm run tabellone-521`, prima stesura: ROSSO, ed era l'errore dello strumento.** Tutte le 16 corse sono uscite «non giudicate»:
0 campioni con la coreografia. Lo stop anticipato prendeva i primi 18 campioni dell'ingresso, quando la camera guarda ancora il
tunnel e né coreografia né pannello sono in quadro. Ho corretto il criterio: lo stop ora conta solo i campioni con coreografia **e**
pannello in quadro (`maxCoreo`).

**`npm run tabellone-521`, versione finale:**
- corsa di prova parziale, provincia + arena: verde 0,00 % / 0,00 %; rossi 10,36 % / 17,05 %. Come previsto è rossa per costruzione,
  perché la corsa è parziale;
- **corsa completa: VERDE in 2.070 s.** 14/14 tipologie a copertura 0,00 % e ostacoli 0,00 %; pannello fra 1,72 % e 2,54 % dello
  schermo; larghezze 12/13/14/15 per livello. Rossi `__CPM_NO_G458`: provincia 10,36 %, arena 17,73 %. Si vedono entrambi.

**Altri controlli:**
- **`npm run mappa-unica`**: verde («verde col verde, rosso con la mappa vecchia»).
- **Catena:** non ho toccato né il motore, né la partita, né la carriera, né la grafica del gioco. Ho cambiato solo il banco di prova:
  un guardiano nuovo, una sonda e un'opzione spenta di base nella sonda 458. Per questo non ho lanciato né la catena grafica né
  quella completa. I file nuovi in `tests/visual` hanno la loro riga nella MAPPA, quindi il trenino li prende da lì.
- **`build-src` / `check-src`**: non servono, `src/` non è stato toccato.

**Costo:** il guardiano dura ~35 min (16 partite fino all'ingresso). È fra i `LENTI`.

## 6. Cosa resta aperto (per il PO)

**La richiesta del 20/11 23:30 era «Negli angoli».** Il PO chiedeva un tabellone più piccolo, nell'angolo fra curva e tribuna, e uno
solo negli stadi piccoli. Il giro 458 l'ha **scartata** con una misura: negli stadi stretti la tasca libera dell'angolo è nulla
(inglese 0×0, provincia 0×0,24). Ha invece messo il pannello **sopra** la curva. Quella scelta era il suo Dubbio 1 e la madre l'ha
data per consegnata il 28/11. Non trovo una risposta esplicita del PO su quel dubbio: **non posso confermare che il PO abbia
accettato la posizione «sopra la curva» invece degli angoli.**

**«Più piccolo»: nei piccoli impianti il pannello sullo schermo è più grande di prima del 458.**
- Provincia: 0,45 % dello schermo prima del 458, 1,81 % oggi.
- Arena: 4,31 % prima del 458, 1,87 % oggi.

Prima del 458, nei piccoli impianti il pannello era piccolo perché stava incastonato nella gradinata, ma copriva la coreografia e
lo coprivano le file della curva (96 %). Oggi in tutte le tipologie sta fra l'1,6 % e il 2,5 % dello schermo e non copre nulla.
Se il PO lo vuole più piccolo negli impianti piccoli, la larghezza è un numero per livello in `src/12`: costante `_want` del blocco
del giro 458, oggi 12/13/14/15. Si può ridurre senza toccare la posizione, ma la scelta è del PO. Non l'ho cambiata perché il
difetto misurabile, cioè la coreografia coperta, non c'è.

**Il telefono del PO** resta il giudice finale. Le misure sono state fatte sul banco a 390×844.
