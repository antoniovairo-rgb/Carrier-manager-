# Giro 904 · PO-594 punti 1 e 2 — testata Home e riga «dalla salvezza»

Modello: Sonnet 5.5 (modifica piccola su testo + guardiani). Base origin/main 6bc514d, ramo sviluppo/giro904-testata-home.

## Cosa cambia (src/18-career-app.jsx, poi build-src)
1. **Testata Home**: «Sett. 28/38» → «G. 25/34 · Sett. 28». Giornata = partite di lega giocate dal club in classifica; totale = 2×(squadre−1). Senza classifica resta «Sett. N». Il nome della squadra non è toccato (resta NomeSquadra182). Funzione `giornataSett904`, usata nelle due testate (compatta e v2). Da svincolato: «Sett. N».
2. **Riga sotto la classifica** (`rigaObiettivo298`): prima, con obiettivo di metà classifica/salvezza e squadra in zona retrocessione, scriveva «In zona retrocessione, −2»; ora «−2 dalla salvezza» (stessa distanza dalla prima squadra salva). A pari punti con la salvezza (distanza 0, solo per differenza reti): «A pari punti con la salvezza» (evita «−0»). Vale sia per obiettivo «meta» sia «salvezza» (stesso ramo di codice).
3. Rosso `__CPM_NO_G904` = com'era. Punto 3 (pallone sul tiro fallito) fuori ambito.

## Misure (nella sessione)
- home-298 (oracolo aggiornato in tests/visual/home-298.mjs): verde 21/21 righe coerenti, rosso 63 rilievi come atteso; vi compare «−10 dalla salvezza» per il 18°.
- home-opening, design-system, test:logic (51/51), save-compat (15/15), griglia-mobile (uscita 0): verdi.
- Foto 412x915: `docs/sviluppo/giro904/prima-testata-412x915.png` («Sett. 20/38») e `dopo-testata-412x915.png` («G. 17/34 · Sett. 20»); nessuno scroll orizzontale (scrollWidth 412), la riga sta in una riga sola.

## Non girato qui (al trenino su GitHub Actions)
career-critical e catena completa: il cambio non tocca motore/carriera/salvataggi, solo testo.

Voce nuova: nessuna. Nota: la riga «dalla salvezza» si vede solo in leghe con retrocessione e in Classifica.
