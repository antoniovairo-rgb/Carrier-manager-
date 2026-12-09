# Giro 923 · PO-636 — Avviso di aggiornamento

Richiesta di Antonio: «Sì, metti in coda l'avviso di aggiornamento». Quando online c'è una versione più nuova di quella caricata, il gioco mostra «È disponibile la 7.999.xxx — Aggiorna»: un tocco ricarica la pagina, il salvataggio non si perde, mai durante una partita.

## Cosa cambia
- **`version.json`**: `tools/build-dist.mjs --web` scrive `{"versione":"<GAME_VERSION del sorgente>"}` in `dist-web/` (nessun secondo posto da tenere allineato). `deploy-pages.yml` lo copia in `_site/` e lo pretende fra i file obbligatori. Lo store (build senza `--web`) non lo produce: si aggiorna da Play.
- **Avviso** (`AvvisoAggiornamento923`, src/19, montato in `wrap`): rilegge `./version.json?t=<ora>` con `cache:'no-store'` 8 s dopo l'avvio, ogni 10 minuti e quando la scheda torna in primo piano. Se la versione online è più nuova (confronto numerico a segmenti) mostra una striscia in alto (token `TINTE`/`SP`/`RAD`/`FS`, tasti da 44 px, `✕` = «non ora»). Il tocco su «Aggiorna» chiede al service worker di aggiornarsi e ricarica (fallback a 1,5 s).
- **Mai in partita**: `LiveMatch` alza `window.__CPM_IN_PARTITA923` da montata (src/15); l'avviso è nascosto finché è alta e compare a partita chiusa.
- **Service worker** (`sw.js`): `version.json` non passa dal SW (né risposta né copia in cache). Senza rete la pagina non sa la versione online e non mostra nulla, mai una versione vecchia creduta nuova.
- Niente avviso sotto `?cpmtest=1` (non sporca le sonde che contano le richieste) né nello store; con versione online illeggibile/404/offline nessun avviso e nessun errore.

## Cosa NON cambia
GAME_VERSION, salvataggio (nessun bump SAVE), altri file del sito, `docs/governo`, tag.

## Guardiano
`npm run avviso-923` (riga nella MAPPA di ci-runner.mjs; rosso `__CPM_NO_G923`, prova del rosso `CPM_PROVA_ROSSO=1`).
Verde su `dist-web` servito come il sito, 412×915, avviso presente con versione più nuova (testo con la versione, tasto 84×44, dentro i 412 px) · assente con versione uguale, più vecchia, 404, non-JSON, versione «strana» (0 errori di pagina) · richiesta con marca di tempo e `Cache-Control: no-cache` · nascosto con `__CPM_IN_PARTITA923` alto, compare a partita chiusa · tocco → pagina ricaricata e `cpm-v3` identico (114.912 byte) · controlli statici (flag in LiveMatch, deploy, sw.js). Rosso: con l'interruttore l'avviso non compare e il guardiano lo vede.

## Esiti (catena grafica, locale)
avviso-923 verde+rosso · web-237 verde+rosso (menu 436 ms) · deploy-326 verde · sw-cache-120 verde+rosso · design-system verde · mappa-unica verde · test:logic 51/51 · save-compat 15/15 · griglia-mobile uscita 0 (14 schermate × 5 larghezze, nessun file di collaudo committato). build-src/check-src IDENTICO.
**Non girato qui:** `career-critical` (catena lunga, lasciata al trenino su GitHub Actions) e il trenino stesso (non avviato da questo giro).

## Da guardare sul telefono (non posso confermarlo dal banco)
Foto 412×915 dal banco: striscia sotto la barra di stato, sopra la home. Il comportamento reale con un sito già pubblicato (vecchia scheda aperta + nuovo deploy) si vede solo dopo il primo rilascio con `version.json`: **la prima versione che contiene questo avviso non avvisa nessuno già aperto su una versione precedente** (le vecchie pagine non hanno il codice). Vale dalla successiva.

## Strada prudente scelta sui dubbi
- Controllo ogni 10 min e al ritorno in primo piano (non a ogni schermata): leggero per rete e batteria.
- «Non ora» nasconde l'avviso fino al prossimo caricamento.
- Se in partita, l'avviso aspetta (non si accoda un popup sopra la scena).

Voce nuova: «Avviso di aggiornamento online (PO-636)» — da aggiungere alla roadmap/registro dal treno al rilascio.
