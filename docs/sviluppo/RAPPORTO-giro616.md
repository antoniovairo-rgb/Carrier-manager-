# Rapporto giro 616 — PO-674 «La cornice dell'agente è sballata» (ripresa del giro 408)

Ramo `sviluppo/giro616-cornice-ritratti`, creato da main (7.999.253). Lavoro di partenza: il commit 59bef60 del ramo
`sviluppo/giro408-cornice-agente` (base 7.999.216), mai arrivato su main. Nota: quel ramo **ha** un rapporto
(`docs/sviluppo/RAPPORTO-giro408.md`, portato qui com'era); il giro 611 lo dava per mancante. Tutto è stato rimisurato da capo.
GAME_VERSION, main e docs/governo non toccati. Solo grafica: catena grafica.

## Misura prima (main 7.999.253, guardiano `cornice-408` con `CPM_MISURA=1`, salvataggio S12, pagina nuova per schermata)

| Dove | Riquadro | 412 e 1280: bordi · foto copre |
|---|---|---|
| «Il confronto» (procuratore) | 58×82 | **2** (filo del riquadro + fondo della figurina 11,2 px) · **72,7%** |
| «Il primo incontro» (procuratore) | 58×82 | **2** (filo + fondo 11,2 px) · **72,7%** |
| Scheda Agente (procuratore) | 38×54 | **2** (filo + fondo 1,7 px) · **85,5%** |

Il difetto della foto del PO c'è ancora su main. Home, Ufficio e Profilo non mostrano ritratti senza testo (0 misurati).

## Cosa è cambiato su main dopo il giro 408, e come l'ho accordato

Il giro 531 (PO-728, 01/12 «Contorno della figurina non si vede bene») ha reso **scuro** (`TH.cardBorder`, 1,5 px) il filo fra la
cornice grigia e il ritratto bianco, perché grigio su bianco non si leggeva. Il 408 disegnava il filo unico nel grigio della cornice
(`c1`), cioè proprio il grigio-su-bianco bocciato da PO-728 (1,23:1 sul fondo della foto). Ripreso così com'era avrebbe riportato il
difetto di PO-728. Quindi il filo unico del ritratto segue la regola del 531: cornice chiara → filo `TH.cardBorder` 1,5 px; cornice
scura → filo nella sua tinta. Col rosso `__CPM_NO_G531` torna il filo bianco (il braccio rosso del 531 continua a cadere).

## Correzione (src/01, `FigurinaKorward23`, un punto solo)
Quando la figurina non ha righe di testo è un ritratto: un solo contenitore col raggio della scala, foto `cover` a tutto riquadro
(volto al 28% dall'alto come prima), un solo filo `inset` sopra la foto con lo stesso raggio. Le figurine con testo (eroe nella home,
carte grandi) restano la carta da album. Rosso `window.__CPM_NO_G408` = com'era. `CARRIER-MANAGER-AV.html` ricomposto.

## Misura dopo

| Dove | 412 e 1280: bordi · foto copre · raggio cornice/foto |
|---|---|
| «Il confronto» | 1 · **100%** · 6/6 |
| «Il primo incontro» | 1 · **100%** · 6/6 |
| Scheda Agente | 1 · **100%** · 6/6 |

Filo del ritratto (da `confronto-531`): rgb(38,42,51) 1,5 px, **14,37:1** sul bianco del ritratto; ritratto/pannello **16,68:1**.
Il rosso `__CPM_NO_G408` torna esattamente ai numeri «prima» su tutte e tre, a 412 e 1280.

Foto (banco, 412, ritagliate sul solo ritratto, ingrandite): `docs/sviluppo/giro616/616-confronto-prima-dopo.png`,
`docs/sviluppo/giro616/616-agente-prima-dopo.png`. Le foto `408-*` del vecchio ramo (base 216) non sono portate.

## Modifica a un altro guardiano (`confronto-531`), dichiarata
Il controllo C del 531 leggeva il filo sul genitore dell'immagine e la «cornice» dal fondo sfumato della figurina: col ritratto a
cornice sola quel genitore è la figurina stessa (che ha solo l'ombra) e il fondo sfumato non esiste più. Per i ritratti con
`data-cpm-cornice408` ora legge il filo dallo strato `data-cpm-filo408` e, al posto di «filo/cornice», misura «ritratto bianco /
fondo del pannello» (il bordo che l'occhio legge, ora che non c'è una seconda zona chiara attorno). **Soglie invariate** (>= 3:1,
>= 1,5 px, alfa >= 0,95); le figurine con testo si misurano come prima. Il rosso del 531 cade ancora sul filo (bianco 1:1).

## Esiti
- `cornice-408` verde + rosso ✅ (6 ritratti in 6 schermate a 412 e 1280)
- `confronto-531` verde + rosso ✅
- `procuratore-253` ✅
- `griglia-mobile` ✅ (14 schermate × 5 larghezze; foto rigenerate in `docs/collaudo-grafico/g0` non committate)
- `design-system` ✅ · `career-critical` ✅ · `test:logic` ✅ · `save-compat` 15/15 ✅ · `mappa-unica` ✅
- `build-src` + `check-src` ✅
Non girati: catena completa e 17 sentinelle (modifica di sola grafica, come da CLAUDE.md).

## File toccati
`src/01-bootstrap-tema-avatar.jsx`, `CARRIER-MANAGER-AV.html` (ricomposto), `tests/visual/cornice-408.mjs` (dal 408),
`tests/visual/confronto-531.mjs` (lettura del ritratto a cornice sola), `tests/visual/package.json` (script `cornice-408`),
`tests/visual/ci-runner.mjs` (`cornice-408` nella riga esistente `src/0[0-8]-`), `docs/sviluppo/RAPPORTO-giro408.md` (storico),
`docs/sviluppo/RAPPORTO-giro616.md`, `docs/sviluppo/giro616/*.png`.

## Cosa resta aperto
- La regola vale per ogni ritratto senza testo (procuratore, staff, giornalisti, dirigenti, miniature): misurati solo i tre del
  procuratore, gli unici che il salvataggio di prova mostra. Gli altri non posso confermarli con una misura.
- Scelta mia (dubbio per il PO): filo scuro invece del grigio chiaro di PO-208, per non tornare al difetto di PO-728. Sul pannello
  scuro il ritratto si stacca per il suo fondo bianco; se il PO vuole un filo grigio visibile attorno, va scelto fra i due difetti.
- Telefono: misure e foto sono del banco; la resa sul dispositivo va vista al collaudo.
