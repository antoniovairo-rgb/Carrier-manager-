# Giro 662 · PO-852 / PO-853 / PO-855 — La Coppa Nazionale vinta vale la Coppa Europa

Ramo `sviluppo/giro662-coppa-nazionale-europa`, da main 7.999.260 (883983d2). GAME_VERSION non toccata.

## Difetti (riprodotti col cambio di stagione vero, braccio rosso di `coppa-662`)
La regola sta in `src/18-career-app.jsx`, blocco «Coppa Nazionale winner → UEL» del rollover (`doStartNewSeason`).
- **PO-852** FC Zebre 7° in Lega A + Coppa Nazionale: `euro.competition` diventava `UEL`, ma le 6 gare del girone restavano
  `competition:"UECL"`, gli avversari erano della fascia Conference (prestigio misurato 64/70/57, fascia 50-74) e la notizia diceva
  «🌍 QUALIFICAZIONE IN COPPA CONFERENCE!». Il ramo cambiava solo il nome.
- **PO-853** FC Alanya 5° in Liga Anatolica (fuori dai 4 posti) + Coppa: il posto in Coppa Europa c'era, ma nessuna notizia, nessuna
  riga di diario e nessun avviso (l'avviso «QUALIFICATO IN …» si calcolava solo dalla classifica, `_willEuroPre`).
- **PO-855** FC Zebre ultimo in Lega A (retrocesso in Lega B) + Coppa: nessuna Europa (la guardia `_euroTierOk85` escludeva i retrocessi).

## Correzione (`src/18-career-app.jsx`, rosso `__CPM_NO_G662` = com'era)
- Coppa vinta e piazzamento da Conference: il girone si rigenera come per il campione in carica (7.199): via le 6 gare UECL,
  3 avversari dalla fascia Europa (62-88), 6 gare `UEL`, notizia «🏆 … ha vinto la Coppa Nazionale: dalla Conference alla COPPA EUROPA!».
- Coppa vinta fuori dall'Europa: notizia «🏆 … ha vinto la Coppa Nazionale: posto in COPPA EUROPA!» + riga di diario
  («In Europa con la Coppa Nazionale») + avviso «🏆 COPPA NAZIONALE VINTA: QUALIFICATO IN KEC!».
- L'avviso di qualificazione ora legge la coppa VERA del rollover (`newEuro.competition`), quindi vale anche per il campione d'Europa
  in carica che entra di diritto (prima, fuori dai posti di classifica, non aveva avviso).
- PO-855 (Antonio 05/12 21:57): per la coppa la guardia non guarda piu' la retrocessione. E (Antonio 05/12 23:25, scheda, opzione A
  «Sì, Coppa Europa») nemmeno la lega: anche la coppa vinta da un club di serie B porta in Coppa Europa. Il retrocesso con la coppa gioca la Coppa Europa da Lega B
  (notizia con «La retrocessione non lo toglie.»).

## Cosa NON cambia
Qualificazione da classifica (1-4/5-6/7 con serie B, posti di `postiEuropa530`/`coppaPerPosto763` senza), campione in carica,
club gia' in Champions/Europa che vince la coppa (nessun cambio), club senza coppa (braccio D: 7° → Conference come prima).
Nessun campo nuovo nel salvataggio (diario e notizie usano i campi esistenti). Giro 661 tocca `src/16` (fine stagione), questo `src/18`:
nessun file in comune salvo `ci-runner.mjs` e `package.json` (righe diverse).

## Misure
- `npm run coppa-662` (nuovo, riga `src/18` della MAPPA): **verde** A Zebre 7°+coppa → UEL, girone 6 UEL, avversari 69/62/66, notizia e
  diario della coppa, avviso accodato · B Alanya 5°+coppa → UEL, 6 gare UEL, avversari 62/74/69, notizia, diario, avviso · C Zebre 18°+coppa
  → Lega B **e** UEL (6 gare, 72/78/72) · E Parmense 10° in Lega B + coppa → UEL, 6 gare, avversari 70/88/62 · D Zebre 7° senza coppa → UECL invariato. **Rosso** (`__CPM_NO_G662`): A girone UECL con 64/70/57 e
  notizia Conference · B nessuna notizia/diario/avviso · C ed E nessuna Europa; D resta verde.
- Verdi: `test:logic`, `save-compat` (15/0), `career-critical`, `tripath-chokepoint`, `mappa-unica`, `europa-763`, `europa-765`,
  `europa-530`, `coppa-prestito-245` (tutti verde + rosso dove previsto).
- Non girati: gate 14/14 e `partita-vera` (non toccati motore né partita: solo il rollover di carriera), catena `ci:carriera` intera.

## Limiti dichiarati
- L'avviso si giudica alla **sorgente** (`__CPM_NOTIFQ223`). Sul banco, dopo il cambio di stagione, la coda dei toast aspetta le finestre
  d'apertura e a schermo non arriva nemmeno l'avviso di classifica di prima (braccio D): che il giocatore lo veda dopo aver chiuso le
  finestre non posso confermarlo da qui.
- Il salvataggio di prova e' in prestito: il primo cambio di stagione (giro a vuoto, non giudicato) riporta al club madre.

## Voci nuove
- Voce nuova: il riquadro «Qualificazioni europee» di fine stagione non elenca il vincitore della Coppa Nazionale che va in Coppa Europa
  (gia' notato dal giro 661).
- Voce nuova: la sonda `europa-763` (braccio B) chiama `startNewSeason` dall'oggetto `__CPM_CAREER` preso PRIMA della patch, la cui
  chiusura ha il giocatore vecchio: nel mio guardiano lo stesso schema faceva girare il rollover sul club di prima (misurato). Su `europa-763`
  non l'ho verificato.
- (Decisa da Antonio alle 23:25 e fatta in questo giro: la coppa della serie B vale la Coppa Europa.)

## File
`src/18-career-app.jsx` · `CARRIER-MANAGER-AV.html` (ricomposto) · `tests/visual/coppa-662.mjs` · `tests/visual/package.json` ·
`tests/visual/ci-runner.mjs` (riga src/18).
