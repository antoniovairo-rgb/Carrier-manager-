# Giro 646 · PO-811 — obiettivo personale dopo il trasferimento

Ramo `sviluppo/giro646-obiettivo-dopo-trasferimento`, da main 7.999.258.

## Difetto, riprodotto su main
Salvataggio sintetico (prima stagione da pro, settimana 30, obiettivo gol del club 14, 7 gol), offerta vera di
`generateTransferOffer` accettata con `acceptTransfer`. Su main (= braccio rosso):

- prima: «La prima stagione da pro: 12+ gol» 7/12;
- subito dopo la firma: «✅ La prima stagione da pro: 4+ gol — FATTO» 7/4; con 2 gol col club nuovo 9/4.

Identico a quanto visto dal giro 634.

## Causa misurata
`persGoals` (src/18) alla prima stagione da pro calcola il bersaglio da obiettivo gol del club − 2. Dopo il
trasferimento quell'obiettivo è già riscalato sulle giornate che restano (7.294: «Segna 3 gol col nuovo club»),
quindi 3 − 2 → minimo 4. E con zero partite col club nuovo `seasonSplitShare` restituisce 1: la stagione non
risulta «spezzata», il conto prende `p.goals` intero (7 gol della maglia precedente) e l'obiettivo è subito fatto.

## Cosa cambia
- Al trasferimento (solo da pro) si scrive `persBase646 {s, t, r}`: `t` è il bersaglio personale pieno di prima
  (al secondo trasferimento della stagione resta quello originale), `r` la quota di stagione che resta, lo stesso
  riscalamento usato per l'obiettivo del club. Campo in più, scade da solo al cambio di stagione, nessun bump SAVE.
- `persGoals`: base da `persBase646.t`; se esiste un obiettivo `clubScoped` la stagione è spezzata da subito, il
  bersaglio è t × r (minimo 3, regola 7.296) e il conto è quello della sola maglia attuale.
- Gancio di collaudo `__CPM_CAREER.persGoals646`.
- Risultato: «Da qui a fine stagione: 3+ gol col nuovo club» 0/3, poi 2/3 con 2 gol. Foto:
  `docs/sviluppo/giro646/646-prima-dopo.png` (in alto prima, in mezzo main, in basso il ramo).

## Cosa NON cambia
Obiettivi del club, classifiche, `seasonCarry`, premi; chi non cambia club; il caso «Batti il tuo record» (base
dai gol della stagione scorsa, come prima). La logica pro-rata del 7.296 resta: il bersaglio personale dopo la
firma è il ritmo sulla parte di stagione che resta, non i 12 pieni.

## Scelta di lettura (confermata da Antonio il 05/12 alle 18:43: «A ritmo, solo col nuovo club»)
La richiesta dice «non deve ridursi né contare i gol del club precedente». Ho seguito la regola già decisa nel
7.296 (bersaglio a ritmo, conto della sola maglia nuova): il 12 non viene più sostituito dal bersaglio del club, ma
alla settimana 30 diventa 3. Tenere 12 pieni contando solo i gol col nuovo club renderebbe l'obiettivo quasi
impossibile; tenere 12 contando tutta la stagione conterebbe i gol della maglia precedente. Se Antonio preferisce
una delle due, è una riga in `persGoals`.

## Salvataggi esistenti
Chi ha cambiato club prima di questa versione non ha `persBase646`: il conto ora prende solo i gol col club nuovo
(niente più «fatto» col bottino vecchio), ma il bersaglio resta quello calcolato sull'obiettivo riscalato (minimo
3-4). Non è ricostruibile senza inventare il bersaglio di prima.

## Controlli
- `npm run obiettivo-646` (nuovo): verde 0 difetti; rosso `__CPM_NO_G646` 6 difetti (fatto il giorno della firma,
  conto 7, bersaglio 4, etichetta, Home con FATTO, conto 9 dopo 2 gol) → il rosso vede.
- `test:logic` verde · `save-compat` 15/15 · `career-critical` verde · `dopo-trasferimento-409` verde ·
  `obiettivo-374` verde · `mappa-unica` verde (riga `src/18|src/10`).
- `build-src` + `check-src` eseguiti.
- Non girati: catena completa (`validate-situations`, `replay`, `partita-vera`, `typing-shortcuts`, `test:vision`,
  `design-system`): il cambio non tocca motore, partita né grafica. Li lascio al treno.

## Aperto
Nessuna voce nuova.
