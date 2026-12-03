# Rapporto giro 522 — PO-659: «Simula» e la presentazione al club nuovo

Ramo `sviluppo/giro522-presentazione-simula`, creato da `main` a `b6905b3`. GAME_VERSION, main, docs/governo e i rossi dichiarati non sono stati toccati.

## Il difetto c'è ancora? Sì, misurato su main

Ho usato la sonda/guardiano `tests/visual/presentazione-522.mjs` con il salvataggio S12 (`fixtures/save-190-s12-ovr93.json`), dove ho azzerato `presentedClub` (= appena arrivato) e segnato la settimana come già vissuta. Poi ho seguito il percorso vero del giocatore: tasto **«Simula»** della Home (`simula-v2`), quindi **«Simula e avanza la settimana»** (`simula-conferma`) nel prompt della partita.

Sul codice di main, prima della correzione:

| | prima | dopo «Simula» |
|---|---|---|
| settimana | 38 | 39 |
| sala stampa aperta | — | **no** (0 risposte a schermo) |
| `presentedClub` | `''` | **`''`** |
| riquadro «Presentazione» in Home | sì | **sì, ancora** |

La partita si simula e la settimana passa, ma la presentazione non avviene: il riquadro resta in Home, cioè il difetto descritto da PO-659.

## Causa

La correzione di PO-214 (7.999.135) apre la sala stampa della presentazione **solo dentro `startMatch`**, cioè dal tasto «Gioca» (`src/18-career-app.jsx`, blocco `_pres214`). I due tasti «Simula» del prompt della partita chiamano invece `simulateAndAdvance`, che non controlla `presentazioneView` in nessun punto. Il controllo `openingGate` non aiuta: la sua voce «presentazione» riguarda la serata d'inizio stagione (`presentSeason`), non il club nuovo (`presentedClub`).

## Cosa cambia (solo `src/18-career-app.jsx`)

- Nuova funzione `simula522()`, chiamata in testa ai **due** tasti «Simula» del prompt della partita (il prompt vecchio e quello V2 `simula-conferma`). Scatta se il prompt è aperto e la presentazione è ancora da fare: apre la stessa sala stampa di PO-214 (`presIntervista214`, quindi domanda, rilancio e prima pagina) e non simula ancora niente.
- Durante la sala stampa il prompt della partita resta montato ma non si vede. Così la decisione del mister (titolare, panchina o non convocato, usata da PO-222) resta quella della partita.
- Un `useEffect` aspetta che la sala stampa si chiuda. Se la presentazione è stata fatta (`presentedClub` = club), simula con lo stesso codice del tasto (squalifica azzerata come prima, poi `simulateAndAdvance`). Se la sala stampa si chiude senza risposta, il prompt ricompare e non si simula nulla.
- Rosso `__CPM_NO_G522`: si torna al comportamento di prima. Anche `__CPM_NO_PRES214` spegne questo ramo, per coerenza col rosso di PO-214.

## Cosa NON cambia

- `simulateAndAdvance` resta com'era. La simulazione da banco (`__CPM_CAREER`, usata da career-sim e dai guardiani carriera) e la corsa «vai al prossimo momento importante» del giro 163 (che vale solo in Primavera, dove la presentazione non esiste) non passano dal nuovo controllo.
- «Gioca» (PO-214), il riquadro in Home (giro 484) e «Avanza» in una settimana senza partita restano come prima: in quel caso non c'è una partita prima della quale fermarsi.
- Il salvataggio non cambia: nessun campo nuovo, niente SAVE bump.

## Guardiano

`npm run presentazione-522` (in `tests/visual`), riga della MAPPA `src/18-|src/10-` in `ci-runner.mjs`.

- **Verde:** «Simula» apre la sala stampa (3 risposte, etichetta della presentazione) mentre la settimana è ancora 38. Dopo 3 passi (domanda, rilancio, prima pagina) `presentedClub` = `liv`, settimana 39 (partita simulata) e il riquadro in Home sparisce.
- **Rosso (`__CPM_NO_G522`):** nessuna sala stampa, settimana 39, `presentedClub` vuoto, riquadro ancora in Home, cioè il difetto.
- **Controllo «cieco»:** se la Home non mostra la presentazione in sospeso prima del tocco, il guardiano esce rosso.

Esito misurato:
```
verde {"sala":{"etichetta":true,"risposte":3},"durante":{"week":38},"risp":3,"dopo":{"pres":"liv","club":"liv","week":39,"card":false}}
rosso {"sala":{"etichetta":false,"risposte":0},"durante":{"week":39},"dopo":{"pres":"","club":"liv","week":39,"card":true}}
✅ presentazione-522 verde (e il rosso si vede)
```

## Controlli eseguiti

- `CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs`: ricomposto, privacy coerente.
- `npm run mappa-unica`: ✅ verde col verde, rosso con la mappa vecchia.
- `node ci-runner.mjs giro presentazione-522` (guardiano + 17 sentinelle): vedi sotto.

Catena `giro presentazione-522` sul build 7.999.228 + patch: **18/18 verdi**, nessun passo instabile:
presentazione-522 (30 s) · mappa-unica · test:logic · save-compat · replay (46 s) · migrazione-194 · design-system · tema-unico ·
griglia-mobile (178 s) · render-3d-023 · tunnel-285 · home-298 · web-237 · career-critical (304 s) · battito-264 (386 s) ·
partita-vera (657 s) · gk-dive-sync · schermate-97. Le foto e `docs/governo/STABILITA.json` riscritte dalla catena non sono committate
(il giro non tocca docs/governo; la riga di stabilita' la scrive il treno).

## Cosa resta aperto

- **Simula da squalificato o non convocato:** passa anche lui dalla sala stampa, perché la presentazione è una conferenza e non una presenza in campo. È una mia scelta, non una decisione del PO: se il PO la vuole diversa basta una condizione.
- **Settimana senza partita:** se il giocatore cambia club e «Avanza» settimane senza partite, il riquadro resta in Home come previsto dal giro 484, fino alla prima partita (Gioca o Simula).
- **Collaudo sul telefono:** non l'ho fatto. Il guardiano gira a 412×915 sul banco, ma l'aspetto della sala stampa sopra il prompt nascosto non l'ho fotografato, quindi non posso confermarlo a occhio.
