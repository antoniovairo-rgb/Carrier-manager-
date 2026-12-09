# Giro 824 (PO-1057, PO-1058): il compagno resta fermo anche con le scene in fila

**Esito: con le scene in fila (gi27 → gi38 → gi126 sulla stessa pagina, teatro acceso) il ricevente di gi126 resta sul suo punto fino al contatto (4 corse su 4, prima 0 su 3) e la sponda va sempre a 3,−2,9. In gi38 il ricevente è stato #9 in 20 corse su 20 (prima #8 in 3 corse su 20). Le due voci avevano la stessa causa: l'esultanza del gol della scena prima che partiva nella lettura della scena dopo.**

Ramo `sviluppo/giro824-compagno-in-fila` = `sviluppo/giro810-compagno-seme` + main (7.999.278). Unico conflitto: la riga di `src/12-|src/13-` nella MAPPA di `ci-runner.mjs` (unite le due liste: in più `camera-cut-mask` e `camera-nero-792` da main). Build ricomposta, `check-src` identico.

## Causa misurata
- Riprodotto sulla base: `misura-810.mjs` in fila (`CPM_STESSA=1 CPM_SCENE=27:0,38:0,126:0 CPM_EXTRA=__CPM_PRESENT`), in gi126 la sponda andava a 1,17,−3,44 · 1,09,−3,46 · 3,−2,9 su tre corse.
- Traccia del ricevente (`__CPM_TR810`): il punto di ricezione (`_r99`) resta 3,−4,08 per tutta la scelta, ma dopo 1-4 s il bersaglio che `animOne` riceve per quel corpo diventa −4,59,−7,18 e poi 1,21,−4,81, cioè punti sulla retta che va verso l'eroe.
- Per sapere chi lo scriveva ho messo per una corsa (strumento tolto, non committato) la pila delle chiamate dentro `animOne`: le due righe erano il blocco dell'esultanza (giri 371/577/637: i compagni corrono verso l'eroe, `_stop577` quando si fermano). In hl_choose di gi126 stava girando l'esultanza.
- Da dove arriva: in `LiveMatch` il gol si conferma con `onGoalInNet` oppure col ripiego a 5,2 s (`fireGoalCeleb('timer')`). Le scene forzate in fila non passano da `handleContinue` (che conferma il gol e azzera il riferimento), quindi il ripiego di gi38 scatta quando gi126 è già in lettura. Il piano d'esultanza non diceva di quale scena fosse, e il 3D lo armava. In più c'è una seconda porta: la franchigia di 250 ms del 7.392 lascia sopravvivere allo stacco un'esultanza appena nata, e quella poi continuava nella lettura della scena nuova (misurato: 57-58 fotogrammi di lettura con l'esultanza viva).
- gi38 (PO-1058): stessa cosa con il gol di gi27. Con la festa viva in lettura si muovono eroe e pallone, il motore della scena parte da quelle posizioni e in alcune corse il compagno più vicino al punto di ricezione diventa #8. Numeri: verde 20/20 #9, rosso 3/20 #8. **Il legame passa da pallone e posizioni logiche: è plausibile ma non l'ho tracciato fotogramma per fotogramma, quindi non posso confermarlo al 100%.** Lo dico perché 3 su 20 contro 0 su 20 da solo non è una prova forte.

## Cosa cambia
- `src/15-live-match.jsx`: il gol si segna la scena in cui è nato (`goalCelebRef.sk824` = indice dell'highlight + progressivo delle forzature, la stessa chiave che il 3D riceve come `hlSitKey`), e il piano d'esultanza la porta con sé (`celebPlan.sk824`).
- `src/12-three-match-view.jsx`, all'armamento dell'esultanza:
  - se il piano viene da un'altra scena e la fase è di lettura (`hl_intro`/`hl_move`/`hl_choose`), la chiave si consuma senza armare. Il gol resta contato (tabellone e boato stanno in `LiveMatch`, non cambiano).
  - se un'esultanza è viva in lettura e il suo piano è di un'altra scena, si chiude come la chiude la guardia del cambio scena (braccia, quota, compagni).
- Rosso `__CPM_NO_G824`. Testimoni solo banco: `__CPM_G824` (piani fermati), `__CPM_CEL824` (fotogrammi di lettura con un'esultanza viva, nei due bracci).

## Cosa NON cambia
- Nel gioco vero il piano nasce nella sua scena: le regole sopra non scattano. Dopo un gol dell'eroe si va alla ripartenza dal centro (`playing`), che non è una fase di lettura: la franchigia del 7.392 resta come prima.
- La scelta del ricevente, del punto di ricezione e della sponda (giri 99, 424, 798, 810) non cambia.
- Nessuna soglia di altri guardiani.

## Controlli
- `passaggio-795`, braccio nuovo **(F)**: fila gi27 → gi38 → gi126, 3,5 s di attesa nella scelta di gi38, tre corse.
  - verde: esultanza in lettura **0** fotogrammi in 3/3 · ricevente di gi126 sul punto 3/3 (3,−4,08, sponda 3,−2,9 identica) · gi38 riceve #9 3/3. Uscita 0.
  - rosso (`CPM_ROSSO=1`): esultanza in lettura **58-59** fotogrammi in 3/3 · ricevente fuori 3/3 (2,64,−4,23). Prova del rosso riuscita, uscita 0.
  - bracci A-E come prima, verdi nel verde e rossi nel rosso.
- `celebration-visible` verde (4 esultanze, nessuna senza canale visibile) · `esultanze-637` verde e rosso come attesi.
- `situations-3d-validation`: guards ALL OK, combo FAIL 0, coerenza FAIL 0 · `mappa-unica` verde · `check-src` identico.
- Non girati qui: gate completo e catena completa (ho toccato src/12 e src/15). Li lascio al trenino su GitHub Actions.

## Resta aperto
- Non posso confermare l'effetto in partita vera: tutte le misure sono sul banco con le scene forzate, dove il ripiego a 5,2 s scavalca `handleContinue`.
- Nel braccio F il testimone del colpo di testa dà ricevente #5 dove `misura-810` dava #8 sulla stessa posizione (3,−4,08): non ho verificato da dove viene la differenza fra le due letture. Non incide sul verdetto, che confronta il corpo col suo bersaglio.
