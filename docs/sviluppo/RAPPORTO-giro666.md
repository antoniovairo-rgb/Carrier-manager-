# Giro 666 · PO-858 / PO-859 — Il vincitore della Coppa Nazionale fra le qualificate

Ramo `sviluppo/giro666-vincitore-coppa-riquadro`, creato da `sviluppo/giro662-coppa-nazionale-europa` (151b0514). GAME_VERSION non toccata.
⚠️ Il giro 662 **non** conteneva `sviluppo/giro661-posti-europei` (merge-base: 661 non antenato di 662): l'ho unito io (merge senza
conflitti, 05dcbbce), perche' il riquadro da correggere e' quello che il 661 ha riscritto. Quindi questo ramo porta 661 + 662 + 666.

## PO-858 — il riquadro «Qualificazioni europee» non elencava chi vince la Coppa Nazionale
**Misura (braccio rosso di `coppa-666`, = codice di prima):** schermata di fine stagione (`apriFine302`) a 412 px, in 6 casi su 6 il vincitore
della coppa non compariva: A Lega A 10° + coppa · B 7° (posto Conference) + coppa: restava in «Conference Cup» · C 18° retrocesso + coppa ·
D Lega B 10° + coppa: il riquadro mostrava solo «Movimenti di lega» · E 3° + coppa: nessun segno della coppa · F coppa vinta da un altro club
(FC Granata, 9°): nessuna riga. Eppure dal giro 662 il rollover lo manda in Coppa Europa (anche retrocesso o di serie B).

**Correzione (`src/16-scene-3d-cerimonie.jsx`, `SeasonEndScreen`, rosso `__CPM_NO_G666`):**
- Il vincitore e' l'eroe se `cup.champion`, altrimenti il tabellone vero (`cup.winnerId`, lo stesso che usa l'almanacco `fotoCoppe340`);
  vale solo se e' della stessa coppia di leghe del riquadro (lega o sua serie B/A).
- Nel gruppo «🟠 Europa Cup» c'e' una riga «🏆 <club> · Coppa Nazionale» (👈 se e' il tuo club), come fa il rollover: fuori dai posti, retrocesso o
  di serie B → riga in Europa; piazzamento da Conference → esce dalla Conference e va in Europa (la Conference resta vuota e sparisce, come nel
  rollover, che non ripesca l'8°); gia' in Champions/Europa → resta dov'e' con un 🏆 accanto al nome.
- In serie B il riquadro dei movimenti ha in testa «🌍 Qualificazioni Europee · 🟠 Europa Cup · 🏆 <club> · Coppa Nazionale» (prima, senza
  promosse, il riquadro non c'era proprio).

## PO-859 — la sonda `europa-763` fa il cambio di stagione sul club vecchio?
**Misura** (copia strumentata della sonda, snapshot prima e dopo `startNewSeason`):
- La chiusura **e' fresca**: prima del cambio `snapshot()` dice FC Alanya, classifica anatolica col posto giusto (gal,ala,… / gal,fenk,ala,…),
  settimana 38; l'archivio della stagione chiusa scrive Liga Anatolica, FC Alanya, posto 2/3/4/5. Il sospetto del giro 662 su questa sonda
  non si conferma: qui il `__CPM_CAREER` si rilegge dopo la patch e 400 ms.
- **Ma il primo caso era su un altro club:** il salvataggio di prova (`save-c177-s5w20`) e' in PRESTITO fino alla stagione 6. Nel caso «2ª →
  Champions» il cambio di stagione chiudeva il prestito e l'eroe finiva al club madre **FC Oostzijde (Liga Oranje)**, con la Champions
  calcolata dal 2° posto dell'Alanya. La sonda lo dava verde senza accorgersene. I casi 3ª/4ª/5ª erano gia' sull'Alanya (il prestito era chiuso).

**Correzione (`tests/visual/europa-763.mjs`):** `metti()` toglie il prestito (`loan:null`) e il braccio B pretende FC Alanya dopo il cambio,
altrimenti «non giudicato». Terzo braccio nello script npm: `CPM_PRESTITO666=1` = sonda di prima, deve uscire rossa
(misurato: «2ª: dopo il cambio di stagione il club e' exc (Liga Oranje), non FC Alanya — non giudicato»).

## Cosa NON cambia
Il rollover (src/18) e le regole di qualificazione: nessuna riga di logica di carriera toccata. Legenda della classifica, gruppi Champions/Europa/
Conference da classifica (giro 661), schermata Primavera (niente coppe), salvataggio (nessun campo nuovo). Nessun club CPU viene mandato davvero in
Europa: il riquadro dice la regola, come gia' fa per i posti di classifica dei club CPU.

## Misure
- `npm run coppa-666` (nuovo, riga `src/16` della MAPPA): **verde** A B C D F con la riga in Europa Cup (👈 dove e' il tuo club), B senza
  Conference, E 🏆 in Champions senza riga, G nessuna riga · **rosso** `__CPM_NO_G666`: A B C D F senza riga (E rosso anche lui: niente 🏆), G giusto.
- `npm run europa-763`: verde · rosso `__CPM_NO_G763` · terzo braccio `CPM_PRESTITO666=1` rosso come atteso (35 s in tutto).
- Verdi: `test:logic`, `save-compat` (15/0), `career-critical`, `tripath-chokepoint`, `design-system`, `griglia-mobile` (14 schermate × 5
  larghezze; le foto rigenerate in docs/collaudo-grafico non le ho committate), `mappa-unica`, `europa-661`, `coppa-662`, `europa-765`, `europa-530`.
- Non girati: gate 14/14 e `partita-vera` (non toccati motore ne' partita), `ci:carriera` intera.
- Foto 412 px (deviceScaleFactor 2) prima/dopo: `docs/sviluppo/giro666/666-{A,B,C,D}-prima-dopo.png` (solo nomi di club, nessun nome di giocatore).

## Limiti dichiarati
- Il caso «coppa vinta da un club CPU di serie B» non ha un braccio nel guardiano (c'e' il CPU di Lega A, F, e l'eroe in Lega B, D): stesso codice, ma non
  posso confermarlo con una misura.
- Se il vincitore CPU e' in posto Conference, il riquadro lo porta in Europa per coerenza con la regola, ma il gioco non simula l'Europa dei club CPU.

## Voci nuove
- Voce nuova: al rientro dal prestito la qualificazione europea si calcola sul posto del club del prestito e viaggia col giocatore al club madre
  (misurato: Alanya 2ª in Liga Anatolica → rientro a FC Oostzijde, Liga Oranje, in Coppa dei Campioni con 6 gare UCL). Da decidere se e' voluto.
- Voce nuova: `coppa-662` ha lo stesso salvataggio in prestito e un «giro a vuoto» iniziale per smaltirlo; si potrebbe togliere con `loan:null`.

## File
`src/16-scene-3d-cerimonie.jsx` · `CARRIER-MANAGER-AV.html` (ricomposto) · `tests/visual/coppa-666.mjs` · `tests/visual/europa-763.mjs` ·
`tests/visual/package.json` · `tests/visual/ci-runner.mjs` (riga src/16) · `docs/sviluppo/giro666/` · piu' l'unione del giro 661.
