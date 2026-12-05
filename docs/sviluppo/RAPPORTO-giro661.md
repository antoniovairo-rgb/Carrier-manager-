# Giro 661 · PO-856 — Posti europei della Liga Anatolica a fine stagione

**Richiesta (Antonio, 05/12 21:58):** «Errore per la liga anatolica...» con la foto di fine stagione 3 (FC Alanya 8°).

## Difetto (riprodotto)
Nella schermata di fine stagione il riquadro «🌍 Qualificazioni europee» e la legenda della Classifica finale avevano
**1-4 Champions · 5-6 Europa · 7 Conference cablati per ogni lega** (`src/16`, `sorted.slice(0,4)/(4,6)/(6,7)` e le tre
`<span>` «CL (1-4)/EL (5-6)/Conf. (7)»). In Liga Anatolica (e in Lusitana, Oranje, Belga: prime divisioni senza serie B)
la regola del rollover, decisa dal PO con PO-763 il 04/12, è **4 posti: 1-2 Champions · 3 Europa · 4 Conference**
(`postiEuropa530` · `coppaPerPosto763`, src/09). Il riquadro mostrava quindi 7 club in coppa mentre la stagione dopo ne
manda 4. PO-765 aveva allineato solo il banner del giocatore, non questo riquadro né la legenda.

## Correzione
`src/16-scene-3d-cerimonie.jsx`: riquadro e legenda leggono `postiEuropa530`/`coppaPerPosto763`/`_leg763` (stesse funzioni
di rollover, Classifica e rassegna). Un gruppo vuoto non si mostra. Leghe con serie B invariate (1-4/5-6/7).
Rosso `__CPM_NO_G661` = com'era.

## Coppa Nazionale (FC Alanya 8°)
Non è questo difetto: l'8° posto è fuori dai posti europei in ogni regola. Se Alanya avesse vinto la Coppa, il rollover
(src/18, «Coppa Nazionale winner → UEL automatica») lo manda in Europa Cup, ma il riquadro di fine stagione non elenca
il vincitore della Coppa: è materia di PO-852/853/855, non toccata qui.

## Misure
- `npm run europa-661` (nuovo, src/16 nella MAPPA): verde — Anatolica 8°: Champions 1,2 · Europa 3 · Conference 4, legenda
  «CL (1-2) · EL (3) · Conf. (4)»; Lega A 8°: 1-4/5-6/7 «CL (1-4) · EL (5-6) · Conf. (7)». Rosso (`__CPM_NO_G661`):
  l'Anatolica torna 1-4/5-6/7, la Lega A resta giusta.
- Verdi: `europa-763`, `europa-765` (verde + rosso), `test:logic`, `save-compat` (15/0), `design-system`,
  `career-critical`, `griglia-mobile` (14 schermate × 5 larghezze), `mappa-unica`.
- Non girati: gate 14/14 e `partita-vera` (non toccato motore né partita; catena grafica + carriera per PO 22/09).

## Foto
`docs/sviluppo/giro661/661-prima-dopo-anatolica.png` (sinistra prima, destra dopo; 412 px, FC Alanya 8°).

## File
`src/16-scene-3d-cerimonie.jsx` · `CARRIER-MANAGER-AV.html` (ricomposto) · `tests/visual/europa-661.mjs` ·
`tests/visual/package.json` · `tests/visual/ci-runner.mjs` (riga src/16).
GAME_VERSION non toccata (la fa il rilascio).
