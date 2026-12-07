# Rapporto giro 696 — PO-862: un nome per ogni codice degli scrittori del pallone

Ramo `sviluppo/giro696-nomi-scrittori-pallone`, base `5b8061b8` (main). GAME_VERSION non toccata.

## 1. Causa misurata

Ogni fotogramma il gioco scrive in `sr.current._ws524` il codice di chi ha mosso il pallone (src/12); la bozza del taccuino
(src/10, `_WS524`) lo traduce in un nome per le note («scrittore: inseguitore»). La lista si fermava all'indice 14, mentre in
src/12 si scrivono 23 codici: 0-19 e 31-33. Censimento statico su main (`CPM_NO_G696=1 npm run nomi-scrittori-696`):
**8 codici senza nome**, non 6 come diceva la voce del giro 665: oltre a 17-19 e 31-33 mancavano anche **15 e 16**.
Nella nota finivano come numero nudo (`_WS524[n]||n`).

| codice | scrittore (src/12) | nome dato (= `_bj0.src` dello stesso punto) |
|---|---|---|
| 15 | lerp di avvicinamento del pallone (7.555 P0) | avvicinamento |
| 16 | pallone portato sull'esito (giro 557) | esito (in `_bj0` è `esito:<tipo>`) |
| 17 | pallone fermo al piede (giro 555/609) | fermo |
| 18 | avanzata del portatore (PO-773) | avanzata773 |
| 19 | raccolta del reparto (PO-90) | raccolta90 |
| 31 | vincitore del contrasto (giro 31) | vincitore |
| 32 | portatore del giro 31 | portatore31 |
| 33 | chiusura del dribbling (giro 665) | chiusura665 |

Ho usato gli stessi nomi del censimento `_bj0.src`, così taccuino e `ball-owner` dicono la stessa parola. I codici 20-30 non
esistono in src.

## 2. Cosa cambia

- `src/10-folla-stadi-ritiro.jsx`: dopo la lista `_WS524`, un `Object.assign` con i nomi 15-19 e 31-33 (una riga, commento
  del giro). Ricomposto con `build-src` + `check-src`.
- Guardiano statico `npm run nomi-scrittori-696` (`tests/visual/nomi-scrittori-696.mjs`, < 1 s, senza browser):
  A. ogni `._ws524=<numero>` in `src/*.jsx` ha un nome nella bozza; B. nessuna assegnazione con un valore non letterale (non
  si potrebbe giudicare); C. nessun nome doppio. Righe nella MAPPA: src/12 e src/10.

## 3. Cosa NON cambia

Nessun comportamento del gioco: i nomi servono solo al testo della bozza del taccuino. Nessun codice rinumerato, nessuno
scrittore toccato.

## 4. Esiti dei controlli

- `nomi-scrittori-696` verde: 22 codici con nome, 0 falliti. Braccio rosso `CPM_NO_G696=1` (src letta da `5b8061b8`): **rosso,
  8 controlli falliti** (i codici 15, 16, 17, 18, 19, 31, 32, 33).
- `mappa-unica` verde.
- Catena del giro: 18/18 verdi (sezione 5).

## 5. Catena

`node ci-runner.mjs giro nomi-scrittori-696` su 7.999.265 + questo giro: **18/18 verdi** (nomi-scrittori-696, mappa-unica,
test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298,
web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). Le foto e STABILITA.json riscritte dalla
catena non sono committate (docs/governo è della madre).

## 6. Cosa resta aperto

- Main nel frattempo è andato avanti (064481f8): il ramo parte da 5b8061b8; l'unione la fa la madre.

- Nessuna misura dal vivo: il guardiano è statico, come chiesto. Che la nota del taccuino mostri il nome lo garantisce il codice
  (`_WS524[n]||n`), non una nota vera rifatta sul telefono.
