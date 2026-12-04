# Rapporto giro 544 — PO-537: `parata-100` instabile due volte, riparazione riportata su main

Base `main` a28b61d (7.999.238) · ramo `sviluppo/giro544-parata-stabile` · GAME_VERSION non toccata · `src/` non toccato.

## Verdetto

Il difetto è dello **strumento**, non del gioco: il tetto di 480 s reali chiude la partita anche a metà di una scena, e una
parata tagliata prima del tiro del compagno risulta «pallone lontano dal portiere» (falso difetto). La riparazione del
giro 397 (commit fcea6d7, mai arrivata su main) è stata riportata **da sola**: solo `tests/visual/parata-100.mjs`, applicata
pulita (il file su main era identico alla base del 397). Il resto del vecchio ramo (330 commit indietro) non è stato unito.

## 1. Misura su main, prima della riparazione (3 corse)

| corsa | condizione | esito | partite tagliate dal tetto | tagli dentro una scena |
|---|---|---|---|---|
| main-c1 | da sola | verde, rosso visto (41 min) | 0 su 10 | 0 |
| main-c2 | in parallelo con c3 (macchina carica, come i lenti «a due a due» del runner) | verde, rosso visto (48 min) | 6 su 10 | 1 (`hl_result`) |
| main-c3 | in parallelo con c2 | verde, rosso visto (48 min) | 5 su 10 | 1 (`hl_intro`) |

Verde in tutte e tre: 6 parate, 4 del compagno, difetti 0. Ma a macchina carica **11 partite su 20 finiscono per il tetto e 2
dentro una scena**: in queste corse il taglio è caduto su scene che non erano parate, quindi niente rosso. Il caso che ha
bocciato i giri 237 e 271 (taglio dentro la parata di «Uno-due», minGB 13,3 e 16,0) dipende da dove cade il taglio: per
questo si è provocato.

## 2. Difetto provocato (verde e rosso)

Gancio solo-misura `CPM_TAGLIA_PARATA=1`: la partita si ferma dentro una parata prima che l'esito sia rivelato. Salvataggio s5,
seme 2021, regime «prova», scena «Uno-due con GÜNTHER», pagina nuova per partita, i due bracci in parallelo.

| braccio | strumento | parate | minGB | esito rivelato | giudizio |
|---|---|---|---|---|---|
| verde | riparato | 3 su 3 | 2,5 · 2,5 · 2,5 | sempre | 3 parate giuste, 0 incomplete |
| rosso | `CPM_TAGLIO_VECCHIO=1` (taglio di prima) | 9 su 9 (3 + 2 giri di copertura) | 35,0 – 39,1 | mai | 9 parate tagliate: con la regola di main sarebbero 9 falsi difetti (> 6); con la regola nuova sono «incomplete, non giudicate» |

Log: `docs/sviluppo/giro544/prov-verde.txt`, `prov-rosso.txt`.

Il braccio rosso è un interruttore dello strumento (variabile d'ambiente), non un `__CPM_NO_G544` nella pagina: il gioco non
cambia, quindi non c'è un difetto del gioco da riaccendere. Il rosso del guardiano resta `__CPM_NO_G100D3`.

## 3. Cosa cambia (solo `tests/visual/parata-100.mjs`)

- Se il tetto (`CPM_TETTO`, 480 s come prima) scade dentro una scena `hl_*`, si aspetta l'**uscita dalla scena** (evento, guardia
  180 s) e poi si chiude. La riga di fine dice «(tetto)».
- Una parata è giudicata solo se la scena è completa (esito rivelato e scena chiusa). Una incompleta è «non giudicata», quindi
  **rossa**, mai contata come difetto né come verde; non conta per la copertura.
- Le ripetizioni di copertura rigiocano solo le partite di partenza (prima il secondo giro rigiocava anche le ripetute).
- Ganci solo-misura `CPM_TAGLIO_VECCHIO=1` e `CPM_TAGLIA_PARATA=1`.

Cosa NON cambia: soglie (minGB > 6, pavimento 3 parate del compagno, ramo `cross_goal`), riga della MAPPA, `src/`,
GAME_VERSION, `docs/governo`.

## 4. Corse dopo la riparazione

| corsa | condizione | esito | dettaglio |
|---|---|---|---|
| fix-c1 | in parallelo con c2 (macchina carica) | **verde · il rosso si vede**, uscita 0 (48 min) | verde 6 parate (4 del compagno), incomplete 0, difetti 0; rosso 2 difetti (provocate gi16 14,8 · gi42 10,0) |
| fix-c2 | in parallelo con c1 | **verde · il rosso si vede**, uscita 0 (48 min) | verde 6 parate (4 del compagno), incomplete 0, difetti 0; rosso 3 difetti (s5/2021 25,9 · gi16 13,7 · gi42 9,6) |

In queste due corse 14 partite su 16 del verde finiscono per il tetto, tutte fuori da una scena (`playing`): nessuna attesa
dell'uscita dalla scena è servita.

Altri controlli: `npm run mappa-unica` verde (MAPPA non toccata). Catena completa non girata: il giro tocca solo lo strumento
di un guardiano, nessun file del gioco.

## 5. Cosa resta aperto

- **Non posso confermare** su un caso naturale che il guardiano riparato non oscilli più: in 5 corse (50 partite) il taglio non
  è mai caduto dentro una parata. La causa è dimostrata col taglio provocato (tabella 2).
- Il tetto lascia molte partite a metà a macchina carica (11-14 su 16-20): le parate si giudicano comunque, ma una scena
  tagliata e mai chiusa entro 180 s diventa ora rossa «non giudicata» invece di un falso difetto. Se capita spesso, il passo
  successivo è il dubbio 2 del giro 397 (tetto in minuti di gioco invece che in secondi reali), che non è stato fatto qui.
- Durata: ~48 min a macchina carica contro i 2040 s dichiarati in `DURATE-GUARDIANI.json` (non toccato: è in `docs/governo`).

Log di tutte le corse in `docs/sviluppo/giro544/`.
