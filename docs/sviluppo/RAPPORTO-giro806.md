# Giro 806 · PO-1038 · Le sonde della Nazionale nella MAPPA

Base: main (7.999.277) + ramo `sviluppo/giro793-nazionale-ko-dal-vivo` (main non conteneva ancora la sonda KO).

**Cosa ho trovato.** `nazionale-giocata-768` risulta già nella riga `src/18-|src/10-` della MAPPA di `ci-runner.mjs`; `nazionale-ko-793` non era in nessuna riga.

**Cosa ho cambiato.** Una sola cosa: `nazionale-ko-793` nella stessa riga `src/18-|src/10-`, accanto al 768. Nessun altro file di guardiani toccato.

**Misure.** `npm run mappa-unica`: verde sul file attuale, rosso sulla mappa vecchia (atteso) → «verde col verde, rosso con la mappa vecchia». `npm run trenino-317`: VERDE.

**Non girato:** la sonda 793 stessa (non l'ho toccata), il gate e i guardiani di carriera: non cambia nessun file di gioco.

Voce nuova: nessuna.
