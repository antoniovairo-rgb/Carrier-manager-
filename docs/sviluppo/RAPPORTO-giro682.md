# RAPPORTO giro 682 — PO-879: scivolate-381 deve guardare davvero la scivolata dell'eroe

Ramo `sviluppo/giro682-scivolata-eroe-381`, creato dal ramo del giro 679 (`sviluppo/giro679-ok-success-sonde`, un commit sopra main
f0fd7d21), perché la correzione «ok» → «success» delle sonde serve qui. GAME_VERSION, main e docs/governo non toccati.

## Causa (misurata)
Sonda nuova `tests/visual/misura-682.mjs` (gesto dell'eroe per scena, testimone `__CPM_GST`, corpi accesi):
- **gi18 e gi19 non sono scene difensive**: sono «Dribbling! Terzino sul lato sinistro/destro». L'eroe dribbla e passa (`dribble`,
  `finta575~m`, `pass`), non scivola mai, con nessun esito. Sull'esito fallito scivola l'avversario.
- Nelle scene difensive vere (gi31 «sfida in scivolata», gi168 «Ultimo uomo») l'eroe scivola, ma con le varianti
  `mx-soccer-tackle-3` (gi31) e `mx-soccer-tackle-2` (gi168): il sorteggio dell'intervento `tackle` dell'eroe è fra
  `slide-tackle` + le tre `mx-soccer-tackle*` (3 volte su 4 una variante).
- La parte (S) del guardiano contava solo le righe con clip `tackle`/`slide-tackle`: **le scivolate dell'eroe c'erano nel testimone
  ma venivano scartate per nome**. Da qui «eroe 0» in ogni corsa.

Forzando l'eroe su ogni clip del suo sorteggio (hook di sonda già esistente `__CPM_VAR23_FORZA`, gi31 riuscita + gi168 fallita),
punto più basso del corpo dell'eroe a metà clip, prima della riparazione:

| clip dell'eroe | mediana | p90 | massimo |
|---|---|---|---|
| slide-tackle | −0,070 u | −0,055 | −0,053 |
| mx-soccer-tackle | −0,022 u | **0,351** | **0,362** |
| mx-soccer-tackle-2 | −0,038 u | −0,011 | −0,001 |
| mx-soccer-tackle-3 | 0,012 u | **0,126** | **0,33** |

Quindi c'era un difetto vero, che il guardiano non poteva vedere: con `mx-soccer-tackle` (e in parte `-3`) **l'eroe scivola a
mezz'aria per un tratto della clip**. Il giro 381 aveva lasciato fuori le varianti guardando solo la mediana del profilo (0,034-0,079
altezze-corpo); il profilo delle clip (`misura-381.mjs`) dà però un massimo di 0,282 e 0,561 altezze-corpo.

## Cosa cambia
- `src/12-three-match-view.jsx` (dentro `_mkGestures`, ciclo delle varianti `_VAR23`): le tre varianti di `tackle` passano dalla
  stessa riparazione del 381 (`_aTerra381`: una volta per clip, al caricamento, il bacino scende solo di quanto il punto più basso del
  corpo intero sta sopra la suola della posa ferma), con lo stesso aggiornamento degli interpolanti. Rosso `__CPM_NO_G682`.
  HTML ricomposto (`build-src` + `check-src`).
- `tests/visual/misura-381-scene.mjs`: opzione `piano` = `[[scena, esito, clip], …]` per imporre la clip dell'intervento a ogni giro.
- `tests/visual/scivolate-381.mjs`: **parte E «l'eroe in scivolata»**. L'eroe è forzato su `slide-tackle`, `mx-soccer-tackle`,
  `-2`, `-3` in gi31 riuscita e gi168 fallita; si misurano solo le righe dell'eroe a metà clip.
  - VERDE: ogni clip almeno 6 righe, p90 ≤ 0,10 u.
  - ROSSO (`__CPM_NO_G381A` + `__CPM_NO_G682`): `slide-tackle` mediana ≥ 0,35 u e `mx-soccer-tackle` p90 ≥ 0,25 u.
  - Meno di 6 righe su una clip = non giudicato = rosso.
- `tests/visual/ci-runner.mjs`: commento della riga di scivolate-381 nella MAPPA (la riga c'era già, src/12-13).
- `tests/visual/misura-682.mjs`: sonda (stampa, non giudica).

## Cosa NON cambia
Le parti A, S, F del guardiano e le loro soglie; la scelta della clip dell'intervento (il sorteggio resta quello); le clip
`tackle`/`slide-tackle` (già riparate dal 381); nessun altro guardiano toccato.

## Esiti dei controlli (sessione cloud, CPM_CHROME=/opt/pw-browsers/chromium)
| controllo | esito |
|---|---|
| scivolate-381 verde | ✓ E: slide-tackle p90 −0,072 · mx-soccer-tackle 0,029 · -2 −0,030 · -3 0,003 (20-30 righe per clip); S 33 righe p90 −0,087; F 0 corpi |
| scivolate-381 rosso | ✓ E: slide-tackle mediana 0,686 · mx-soccer-tackle p90 0,346; S mediana 0,756; F 22 corpi oltre 1,5 s |
| deviazione-628 | ✓ verde + rosso |
| interventi-650 | ✓ verde + rosso |
| piede-598 | 1ª corsa ✗ «giro 626 non giudicato: 2 archi del taglio (servono 3)», gli altri sei bracci ✓; 2ª corsa del verde ✓ (mediana 0,24 u, scarti 626: 0,23 0,30 0,23) |
| piede-598 verde senza la riparazione (`__CPM_NO_G682`, per confronto) | ✓ mediana 0,19 u, scarti 626: 0,27 0,00 0,18 |
| mappa-unica | ✓ |
| giro con le sentinelle (`ci-runner.mjs giro scivolate-381`) | ✓ 18/18 verdi su 7.999.263 (scivolate-381 1081 s, partita-vera, career-critical, save-compat, replay, gk-dive-sync, griglia-mobile, …) |

Nota onesta su piede-598: con la riparazione la distanza piede-pallone delle scivolate sale di circa 0,05 u in mediana (0,19 → 0,24,
una corsa per braccio) e lo scarto massimo del 626 è arrivato a 0,30 (soglia 0,3). Sotto soglia, ma col margine ridotto: non posso
dire da due corse se è la riparazione o la varianza della pagina.

## Resta aperto
- Durata: scivolate-381 ora fa tre giri di scene per braccio (~9 min a braccio in locale, i due bracci in parallelo).
- Dopo la riparazione i corpi in scivolata stanno fino a 0,06-0,09 u SOTTO il prato in mediana (anche `slide-tackle`, già col 381):
  il criterio del 381 abbassa solo e non tiene conto dello spessore del fianco. Non misurato a occhio.
- Voce nuova: scivolate-381 parte S — gi18/gi19 (dribbling) con esito riuscito danno sempre 0 righe; si potrebbero togliere dalle
  scene della parte S e accorciare il guardiano di ~1 minuto a braccio.
- Voce nuova: piede-598 — il braccio verde del giro 626 a volte vede solo 2 archi del taglio su 3 (non giudicato) e lo scarto massimo
  è arrivato a 0,30 su soglia 0,3: da misurare su più corse.
