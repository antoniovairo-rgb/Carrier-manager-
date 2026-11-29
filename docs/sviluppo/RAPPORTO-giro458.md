# Rapporto giro 458 — PO-593 «il tabellone delle curve è troppo grande e nasconde le coreografie»

**Base:** `lavoro/205` (treno 221, contiene il giro 453) · **Ramo:** `sviluppo/giro458-maxischermo`.
GAME_VERSION e `docs/governo` non toccati. Temi dei giri 454 (capelli), 455 (piedi), 457 (mister) non toccati.

**Domanda del PO:** «Il tabellone è stato risolto?» — **Prima di questo giro no.** Misurato sulla base: il maxischermo copriva
dal 10 al 37 % della coreografia di casa, a seconda dello stadio. **Con questo giro sì, nei casi misurati:** copertura 0,00 % su tre
tipologie di stadio e sulla partita della foto, di giorno e di notte, nelle camere d'ingresso, inno, gioco e highlight.
Resta da vederlo sul telefono del PO (vedi «Cosa resta»).

Foto del PO: `docs/collaudo-po/220-tabellone-ingresso.jpg` (7.999.220, ingresso, FC Sheffield South–FC Hornets). Sulla base non
c'era: l'ho presa da `origin/main`. L'ho guardata prima di misurare.

## 1. Misura prima della correzione (No Blind Fix)

Strumenti nuovi:
- **Testimone nel gioco** `__CPM_COPRE458` (`src/12`, attivo solo sul banco `?cpmtest=1`). Usa il renderer e la camera veri e fa tre
  maschere di render: la coreografia di casa da sola, il pannello da solo, e la scena intera col pannello tinto di magenta.
  - **copertura** = pixel della coreografia sotto il pannello ÷ pixel della coreografia;
  - **ostacoli fissi** = pixel del pannello che non restano magenta, cioè coperti da qualcos'altro;
  - **cifre** = altezza in px CSS delle cifre del punteggio.
- **Sonda** `tests/visual/sonda-458.mjs`. Segue il percorso vero: salvataggio, partita, ingresso, inno, gioco fluido, due highlight.
  Corpi 3D accesi, telefono 390×844 con dpr 2.
- **Testimone «chi c'è davanti»** `__CPM_CHI458`. Lancia raggi dalla camera sui pixel coperti. In più la sonda fa una bisezione:
  nasconde gli oggetti per categoria e guarda quale categoria azzera gli ostacoli.

Misure prima della correzione (rosso `__CPM_NO_G458` = comportamento di prima, stesse camere):

| Stadio (ingresso da finale) | copertura ingresso | copertura inno | pannello coperto da altro |
|---|---|---|---|
| provincia 3.000 (giorno / notte) | 10,3 % / 10,5 % | 14,3 % / 10,1 % | **94-98 %**: il pannello stava dentro la gradinata |
| inglese 30.000 (giorno / notte) | 28,7 % / 28,7 % | 22,9 % | 11-15 % nella prima misura |
| tedesco 50.000 (giorno / notte) | 20,0 % / 20,2 % | 11,7 % | 0 % |
| partita della foto, FC Forgeham in casa, ingresso normale, giorno | **37,1 %** | — | 3,9 % |

Le **cause** misurate sono tre:
- **(a) Coreografia coperta.** Il pannello era incastonato al centro della Curva Sud (x 55, z 0). La coreografia vive proprio lì
  (|z| ≤ 19/25/28 a seconda della taglia).
- **(b) Quadratini e puntini bianchi.** Le cause sono due.
  - **b1, la principale nella foto.** La pioggia è fatta di punti `THREE.Points` senza trama. Una trama ce l'ha solo la neve, dal
    6.3.3. Così ogni goccia viene disegnata come un **quadrato pieno**, e vicino alla camera diventa grande. La bisezione lo prova:
    nascosti i soli `Points`, i pixel coperti passano da 2,2 % a 0. Dei tre `Points` visibili, l'unico che si vede è la pioggia
    (650 punti, colore 0xbcd8ee, nessuna trama). Gli altri due hanno opacità 0.
  - **b2.** Le file della curva stavano **davanti** al pannello incastonato. È il caso dei tifosi in provincia, coperti al 94-98 %.
    La foto del PO aveva il pannello bianco accanto a «HOR».

  Trama, filtro e mipmap del pannello **non c'entrano**: la tela del tabellone è pulita.
- **(c) Scritte.** Con la base attuale lo striscione della foto diventa «PRIDE OF FORGEHAM»: lo aveva già sistemato il 453, perché il
  {T} dello striscione è la parola più lunga del **nome mostrato** del club. Ho controllato tutte le scritte dello stadio e ho
  trovato un residuo che il 453 non vedeva: **gli anni di fondazione veri.** `CLUB_FOUNDED` (`src/02`) contiene gli anni dei club
  veri. Per 8 club rinominati dal 453 gli striscioni mostravano quegli anni: che 1905, avl 1874, whu 1895, eve 1878, atm 1903,
  bay 1900, mon 1924, sal 1919. Il 453 stesso aveva messo «1919» fra le parole vere.

## 2. Correzioni (alla fonte)

1. **Il maxischermo sale sopra la Curva Sud** (`src/12`, rosso `__CPM_NO_G458`).
   - **Perché lì.** La gradinata è un piano che sale verso il fondo, e ogni camera del gioco sta sopra il prolungamento di quel piano.
     Quindi il raggio verso un punto della gradinata arriva sotto il bordo alto della curva. Un pannello col bordo basso sopra il
     bordo alto non può coprire la coreografia da nessuna camera, e davanti non ha più nessuna fila.
   - **Per tipologia:**
     - **Senza copertura** (provincia, borgo, comunale, storico, catino, sudamericano): il pannello sta sulla verticale del bordo
       alto, con il bordo basso 2,4 sopra. Lo reggono due montanti che salgono dal terreno, nascosti dentro e dietro la gradinata.
     - **Con copertura** (moderno, inglese, tedesco, spagnolo, olandese, francese, mattoni, arena): il pannello sta sul **filo
       anteriore del tetto**, 0,5 sopra il colmo **vero**. La quota stimata in `_sudGeo` era più bassa di quella costruita: nel
       tedesco 34,66 contro 37,8, e il tetto copriva il bordo basso del pannello. Per questo ora la quota si legge dal riquadro delle
       mesh della Curva Sud, esportate da `buildStadium` come `sud458`. I montanti partono dalla falda.
     - **Taglia per livello d'impianto:** larghezza 12 per provincia e borgo, 13 per i medi, 14 per i grandi, 15 per le arene.
       Il rapporto del pannello resta quello di prima.
   - **Scartato: l'angolo.** La tasca libera fra la linea di fondo, il piede della curva e il muro della tribuna è nulla negli stadi
     stretti: inglese 0×0, provincia 0×0,24, misurata tipologia per tipologia.
2. **La pioggia è fatta di strisce** (`src/12`, stesso rosso). Ogni goccia ha una trama 16×16 con una striscia verticale sfumata:
   l'11 % dei texel è pieno, prima era il 100 %.
3. **Scritte dello stadio:**
   - per i club rinominati dal 453, l'anno di fondazione è quello di fantasia, deterministico, che già usano gli altri club
     (`src/02`, rosso `__CPM_NO_G458B`);
   - il catalogo degli striscioni (`ULTRAS_POOLS458`) e il token (`ultrasToken458`) passano da `ThreeMatchView` a globali in `src/10`,
     senza cambiare una parola, così l'audit li legge senza aprire una partita.
4. **Audit del copyright esteso** (`src/09`, voce `STADIO-458`). Per ogni club controlla: tutti i motti di tutte le lingue riempiti
   col nome mostrato, sigla e nome corto della coreografia, nome dello stadio e cori con [CLUB]. Cerca:
   - le parole vere del 453;
   - le parole del **nome di prima** per i club rinominati;
   - l'anno di fondazione del club vero.

   Esito: verde 0 voci, rosso `__CPM_NO_G458B` 8 voci. L'anno si giudica a parte: «1919» come parola vale per il nome, non per ogni
   anno.

## 3. Dopo (stesse camere, stessa sonda)

| Caso | copertura (max per campione) | ostacoli fissi | cifre del punteggio |
|---|---|---|---|
| provincia 3.000 notte, finale | 0,00 % | 0,00 % | 10,3–36,8 px |
| inglese 30.000 giorno, finale | 0,00 % | 0,00 % | 13,4–18,6 px |
| tedesco 50.000 notte, finale | 0,00 % | 0,00 % | 14,5–18,0 px |
| partita della foto (Forgeham in casa, normale, giorno, pioggia) | 0,00 % | 0 % (pioggia esclusa e giudicata a parte: goccia piena all'11 %) | 17,6–19,6 px |
| rosso `__CPM_NO_G458` inglese notte | **28,6 %** | — | — |

Le cifre sono misurate in px CSS (al telefono ×2 in pixel fisici). Prima erano 15,5 px all'ingresso: in provincia il minimo scende
a 10,3 px perché il pannello è più lontano dalla camera. Le scritte disegnate nella partita del PO sono FORGEHAM STADIUM, PRIDE OF
FORGEHAM, COME ON FORGEHAM, FORGEHAM TILL THE END, TRUE COLOURS…: 0 parole vere.

**Foto** (390×844, dpr 2), tutte guardate da me:
- in `docs/collaudo-po/`, coppie `458-prima-*` / `458-dopo-*` per provincia, inglese e tedesco, ciascuna di giorno e di notte,
  all'ingresso e all'inno;
- la partita della foto: `458-prima-partita-po-giorno-ingresso.png` e `458-dopo-partita-po-giorno-ingresso.png`. Nella «prima» si
  vedono i quadratini della pioggia sul pannello e sul prato, nella «dopo» no.

## 4. Guardiano

`npm run maxischermo-458`, nella riga MAPPA `src/12|src/13` e tra i lenti. Fa:
- tre tipologie in verde, più la partita della foto con la pioggia;
- il rosso del pannello, che deve dare copertura sopra il 5 %;
- il rosso della pioggia, che deve tornare al quadrato pieno;
- le scritte disegnate e l'audit, in verde e in rosso.

«Non giudicato» vale rosso. Le soglie sono: copertura ≤ 5 % in **ogni** campione, ostacoli fissi ≤ 2 %, cifre ≥ 10 px in almeno un
campione e ≥ 7 px a pannello intero. I fumogeni e i coriandoli dell'ingresso non contano come ostacoli: passano davanti di proposito.
La pioggia si giudica a parte, sulla sua trama. Esito: **verde, e i rossi si vedono** (corsa singola, prima della catena).

`jumbotron-anchor` (C7, «mai appeso al nulla») leggeva `__CPM_JUMBO455`, che il gioco scrive **prima** della mia correzione: sarebbe
rimasto verde guardando un pannello che non c'è più. Adesso il testimone porta il pannello vero e il controllo diventa «appoggiato»:
- senza tetto, i montanti partono dal terreno e arrivano al telaio;
- col tetto, il bordo basso sta al massimo 1 sopra il colmo vero.

I rossi 455 e 895 restano e si vedono.

**Catena del giro:** `node ci-runner.mjs giro maxischermo-458 coreografie-244 coreografie-252 stadi-064 stadi-071 tabellone-214
jumbotron-anchor` + 17 sentinelle, sul build 7.999.220 di questo ramo: **23/24 verdi**.
- **Verdi:** coreografie-244, coreografie-252, stadi-064, stadi-071, tabellone-214, jumbotron-anchor e tutte le 17 sentinelle
  (partita-vera, career-critical, replay, save-compat, griglia-mobile, design-system…).
- **Rosso: maxischermo-458.** Non era una misura: era un **errore nello script**. La riga della pioggia leggeva l'esito della corsa
  rossa prima che fosse calcolata (`ReferenceError`, riga 45). Il runner non ha ripetuto il passo.
- **Riparazione.** Ho corretto lo script (riga spostata dopo la corsa rossa; il gioco non è cambiato) e l'ho rigiocato da solo, sullo
  stesso build: **verde, e tutti i rossi si vedono.**
  - copertura 0,00 % su provincia, inglese, tedesco e partita della foto; il rosso dà 29,2 %;
  - goccia piena all'11 %; il rosso dà 100 %;
  - audit: 0 voci; il rosso ne dà 8.

## 5. Dubbi per il PO (la prima opzione è quella applicata)

**Dubbio 1 — dove sta il maxischermo.** Questa scelta cambia una regola tua: quella del 14/09 (C7, «il tabellone sta dentro la
sagoma della curva, mai contro il cielo»).
1. **Sopra la curva (o sul filo del tetto), su montanti: applicata.** Copertura 0 %, nessuno davanti, si legge. Dietro c'è il cielo,
   ma il pannello è appoggiato e i montanti si vedono. Sono gli schermi sopra le curve degli stadi veri.
2. **Di lato, dentro la sagoma della curva, oltre la coreografia** (|z| > 28 + metà pannello). Rispetta il C7. Ma negli stadi stretti
   non c'è posto: la curva è larga ±30, quindi il pannello verrebbe largo circa 1. Con le coreografie grandi il posto manca ovunque.
3. **Nell'angolo, su un pilone, dove la tasca lo permette, altrimenti 1.** È più «televisivo», ma la tasca è nulla in metà delle
   tipologie e il pannello esce spesso dal quadro dell'ingresso.

**Dubbio 2 — l'inno copre il pannello.** Durante l'inno, nell'inglese di giorno, l'etichetta HTML «INNO DELLA COMPETIZIONE» cade
sopra il pannello, ora che sta più in alto (foto `458-dopo-inglese-giorno-inno.png`).
1. **Lasciare così: applicata.** L'inno dura 7 s e il punteggio è 0-0 anche nella striscia in alto.
2. Abbassare l'etichetta dell'inno.
3. Spegnere il pannello durante l'inno.

**Dubbio 3 — gli anni di fondazione veri.**
1. **Anno di fantasia solo per i 40 club rinominati dal 453: applicata.**
2. Anno di fantasia per tutti: anche i club non rinominati, come «val» 1919, mostrano l'anno del club vero.
3. Togliere i motti con l'anno.

**Dubbio 4 — la «stessa partita» della foto.** Nella sonda il salvataggio mette FC Forgeham in casa, ma il gioco ricalcola il
calendario: l'avversario esce FC Llanmere, non FC Colnemead. Stadio, curva, coreografia, ora e meteo sono quelli di Forgeham. Il
maxischermo e le scritte dipendono dalla squadra di casa, quindi la misura vale. Non l'ho forzato oltre.
1. **Lasciare così: applicata.**
2. Scrivere un salvataggio di prova di Championship con Colnemead in calendario.

## 6. Cosa resta

- **Il telefono del PO.** Va visto in particolare sotto la pioggia (gocce a striscia) e con un impianto coperto (pannello sul filo del
  tetto).
- **Il secondo maxischermo della Curva Nord** (5.88 S2). Esiste solo su PC e con un campo `screens` che nessuna tipologia ha: oggi è
  inerte. Non l'ho toccato.
