# Giro 787 (PO-994): il braccio rosso D4 di assist-nome-98 torna a vedersi

**Modello:** Sonnet 5.5 (solo controlli, il gioco non cambia).

## Causa misurata
Il rosso `__CPM_NO_G98D4` riportava «0 seguiti dopo un passaggio respinto» (4 partite, nessun seguito). Il D4 giudica la scena di seguito nata da un passaggio d'assist respinto dal portiere. Dal giro 93 quel passaggio diventa «occasione» solo se `decideExecution` (through/onetwo) dice `chance`, e nelle partite del banco non lo diceva mai: la sonda non produceva la giocata che deve giudicare, quindi il verde era vuoto di significato e il rosso cieco.

## Cosa cambia (solo `tests/visual/assist-nome-98.mjs`)
Nel braccio `d4` la sonda avvolge `decideExecution` e per gli intenti `through`/`onetwo` risponde `chance` (contatore `__CPM_PROV787`). Tutto il resto del percorso (conversione in occasione, scena di seguito, filtro delle opzioni d'assist) è quello vero del gioco. Interruttore dello strumento: `__CPM_NO_G787` (torna alla sonda di prima).

## Cosa NON cambia
Gioco, GAME_VERSION, soglie, docs/governo, ROSSI-DICHIARATI.

## Esiti
- Rosso D4 (partita d4 seme 11): **5 seguiti, 3 con giocata d'assist** (prima: 0 seguiti) → il difetto torna visibile.
- Verde D4 (stesso seme): **4 seguiti, 0 con giocata d'assist**.
- Verde D3 (parte C) e D7/D8 (parte B): verdi nella stessa corsa.
- Corsa verde ridotta (un solo seme per risparmiare tempo): fallisce solo `verde D1: solo 2 assist con ricevente nominato (pavimento 4)`, effetto dei semi ridotti da me (`CPM_SEMI=1234`), non del D4. Il giro pieno con i semi di default non l'ho girato in sessione: lo giudica il trenino.
- `npm run mappa-unica`: non girato (il guardiano è già nella riga `src/04` della MAPPA, nessun file nuovo).

## Cosa resta aperto
- Il trenino deve girare `assist-nome-98` con i semi di default (verde + rosso) per confermare che l'intero guardiano è verde.
- **Per la madre:** se il trenino conferma, togliere `assist-nome-98` da `docs/governo/ROSSI-DICHIARATI.json` (io non scrivo in docs/governo). Non posso confermare che il rosso storico del 23/11 fosse solo il D4: non ho il log di allora.
- Voce nuova: nessuna.
