# Rapporto giro 693 (PO-895) — retire-announce rosso su main

## Esito
Il gioco funziona: era la **sonda** a essere rimasta indietro sui testi del gioco. Riparata, ora è verde su main
con tutte le sue misure (A B C D F G H I), e ha un braccio rosso dello strumento.

## Causa misurata (main 5b8061b8, 7.999.265)
Prima della correzione `npm run retire-announce` → **exit 2, 5 guasti**: (A) card del ritiro assente, (C) manca
«Il giorno dell'addio», (H) tre battute del presidente non lette. Tre testi del gioco erano cambiati:
1. a settimana 1 il tasto che apre il wizard si chiama **«🏁 Avvia Stagione»** (`startSeason`, src/17), non più
   «Vivi la Settimana»: la sonda non apriva il wizard → (A). Aperto col tasto giusto, la card «L'ultima stagione?»
   c'è, l'annuncio persiste `retireAnnounced=5`.
2. il galà si salta con **«Salta il galà»** (con l'accento, src/16 r.4667, giro 551): la regex `/Salta il gala/`
   non lo trovava → la sonda restava sul galà → (C) e (H).
3. dopo il galà c'è il passo **«Vai al bilancio della stagione →»** (src/16 r.4634/4652/4665): aggiunto alla
   traversata (con «Prossimo premio», «Gli altri premi»). Dopo, «Il giorno dell'addio» c'è e porta al ritiro
   persistito; il presidente congeda chi ha annunciato e non chi è in carriera.

## Cosa cambia
- `tests/visual/retire-announce-test.mjs`: helper `avvia()` (cerca «Avvia Stagione», poi «Vivi la Settimana»
  a inizio testo — il tasto «Simula» porta il sottotitolo «prima vivi la settimana»; se non trova nulla è un
  guasto «sonda cieca»), regex del galà con l'accento, passo «Vai al bilancio». Interruttore **`CPM_NO_G693=1`**
  = i testi vecchi della sonda.
- `tests/visual/ci-runner.mjs`: `retire-announce` nella riga `src/18-|src/10-` della MAPPA (prima non aveva riga).

## Cosa NON cambia
Nessun file del gioco (src/, HTML), nessun GAME_VERSION, nessun docs/governo. Il rosso del gioco della misura (H)
resta `__CPM_NO445`.

## Controlli
- Verde: `npm run retire-announce` → ✅ PASS, exit 0 (A flag 5 · B nessuna card a 28 · C addio presente e ritiro
  persistito · D pool 6/0 · G e I mercato 0/7 · F 6/5/0 · H congedo sì all'annunciato, no in carriera, rosso NO445
  riprodotto). Tre verdi su tre passate durante la riparazione, l'ultima sulla versione finale della sonda.
- Rosso: `CPM_NO_G693=1 npm run retire-announce` → ❌ exit 2, 7 guasti (apertura cieca ×2, A, C, H ×3).
- `npm run mappa-unica` → verde col verde, rosso con la mappa vecchia.
- Guardiani carriera e catena completa: **non girati**, il gioco non è toccato (cambiano solo una sonda e la MAPPA).

## Note
- Durata misurata: ~95 s per un braccio. La riga in `docs/governo/DURATE-GUARDIANI.json` non l'ho scritta (governo).
- Ramo: `claude/project-thread-2nkqed` (il nome che questa sessione può spingere), non `sviluppo/giro693-…`.

## Voce nuova
Voce nuova: le sonde che navigano la carriera per testo dei tasti («Vivi la Settimana», «Salta il gala»)
diventano cieche a ogni rinomina; varrebbe un censimento delle altre sonde che cercano quei testi vecchi
(`grep -rln "Vivi la Settimana'\|Salta il gala/" tests/visual/*.mjs` trova altre 4 sonde oltre a questa, non verificate in questo giro).
