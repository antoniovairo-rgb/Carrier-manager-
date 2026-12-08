# Rapporto giro 718 · PO-863 · gara di coppa saltata dopo la W.37: recupero giocabile

Ramo `sviluppo/giro718-recupero-coppa`, base main 2f09fd6 (7.999.266). GAME_VERSION, main e docs/governo non toccati.
Decisione di Antonio, 07/12 13:13 (DECISIONI.md): «Recupero giocabile prima della fine».

## Causa misurata (prima)
La rete 7.999.107 (src/18) rinvia alla settimana corrente una gara di coppa nazionale o europea rimasta indietro (settimana
passata, non giocata, competizione viva), ma **solo fino alla W.37** (tetto della decisione PO-186). Oltre, la gara restava
«in programma» nel calendario per sempre e il turno restava fermo fino al cambio di stagione.
Misura col guardiano nuovo in braccio rosso (`__CPM_NO_G718` = tetto W.37 di prima):
- carriera sintetica a W.38 con i quarti di Coppa della W.20 non giocati: voce ferma a W.20, mai offerta dal comando, si arriva a
  «fine stagione» con la gara non giocata;
- stessa carriera a W.39 (settimana di chiusura): idem, il comando dice solo «Chiudi la stagione»;
- salvataggio vero del PO (`fixtures/save-190-s12-ovr93.json`, W.38, ottavi europei della W.23 vs FC Paris): voce ferma alla
  W.23, Coppa Europea ferma a `r16` fino a fine stagione.

## Cosa cambia (src/18-career-app.jsx, 2 punti)
1. Rete 107: il tetto passa da W.37 a **W.39**. A W.38 la gara si rinvia alla W.38 (due gare nella stessa settimana le gestisce
   già il ramo «pending»: prima il campionato, poi la coppa); a W.39 si rinvia alla W.39, e il comando della settimana offre
   «Gioca vs …» **prima** di «Chiudi la stagione» (getThisWeekMatchday viene già prima del ramo di fine stagione). L'eroe la
   gioca dal vivo o la simula, come ogni altra gara.
2. Effetto nuovo, stretto: dopo un recupero giocato alla W.39, le strade normali di fine gara avanzavano a una «W.40» con un
   «Vivi la Settimana» in più. Si torna alla W.39 già vissuta. Tocca solo una carriera oltre la W.39 con un recupero 107 della
   W.39 giocato.
Interruttore rosso: `__CPM_NO_G718` (spegne entrambi: comportamento di prima).

## Dopo (guardiano `npm run recupero-coppa-718`, verde)
- A W.38: gara rinviata alla W.38, offerta dal comando (`cup@38`), giocata; quarti in `cup.results`.
- B W.39: rinviata alla W.39, offerta subito (`cup@39`), giocata; passi `simulated,advanced,seasonEnd` (niente W.40).
- C salvataggio vero del PO: ottavi europei rinviati alla W.38, offerti dopo la giornata di campionato, giocati; la Coppa Europea
  esce da `r16` (in questa corsa: eliminati). 0 errori di pagina: il salvataggio esistente si carica e si gioca.
- D coppa già eliminata: nessun rinvio.
- Rosso (`npm run recupero-coppa-718:rosso`): A, B, C restano indietro → il guardiano lo dichiara.
Foto prima/dopo dal salvataggio del PO a W.38 (412×915): `docs/sviluppo/giro718/718-prima-dopo-w38.jpg`. Prima: «Chiudi la
stagione» con gli ottavi mai giocati. Dopo: card «Prossima · Coppa Europea · Sett. 38 · casa» vs FC Paris.

## Guardiano 107 adeguato (non abbassato)
`rinvio-coppe-107-test.mjs` controllava che a W.38 **non** si rinviasse (PO-186). Con la decisione del 07/12 il controllo ora
pretende il rinvio a W.38; il braccio rosso (`__CPM_NO107`, rete spenta) pretende che non ci sia. Verde e rosso ripassati.

## Controlli
- `node ci-runner.mjs giro recupero-coppa-718` (guardiano + 17 sentinelle, build del ramo su base 7.999.266): **18/18 verdi**
  (fra cui test:logic, save-compat, career-critical, partita-vera, migrazione-194, griglia-mobile, design-system).
- `recupero-coppa-718` verde e rosso; `rinvio-coppe-107` verde e rosso; `recupero-103` verde; `euro-attesa-181` verde;
  `mappa-unica` verde col verde e rosso con la mappa vecchia; `check-src` ok.
- Non girati qui: la mappa intera (la gira il treno) e la catena completa con tutti i 50 guardiani solo-notte.

## Cosa NON cambia / resta aperto
- Il turno DOPO il recupero non trova settimana: le tre strade che programmano il turno successivo di Coppa (src/18 ~4186, ~4757,
  ~5543) hanno ancora il tetto W.37 (`w<=37?w:null`). Se l'eroe vince il recupero alla W.38/39 la Coppa resta «attiva» senza gara
  in calendario e si chiude al cambio di stagione (come stabilito da PO-186). Non è più «in programma per sempre» (non c'è voce
  in calendario), ma il torneo non si completa. Voce nuova: «dopo un recupero vinto a W.38/39 la coppa non si completa: simulare
  i turni rimanenti, aggiungere settimane, o lasciare così?» — è una decisione di prodotto.
- La partita giocata dal vivo (LiveMatch) non l'ho percorsa: i bracci usano «Simula» (handler veri). Il comando e la card
  «Prossima» offrono la gara: non posso confermare con una misura il percorso dal vivo fino al fischio.
- Nel braccio B l'economia settimanale della W.39→W.40 viene applicata dalla strada di fine gara prima che l'effetto riporti
  alla W.39 (una settimana di stipendio/staff in più, solo in questo caso raro). Non misurato in euro.
