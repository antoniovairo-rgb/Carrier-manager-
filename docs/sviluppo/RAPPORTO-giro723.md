# Rapporto giro 723 · PO-961 · tornei della Nazionale in estate, qualificazioni nelle soste, coppa saltata simulata

Ramo `sviluppo/giro723-tornei-estate`. Base: `sviluppo/giro718-recupero-coppa` (la 7.999.268 non era ancora su main) con dentro
le unioni dei rami `sviluppo/giro706-mondiale-4-anni` e `sviluppo/giro713-mondiale-32` (conflitti solo nella MAPPA di
`ci-runner.mjs` e in `package.json`: tenute tutte le voci). GAME_VERSION, main e docs/governo non toccati.

Scelte di Antonio sulle schede del 07/12 (ora di Roma, thread «Ripensare il calendario di coppe e tornei»):
1. 22:10 «In estate, dopo il campionato»: Europeo, Mondiale e Coppa delle Nazioni in una finestra estiva, solo Nazionale.
2. 22:11 «Nelle soste della Nazionale»: una gara di qualificazione per sosta (W.9, 19, 28, 35), in estate solo la fase finale.
3. 22:12 «Tutto simulato»: la gara di coppa saltata si simula subito, nessun recupero; si toglie il recupero del giro 718.

## Prima (misurato, guardiano nuovo col rosso `__CPM_NO_G723` = calendario di prima)
Stagione del Mondiale giocata dalla W.8 alla fine con gli handler veri (`__CPM_CAREER.step`, Nazionale simulata):
- il torneo nasce alla W.20; le **2** qualificazioni e le **3** gare del girone si giocano tutte alla **W.21**, in mezzo al
  campionato (prima la Nazionale, poi il club nella stessa settimana);
- tre amichevoli del CT nelle soste (W.9, 19, 28);
- salvataggio con l'Europeo nel girone alla W.24: girone e ottavi giocati alla **W.24**;
- Coppa delle Nazioni (stagione dispari): parte alla W.20; quella di un salvataggio alla W.24 si gioca alla **W.24**.
Foto `docs/sviluppo/giro723/723-prima-dopo-w24.jpg` (sonda `tests/visual/foto-723.mjs`) (412×915, salvataggio W.24): a sinistra «Prossima · Europeo · Girone 2/3 ·
Italia vs Olanda» col tasto «Simula» spento («prima il torneo della Nazionale»), a destra la gara di campionato della settimana.

## Cosa cambia (src/18-career-app.jsx)
- **Regola unica** accanto a `_emInAttesa`: `SOSTE723=[9,19,28,35]`, `estate723(p)` = settimana oltre la 38 (la W.39 di chiusura,
  prima di «Chiudi la stagione»), `_emInAttesa(em,p)` e `_ncqInAttesa(q,p)`. Le leggono comando della settimana, «Continua»,
  «Vai al prossimo momento», il passo del banco, la card «Prossima», i riquadri e il motivo del tasto Simula.
- **Fase finale in estate**: girone e eliminazione diretta di Europeo/Mondiale, e tutta la Coppa delle Nazioni, si giocano solo
  alla W.39. La W.39 non ha gare di club (misurato: 0 voci di club alla W.39), quindi club e Nazionale non si toccano.
- **Qualificazioni nelle soste**: il trigger (`natTournamentPatch`, i tre percorsi della settimana) apre l'Europeo/Mondiale dalla
  W.8 con una qualificazione per sosta rimasta (`qualWeeks`, 4 se si apre prima della W.9; se le presenze arrivano dopo, le soste
  che restano). La qualificazione *i* si gioca dalla sua sosta. Si passa con metà dei punti in palio (3 su 2 gare come prima,
  6 su 4). Nelle soste di quell'anno il CT non fissa amichevoli: la gara è la qualificazione. La rete che chiudeva le qualificazioni
  non giocate passa dalla W.27 alla fine della W.38.
- **Coppa delle Nazioni**: nasce alla chiusura della W.38 (prima alla W.20).
- **Coppa saltata (scelta 3)**: il rinvio 107 torna al tetto W.37 (il recupero alla W.38/39 del giro 718 è tolto, e con lui la
  correzione «niente W.40»). Oltre la W.37 una gara di Coppa Nazionale o europea rimasta indietro con la competizione viva si
  **simula subito senza di te** (`chiudiSaltate723`, come il recupero 103 del campionato) e, se passi, si simulano anche i turni
  che restano fino all'eliminazione o al trofeo. Seed fissi. Riga nelle notizie; testimone `__CPM_SALT723`.
- Testi: notifiche di trigger e qualificazione, riquadro Europeo/Mondiale («IN ATTESA · la fase finale si gioca in estate, dopo
  la W.38», o «Qualificazione i/n vs X · sosta della settimana N»), riquadro Coppa delle Nazioni in attesa, calendario della
  Nazionale («qualificazioni nelle soste · fase finale in estate» / «in estate, dopo il campionato»).
- Rosso unico `__CPM_NO_G723` = tutto come prima (W.20/W.24 e recupero 718).

## Salvataggi
Nessun campo obbligatorio nuovo, nessun bump di SAVE. Un torneo avviato con la regola vecchia (senza `qualWeeks`) tiene le sue
qualificazioni giocabili subito, ma la fase finale aspetta l'estate: nulla si perde. Misurato (guardiano, bracci C e C2):
- Europeo nel girone alla W.24 (una gara già giocata): resta in attesa fino alla W.39, la gara già giocata resta, a W.39 si
  giocano le due gare rimaste e gli ottavi, il torneo si chiude prima di «Chiudi la stagione»;
- Coppa delle Nazioni in corso alla W.24: idem, tutte le gare alla W.39.

## Dopo (guardiano nuovo `npm run estate-723`, verde) · 2 min 15 s
- A stagione del Mondiale dalla W.8: soste `[9,19,28,35]`; qualificazioni giocate a **9, 19, 28, 35**; fase finale **39, 39, 39,
  39**; 0 gare di club alla W.39, 0 amichevoli; torneo chiuso prima del cambio di stagione.
- B Coppa delle Nazioni: 3 gare, tutte alla W.39.
- C / C2 salvataggi alla W.24: tutte le gare alla W.39.
- 0 errori di pagina.
- Rosso (`npm run estate-723:rosso`): qualificazioni e girone alla W.21, C alla W.24, C2 alla W.24, amichevoli nelle soste → cade.
Riga nella MAPPA (src/18|src/10).

## Guardiani adeguati (le attese codificavano il calendario vecchio, nessuna soglia abbassata)
- `recupero-coppa-718`: ora pretende che a W.38/W.39 la gara saltata sia già simulata al caricamento, mai rinviata né offerta dal
  comando, competizione chiusa; B si chiude senza gare in più (niente W.40). Rosso nuovo `CPM_RED=723` (torna il recupero 718) → cade.
  Verde e rosso ripassati. Il vecchio rosso `__CPM_NO_G718` non ha più senso da solo (con la decisione nuova il ramo W.38/39 non c'è).
- `rinvio-coppe-107`: a W.38 niente rinvio, gara giocata (simulata). Verde e rosso ripassati.
- `riquadro-euro-105`: il riquadro in attesa dice «in estate, dopo la W.38» invece di «settimana 24». Verde e rosso ripassati.
- `stab-nat-trigger`: Coppa delle Nazioni alla W.38, Europeo/Mondiale alle soste (4 qualificazioni dalla W.8, 2 dalla W.20),
  null alla W.7, alla W.35 e per la Coppa delle Nazioni a metà stagione. Verde.
- `mondiale-706`: la cadenza si legge dove il torneo nasce (W.8 o W.38). Verde e rosso ripassati.

## Controlli
- `estate-723` verde + rosso; `recupero-coppa-718` verde + rosso 723; `rinvio-coppe-107`, `riquadro-euro-105` verde + rosso;
  `euro-attesa-181` verde; `mondiale-706` verde + rosso; `mondiale-713` verde; `stab-nat-trigger` verde.
- `save-compat` 15/15 · `test:logic` 51/51 · `mappa-unica` verde · `check-src` identico byte per byte.
- `career-critical` 11/11 verdi (recovery-competition, save-monotonic, playing-mdref, double-tap, stale-matchday, playedmd-registry,
  career-invariants, pending-mr-durable, cup-final-replay, coppa-nazioni, coppa-intera). Al primo giro `double-tap` è uscito «non
  giudicato» (attese-543: tetto di 15 s sulla lettura del salvataggio), verde al secondo: instabilità dello strumento, non del gioco.
- Non girati qui: la mappa intera e i guardiani solo-notte (li gira il treno), la catena grafica.

## Cosa NON cambia
Cadenza dei tornei (giro 706), Mondiale a 32 (giro 713), avversari e paese ospitante, formato di girone e KO, coppe di club e loro
settimane, rinvio 107 fino alla W.37, economia, rollover.

## Resta aperto (voci nuove per il treno)
1. Le soste W.9/19/28/35 sono anche le settimane dei turni di Coppa Nazionale (`CUP_ROUND_WEEKS`). Chi è in Coppa, in un anno di
   qualificazioni, gioca nella stessa settimana la qualificazione e poi il turno di Coppa (come prima la Nazionale e poi il club).
   Ho tenuto le qualificazioni nelle soste come da scheda 2 («il club non perde partite»). Voce nuova: «spostare i turni di Coppa
   fuori dalle soste della Nazionale?».
2. Le gare di coppa simulate oltre la W.37 non danno gol/assist/presenze all'eroe («senza di te», come il recupero 103). Se le vuoi
   contate, è una riga.
3. Lettura della scelta 3: la applico dove il giro 718 aveva messo il recupero (oltre la W.37). Fino alla W.37 il rinvio alla
   settimana corrente (rete 107, decisione PO-186) resta: lì la gara si gioca nella settimana in cui sei, non è un recupero a fine
   stagione. Se vuoi che anche quella si simuli subito, è un interruttore.
4. La partita della Nazionale giocata dal vivo in estate non l'ho percorsa (i bracci usano la simulazione, handler veri): non posso
   confermarlo con una misura.
