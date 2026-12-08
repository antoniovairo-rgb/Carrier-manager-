# Giro 721 · PO-951 — Trofei vinti in prestito: nel palmarès, non al club

Ramo `sviluppo/giro721-trofei-prestito`, creato dal ramo del giro 717 (`sviluppo/giro717-europa-rientro-prestito`, b4738bc),
perché main (7.999.267, aeb32bf) non lo contiene ancora. GAME_VERSION e docs/governo non toccati.
Decisione di Antonio, 07/12 21:01 ora di Roma (DECISIONI): «Nel palmarès, non al club» — le vittorie restano nella tua
carriera, ma il club madre non risulta campione né difende la coppa.

## Cosa ho misurato (prima)

Salvataggio `save-c177-s5w20`: stagione 5 in prestito a FC Alanya (5° in Liga Anatolica) con Coppa Nazionale e Coppa dei
Campioni vinte, cambio di stagione VERO (`startNewSeason`) che ti riporta al club madre FC Amsterdam (Liga Oranje).

| cosa | sul ramo 717 (prima) | dopo |
|---|---|---|
| bacheca dell'eroe: Coppa + Coppa dei Campioni timbrate FC Alanya | sì | sì |
| storico della stagione (Coppa 🏆 · Europa 🏆, club FC Alanya) | sì | sì |
| club madre campione di coppa / d'Europa (`cup`, `euro`) | no | no |
| posto europeo «di diritto» o Coppa Europa «da Coppa Nazionale» | no (già tolto dal giro 717) | no |
| frasi del presidente del club madre «Da campioni in carica…» / «Difendere il titolo…» | **2 su 10** del suo repertorio | **0 su 8** |

Unico punto che legava ancora il trofeo al club madre: `getPresidentOpeningQuote` (src/03) guardava «un trofeo qualsiasi
nella stagione prima», senza guardare con quale club. Le altre letture (Bacheca del club, storico, albo delle coppe,
tetto del prestigio) già filtrano per club o restano sul club del prestito. Nelle schede Home, Club, Profilo e Calendario
dopo il rientro nessuna riga parla del club madre come campione.

## Cosa cambia

- src/03 `getPresidentOpeningQuote`: «da campioni» conta solo un trofeo di club vinto con il club di adesso. I trofei della
  Nazionale contano come prima. Vale anche per un trofeo vinto con un club lasciato per trasferimento (stessa logica: quel
  club non sei tu che lo difendi).

## Cosa NON cambia

- Bacheca dell'eroe, storico, Record di carriera, albo delle coppe: identici (i trofei restano tuoi).
- Europa al rientro: resta la regola del giro 717.
- Nessun campo nuovo nel salvataggio, nessun bump SAVE.

## Controlli

- `npm run trofei-721` (nuovo, carriera vera): verde (bacheca 1+1, storico sì, club madre non campione, 0 frasi da campione;
  controllo col club vincitore: 2 frasi, quindi non è cieco) · rosso `__CPM_NO_G721` = 2 frasi da campione. Riga nella MAPPA (src/03).
- `npm run mappa-unica`: verde (e rosso con la mappa vecchia).
- `npm run europa-717`: verde + rosso.
- `npm run test:logic`, `npm run save-compat` (15 pass), `npm run career-critical`, `node career-invariants.mjs`: verdi.
- Non girati qui: gate 14/14 e guardiani di partita (non ho toccato motore né partita); li giudica il trenino al push.

## Resta aperto

- Voce nuova: la stessa frase del presidente esce anche dopo un trofeo vinto solo con la Nazionale («Da campioni in carica»
  detto dal presidente del club). Non l'ho cambiata (fuori dalla decisione); se vuoi, è una riga.
