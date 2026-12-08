# Giro 775 · PO-1024 + PO-1025 — impulsi legati a meteo e infortuni veri

Parole del PO (08/12): «Tutti gli impulsi devono avere una logica, altrimenti sono inutili.» Base: punta di `sviluppo/giro773-spinte-scadenza` (1c4be78f, contiene 769 e 772).

## PO-1024 · «Il campo è fradicio» / «Diluvia»

**Causa misurata.** `wi_campo_bagnato` e `wi_pioggia_scelta` avevano come condizione solo «settimana fra 8 e 30». Su 4 club × 38 settimane erano eleggibili in **92 settimane su 152**; quelle con pioggia vera sopra il campo del club (stesso calcolo della partita) sono **4** (campo fradicio) e **3** (diluvio). Disaccordo fra impulso e cielo: 88 e 89 settimane su 152.

**Cosa cambia.**
- Il calcolo del meteo, che stava dentro `LiveMatch` (seme club+settimana+stagione, clima della sede, stagione dell'anno, ora del calcio d'inizio), ora è una funzione unica in src/08: `meteoSede775` (+ `oraSettimana775` per l'ora). La partita la chiama con gli stessi argomenti di prima: **stesso meteo per costruzione** (provato su 9.234 combinazioni di 9 club/8 leghe × 38 settimane × 3 stagioni × 3 ore × casa/trasferta/nazionale: 0 differenze, ora del calcio d'inizio 0 differenze).
- `meteoSettimana775(p)` = il cielo della settimana sopra la città del club. Con la partita in casa coincide col meteo della partita; in trasferta la partita resta sotto il cielo dell'altra città, come prima.
- «Il campo è fradicio» esce solo con pioggia, temporale, fulmini o arcobaleno (dopo la pioggia); «Diluvia» solo con pioggia, temporale o fulmini. Tolta la finestra 8-30 (era il sostituto del meteo).

Conseguenza da sapere: i due impulsi diventano **rari** (circa 2-3% delle settimane, di più nei club del nord e d'inverno), perché il meteo del gioco è stato tarato col bel tempo dominante (giro 7.154).

## PO-1025 · «Un compagno sta rientrando da un infortunio»

**Causa misurata.** Nel gioco non esiste un'infermeria dei compagni: la cronaca ha solo infortuni avversari, la rosa non ha stato di salute. L'unico compagno che «si fa male» davvero, in una storia che vedi, è il vice-capitano di `wi_vice_infortunato`. La condizione dell'impulso era solo «fiducia del mister ≥ 60».

**Cosa cambia (opzione consigliata nella scheda, in attesa della tua scelta).** L'impulso diventa un **seguito** (memoria PO-154): esce 3-10 settimane dopo «Il vice-capitano si fa male», solo se lì hai scelto «Prendo le responsabilità» (è per questo che teme di non ritrovare il posto), nello stesso club, una volta per infortunio, e sempre con la fiducia del mister ≥ 60. Il testo dice chi è: «Il vice-capitano sta rientrando dall'infortunio…». Resta una scelta «mister» per il tasto della settimana (giro 173): in `_storia165b` l'elenco del mister vince su «seguito» solo per questo id.

## Cosa NON cambia
- Meteo delle partite: identico (misurato sopra). Nessun sorteggio nuovo, nessun Math.random nuovo, nessun campo nuovo nel salvataggio.
- Scelte ed effetti dei tre impulsi, pesi e pescaggio degli altri impulsi.

Rosso: `window.__CPM_NO_G775` = condizioni di prima.

## Controlli
- `npm run impulsi-775` (nuovo): verde 4/4 (T0 sorgente unica · T1 fradicio · T2 diluvia · T3 rientro), rosso 3/3 cadute (T1, T2, T3; T0 misura la sorgente, che il rosso non tocca). Riga nella MAPPA su `src/03-`.
- `impulsi-769` verde (rosso 4/4) · `momento-173` verde 20/20 · `impulsi-contesto` verde · `save-compat` 15/15 · `test:logic` verde · `mappa-unica` verde.
- `impulsi-memoria-154`: rosso alla prima corsa per colpa mia (il seguito senza scelta d'origine precisa non rispettava la regola dei seguiti) → corretto con `c:0`; poi verde completo. Nella stessa corsa rossa ricompariva «trasferimento vero avvenuto (b04)», l'instabilità già vista al giro 769; nella corsa verde no.
- Non girati qui (al trenino su GitHub): catena completa, `validate-situations`, `replay`, `career-critical`. Tocco a src/15 (LiveMatch) è uno spostamento di codice con risultato provato identico, ma la catena giusta resta la completa.

## Aperto
- Se scegli l'«infermeria vera della rosa» o di togliere l'impulso, PO-1025 si rifà.
- Non ho una prova sul telefono del flusso vero (impulso uscito in una settimana piovosa): la prova è sulle condizioni, su 152 settimane.
