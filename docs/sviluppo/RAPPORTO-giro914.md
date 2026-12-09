# Rapporto giro 914 · PO-598 «infortuni dei compagni», pezzo 2 di 2

Ramo `sviluppo/giro914-infortuni-compagni`, da `sviluppo/giro911-stato-rosa-1` (d52574f). Nessun tocco a GAME_VERSION, main,
docs/governo, ROSSI-DICHIARATI.

## Causa misurata
Dopo il giro 911 ogni compagno ha condizione `c`, fragilità `r` e campo infortunio `i`, ma nessuno li legge: **0 infortuni di
compagni** in qualunque carriera, e in partita l'undici è sempre lo slot 0..9 di `generateTeamRoster`.

## Cosa cambia
- **src/07** `passoRosa914(p, rischio)`: per ogni settimana passata (segnalibro `statoRosa911.t = {s,w}`), se il club aveva una
  partita in calendario, i **10 compagni titolari in campo** tirano l'infortunio con **la stessa funzione dell'eroe**
  (`rischio310` di CareerApp, passata come argomento: se cambia quella dell'eroe cambia anche questa), sulla fatica di partita
  `100 − c + 12..22` (il carico virtuale di `simInjuryRoll`), per la fragilità `r` e per una quota di minuti `QUOTA914 = 0,65`.
  Gravità e durate: le bande di `simInjuryRoll` (lieve 1-2 settimane, medio 3-5, grave 6-12 solo con fatica oltre 82).
  Ogni settimana l'infortunato scala di una, i sani recuperano 16 di condizione, i titolari pagano il carico. L'estate vale 8
  settimane di recupero. Solo `seededRng`/`hashStr` (club+stagione+settimana), mai `Math.random`.
- **src/18** un `useEffect` su `[club, stagione, settimana]` applica il passo **una volta sola** quando la settimana cambia:
  Simula, Avanza e partita dal vivo danno lo stesso esito **per costruzione** (non sta in uno dei 3 percorsi, sta a valle di tutti).
  Le voci del diario entrano con `capDiary`.
- **src/07** `rosaInCampo914(rosa, p)`: nella rosa del club dell'eroe un titolare infortunato cede il posto alla prima riserva
  sana dello stesso ruolo, poi dello stesso reparto, poi jolly/under-21. Il portiere solo fra i pali. La riserva prende ruolo e
  linea dello slot, con il suo nome e il suo numero.
- **src/15** `LiveMatch` (homeRoster/awayRoster, solo partite di club, non Nazionale): la rosa passa da `rosaInCampo914`.
  Da lì leggono formazioni (`FormationView`), cronaca, highlight, pagelle, rigorista e campo 2D.
- **src/09** `rosaConEroe600`: la riserva entrata porta il **suo** numero di maglia (campo `o914`), non quello dell'infortunato.
- **src/18** Rosa del club: accanto al nome dell'infortunato «🚑 N» (settimane che mancano).
- **Diario:** «🚑 Infortunio in squadra: Nome» (ruolo, tipo, settimane, «il mister schiera una riserva») e «💪 Nome torna
  disponibile» dopo 3 settimane o più.
- Rosso `window.__CPM_NO_G914`: nessun infortunio, nessuno scambio, l'undici di sempre.

## Cosa NON cambia
- Il rischio dell'eroe, le sue durate, i suoi sorteggi: identici.
- `generateTeamRoster`: non toccata (nessun conflitto col giro 886 stranieri).
- Nazionale, provino e partite simulate dell'avversario: rosa di sempre.
- Nessun salto di SAVE_VERSION: il campo `t` vive dentro `statoRosa911`, che il giro 911 crea e ripara.

## Misure
| misura | valore |
|---|---|
| infortuni di compagni a stagione (tutti i 252 club × 4 stagioni = 1.008 stagioni, calendario vero) | **5,89** (mediana 6, 10°-90° 3-9, max 14) |
| con `QUOTA914 = 0,8` (prima taratura) | 7,27 |
| durata media | 2,5 settimane · gravi 21 su 5.936 |
| partite con l'undici cambiato | 29,3% |
| stagione vera con gli handler di CareerApp (Simula/Avanza) | 7 infortuni, 7 voci di diario, 1 rientro |
| partita vera con 3 titolari infortunati a mano | 0/3 in campo, 0/3 nella schermata delle formazioni, 10/10 cognomi dell'undici letti |

## Guardiano
`npm run infortuni-914` (verde, poi rosso con `CPM_PROVA_ROSSO=1`). Nella MAPPA nelle righe di src/0[0-8], src/01|1[178],
src/18|10, src/15 e src/05|09.
- **P** puro, tutti i club: media nella banda [4,5 · 8], deterministico, 0 chiamate a `Math.random`; a ogni partita nessun
  infortunato nell'undici se c'è una riserva sana, portiere in porta, stessi 23 nomi, ruoli e linee degli slot intatti, numeri
  senza doppioni, la riserva col suo numero.
- **A** stagione vera con `__CPM_CAREER.step`: infortuni ≥ 2, una voce di diario per ognuno, segnalibro che segue la settimana.
- **F** partita vera (`playMatch`): la rosa di LiveMatch e la schermata delle formazioni non hanno i tre infortunati.
- Esiti: **VERDE**. **Rosso: cadono P (media 0), A (0 infortuni, segnalibro fermo), F (3/3 infortunati in campo e in formazione).**
- `tripath-chokepoint` ora controlla anche che l'effetto di CareerApp sulla settimana chiami `passoRosa914`.

## Catena
| controllo | esito |
|---|---|
| infortuni-914 (verde + rosso) | ✅ |
| stato-rosa-911 (verde + rosso) | ✅ |
| tripath-chokepoint (esteso) | ✅ |
| save-compat | ✅ 15/15 |
| test:logic | ✅ |
| career-critical | ✅ |
| career-sim (2 stagioni) | ✅ |
| stab-nat-trigger | ✅ |
| bg-name-role | ✅ |
| mappa-unica | ✅ |
| check-src | ✅ ricomposto da src/ |
| gate 14/14 (validate-situations) · partita-vera · infortuni-914 · stato-rosa-911 | ✅ 4/4 su GitHub Actions, corsa 48242053001 sul commit 48b9963, 0 rossi nuovi |

## Strada prudente (nessuna domanda)
- «11 titolari»: l'eroe ha già il suo rischio; qui tirano i **10 compagni** in campo. Se l'eroe parte dalla panchina, lo slot 10
  non tira (scelta semplice, da rivedere se vuoi).
- La taratura usa una sola manopola, `QUOTA914`, scritta e misurata: 0,65 dà 5,89 a stagione.
- Se si fanno male **entrambi i portieri** (82 partite su 34.408), il titolare stringe i denti e resta in porta: nessun giocatore
  di movimento fra i pali.
- Contano le partite del calendario del club (campionato e coppa nel calendario); le gare europee e della Nazionale no.
- Cambio di club a metà stagione: la rosa nuova parte sana (come il giro 911).

## Resta aperto
- **Voce nuova:** la serie dei rigori (src/15, nomi dalla rosa intera) e la serata di presentazione possono ancora nominare un
  compagno infortunato: oggi non passano da `rosaInCampo914`.
- **Voce nuova:** il rigorista mostrato nella Rosa (src/18) si calcola sull'undici senza infortuni; in partita invece è già quello vero.
- Il trenino automatico del ramo non ha trovato macchine libere (21 «non giudicati»): il treno di rilascio rifà la sua scelta.
