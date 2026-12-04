# Rapporto giro 561 — verifica su main delle prime cinque voci della coda

Base: `main` 58662cf (7.999.243). Ramo: `sviluppo/giro561-verifica-testa-coda`. Solo misura: nessuna modifica al gioco,
a `GAME_VERSION` o a `docs/governo`. Banco: sessione cloud, Chromium di `/opt/pw-browsers`, `npm install` in `tests/visual`.

## Correzione importante: main NON riparte dalla radice 82c60f140

Il giro 549 (e la nota della madre) dicevano che la storia di `main` riparte da un commit radice, 82c60f140 «7.999.221
pubblicata». **Non è vero: era un effetto del clone «shallow» della sessione.** Con `git fetch --unshallow`:
`82c60f140` ha un genitore (`9e2a99052`, «7.999.221: risolti i segni di conflitto…»), e l'unica radice di main è
`ae940a7a` del 12/06 («Deploy CPM game»). Quindi `git merge-base --is-ancestor <ramo> origin/main` torna a essere una
prova valida, **ma solo dopo `git fetch --unshallow`**: nel clone corto risponde «no» anche per rami uniti.
Le conclusioni del 549 sul contenuto restano valide (le aveva prese confrontando le righe, non la parentela).

## Metodo

1. `git fetch --unshallow`, poi per ogni ramo del giro: è antenato di main? Se sì, quale unione lo porta e in che versione.
2. Solo i commit propri del giro (`Giro NNN …`): righe aggiunte in `src/` e `tests/visual` presenti identiche su main
   (script di confronto riga per riga). Le righe mancanti lette una a una.
3. Guardiano del giro girato su main (verde e rosso, come li scrive il guardiano stesso).
4. Per PO-686: il guardiano del giro 554 (non su main) eseguito contro il codice di main, copiando i suoi 4 file di test
   in `tests/visual` per la sola corsa e poi cancellandoli (nessun file del repo cambiato), più `capelli-526`, il
   guardiano dei capelli che main ha davvero.

## Tabella

| Voce | Giro | Su main | Prove | Guardiano su main | La richiesta del PO è ancora vera su main? |
|---|---|---|---|---|---|
| PO-679 cross a rientrare | 415 | **Sì, intero** | Ramo antenato di main; unione `b08b4314` in lavoro/205, arrivata con la **7.999.221** (`e79c30ab6`). src/12 29/29 righe; `finalizzatore-415.mjs` 56/56, `misura-415`, `foto-415` interi; script npm e riga MAPPA presenti (la riga MAPPA è stata riscritta dopo, il nome c'è). | `finalizzatore-415` **VERDE**: corpo oltre 90° al contatto **0/12**, mediana 6°, salti di camera 0. Rosso `__CPM_NO_G415`: 12/12, mediana 158° | **No** sul banco: il compagno calcia guardando la porta. Non posso confermarlo sul telefono del PO |
| PO-680 intervista da PC | 416 | **Sì, intero** | Ramo antenato; unione `39e915ef` in lavoro/205, **7.999.221**. src/16 27/28 (la mancante `gap=SP.lg` è stata cambiata dopo dal giro 468 in `gap=SP.box`), src/18 2/2, `intervista-pc-416.mjs` 126/126. **Nota:** la foto del PO «rivista male» è della 7.999.219, quando il 416 non era ancora su main. | `intervista-pc-416` **VERDE** su 1920×1080, 1895×950, 1366×768: scena e domanda affiancate, home coperta (`homeVista` 0), tavolo intero (1,00), finestra dentro; telefono identico. Rosso `__CPM_NO_G416`: scena a fascia (aspetto 5,7-6,4, tavolo 0,25-0,28, home visibile 118-140 px) | **No** sul banco. Il PO non l'ha più rivista dopo la 7.999.221 (non risulta una sua foto più recente): va guardata da PC |
| PO-681 pulsanti in pausa | 417 | **Sì, intero** | Ramo antenato; unione `3086dc18` in lavoro/205, **7.999.221**. src/15 29/29; src/00 1/2 (la regola CSS è stata estesa dopo dal giro 500, `[giro 500 PO-718]`); `pausa-417.mjs` 40/40; `misura-417` 84/87 (3 righe del banco riscritte dopo). | `pausa-417` **VERDE**: in pausa **0 scelte eseguite su 17 tentativi** (clic, Invio/Spazio, tasti) su PC 1920 e telefono 390; alla ripresa la scelta parte; velocità non cambiabile in pausa. Rosso: 1 scelta eseguita in pausa. **Ma `pausa-417` sta in `ROSSI-DICHIARATI.json` (riga 49, «rosso anche su main 7.999.221»): oggi su main 7.999.243 è verde** | **No** sul banco |
| PO-686 barba e capelli dalla figurina | 432 → 440 → 445 (+ 554 per PO-693/696) | **No** | 432/440/445 non antenati di main; righe su main: 432 **1/113** in src/12, 440 **0/65**, 445 **0/122** (+0/9, 0/4, 0/9 dei commit successivi); i loro test (`barba-capelli-432`, `misura-440`, `capelli-445`…) assenti. Erano gusci sopra la testa del pacchetto, strada abbandonata: main fa le teste cotte dalla figurina (blocco TESTE470 in src/16, giri 470/502/507/526/532). **Giro 554** (ramo `sviluppo/giro554-barba-capelli-figurina`, base 7.999.242): non su main (src/16 0/10, `stempiati-554` assente); si unisce a main con **un solo conflitto, nella MAPPA di `ci-runner.mjs`** (`git merge-tree`). | `capelli-526` (guardiano dei capelli di main) **VERDE** notte e giorno. `stempiati-554` del ramo eseguito contro main: **ROSSO come atteso su main** — G1 scalino dietro la tempia degli stempiati **49,0 mm** (soglia 43; 19 lati, 33,6-73,4), G2 capelli pieni 27,5 mm, F1 attaccatura di fronte 0,072 u, F2 stempiatura −0,045 u: **gli stessi numeri del «prima» del rapporto 554** | **In parte.** Di fronte la resa somiglia alla figurina (attaccatura entro 0,07 u, barba senza scarto sistematico secondo il 554). Resta su main lo **scalino degli stempiati di tre quarti** (49 mm), che il 554 porta a 38 mm senza toglierlo; restano, dal rapporto 554 e non rimisurati qui, testa più stretta della figurina (0,76-0,78) e colore della nuca di brizzolati e ricci medi più scuro (−9…−11 L*). La parte della richiesta «barba come strato separato a 4 tipi + calotte» non esiste su main per scelta di strada (PO-700, teste cotte): non posso dire se il PO la consideri ancora necessaria |
| PO-688 festa del trofeo sotto la curva | 434 | **Sì, intero** | Ramo antenato; unione `6c2b120b` in lavoro/205, **7.999.221**. src/12 2/2; `premiazione-434.mjs` 106/106; script npm e MAPPA presenti. | `premiazione-434` **VERDE**: 12 scene giudicate (6 casa, 6 trasferta, 10 con stadio girato, anche dopo i rigori), festa sotto la curva avversaria **0/12**, non giudicate 0. Rosso: 10/12 sotto la curva sbagliata | **No** sul banco. Nota: nel verde la camera guarda anche la curva avversaria in 61 fotogrammi su 336 (contro 181 nel rosso): il guardiano giudica dove sta la festa, non l'inquadratura; non l'ho giudicato un difetto |

In breve: **intere su main 4** (415, 416, 417, 434, tutte arrivate con la 7.999.221), **assente 1** (PO-686: 432/440/445
e il seguito 554). Nessuna «in parte».

## Proposte per la madre / il PO

1. **PO-679, PO-680, PO-681, PO-688** sono su main dalla 7.999.221 e i loro guardiani sono verdi oggi: si possono segnare
   FATTO nel BACKLOG (7.999.221). Per PO-680 conviene una foto da PC del PO prima di chiuderla.
2. **`pausa-417`** è verde su main 7.999.243 (verde e rosso giusti, una corsa): si può togliere da `ROSSI-DICHIARATI.json`
   dopo una conferma del treno.
3. **PO-686**: il ramo 554 si unisce a main con un conflitto solo nella MAPPA; migliora lo scalino (49 → 38 mm) senza
   toglierlo. Decidere se unirlo così e aprire un giro per il resto, o considerare PO-686 assorbita da PO-693/696/700.
4. **Banco**: chi verifica la parentela dei rami deve prima fare `git fetch --unshallow` (vedi sopra).

## Comandi

```bash
git fetch --unshallow origin main
cd tests/visual; export CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers
node finalizzatore-415.mjs; node intervista-pc-416.mjs; node pausa-417.mjs; node premiazione-434.mjs; npm run capelli-526
# stempiati-554: copiare dal ramo del 554 stempiati-554.mjs, linea-554.mjs, misura-554.mjs, stempiati-554-soglie.json; poi node stempiati-554.mjs
```
Nessun service worker ha dato problemi in queste corse (nessuno dei guardiani ricarica la pagina).
