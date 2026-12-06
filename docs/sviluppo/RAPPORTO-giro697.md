# Giro 697 (PO-900) — base del trenino oltre i commit di governo dopo il rilascio

Antonio, ecco cosa ho trovato e cosa ho cambiato.

## Causa misurata
- Il braccio «D scelta» di `npm run trenino-317` partiva da un'ipotesi scritta nello scenario: «ultimo rilascio = main = HEAD del banco».
  Ma la base vera la calcola `ultimoRilascio()` (giro 546): `ULTIMO-RILASCIO.json` dice 7.999.265, nessun tag v* la porta, quindi la
  base e' l'ultimo commit di main «7.999.265: …» = `01502051` (governo del rilascio). La punta di main era invece `5b8061b8`
  («Treno grande: rilasci BLOCCATI», il bot che scrive `docs/governo/BLOCCO-RILASCI.json`).
- Riprodotto su main con la storia intera: `D scelta: toccati CARRIER-MANAGER-AV.html, docs/governo/BLOCCO-RILASCI.json, src/16…,
  base … (01502051)` → rosso (antenato `01502051` ≠ HEAD, e un file di governo fra i toccati).
- ⚠️ Col clone corto (shallow, come nei thread) il rosso NON si vede: la storia non contiene il commit «7.999.265:», il calcolo ripiega
  sulla punta di main e D passa. Per riprodurre serve `git fetch --unshallow`.
- Quindi: la base del RILASCIO era giusta; il difetto era doppio. (1) La sonda dava per scontato che la punta di main fosse il rilascio
  (rossa anche su ogni ramo di sviluppo con commit propri). (2) Il diff del vagone partiva dal commit del rilascio, quindi i commit di soli
  `docs/governo` arrivati dopo (backlog, BLOCCO-RILASCI, TRENO-NOTTE) finivano nei «toccati» di ogni lavoro/<n> nato dalla punta.
  Effetto sui guardiani scelti: nessuno (docs/ e' neutro nella regola), ma base e toccati dichiarati erano falsi.

## Cosa cambia
- `tools/trenino-317.mjs`: `sceltaDaGit` (solo quando la base e' calcolata, mai con `--base` o in modo prova) fa avanzare la base
  lungo main `--first-parent` sui commit che toccano SOLO `docs/governo/`; si ferma al primo commit che tocca altro (codice su main non
  rilasciato resta nel vagone) o che non dice i suoi file. Funzione pura `avanzaGoverno697`. `ultimoRilascio()` NON cambia.
  Rosso: `CPM_NO_G697=1` = base al commit del rilascio (come prima).
- `tests/visual/trenino-317.mjs`: lo scenario D porta il SUO rilascio (commit finto «V: rilascio finto», V letta dal file del banco) →
  commit di soli docs/governo (interruttore + blocco) → lavoro/317 nasce dalla punta di main. Nuovo braccio rosso nello scenario
  («commit di governo dopo il rilascio» con `CPM_NO_G697=1`: antenato = rilascio, file di governo fra i toccati) + controllo puro.

## Cosa NON cambia
- Nessun tag v*, nessun tocco a GAME_VERSION, main, docs/governo, ROSSI-DICHIARATI, src/.
- La regola dei file neutri e la scelta dei guardiani; `rilascio-vagone-312` ricalcola con la stessa funzione, quindi trenino e rilascio
  restano d'accordo (l'antenato comune non cambia se un commit di governo arriva su main fra il trenino e il rilascio).

## Esiti
- Sul repository vero (storia intera): base ora `01502051 + 1 commit di soli docs/governo (fino a 5b8061b8)`, 0 toccati su main.
- `trenino-317`: verde (anche su questo ramo di sviluppo, punta ≠ main); `CPM_NO_G697=1`: rosso, 1 controllo («D scelta», con i file di governo).
- Verdi: `rilasci-546`, `rilascio-312`, `mappa-unica`, `giro-671`, `deploy-326`, `treno-330`, `notte-333`, `via-poc-338`, `notte-359`,
  `notte-519`, `treno-tempo-358`, `privacy-542`, `test:logic` (privacy-542 e test:logic erano rossi solo per `node_modules` mancanti;
  verdi dopo `npm install`).
- NON girati (sentinelle del trenino, non toccate da un cambio a un attrezzo del treno): partita-vera, career-critical, save-compat, replay,
  design-system, griglia-mobile, render-3d-023 e le altre della scelta.
- Nessuna riga nuova nella MAPPA: il guardiano `trenino-317` esiste gia' e copre i due file.

## Resta aperto
- Voce nuova: la sonda D dipende ancora dal file `ULTIMO-RILASCIO.json` del banco per la versione (V); se il file manca, D e' rosso
  dichiarato. Non posso confermare come si comporta su un banco senza quel file (non misurato).
- Voce nuova: i commit di governo fuori da `docs/governo/` (es. solo `docs/collaudo-po/` o `*.md`) NON fanno avanzare la base: scelta
  prudente, se serve allargarla e' una decisione tua.
