# RAPPORTO giro 732 — PO-878: gi147 «riuscito parte all'indietro» in pass-forward

## Esito in una riga
Era la pagina, non il gioco: il pallone di gi147 vola sempre in avanti. La sonda `pass-forward` è riparata e ora giudica il volo vero, con verde e rosso.

## Causa (misurata)
Due difetti della sonda, nessuno del gioco:
1. **Misurava il ricevente, non il volo.** Il testimone `__CPM_PASS475` (src/12) nasce PRIMA della catena che decide dove va il pallone (scatto del ricevente, dai e vai, cambio di gioco) e annota la posizione del RICEVENTE. Il ciclo che lo sceglie accetta un compagno fino a 3 u alle spalle (`_fwd2>-3`, voluto). Il −1,41 del giro 679 (ricevente a x 21,59 con origine 23) sta dentro quella tolleranza: poi il pallone va al punto di scatto del ricevente, in avanti.
2. **Scene forzate senza stacco.** Sul banco (`?cpmtest=1`) lo stacco di scena è spento (`_asIfPlay`): la scena forzata trova pallone e compagni ancora in viaggio dalla scena prima. Misurato su gi147 riuscito (eroe a x 23): origine del pallone a x 7,2 / 8,0 / 8,4 / 6,0 in 4 corse su 5, ricevente ogni volta in un posto diverso. Su pagina nuova, prima scena, «nessun uomo trovato» (compagni non ancora schierati).

## Misure (sessione cloud, CPM_CHROME=/opt/pw-browsers/chromium)
Ho aggiunto al testimone, solo sotto test, il bersaglio DEFINITIVO dell'arco (`fx`, scritto dove nasce `__CPM_ARC`, dopo tutta la catena).

| corsa | gi147 riuscito: origine → ricevente → **volo** | voli all'indietro |
|---|---|---|
| banco di prima, giro lungo ×5 | 23→28,6→**35,2** · 8,0→16,7→**23,3** · 8,4→22,7→**29,3** · 23→24,7→**31,3** · 7,2→23,4→**30,0** | 0 su gi147; **1** in tutto: gi179 riuscito 11,66→**10,38** (pallone ancora in viaggio, eroe a 10) |
| banco di prima, solo gi147 ×12 (3 pagine nuove) | volo sempre +10,7…+20 | 0 |
| **scene come in partita** (`__CPM_PRESENT=1`) ×2 | 23→33→**39,6** entrambe | 0/28, origine sempre = eroe |

Quindi il «passaggio all'indietro» non si riproduce in nessuna corsa sul volo vero di gi147. L'unico volo all'indietro visto (gi179, −1,28) nasce dal pallone in viaggio della scena prima e sparisce con le scene aperte come in partita.

## Cosa cambia
- `tests/visual/pass-forward-test.mjs`: arma `__CPM_PRESENT=1` (`CPM_PRESENT=0` torna al banco di prima, solo misura); giudica `fd` = bersaglio vero − origine; «non giudicato» (righe senza volo, o meno della metà delle scene riuscite giudicate) esce 2; il ricevente alle spalle entro 3 u resta stampato come informazione.
- `src/12-three-match-view.jsx` (solo sotto test): il testimone 475 riceve `fx`, `fd`, `ri`, `pat`, `o2`, `hx`; con `__CPM_NO_G732` (solo `?cpmtest=1`) il bersaglio di ogni passaggio va 3 u dietro l'origine (braccio rosso).
- `tests/visual/package.json`: `npm run pass-forward` = verde e poi rosso (deve uscire 1).
- `tests/visual/ci-runner.mjs`: `pass-forward` nella riga della MAPPA di src/12-13.

## Cosa NON cambia
Nessun comportamento del gioco fuori da `?cpmtest=1`: nessuna soglia, nessun bersaglio, nessuna tolleranza del ciclo (il −3 resta). GAME_VERSION, main e docs/governo non toccati.

## Controlli
- `npm run pass-forward` verde: 0/28 voli all'indietro, 14/14 scene riuscite giudicate (3 corse su 3).
- braccio rosso `CPM_NO_G732=1`: 28/28 all'indietro, esce 1.
- `npm run mappa-unica`: verde col verde, rosso con la mappa vecchia.
- build-src + check-src: identico byte per byte.
- catena del giro (`node ci-runner.mjs giro pass-forward`): 18/18 verdi su 7.999.267 (pass-forward + 17 sentinelle: test:logic, save-compat, replay, career-critical, partita-vera, gk-dive-sync, griglia-mobile, design-system, web-237, …).

## Resta aperto
- La tolleranza di 3 u alle spalle nel ciclo del ricevente resta (scelta del 5.49.24, mai giudicata dal PO). Sul volo vero non produce passaggi all'indietro nelle 14 scene; non posso confermarlo per le scene non campionate (il campione prende una scena su tre fra quelle a intento passaggio).
- Sul banco le scene forzate senza `__CPM_PRESENT=1` partono col pallone della scena prima: altre sonde che giudicano l'origine del pallone possono avere lo stesso difetto (non censite in questo giro).
