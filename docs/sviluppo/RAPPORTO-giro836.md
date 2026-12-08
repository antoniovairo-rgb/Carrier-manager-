# Giro 836 (PO-634): divisa dell'eroe nel pre-partita

**Esito: il difetto non si riproduce su main (7.999.278). Nessuna correzione, nessun guardiano nuovo.**

## Misura
- Partita vera dal salvataggio S12 (`save-190-s12-ovr93`), telefono 412x915, fase `matchday` raggiunta e attesa 1,2 s.
- Nella schermata pre-partita i nodi `[data-maglia339]` (la maglia disegnata da `JerseyIcon`) sono **0**: ne' l'eroe ne' i compagni. Su due giri (verde e con `__CPM_NO_G836` di prova) stesso risultato, zero errori di pagina.
- La maglia ambra a 34 px nasce da `TeamFormation` (src/13, `JerseyIcon … isPlayer size={34}`). Quella funzione **non ha nessun chiamante**: `git grep TeamFormation -- src tests tools` la trova solo dichiarata e citata nell'intestazione del file. E' codice morto, non raggiungibile da nessuna schermata.
- Le maglie dell'eroe che si vedono davvero prima della partita stanno nella schermata `formations` (`FormationView`), che gia' veste la divisa della squadra con cognome giallo dal giro 339 (`formazioni-339`).

## Cosa cambia / non cambia
- Nulla nel gioco. Provata una modifica a `JerseyIcon` (esclusione dell'ambra con `divisa339`) e un guardiano: ritirati, perche' agirebbero su una funzione mai disegnata e il braccio rosso non potrebbe mostrare nessun difetto («non giudicato» = rosso).

## Cosa resta aperto
- Decisione per Antonio: o si lascia `TeamFormation` com'e', o si toglie come pulizia (giro piccolo, non richiesto). Non posso confermare che in passato la MatchdayCard la montasse: non l'ho cercato nella storia.
- Se Antonio vede ancora una maglia ambra prima della partita, serve la schermata (foto) per capire quale: nel codice attuale non ce n'e' una in quella fase.
