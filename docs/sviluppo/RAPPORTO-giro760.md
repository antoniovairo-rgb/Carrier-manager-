# Giro 760 (PO-938) — `calendario-nazionale` rosso: era il controllo, non il gioco

## Causa misurata (su main, 7.999.271)
- `npm run calendario-nazionale` su main: FALLITO 3/6, tutti nel caso B (amichevole a W20). `card: null` in A e in B.
- Foto della home nel caso B: la card dice «PROSSIMA · AMICHEVOLE INTERNAZIONALE · SETT. 20 · CASA», **Spagna vs Belgio**,
  nessuna posizione in classifica. Il gioco fa esattamente ciò che il controllo chiede.
- Il controllo cercava un'etichetta col testo esatto «Prossima partita». La testata della card oggi è «Prossima · <competizione>»
  (card `data-cpm="prossima-v2"`): l'ancora non trovava nulla → card null → B rosso, e i controlli di A passavano **a vuoto**.
- Secondo difetto latente: la testata è in maiuscolo da CSS e `innerText` la restituisce in maiuscolo, quindi
  `/Amichevole Internazionale/` non avrebbe comunque riconosciuto il testo.

## Cosa cambia (solo `tests/visual/calendario-nazionale-test.mjs`)
- La card si legge da `[data-cpm="prossima-v2"]` (ripiego sull'ancora vecchia se manca).
- Confronti sul testo senza distinzione di maiuscole.
- Nuovo controllo: nel caso B la card deve esistere (senza card il caso non giudica nulla).
- Nel caso A la card non è più pretesa: dal giro 723 la W.28 è una sosta della Nazionale, niente gara di club, nessuna card
  è legittimo; A si giudica sul calendario bonificato (amichevole tolta).

## Cosa NON cambia
- Nessun file di gioco (`src/`, HTML ricomposto), nessun calendario, nessuna soglia. Niente di visibile al giocatore.
- Il guardiano resta fra i `SOLO_NOTTE_329` (nessuna riga nuova nella MAPPA: tocca solo il proprio script).

## Esiti
- Verde: PASS 7/7, due esecuzioni (~40 s l'una).
- Rosso (`CPM_RED=1` → `__CPM_NO_CAL35`): FALLITO 5/7 (A: amichevole W28 rimasta e card di campionato con Belgio; B: card «Premier
  Division · FC Merseyside 4ª in classifica vs Belgio»). Prima di questo giro il rosso di A non veniva visto (card null).
- `npm run mappa-unica`: verde.

## Cosa resta aperto
- Togliere `calendario-nazionale` da `ROSSI-DICHIARATI.json` (docs/governo: lo fa la madre/il treno).
- Il caso A usa ancora un Europeo «a gironi» in W.28, scenario che col calendario del giro 723 (fase finale in estate) non si
  presenta più in partita vera; resta utile come prova della bonifica. Voce nuova: riscrivere il caso A sulla finestra estiva
  (W.39) per giudicare la bonifica nello scenario che il gioco produce oggi.
