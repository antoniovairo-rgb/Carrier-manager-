# Giro 810 (PO-1054, PO-1046): il punto del compagno prima del contatto

**Esito: in gi38 («Dai e vai preciso») con le scene in fila il ricevente ora viene messo sul punto giusto già nello snap d'apertura (3 corse su 3, prima 0 su 3) e il punto del passaggio non cambia più. In gi126 (sponda di testa) su pagina nuova il bersaglio della sponda è identico anche col compagno a 0,5 u dal suo punto (prima seguiva il corpo). Resta aperto gi126 con le scene in fila: lì il bersaglio dipende da quando si sceglie (vedi sotto).**

Ramo `sviluppo/giro810-compagno-seme` = `sviluppo/giro805-build-seme` (giri 791, 795, 798, 801, 802, 805) + main (7.999.277, già contenuto).

## Causa misurata
Sonda nuova `tests/visual/misura-810.mjs` (pagina nuova o scene in fila, teatro acceso o spento) e traccia solo banco `__CPM_TR810` (il ricevente fotogramma per fotogramma: posizione, punto di ricezione, chi l'ha scritto, snap, eroe, bersaglio grezzo, pallone, punto logico).

Le due voci hanno la stessa radice: **al contatto il compagno non è sul suo punto, e quanto manca dipende dal ritmo dei fotogrammi o da quando React scrive la messa in scena, non dal seme.** Ma i meccanismi sono due.

- **gi38, scene in fila (PO-1046).** Lo snap d'apertura dei compagni gira PRIMA dello snap dell'eroe nello stesso fotogramma. Il punto di ricezione (giro 424) segue l'eroe disegnato, quindi nello snap il ricevente veniva messo sul punto calcolato dall'eroe della scena prima: **19,03,−10,09 invece di 21,7,48**, in 4 corse su 4. Poi correva 17 u per tutta la lettura. Se arrivava un secondo snap (la messa in scena riscritta un commit dopo) lo raddrizzava; altrimenti al lancio gli mancavano 4-5 u e il punto del passaggio cambiava (20,49,2,96 · 20,55,3,52 contro 21,7,48). Misurato: 1 corsa su 4 senza secondo snap.
- **gi126, pagina nuova (PO-1054).** La sponda di testa mira alla posizione VIVA del compagno, che al contatto sta ancora frenando verso il suo punto: 0,01-0,05 u su pagina nuova, 0,2-0,4 u con le scene in fila. È lo stesso difetto che il giro 798 aveva chiuso per il passaggio, ma la sponda non passava da quella regola. Il bersaglio grezzo resta fermo (3,−4,08), il corpo no.
- In più, nella scelta (`hl_choose`) l'eroe disegnato fermo deriva di 0,03-0,06 u e il punto di ricezione lo seguiva.

## Cosa cambia (`src/12-three-match-view.jsx`)
- **Snap del ricevente**: nel fotogramma dello snap e durante la scelta il punto di ricezione si calcola dal punto logico dell'eroe (`_hxg/_hyg`, lo stesso su cui l'eroe viene messo), non dall'eroe disegnato. Nell'intro e nel movimento resta l'eroe disegnato (il teatro lo porta sul punto e il compagno lo segue, come nel giro 424).
- **La regola del giro 798 è una funzione sola** (`_arriva798`, in testa al dispatcher degli archi): il passaggio la chiama come prima, e ora anche la sponda di testa (smistamento e recupero di testa). Tutto interrogato con `typeof`, perché il gate estrae quel blocco e lo fa girare senza `sr`/`hero`.
- Rossi: `__CPM_NO_G810` (snap col punto dell'eroe disegnato + sponda senza la regola), `__CPM_NO_G798` spegne la regola anche sul passaggio come prima.
- Solo banco: testimone `__CPM_TIRO801` con ricevente e compagni al lancio (`ri`, `c810`); traccia `__CPM_TR810` (`__CPM_TR810I` per seguire un indice); la provocazione `__CPM_SPOSTA798` vale anche per la sponda (chi è entro 1,5 u dal suo punto va esattamente a 0,5 u).

## Cosa NON cambia
- La scelta del ricevente e del punto di ricezione (giri 99 e 424), i punteggi della sponda e del passaggio.
- Il corpo del compagno: la regola sposta le posizioni solo per la scelta del bersaglio e le rimette subito.
- Nessuna soglia di altri guardiani.

## Controlli
- `passaggio-795` con due bracci nuovi:
  - **(D)** gi126 pagina nuova, seconda corsa coi compagni a 0,5 u: verde **3,−2,9 / 3,−2,9 uguale**; rosso **3,03,−2,99 / 3,−2,19 diverso**.
  - **(E)** gi27 → gi38 sulla stessa pagina col teatro acceso, 3 corse: (E1) snap sul punto servito: verde **3 su 3**, rosso **0 su 3** (snap a 19,03,−10,09); (E2) punto di gi38 uguale fra le corse: verde 3/3 (nel rosso non si pretende: diverge solo quando manca il secondo snap).
  - Uscita: verde 0, rosso (`CPM_ROSSO=1`) 0 come prova del rosso; (A), (B), (C) come prima.
- `tiro-801` famiglia tiri: 8/8 identici (compresa la testa gi86).
- `pass-forward` verde (col suo rosso) · `gesture-window` verde (durate pass 0,39-1,55) · `situations-3d-validation`: guards ALL OK, coerenza FAIL 0 (il «FAIL: 6» combo è lo stesso del giro 805) · `mappa-unica` verde · `check-src` verde, build ricomposta.
- Non girati qui: gate completo e catena completa (ho toccato src/12, va la completa). Li lascio al trenino su GitHub Actions.

## Resta aperto
- Voce nuova: in gi126 con le scene in fila (gi27 → gi38 → gi126, teatro acceso), dopo circa 4 s di scena il ricevente lascia il suo punto di ricezione (bersaglio grezzo −4,59,−7,18 e poi 1,2,−4,8) e in alcune corse l'eroe avanza col pallone da −7 a −0,9. Quindi il bersaglio della sponda dipende da quando si sceglie: 3,−2,9 scegliendo tardi, 1,2,−3,4 scegliendo in quel momento (2 corse su 4 nell'ultima misura). Non ho trovato chi scrive quel bersaglio: non è il punto di ricezione (`_r99` resta lo stesso, indice 8) né il battitore. Per questo gi126 in fila non è nel guardiano.
- Voce nuova: con le scene in fila **chi** riceve in gi38 può cambiare (#8 o #9: il ricevente si sceglie dalle posizioni logiche lasciate dalla scena prima). Il punto resta lo stesso.
- Non posso confermare l'effetto in partita vera: le misure sono sul banco con le scene forzate. In partita vera fra due scene c'è il gioco fluido e c'è la fase d'intro, dove il secondo snap (giro 424) di solito arriva.
