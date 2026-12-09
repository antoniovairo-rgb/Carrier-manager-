# Giro 916 · PO-1117 · Corsa alla prima squadra: numeri in Home

**Ramo:** `sviluppo/giro916-corsa-numeri` (base `sviluppo/giro912-esordio-prima-squadra`, commit 37572483).
**Modello:** Haiku 5.5 (lavoro di interfaccia piccolo e isolato; i controlli automatici lo giudicano).

## Causa misurata

La card «Corsa alla prima squadra» (src/18, Home della Primavera) mostrava solo la barra di avanzamento,
il giudizio del mister e «Partite di Primavera giocate: X su 6». I numeri della prima squadra (convocazioni,
presenze, gol) esistono già in `p.ps153` dal giro 912 e passano da `ps153Di912`, ma la card non li leggeva.

## Cosa cambia

- `src/18-career-app.jsx`: una riga nella card «Corsa alla prima squadra», sotto la riga esistente:
  «Convocazioni N · Presenze N · Gol N», dati da `ps153Di912(player)`. Stessa card, stessa posizione, nessun nuovo riquadro.
- `CARRIER-MANAGER-AV.html`: ricomposto con `CPM_FORZA_BUILD=1 node tools/build-src.mjs`; `node tools/check-src.mjs` → IDENTICO BYTE PER BYTE (21 frammenti).
- Guardiano `tests/visual/corsa-916.mjs` (`npm run corsa-916`): braccio verde e rosso con interruttore `__CPM_NO_G916`.
- `tests/visual/ci-runner.mjs`: `corsa-916` nella riga della MAPPA per `src/18-`. `npm run mappa-unica` verde.
- `tests/visual/package.json`: script `corsa-916`.

## Cosa NON cambia

- `GAME_VERSION` non toccato (lo fa il rilascio). Nessun bump di `SAVE_VERSION`: nessun campo nuovo nel salvataggio.
- Nessuna regola di gioco, nessun calcolo: la riga legge soltanto `ps153`.
- Visibilità della card invariata: la regola 7.491 (niente card in apertura di stagione) non è toccata.
- `docs/governo`, `ROSSI-DICHIARATI.json`, `main`: non toccati.

## Esiti dei controlli

| Controllo | Esito |
|---|---|
| `check-src` | IDENTICO BYTE PER BYTE |
| `npm run corsa-916` (braccio verde) | 3 ok · 0 ko. Riga letta dal DOM: «Convocazioni 2 · Presenze 3 · Gol 1» |
| `CPM_ROSSO916=1 npm run corsa-916` (braccio rosso, `__CPM_NO_G916`) | 2 ok · 1 ko: la riga non c'è, il guardiano esce 1 |
| `npm run mappa-unica` | verde |

Il salvataggio di prova è fittizio («Guardiano Corsa», squadra Primavera di prova): nessun nome reale nelle foto.

**Non girato in questo giro** (a carico del trenino su GitHub Actions): la catena grafica completa
(`griglia-mobile`, `design-system`, `career-critical`, `test:logic`, `save-compat`). Dichiaro che non li ho eseguiti.

## Foto 412×915 (prima / dopo)

- Prima (braccio rosso, riga assente): `/mnt/project-files/giri/giro916/916-prima-corsa.png`
- Dopo (braccio verde): `/mnt/project-files/giri/giro916/916-dopo-corsa.png`

## Cosa resta aperto

1. **Coerenza dei numeri.** La card dice «Partite di Primavera giocate: 0 su 6» e, due righe sotto, «Presenze 3».
   Le presenze sono quelle in prima squadra (`ps153`), la riga sopra conta solo la Primavera. Il PO può voler
   una delle due etichette diversa. Non ho cambiato nulla: non è un difetto misurato, è una scelta di parole.
