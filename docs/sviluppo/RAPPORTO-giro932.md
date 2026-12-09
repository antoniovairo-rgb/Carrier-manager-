# Rapporto del giro 932 · PO-1127 — la tua punizione già calciata dal motore si vede

**Richiesta:** la stessa scena di sola visione per la punizione dell'eroe già calciata dal motore, come per il rigore (giro 204) e come
il giro 926 ha fatto per la punizione del compagno. Ramo: `claude/project-thread-5urmol` (base `sviluppo/giro926-punizione-compagno`).
Interruttore rosso `window.__CPM_NO_G932`. Guardiano `npm run punizione-932`.

## Causa (lettura del codice, base 926)
- Ramo «già calciato» del giro 191 (src/15): quando la scena della tua punizione sta per aprirsi ma il motore l'ha già calciata, la scena
  non si apre (giusto: mai un secondo calcio). Per il **rigore** il giro 204 apre al suo posto la scena di sola visione; per la
  **punizione** non si apriva niente: restava solo la riga di cronaca.
- Il motore non ricordava DA DOVE era partito l'ultimo tiro (`_ultTiro191` aveva solo `to`): serviva il punto del fallo.

## Cosa cambia
- **src/14:** `_ultTiro191` porta anche `from` (posizione di chi ha calciato). Solo un dato in più, nessun sorteggio, nessun
  comportamento del motore cambiato.
- **src/15 (ramo «già calciato»):** se l'occasione era una punizione e l'ultimo tiro del motore è quella punizione (`freekick`), si apre
  la scena di sola visione del giro 926 (`vis926Da`: punto del fallo sempre fuori area via `fuoriArea343`, cronometro fermo ~5 s, nessuna
  scelta, nessun gol in più) con `eroe` = chi ha calciato nel motore. In alto «CALCIO DI PUNIZIONE», «⭐ <tuo nome> sul pallone…» e
  l'esito (anche «BARRIERA!»). Testimone `__CPM_PUN932M` (ogni punizione trovata già calciata: aperta sì/no e perché).
  `__CPM_VIS926_FORCE` (solo collaudo) prende un quinto argomento `eroe`.
- **src/12 (ramo `pun926`):** con `kick.eroe` il battitore è l'eroe (prima il ramo cercava sempre un compagno per cognome); dopo il
  calcio l'eroe resta dove ha calciato (il suo inseguimento del bersaglio logico lo porterebbe via); il corpo 3D dell'eroe suona la clip
  «kick» chiesta dalla scena (l'eroe non leggeva il canale `_mateFx` dei compagni). Misurato in prima stesura: la clip si vedeva solo
  nella PRIMA punizione della partita, poi era «già spesa» (chiave del gesto 7.396 uguale in gioco fluido): ora ogni punizione di sola
  visione è un'azione nuova (`|p932:<chiave>`). Il testimone `__CPM_PUN926` porta anche `kg`/`kgw` (clip e peso del battitore).
- **tests/visual:** `punizione-932.mjs` (guardiano, riga src/15 della MAPPA); `sonda-rigore-139.mjs` accetta `CPM_PIAZ=1` (premio
  punizioni) e `CPM_ROSSO932=1` e restituisce `pun932`.

## Cosa NON cambia
- Il motore: nessun sorteggio, nessun tiro in più. La punizione del compagno (giro 926) e il rigore (204/249): stessi rami; il battitore
  compagno si sceglie come prima. La tua punizione giocata in scena interattiva: invariata. Salvataggio: nessun campo. GAME_VERSION no.

## Esiti dei controlli (in sessione)
- `punizione-932` **(A) banco, GLB acceso, 412×915 — verde 4/4** (gol · parata · fuori · barriera): eroe battitore in tutti i campioni
  (36-46), a 0,54 u dal pallone al calcio, clip «kick» vista in 7-9 campioni, dopo il calcio fermo a 0,54 u dal punto, barriera
  8,7-8,8 u, arrivi gol [49,4; 0,35; -2,0] · parata [46,6; 0,22; 1,8] · fuori |z| 6,8 · barriera fermato a x 33,7; in pagina ⭐ col nome
  e l'esito uguale al motore. **Rosso** `__CPM_NO_G932`: battitore eroe 0/42-44 campioni, nessuna stella (torna il compagno).
- `punizione-932` **(B) gioco vero, ramo provocato** (3 partite s12 col premio «piaz», `__CPM_PROVA_GIACALCIATO204`, K=0): **NON
  ESERCITATO** — 0 punizioni dell'eroe trovate già calciate, 0 errori in pagina. Il guardiano lo dichiara e giudica su (A). Le tue
  punizioni con premio si aprono quasi sempre come scena extra subito (src/15, inserimento del giro 26/221), non dal percorso della scena
  programmata dove sta il ramo «già calciato»: non posso confermare quanto spesso il ramo si presenti nel gioco.
- `punizione-926` verde (banco 6/6 + 3 partite vere, rosso visto) · `difesa-343` verde e rosso visto · `test:logic` 51/51 ·
  `mappa-unica` verde · `build-src` + `check-src` ok.
- **Non girati qui:** gate (`validate-situations`), `partita-vera`, `piazzato-204`: li gira il trenino su GitHub Actions. Non posso
  confermare che siano verdi finché non girano.

## Aperto
- (B) non esercitato: se vuoi una prova nel gioco vero serve un modo per provocare il ramo sulle punizioni (oggi c'è solo per i rigori,
  via ponte del giro 191). Voce nuova: strumento di prova che porti la tua punizione sul percorso della scena programmata, per
  esercitare il ramo «già calciato» delle punizioni in partite vere.
- Foto: nessuna in questo giro (la scena è la stessa del 926 con te sul pallone; le misure sono sui corpi disegnati).
