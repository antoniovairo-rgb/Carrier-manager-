# Rapporto giro 728 · PO-964 · la Coppa Nazionale fuori dalle soste

Ramo `sviluppo/giro728-coppa-fuori-soste`, base `sviluppo/giro723-tornei-estate` (a797abf, non ancora su main).
GAME_VERSION, main e docs/governo non toccati.

Decisione di Antonio 07/12 22:55 (ora di Roma): «Spostarli fuori dalle soste». I turni di Coppa Nazionale escono dalle soste
W.9, 19, 28, 35, dove dal giro 723 ci sono le qualificazioni della Nazionale.

## Prima (misurato col rosso `__CPM_NO_G728`)
Stagione del Mondiale dalla W.2 con gli handler veri (`__CPM_CAREER.step`, Nazionale simulata), salvataggio con l'ottavo alla W.9:
- coppa giocata alle **W.9, 19, 28, 35** (vinta) e qualificazioni della Nazionale alle **W.9, 19, 28, 35**: quattro settimane su
  quattro con coppa + Nazionale;
- per tutta la stagione un turno di coppa non giocato fissato in una sosta.
Foto `docs/sviluppo/giro728/728-prima-dopo.jpg` (412×915, calendario alla W.7): a sinistra «Coppa Nazionale · Ottavi di Finale ·
sett. 9», a destra lo stesso turno alla «sett. 8» (sonda `tests/visual/foto-728.mjs`).

## Un limite da sapere (e la lettura che ho scelto)
«Settimane libere vicine» non esistono in una lega a 18 squadre: 34 giornate + 4 soste = 38 settimane, quindi fuori dalle soste
**ogni settimana ha il campionato**. 13 leghe su 14 hanno 16-18 squadre. Ho scelto la lettura più vicina: la Coppa diventa un
**turno infrasettimanale** nella settimana di campionato accanto alla sosta, come già succede alle gare europee del girone
(W.5/7/10/12/14/16) e al doppio impegno del prestito (giro 245). Mai in una sosta e mai nella settimana di un'altra gara di
coppa, Europa o Nazionale. Se vuoi un'altra soluzione (per esempio accorciare il campionato o lasciare una settimana senza
campionato), è una decisione tua.

## Cosa cambia
- **Regola unica** (src/09, accanto a `_CAL_BREAKS`, globale perché la leggono anche src/15 e le sonde): `coppaW728()` =
  settimane base **8 · 18 · 27 · 36** (prima della sosta per i primi tre turni; la finale dopo la sosta 35 perché la finale
  europea sta alla 34), e `settCoppa728(cal, turno, daSettimana)` = la prima settimana utile da quella base fino alla 37,
  saltando soste e settimane che hanno già un'altra gara non di campionato.
- Le **10 tabelle** `[0,9,19,28,35]` sparse in src/15, src/17, src/18 leggono `coppaW728()`; le tre strade del turno dopo
  (gioca, simula, dopo-trasferimento) e le due bonifiche di src/17 scelgono la settimana con `settCoppa728`.
- **Trasferimento/prestito**: la coppa non cerca più una settimana «libera» del club nuovo (in una lega a 18 sono solo le soste):
  `_placeC728`. Il rosso del giro 245 (`__CPM_NO_COPPA_PRESTITO`) rimette la ricerca di prima, così quel guardiano vede ancora il
  suo difetto.
- Riquadro di fine partita (rassegna): «sorteggio in attesa · settimana N» usa la stessa scelta del turno vero.
- Effetto collaterale voluto: le soste ora sono libere, quindi l'amichevole del CT negli anni senza torneo si gioca nella sosta
  invece di slittare (giro 94).

## Salvataggi
Nessun campo nuovo, nessun bump di SAVE. Al caricamento `spostaCoppa728` (src/18) sposta i turni di coppa **non giocati e non
rinviati** fissati in una sosta, dalla settimana corrente in poi; `cup.nextWeek` segue, riga nelle notizie («Coppa Nazionale fuori
dalla sosta della Nazionale: turno dalla settimana 9 alla 8»). Testimone `__CPM_COPPA728`. Misurato: W.5 con l'ottavo alla 9 → 8;
W.19 (sosta corrente) col quarto alla 19 → 20. Le gare già giocate restano dove sono.

## Dopo (guardiano nuovo `npm run coppa-soste-728`, ~70 s)
- A stagione intera: coppa giocata alle **W.8, 18, 27, 36** (vinta), qualificazioni alle **9, 19, 28, 35**, 0 settimane con coppa
  + Nazionale, 0 turni in sosta a ogni passo, 0 errori di pagina.
- B / B2 salvataggi: 9 → 8, 19 → 20.
- Rosso (`npm run coppa-soste-728:rosso`, `__CPM_NO_G728`): A, B e B2 cadono.
Riga nella MAPPA: nella riga di `estate-723` (src/18|src/10).

## Guardiani adeguati (le attese codificavano le settimane vecchie, nessuna soglia abbassata)
- `cup-final-replay`: il caso C (finale ancora da giocare) ora sta alla W.36; alla W.35 un salvataggio vecchio la sposta alla 36.
- `rassegna-232`: «sorteggio in attesa» alla settimana 18 invece di 19, e l'atteso del caso vero lo calcola `settCoppa728`.
  Il primo giro di questo guardiano ha trovato un **errore vero** mio (le funzioni stavano dentro `CareerApp` e la rassegna non le
  vedeva: `coppaW728 is not defined`), corretto spostandole in src/09. Verde 27/27, rossi 2/2.

## Controlli (sul build finale)
- `coppa-soste-728` verde + rosso · `estate-723` verde · `stab-nat-trigger` verde · `save-compat` 15/15 · `test:logic` verde.
- `career-critical` **11/11** (recovery-competition, save-monotonic, playing-mdref, double-tap, stale-matchday, playedmd-registry,
  career-invariants, pending-mr-durable, cup-final-replay, coppa-nazioni, coppa-intera). Nel giro precedente `double-tap` era uscito
  «non giudicato» (attese-543, tetto di 15 s sulla lettura del salvataggio), verde al giro dopo: strumento, non gioco (già visto
  nel giro 723).
- `coppa-prestito-245`, `calendario-218`, `carriera3-94`, `coppa-666`, `rassegna-232` verdi · `mappa-unica` verde ·
  `check-src` identico.
- Non girati qui: la mappa intera e i guardiani solo-notte (li gira il treno), la catena grafica.

## Cosa NON cambia
Calendario di campionato, soste, qualificazioni e tornei della Nazionale (giro 723), settimane delle coppe europee, rinvio 107
fino alla W.37, simulazione delle gare saltate oltre la W.37, formato e sorteggi della Coppa, economia.

## Aperto
- Una gara europea a eliminazione diretta spinta in avanti da un trasferimento può ancora cadere nella stessa settimana di un turno
  di coppa già fissato (quarti europei alla 27 se gli ottavi slittano alla 24): raro, non misurato in partita.
- La lettura «turno infrasettimanale» è mia (vedi sopra): da confermare con Antonio.
