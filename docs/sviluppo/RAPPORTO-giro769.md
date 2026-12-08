# Giro 769 · PO-1023 — «Tutti gli impulsi devono avere una logica»

Parole del PO (08/12 09:56, foto dal telefono, settimana 20, FC Partenope): «3 prima gli avevo detto che stavo bene qui. L'impulso non ha alcun senso, deve avere una logica. Tutti gli impulsi devono avere una logica, altrimenti sono inutili.»

## Il caso della foto: causa misurata

- Nel «Confronto» col procuratore (`agentCheckinAsk`, src/06) la domanda è «Dimmi sinceramente: sei felice qui?». La risposta «Sto benissimo qui.» viene salvata nella memoria del procuratore (`agent.memory.note`, `{k:"decisione", v:"restare"}`) e lui risponde «non ho fretta di muovermi».
- Subito dopo, nella stessa settimana, parte l'impulso `wi_procuratore_push`: «Il tuo agente vuole forzare: "Faccio uscire il tuo nome sui giornali…"». La sua condizione era solo «hai un agente e non sei appena arrivato/non hai annunciato il ritiro» (`!!p.hasAgent&&_mktOk(p)`): nessuna ragione per forzare e nessuna lettura di quello che avevi appena detto.
- Riprodotto dal guardiano sul modale vero (braccio rosso): dopo il clic su «Sto benissimo qui.» → «Chiudi», la condizione dell'impulso resta **vera**. Stessa cosa per `wi_procuratore` («c'è un club interessato, serve pazienza»).

## Cosa cambia

1. **Volontà dichiarata sul club** (`volonta769`, src/03): l'ultima cosa che hai detto sul restare o andare, nelle ultime 12 settimane, presa da: risposta al procuratore (memoria esistente), risposte agli impulsi (`impMem` esistente: ex compagno «sono felice qui», idolo dirigente, giornalista di mercato, prestito d'inverno, procuratore), mister che chiede delle offerte («Sono felice qui, mister») e rifiuto di un'offerta vera. Le ultime due si scrivono in un campo nuovo additivo `dich769` (assente = nessuna dichiarazione, nessun bump di SAVE_VERSION).
2. **`wi_procuratore_push`** esce solo se il procuratore ha una ragione: contratto in scadenza (≤ 1 stagione), sottopagato (stessa regola del procuratore, `_sottopagato378`), sei in lista, oppure gli hai chiesto tu «vorrei sentirmi più importante» / «voglio cambiare aria». Mai dopo «resto», dopo «guardiamoci intorno» (lui ha promesso «con discrezione, senza forzare») o dopo «Fermalo — non è il momento».
3. **`wi_procuratore`** («club interessato») non esce più se hai appena detto che resti.
4. **`wi_sosta_nazionali`** solo nelle soste vere (settimane 9/19/28/35, `SOSTE723`), non in ogni settimana senza partita (per quelle c'è già `wi_riposo`).
5. **`wi_compleanno_tifosi`** («È il tuo compleanno») solo nella settimana del compleanno (stessa formula dell'evento di vita `vita_compleanno`); prima poteva uscire in qualsiasi settimana, anche più volte l'anno.

Rosso: `window.__CPM_NO_G769` = condizioni di prima.

## Censimento dei 130 impulsi (WEEKLY_IMPULSES)

Ho letto la condizione di ognuno contro il testo e le scelte. Esito:
- **Corretti qui (4 impulsi + 1 seguito logico):** `wi_procuratore_push`, `wi_procuratore`, `wi_sosta_nazionali`, `wi_compleanno_tifosi` (vedi sopra).
- **Coerenti** (condizione che regge il testo): i 24 seguiti (`seg`, escono solo dopo la scelta d'origine), le 6 pietre miliari d'esordio, le 6 del primo anno pro, le 6 dell'addio, quelli legati a partita in settimana / trasferta / derby / sconfitta / gol / fatica / morale / conto / notorietà (giri 7.453, PO-154, PO-289, giro 352, giro 377, giro 409).
- **Rimasti con una logica debole ma non contraddittoria (non toccati, da decidere):**
  - `wi_campo_bagnato` e `wi_pioggia_scelta` («Il campo è fradicio», «Diluvia»): escono fra la settimana 8 e la 30 senza guardare il meteo della settimana. Non posso confermare se il gioco abbia un meteo settimanale fuori dalla partita da cui leggerlo.
  - `wi_infortunato_posto` («un compagno sta rientrando da un infortunio»): non c'è un compagno infortunato vero dietro, solo la fiducia del mister ≥ 60.
  - `wi_dirigente_idolo` e `wi_giornalista_mercato` possono uscire dopo che hai detto che resti: li ho lasciati perché sono persone **esterne** (un altro club, un giornalista) che non sanno cosa hai detto al tuo procuratore, e la loro prima risposta ti fa ribadirlo («Sono concentrato qui», «Resto focalizzato»), che ora viene registrata come volontà.

## Cosa NON cambia
- Pescaggio degli impulsi, pesi, anti-ripetizione, memoria PO-154, promesse del giro 377, impulsi dell'Ufficio PO-289: invariati.
- Nessun testo cambiato, nessuna scelta nuova, nessun Math.random nuovo.
- Gli eventi di vita (`vita_*`), i momenti di spogliatoio e le interviste non sono impulsi e non sono stati censiti qui.

## Controlli
- `npm run impulsi-769` (nuovo): verde 4/4 (T1 foto sul modale vero · T2 ragione per forzare + scadenza della dichiarazione a 12 settimane · T3 rifiuto di un'offerta vera · T4 sosta e compleanno), rosso `__CPM_NO_G769` 4/4 cadute.
- `npm run mappa-unica`: verde (riga in `src/03-`).
- `impulsi-377` verde (rosso 11/11) · `impulsi-289` verde (rosso 6/6) · `impulsi-contesto` verde · `save-compat` 15/15 · `test:logic` verde.
- `impulsi-memoria-154`: **rosso alla prima corsa** («trasferimento vero avvenuto (b04)»: il clic su «Accetta» non ha portato al cambio di club, e quindi il seguito del vecchio spogliatoio è uscito), girata in parallelo con `impulsi-377`; **verde alla seconda corsa da sola** e verde su main. Il giro non tocca l'accettazione delle offerte: la leggo come instabilità sotto carico, non posso confermarlo del tutto.
- Non girati qui (al trenino su GitHub): catena completa, `career-critical`, `replay`, `validate-situations`. Il giro non tocca motore né partita.

## Voci nuove
- Voce nuova: gli impulsi «Il campo è fradicio» / «Diluvia» dovrebbero uscire solo nelle settimane con pioggia vera (serve una sorgente del meteo settimanale).
- Voce nuova: «Un compagno sta rientrando da un infortunio» dovrebbe uscire solo se un compagno della rosa è davvero rientrato da un infortunio.
- Voce nuova: `agentInitiative` (src/06) legge `contract.years`, che i contratti del gioco non hanno (hanno `duration` / `expiresAtSeason`): il tema «il contratto sta per scadere» del procuratore probabilmente non si accende mai. Non misurato in partita: non posso confermarlo.
