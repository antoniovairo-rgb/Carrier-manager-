# Rapporto: «Che significa 0 gol?» (lista del CT)

Voce nuova: lista del CT, «0 gol» a inizio stagione.

**Causa misurata.** Non è un contatore rotto: la foto del 10/12 è all'inizio della stagione 7 (prossima finestra internazionale: settimana 9), senza gare di campionato giocate. Gli avversari hanno gol = gare giocate × tasso, quindi 0; l'eroe ha 0 per la stessa ragione. Riprodotto col banco (stagione 7, settimana 1): righe identiche alla foto (OVR 86/82/79/84, 31/30/29/6 presenze, 0 gol per tutti).

**Cosa cambia.** Senza gare di campionato giocate la riga dice «gol: stagione al via» invece di «0 gol» (src/18, `ctLista595`). Appena si gioca la prima gara tornano i numeri. Ordine, punteggio e frasi del CT non cambiano; nessun campo nel salvataggio.

**Controlli.** `ct-595` (nuovo caso C): verde = nessun «0 gol», 4 righe «stagione al via»; rosso `__CPM_NO_G945` = comportamento di prima, bocciato. Casi A e B verdi. build-src e check-src ricomposti.

**Non girati.** Gate completo, catena carriera: la modifica è solo testo di una riga. GAME_VERSION non toccata.
