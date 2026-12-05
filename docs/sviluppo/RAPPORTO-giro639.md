# Rapporto giro 639 · PO-823 — numeri di maglia personalizzati

Richiesta di Antonio (05/12 14:07): «i numeri dei giocatori delle squadre devono essere personalizzati, non devono andare sempre dall'1 all'11».

Decisioni di Antonio nel questionario (05/12):
- 14:11 — stile delle rose: **«Moderni»** (numeri sparsi anche fra i titolari, l'1 al portiere resta frequente).
- 14:32 — numero di partenza del proprio giocatore: **«Uno libero dal ruolo»** (poi lo cambia come oggi a inizio stagione).

## Causa misurata (main, prima del giro)

Cinque posti numeravano per POSIZIONE, uguale per ogni club e ogni stagione:
- formazioni pre-partita (`src/13` `withNums`): 1..11 in fila (casa 1..15 saltando il numero dell'eroe);
- campo 2D della partita (`src/15` `Campo2D`): portiere 1, poi progressivo per squadra;
- pagelle (`_uomo918`): `i+1`;
- maglie 3D (`src/12`): portiere 1, poi 2, 3, 4… per squadra;
- scheda Club (`src/18`): 1..23 in fila;
- la scelta del numero dell'eroe (`_getAvailNums`) escludeva 10 numeri sorteggiati a caso, non quelli dei compagni.

Misura col braccio rosso del guardiano (provino): maglie 3D casa `2 3 4 5 6 7 8 9 11`, ospiti `2 3 4 5 6 7 8 9 10 11`; campo 2D compagni `1..10` con l'eroe `11`.
Difetto in piu' trovato nella foto: nei provini il campo 2D dava all'eroe l'11 di ripiego e le maglie 3D il 10 → con i numeri nuovi un compagno con l'11 e l'eroe avrebbero avuto lo stesso numero. Ora l'eroe senza numero e' il 10 ovunque.

## Cosa cambia

- `src/09`: `maglie600(club, stagione, riservato)` — ogni giocatore della rosa generata ha un campo `num` (1..99, nessun doppione), realistico per ruolo con lo stile «Moderni» (`_moderni600`). Il seme e' la persona (club + nome). **Il numero si prende quando si arriva e non cambia piu'**: chi era gia' nella rosa tiene il numero della stagione prima, chi arriva sceglie fra i liberi. `riservato` = il numero dell'eroe: il compagno che lo portava passa alla sua prima scelta libera. `rosaConEroe600` applica i numeri alla rosa della squadra dell'eroe in partita. `numeroIniziale639`: numero di partenza di un giocatore nuovo.
- `src/15`: le rose della partita portano i numeri (squadra dell'eroe col suo numero riservato); `matchPlayers` ha `num`; campo 2D e pagelle leggono i numeri della rosa; l'eroe senza numero e' il 10 (come nel 3D).
- `src/12`: le maglie 3D usano `matchPlayers.num`.
- `src/13`: le formazioni mostrano i numeri della rosa.
- `src/18`: scheda Club coi numeri veri; la scelta del numero esclude i numeri dei compagni (testo «Numeri disponibili: N», non piu' «/89»).
- `src/06`: `_getAvailNums` usa i numeri veri dei compagni.
- `src/17` (migrazione): solo se `jerseyNum` **manca** (giocatore nuovo) il numero iniziale viene dal ruolo, libero nel club. Chi ha gia' un numero lo tiene: il numero scelto nel wizard d'apertura resta suo.

## Cosa NON cambia

- Salvataggi: nessun campo nuovo, nessun bump di SAVE_VERSION; i numeri sono derivati (come la rosa).
- Il numero dell'eroe gia' presente nei salvataggi, la scelta del numero a inizio stagione, l'evento «maglia 10» (giro 377).
- Nomi, ruoli, moduli delle rose; motore della partita (il numero non entra in nessuna decisione); GAME_VERSION.

## Numeri (guardiano `npm run maglie-639`, verde)

- 2016 rose (252 club × 8 stagioni): 0 senza numero, 0 fuori 1..99, 0 con doppioni, 0 undici uguali a 1..11.
- Titolari con numero 1..11: 37,4%; portiere titolare col n.1: 57,3%.
- Esempio FC Zebre: titolari `1 28 44 15 77 25 20 8 7 29 99`, panchina `33 34 4 21 14 16 32 19 11 18 37 30`.
- Stabilita' (stesso giocatore fra due stagioni): 33.724/33.724 (100%). Prima di «il numero non cambia piu'» era 89% (prendeva il numero liberato da chi partiva), e col sorteggio sul pool filtrato 59%.
- Eroe: 0/1260 rose col numero doppio; scelta del numero che esclude i compagni 252/252.
- Numero iniziale di un giocatore nuovo (attaccante): libero nel club 252/252, diverso da 10 in 224/252; piu' frequenti 9, 90, 10, 11, 29, 99.
- `_uomo918` = numero della rosa 2520/2520; campo 2D provino: compagni `1 32 33 26 34 16 25 20 11 17`, eroe 10; maglie 3D casa `32 33 26 34 16 25 20 11 17`, ospiti `17 13 23 21 7 4 8 19 20 32`; 0 pageerror.
- Braccio rosso `CPM_NO_G639=1` (= `window.__CPM_NO_G639`): ROSSO (numerazione per posizione di prima).

Foto: `docs/sviluppo/foto-639/639-prima-dopo-campo2d.jpg` (campo 2D al telefono 412×915, prima a sinistra, dopo a destra; nomi generati, nessuna figurina).

## Controlli

- `maglie-639` verde + rosso (sopra). Riga nella MAPPA (`src/05|src/09`), `npm run mappa-unica` verde.
- `test:logic` 51/51 · `test:vision` verde · `typing-shortcuts` verde · `save-compat` 15/15 (rifatto dopo la modifica alla migrazione) · `replay` verde · `career-critical` verde (prima corsa fermata dal mio tetto di 290 s, rifatta intera: verde).
- `validate-situations` (gate 14/14): ✅ PASS, fingerprint 00001505, 0 failure.
- Non girati: `partita-vera`, `design-system` e il resto della catena completa (li gira il treno).

## Aperto

- Numeri nelle cerimonie (presentazione, premiazioni): mostrano solo il numero dell'eroe, invariato. Non ho controllato se qualche cerimonia numera i compagni.
- Le maglie 3D dei compagni in panchina e le rose «nazionali» usano la stessa regola (club = nazionale): non fotografate.
