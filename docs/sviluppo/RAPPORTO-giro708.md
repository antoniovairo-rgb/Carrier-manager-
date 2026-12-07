# Rapporto giro 708 · PO-917 — il matrimonio d'estate cade nella pausa estiva

Parole tue (07/12 10:17): «il matrimonio d'estate avviene dopo la prima partita di campionato, è sbagliato».

## Causa misurata
`lifeView` (src/18, vita privata, 7.29.0) apriva il matrimonio con `wk>=2&&wk<=3`. Il calendario di campionato
(`generateSeasonCalendar`, src/09) parte dalla **settimana 1 con la 1ª giornata**: misurato sul banco, 1ª giornata in
settimana 1, 2ª in settimana 2. Quindi il riquadro «Il matrimonio d'estate» compariva **sempre dopo la prima partita**
(settimane 2 e 3), mai nella pausa estiva. Riprodotto col braccio rosso (= comportamento di main): settimana 1 → nessun
matrimonio, settimane 2 e 3 → matrimonio.

## Cosa cambia
- Il matrimonio esce nella **settimana 1, prima che si giochi la 1ª giornata di campionato** (la settimana del raduno,
  come dice già il testo). Se una giornata di campionato della stagione è già giocata, non esce più.
- Se lo salti (non tocchi il riquadro), torna l'estate successiva: l'arco resta lento come prima.
- Hook di collaudo `__CPM_CAREER.life708` (= `lifeView` vera).
- Rosso `window.__CPM_NO_G708` = finestra di prima (settimane 2-3).

## Cosa NON cambia
- Nessun campo nuovo, nessun bump SAVE: `p.life` è lo stesso. Un salvataggio fermo alle settimane 2-3 con la coppia
  non vede più il matrimonio in quella stagione: lo vedrà alla settimana 1 della prossima.
- Incontro e figlio, testi, effetti del tasto «Il giorno più bello →»: invariati.
- GAME_VERSION, main, docs/governo: non toccati.

## Guardiano
`npm run matrimonio-708` (verde + rosso), riga nella MAPPA di src/18|src/10. Salvataggio sintetico, pro, stagione 3,
coppia dalla stagione 2:
- VERDE: A settimana 1 prima della 1ª giornata → matrimonio · B settimana 2 dopo la 1ª → niente · C settimana 3 → niente ·
  D settimana 1 con la 1ª già giocata → niente · E coppia nata in questa stagione → niente · F Home della settimana 1 mostra
  «Il matrimonio d'estate». Nessuna caduta.
- ROSSO (`__CPM_NO_G708`): cadono A, B, C, F (il difetto di main riprodotto).

## Controlli
| Controllo | Esito |
|---|---|
| matrimonio-708 (verde + rosso) | verde, il rosso si vede |
| test:logic | verde |
| save-compat | verde |
| career-critical | verde |
| prima-giornata-371 | verde |
| home-opening | verde |
| mappa-unica | verde |

Non girati qui (li gira il treno): il resto della catena completa (validate-situations, replay, partita-vera, typing-shortcuts,
test:vision) e il resto della riga della MAPPA: la modifica non tocca partita né motore, solo la condizione di una card della Home.

## Aperto
Niente. Non ho una foto sul telefono: la prova F legge il testo della Home a 412×915 sul banco.
