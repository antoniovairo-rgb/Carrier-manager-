# Rapporto PO-763 — terza e quarta in Europa nelle leghe senza serie B

**Richiesta (04/12 18:46-18:47, foto Classifica Liga Anatolica):** «La terza non si qualifica in nessuna coppa??» → «Almeno terza e quarta le premierei con Europa League e conferenze, è fattibile?»

## Causa misurata
Non era un difetto di disegno: la regola del gioco (Sprint 86, riscritta come regola unica dal giro 530, `postiEuropa530` in src/09) dava l'Europa alle **prime 2** delle prime divisioni senza serie B (Lusitana, Oranje, Belga, Anatolica), entrambe in Coppa dei Campioni. La 3ª aveva solo il cerchio color bronzo, che è la medaglia del podio, non un posto in coppa. La Coppa Nazionale vinta dava già la Coppa Europa (Sprint 99), invariato.

## Cosa cambia
- `postiEuropa530`: in quelle quattro leghe 4 posti invece di 2.
- Nuova tabella unica posto→coppa `coppaPerPosto763` (src/09): senza serie B 1ª-2ª Coppa dei Campioni, 3ª Coppa Europa, 4ª Coppa Conference; con serie B invariata (1-4 / 5-6 / 7).
- La leggono: la notifica di qualificazione e il girone del rollover (src/18), i colori delle righe e la legenda della Classifica («CL (1-2) · EL (3) · Conf. (4)»).
- Di conseguenza la «zona Europa» della testata, della scheda Club e del presidente (ambizione337) conta 4 posti in quelle leghe.

## Cosa NON cambia
Leghe con serie B, seconde divisioni, Primavera; avversari del girone (stesse fasce di prestigio per coppa); diritto del campione in carica; Coppa Nazionale → Coppa Europa. Nessun campo nuovo nel salvataggio.

## Controlli
- `npm run europa-763` (nuovo): verde (Anatolica zone campione·CL·EL·Conf·nessuna, legenda giusta; Lega A invariata; fine stagione vera: 2ª→UCL, 3ª→UEL, 4ª→UECL, 5ª→nessuna, girone di 6 gare) · rosso `__CPM_NO_G763` riproduce A e B.
- `npm run europa-530`: verde e rosso (regola aggiornata a 4 posti per le leghe senza serie B).
- `test:logic` 51/51 · `save-compat` 15/15 · `career-critical` verde (6 min 30 s) · `mappa-unica` verde (europa-763 nelle righe src/09 e src/18).
- NON eseguiti: catena completa (gate 14/14, partita-vera, test:vision, replay): la modifica non tocca motore né partita.

## Foto
`foto-po763/prima-dopo-classifica-anatolica.png`, `foto-po763/prima-dopo-legenda.png` (banco 412×915, rosso a sinistra, nuovo a destra).

## Aperto
Nessuno. Un club già in Conference che vince la Coppa Nazionale passa alla Coppa Europa senza rifare gli avversari del girone (comportamento di prima, non toccato).
