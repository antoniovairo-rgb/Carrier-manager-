# Rapporto del giro «punizioni guadagnate» (numero di giro e PO li assegna il treno)

**Voce nuova:** «anche calciare le punizioni deve essere guadagnato come per i rigori ed in rosa deve essere chiaro chi è il tiratore» (Antonio, 08/12 11:17 ora di Roma).

Interruttore rosso provvisorio: `window.__CPM_NO_GPUN` (il treno può rinominarlo col numero del giro). Guardiano: `npm run punizioni-pun`.

## Causa misurata (main, 7.999.273)
- **Rigori:** dal giro 249/257 senza il premio del patto «il rigorista sei tu» il rigore lo batte un compagno (il rigorista della Rosa, «R»); l'eroe solo col premio, in Nazionale e nel provino.
- **Punizioni:** nessuna regola gemella. Nella partita vissuta ogni punizione **tirabile dal limite** (avanzamento ≥ 78, entro 18 dal centro) era dell'eroe sempre, premio o no (`_H27`, 7.999.27, src/14). Le altre vicino all'area le batteva il più vicino. Il premio «i piazzati li batti tu» (giro 238) contava solo sulle punizioni non tirabili.
- Misura sul motore vero (20 partite, punizioni della squadra vicino all'area, braccio rosso = main): **18 scene di punizione dell'eroe senza alcun premio**; battitori sparsi (eroe 13, Ricci 20, Moretti 23, Galli 10, Costa 4, Fontana 7 su 77).
- Nella Rosa c'era solo la «R» del rigorista; nessun segno per le punizioni.

## Cosa cambia
- **src/14** `punizionista(player,context,xi)` (gemella di `rigorista257`): Nazionale, Coppa delle Nazioni, Europeo/Mondiale, provino → l'eroe; club col premio «piaz» del patto → l'eroe; altrimenti il compagno titolare (non portiere, preferito un non-difensore) con l'attitudine alle punizioni più alta, fissa e ricavata dal nome (seme diverso da quello del dischetto). Nessun campo nel salvataggio.
- **Motore:** se il punizionista è un compagno, le punizioni della squadra dell'eroe vicino all'area (avanzamento ≥ 70, la stessa zona del premio «piaz») le batte lui: è scelto già in `fermoSet` (così ha il tempo di arrivare sul punto, 7.938) e in `tickFermo` prende il posto di `_H27`. Se è fuori dal campo (espulso o sostituito) le batte il compagno in campo con l'attitudine più alta. Nessun sorteggio in più. Gli avversari non cambiano.
- **src/15:** il live passa al motore `cfg.eroe.pun` (stessa forma di `rig257`).
- **Rosa (src/18 + src/11):** pallino oro «PU» accanto al nome del punizionista (come la «R»; «P» da sola è già il reparto portieri), e in testa alla Rosa un riquadro **«Tiratori»**: «R Rigori — nome» e «PU Punizioni — nome» («Tu» se sei tu), con la riga «Per calciarli tu, guadagnatelo con un patto col mister.» finché non li hai entrambi.

## Cosa NON cambia
- Rigori: regola del 257 intatta. Angoli: invariati. Simulazione rapida (senza brainLive) invariata salvo il battitore vicino all'area.
- Formazioni prima della partita: nessun segno (decisione PO 17/11 del giro 262 sulla «R», mantenuta anche per «PU»).
- Non c'è una scena di «sola visione» per la punizione del compagno (come quella del giro 204 per il rigore): la punizione del compagno si gioca nel motore e nella cronaca. Se la vuoi, è un lavoro a parte.

## Esiti dei controlli (in sessione)
- `punizioni-pun` **verde e rosso**: Rosa a 360 px «PU» sul designato, riquadro coerente con «R»/«PU», nessuno scorrimento; col premio «PU» sull'eroe e «Punizioni: Tu»; rosso nessuna «PU». Regola dei contesti verde, rosso null. Motore: punizionista Galli → **79/79** battute vicino all'area, **0** scene dell'eroe; Nazionale **18** scene dell'eroe; rosso **18** scene dell'eroe senza premio.
- Numero di punizioni vicino all'area quasi uguale: 79 (verde) contro 77 (rosso) su 20 partite.
- `rigorista-257` verde (la prima corsa era rossa: contava la «R» del riquadro Tiratori come seconda «R»; il riquadro ora usa un altro `data-cpm`, rifatto verde).
- `patto-238` verde · `test:logic` verde · `design-system` verde · `save-compat` verde · `mappa-unica` verde.
- **Non girati qui** (catena completa del motore, pesante): li gira il trenino su GitHub Actions. Guardiani a rischio da guardare: quelli che contano scene di punizione dell'eroe in partite vere di club senza premio (es. `scene-221`, `setpiece-celebration-test`, `piazzati-catalogo-test`). Non posso confermare che restino verdi senza quella corsa.

## Foto
`docs/sviluppo/foto-punizioni/rosa-prima-dopo-premio.jpg`: a sinistra main (solo «R»), al centro dopo (riquadro Tiratori + «PU» su Reece Wood), a destra col premio «piaz» (Punizioni: Tu). Nomi della rosa generati dal gioco, eroe di prova «Guardiano Home».

## Aperto
- Rinominare interruttore e guardiano col numero di giro.
- Se vuoi vedere in scena la punizione battuta dal compagno (come il rigore del compagno), serve un giro dedicato.
