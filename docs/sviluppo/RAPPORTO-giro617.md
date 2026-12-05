# Rapporto giro 617 — testa-342 dal ramo del giro 387 riportato sopra main

Base: `origin/main` 60b96a0. Ramo: `sviluppo/giro617-testa342`. Origine: `sviluppo/giro387-riparazione` (commit 84a02592 + rapporto
ffdafeda), mai arrivato su main; trovato dal giro 611 (`docs/sviluppo/RAPPORTO-giro611.md`, tabella A, riga «testa-342 di nuovo affidabile»).
Nessun file di gioco toccato, nessuna soglia cambiata, `GAME_VERSION` e `docs/governo` intatti.

## Che cosa riporta
Solo la parte `tests/visual/testa-342.mjs` del giro 387 (la parte `consegna-103` e' gia' su main dal giro 442). Il giro 387 spiega la causa
(rapporto sul suo ramo): il 26/11 il treno grande ha bocciato gi6 con «scatto della testa 14,55 u/s > 14» sullo STESSO commit che il trenino
aveva promosso a 9,9; sul banco la scena dava 10,97 in 10/10. Instabilita' del guardiano in CI, non difetto nuovo del gioco.
La riparazione, soglie invariate:
- in guardiano ogni scena bocciata scrive i suoi fotogrammi in `out/giro342/dump-*.json` (finiscono nell'artifact del treno);
- **riprova dichiarata** nel braccio verde: una scena bocciata su misura si rigioca una volta su pagina nuova; resta bocciata se la riprova
  boccia ancora; se passa la scena e' «INSTABILE» e l'ultima riga lo dice con la misura della prima prova. Il rosso non si riprova;
- `CPM_GIUDICA_VERDE=1` con `CPM_ROSSO`: pagine rosse giudicate come il verde (prova che la riprova non salva un difetto che si ripete);
- `CPM_NO_G387=1` = nessuna riprova (regola di prima).

## Riporto
`git apply --3way` del diff 387 su main: un solo conflitto, sulla riga del dump, dove main ha aggiunto nel frattempo la riga del giro 501
(`opt.W.v = W`, sonda misura-501). Tenute entrambe: la riga 501 invariata e la condizione del dump del 387 al posto di quella di prima.
Il resto (riprova, riga finale) e' entrato senza conflitti. `node --check` verde.

## Misure (banco, Chromium 1243, 4 CPU, 05/12)
| prova | esito |
|---|---|
| verde `node testa-342.mjs --guardiano` | **11/11 PASS**, uscita 0, 5 min 13 s · scatto max 10,98 (gi108), gi6 9,84 · nessuna riprova scattata |
| rosso `CPM_ROSSO=__CPM_NO_G342` | **11 bocciate su misura**, 0 non giudicate → «ROSSO COL ROSSO, valido», uscita 0, 5 min 5 s |
| riprova su difetto vero `CPM_ROSSO=__CPM_NO_G342 CPM_GIUDICA_VERDE=1 --casi=6:0,108:0,171:0` | la riprova boccia di nuovo tutte e tre (gi6/gi108 frustata a 0,11 s; gi171 testa-pallone 0,83→0,85 u, scatto 42 u/s) → **FALLITO, uscita 1**; dump scritti |
| `npm run mappa-unica` | verde (testa-342 ha gia' la sua riga nella MAPPA) |

## Che cosa NON cambia
Gioco, soglie, MAPPA, elenco delle scene, braccio rosso (non si riprova). `consegna-103` non toccato.

## Aperto
- Il ramo «INSTABILE» (riprova verde dopo una prima bocciata) **non posso confermarlo con una misura**: sul banco nessuna scena del verde e'
  stata bocciata, quindi la riprova non e' scattata. E' coperto solo per costruzione (stesso codice provato dal giro 387).
- `testa-342` resta in `ROSSI-DICHIARATI.json` su main: toglierlo e' della madre/treno (i giri non toccano docs/governo), dopo un treno
  grande verde con questo guardiano.
- Il picco a −0,58 s visto in CI (innesto del gesto di testa sulla corsa) resta non riprodotto; con questo riporto la prossima volta
  l'artifact ha i fotogrammi.
- Catena: toccato solo un guardiano (nessun src/), girati solo testa-342 verde/rosso/riprova e mappa-unica; non ho girato le 17 sentinelle.
