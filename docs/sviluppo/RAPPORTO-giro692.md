# Rapporto giro 692 (PO-840) — il nome 7 in allargati-423

## Domanda
Nel guardiano `allargati-423` (parte B, partite vere) il nome 7 («Prova Marino 7») non faceva uscire la scheda «il mister ti indica di allargarti», anche forzata al 25' (`__CPM_FORZA423`). Dal giro 625 la partita era contata «non giudicata» senza causa.

## Causa misurata: il gioco ha ragione, la sonda non lo sapeva
Sonda `tests/visual/sonda-692.mjs` (stesso percorso di `misura-423`, punteggio letto ogni 200 ms):
- nome 7: 1-0 al 5', **2-0 al 16', 3-0 al 21'**, 3-0 fino al 45'.
- nome 3 (controllo): 0-0 al 25', scheda al 25'.

La scheda `eroe_marcato` esce solo con la partita in bilico (`|scarto| <= 1`, regola del giro 423 in src/14). Dal 25' al 45' il nome 7 non è mai in bilico, quindi la scheda non deve uscire. Non è un difetto del gioco. L'area di tocco non c'entra: la scheda si apre dal tick della partita e la sonda la sceglie da sola (auto-scelta 1,5 s), senza tocchi.

## Cosa cambia
- `misura-423.mjs`: ogni partita porta il punteggio minuto per minuto (`punti`).
- `allargati-423.mjs` parte B:
  - una partita senza scheda ora è «fuori bilico» (nessun minuto con scarto ≤1 fra il 25' e il 45', non giudicata: è la regola) oppure «MANCATA» (almeno 5 minuti in bilico e niente scheda: difetto del gioco);
  - nuovo controllo **B bilico**: nessuna scheda mancata in partita in bilico, nessuna scheda uscita a scarto >1;
  - nuovo controllo **B regola**: il nome 7 (partita chiusa) non deve far uscire la scheda;
  - **B rosso** ora pretende che la partita del rosso (nome 3) sia in bilico: prima poteva passare per la ragione sbagliata.
- `src/14` (ricomposto): interruttore `__CPM_NO_G692`, solo per la prova del rosso: toglie la condizione dello scarto dalla scheda `eroe_marcato`. Senza l'interruttore il gioco si comporta come prima.

## Cosa NON cambia
Regole delle schede, soglie di allargati-423 (20, 95 %, 3, 10, 50 %), GAME_VERSION, docs/governo.

## Esiti
- `npm run allargati-423` **verde** (uscita 0): A1-A6 verdi (eroe largo 20,8 contro 8,6); B verde: 7 partite giudicate su 8, media 7,8 → 22,9, «fascia» 7/7; nome 7 «fuori bilico, 3-0 al 25'»; B bilico 0 mancate; B rosso in bilico 21 minuti; B regola verde.
- Prova del rosso `CPM_NO_G692=1 CPM_B_N=1 CPM_B_MAX=1 node allargati-423.mjs` → **rossa** (uscita 1): «B regola: USCITA al 25'» con scarto 3. (B verde rosso anche lui, ma solo perché con `CPM_B_N=1` c'era una partita sola, 17,2: non è effetto dell'interruttore.)
- `npm run mappa-unica` verde (allargati-423 ha già la sua riga, src/14). `npm run test:logic` 51/51. `npm run schede-259` verde. `check-src` ok.
- Non girati: catena completa (src/14 toccato con un interruttore inerte; la giudica il trenino al push), gate 14/14.

## Resta aperto
Niente sul nome 7. Il criterio «MANCATA» usa 5 minuti in bilico (valore di progetto, `CPM_B_BIL`): con una scheda diversa uscita da poco (distanza 10 minuti) potrebbe servire alzarlo; non l'ho visto succedere.
