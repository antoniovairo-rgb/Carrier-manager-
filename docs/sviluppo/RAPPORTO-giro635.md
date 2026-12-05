# Rapporto giro 635 · PO-810 · a mercato chiuso l'offerta scade

Ramo `sviluppo/giro635-offerta-scade`, base main `fac5c7e` (7.999.255). GAME_VERSION non toccato.

## Il difetto e la decisione
Giro 634 (foto `giro-bug-ovunque/mercato-chiuso-offerta-sett30.png`): in settimana 30 si poteva accettare un prestito al Gent
mentre la scheda Agente diceva «Mercato chiuso». Decisione PO (questionario 5/12 12:24): **«L'offerta scade»** — alla chiusura del
mercato le offerte aperte spariscono.

## Causa misurata (su main, guardiano `mercato-635` col braccio rosso = regole di prima)
Due strade portavano un'offerta accettabile a mercato chiuso:
1. **Nascita fuori finestra.** Il «rivolo» del 5.98.0 EC-8 (`offerProb` 7% in lista cessioni, 4% col compito «Cerca offerte») era
   attivo in ogni settimana chiusa, nei due percorsi (doAdvanceWeek ed effetto di settimana). Col dado forzato basso: **12 offerte
   nate su 12 settimane chiuse** (sett. 25 FC Biancocelesti, 26 FC Amsterdam, 27 FC Kadıköy…).
2. **Nessuna scadenza alla chiusura.** Un'offerta aperta in sett. 23 era **ancora aperta in sett. 24**; la saga di mercato arrivata
   all'episodio 3 e mai ascoltata («Offerta ufficiale · Ascolta l'offerta» sulla Home) restava a schermo **per sempre** (sett. 24
   misurata, la stessa carta della foto in sett. 30). Nessuna riga nel registro.

Non posso confermare quale delle due strade abbia prodotto l'offerta del Gent nella partita del giro 634 (il suo rapporto non è sul
repo): entrambe sono chiuse.

## Cosa cambia (solo `src/18-career-app.jsx`)
- `_g635` / `_mktAperto635` e un effetto al cambio di settimana: se il mercato è chiuso (fuori dalle sett. 1-5 e 19-23), ogni offerta
  di **trasferimento** aperta scade — modale (`transferOffer`), saga di mercato non consegnata (`transferSaga`), offerta lasciata
  «in Agente» ancora valida (`offerta201`) — con la riga «⌛ Mercato chiuso: l'offerta di X è scaduta.» nel registro e un avviso.
  Il primo giro dopo il montaggio non decide (un ricaricamento non è una chiusura).
- Fuori finestra `offerProb` = 0 nei due percorsi: a mercato chiuso non nasce nessuna offerta.
- Gancio solo-collaudo `__CPM_CAREER.offerta635()` (legge l'offerta del render corrente da un ref).

## Cosa NON cambia
- Proposte di **rinnovo** (non sono mercato), offerte allo **svincolato** (contratto scaduto), la **Primavera** (salto di gennaio
  del giro 323 con la sua scadenza in sett. 23), le offerte **dentro** la finestra.
- La scadenza del giro 201 (offerta «Ci penso» alla fine della finestra) resta com'era: se è già scaduta la riga la scrive il 201,
  il 635 non la duplica.
- Probabilità e contenuto delle offerte in finestra, saghe, promesse del giro 377 (già legate alle finestre). Nessun campo nuovo nel
  salvataggio, nessun bump di SAVE_VERSION.
- Conseguenza dichiarata: sparisce il rivolo di offerte fuori finestra introdotto nel 5.98.0 (EC-8). Era in contraddizione con la
  scheda «Mercato chiuso»; se il PO lo vuole per gli svincolati c'è già l'eccezione.

## Guardiano `npm run mercato-635` (riga nella MAPPA `src/18-|src/10-`, `mappa-unica` verde)
| Caso | Verde | Rosso `__CPM_NO_G635` |
|---|---|---|
| A · settimane chiuse 24→36, in lista + «Cerca offerte», dado basso | 12 settimane, **0** nascite | 12 settimane, **12** nascite |
| B1 · offerta aperta in sett. 23 → 24 | scaduta, riga nel registro | ancora aperta, nessuna riga |
| B2 · saga all'episodio 3 non ascoltata → 24 | scaduta, carta sparita, riga | ancora aperta, carta a schermo |
| C1 · rinnovo aperto in sett. 23 → 24 | resta | resta |
| C2 · offerta in sett. 19 → 20 | resta | resta |
Errori di pagina: 0 in entrambi i bracci. Il rosso deve essere bocciato (nascite > 0 e B1 o B2 aperti), altrimenti il guardiano esce 1.

## Altri controlli
- `scelte-201` verde (il braccio rosso 332 bocciato come previsto), `offerta-249` verde + rosso, `calendario-offerte-195` verde + rosso.
- Catena del giro `node ci-runner.mjs giro mercato-635` su 7.999.255 ricomposta: **18/18 verdi** al primo colpo (mercato-635 151 s ·
  mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico · griglia-mobile · render-3d-023 ·
  tunnel-285 · home-298 · web-237 · career-critical 318 s · battito-264 · partita-vera 399 s · gk-dive-sync · schermate-97).
  Le foto e STABILITA.json riscritti dai guardiani non sono nel commit.
- `check-src`: unica differenza dichiarata, il file ricomposto da committare.

## Foto
`docs/sviluppo/giro635/635-prima-dopo-home-sett24.png` (prima: sett. 24, mercato chiuso, «Ascolta l'offerta» del Gent ancora sulla
Home · dopo: la carta non c'è più). Nessun nome del giocatore nelle schermate.

## Resta aperto
- Nessuna notifica dedicata nella scheda Agente: la scadenza si legge nel registro e nell'avviso.
- La catena completa (gate 14/14 e guardiani carriera) la gira il treno del rilascio.
