# Giro 725 · PO-962 — L'Europa nel mercato di gennaio

Ramo `sviluppo/giro725-europa-gennaio`, creato da `sviluppo/giro722-europa-trasferimento` (non ancora su main).
GAME_VERSION e docs/governo non toccati.
Regola: quella del giro 722, cioè la decisione di Antonio del 06/12 09:35 letta come «conta il piazzamento del club dove giochi».

## Prima misura: il difetto c'è?

Sì, 4 casi su 4. Guardiano `tests/visual/europa-725.mjs` girato sul codice di prima (che è anche il braccio rosso): salvataggio
`save-c177-s5w20`, cambio di stagione vero (scrive `posti722`), poi settimana 20 col girone giocato e la campagna agli ottavi
(settimana 24), firma di un trasferimento.

| caso | club nuovo (posto la stagione scorsa · prestigio) | prima | dopo |
|---|---|---|---|
| W1 eroe 2° (Coppa dei Campioni) | FC Rennese, 4° Ligue Nationale (posto da Coppa dei Campioni) · 74 | campagna rietichettata in **Conference** | segue in Coppa dei Campioni |
| W2 eroe 2° | FC Aston, 10° Premier Division (fuori) · 82 | la campagna continua in **Coppa Europa** | campagna chiusa con notizia «il tuo nuovo club non gioca le coppe» |
| W3 eroe 13° (niente Europa) | FC Wolfstadt, 4° Deutsche Liga · 75 | ottavi di **Conference** | ottavi di Coppa dei Campioni |
| W4 eroe 13° | FC Pendik, 1° della tua lega · 56 | **nessuna** Europa | ottavi di Coppa dei Campioni |

Causa: dalla settimana 5 la coppa del club nuovo la decideva ancora il prestigio (regola del 7.287); il giro 722 aveva portato il
piazzamento solo nel mercato estivo prima del girone.

Il dubbio lasciato aperto dal giro 722 («a gennaio la campagna si chiude per mancanza di settimane libere») **non si riproduce** in
questi quattro casi: gli ottavi trovano posto (settimana 28 per la campagna che segue, 23 per chi entra). Misurato solo con questo
salvataggio e questi calendari: non posso confermarlo per ogni calendario.

## Cosa cambia

- `src/18-career-app.jsx`, firma di un trasferimento: dalla settimana 5 in poi (girone cominciato, mercato di gennaio compreso), se il
  salvataggio ha `posti722`, la coppa del club nuovo è quella del suo piazzamento della stagione finita, con lo stesso codice del
  giro 722 (classifica vera se era la tua lega, altrimenti `calcWorldStandings`; seconda divisione = niente Europa).
- Il resto del 7.287 resta com'è: la campagna che ti segue continua rietichettata sulla coppa del posto (fase e risultati compresi),
  si chiude con notizia se il club nuovo non è qualificato, e chi arriva senza campagna entra agli ottavi.

## Cosa NON cambia

- Mercato estivo prima del girone: regola del giro 722, invariata (europa-722 verde e rosso come prima).
- Rientro dal prestito: giro 717, invariato.
- Salvataggi senza `posti722` (prima stagione dopo l'aggiornamento): resta il prestigio. Niente bump SAVE.
- Scelta di prodotto non toccata: a gennaio la campagna che segue l'eroe porta con sé il cammino del club vecchio (es. ottavi già
  conquistati) con il nome della coppa del club nuovo. Se vuoi che a gennaio conti solo il cammino del club nuovo, è una tua scelta.

## Controlli

- `npm run europa-725` (nuovo): verde 4/4 · rosso `__CPM_NO_G725` riproduce W1-W4. Riga nella MAPPA (src/18), `npm run mappa-unica` verde.
- `npm run europa-722` verde + rosso · `npm run europa-717` verde + rosso · `npm run coppa-662` verde + rosso.
- `npm run test:logic` 51/51 · `npm run save-compat` 15/15 · `npm run career-critical` verde · `node career-invariants.mjs` verde ·
  `node carriera3-94.mjs` verde.
- Non girati qui: gate 14/14 e guardiani di partita (motore e partita non toccati); li giudica il trenino.

## Resta aperto

- Voce nuova (dal giro 722, ancora valida): Coppa Nazionale e titolo europeo vinti col club vecchio non portano l'Europa al club nuovo.
- Nota sulla sonda: a settimana 20 la prima `setOffer` viene a volte scartata dal mercato invernale (radio mercato); il guardiano
  riprova fino a 4 volte e controlla che la firma sia avvenuta, altrimenti dichiara «non giudicato».
