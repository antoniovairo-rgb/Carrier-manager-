# Giro 717 · PO-861 — Al rientro dal prestito l'Europa la decide il club madre

Ramo `sviluppo/giro717-europa-rientro-prestito`, creato da main (2f09fd6). GAME_VERSION e docs/governo non toccati.
Decisione di Antonio, 06/12 09:35 (DECISIONI.md): «Decide il piazzamento del club madre».

## Causa misurata (prima)

Al cambio di stagione (`doStartNewSeason`, src/18) la qualificazione europea si calcolava sempre su `p.club`, cioè sul club
del prestito, anche quando lo stesso cambio di stagione riportava l'eroe al club madre (`_loanReturnClub`). Il girone
europeo finiva nel calendario del club madre.

Misurato col guardiano nuovo, braccio rosso (`__CPM_NO_G717` = codice di prima), salvataggio `save-c177-s5w20`:

| caso | prestito (Liga Anatolica) | club madre | prima | dopo |
|---|---|---|---|---|
| B1 | 2° | FC Drenthe, 18° in Liga Oranje | Coppa dei Campioni, notizia «FC Alanya torna in Europa» | nessuna coppa |
| B2 | 5° | FC Amsterdam, 3° in Liga Oranje | nessuna coppa | Coppa Europa, «FC Amsterdam torna in Europa» |
| B3 | 1° | FC Istanbul, 4° nella stessa lega | Coppa dei Campioni | Coppa Conference |
| B4 | 5° + Coppa Nazionale vinta | FC Drenthe, 18° | Coppa Europa (dalla coppa del prestito) | nessuna coppa |

## Cosa cambia

Solo nel blocco della qualificazione europea del cambio di stagione (src/18):
- se il prestito finisce e l'eroe torna al club madre, conta il posto del club madre nella classifica della lega in cui ha
  giocato quest'anno: `p.standings` se è la stessa lega del prestito, altrimenti `calcWorldStandings` (la stessa fonte del
  tab Classifica). Stesse regole di sempre: posti per lega (`postiEuropa530`), coppa per posto (`coppaPerPosto763`), solo
  lega superiore, non retrocesso;
- la notizia della qualificazione nomina il club madre;
- il diritto da campione d'Europa in carica e la Coppa Nazionale vinti col club del prestito restano al club del prestito
  (lettura della decisione «conta solo dove è arrivato il club madre»).

## Cosa NON cambia

- Senza rientro (nessun prestito, obbligo/opzione di riscatto che scatta, prestito che continua) il calcolo è identico a prima.
- Nessun campo nuovo nel salvataggio, nessun bump SAVE: i salvataggi esistenti si caricano come prima (save-compat 15/15).
- Trasferimento normale al cambio di stagione: fuori ambito (non è un prestito).

## Controlli

- `npm run europa-717` (nuovo): verde 4/4 casi · rosso `__CPM_NO_G717` riproduce B1-B4. Riga nella MAPPA (src/18).
- `npm run mappa-unica`: verde (e rosso con la mappa vecchia).
- `npm run europa-763`: verde (tre bracci, il terzo resta rosso come atteso).
- `npm run coppa-662`: verde + rosso.
- `npm run test:logic`, `npm run save-compat` (15 pass), `npm run career-critical`, `node career-invariants.mjs`: verdi.
- Non girati qui: gate 14/14 e i guardiani di partita (non ho toccato motore né partita); li giudica il trenino al push.

## Resta aperto

- Voce nuova: la Coppa Nazionale e il titolo europeo vinti col club del prestito non danno l'Europa a nessuno al rientro.
  Se vuoi che la coppa vinta segua l'eroe, è una tua scelta (oggi applico «conta solo il club madre»).
- Voce nuova: in un trasferimento definitivo deciso al cambio di stagione (se esiste un percorso così) varrebbe lo stesso
  ragionamento; non l'ho misurato, non posso confermarlo.
