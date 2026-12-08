# Giro 805 (PO-1052): il bersaglio della costruzione col seme della scena

**Esito: anche la costruzione (`build`) ora prende lato e profondità del bersaglio dal seme della scena. La stessa scena giocata due volte manda il pallone nello stesso punto (3 scene su 3, sia con esito riuscito sia fallito). Col sorteggio di prima cambiava ogni volta (3 su 3 diverse).**

Ramo `sviluppo/giro805-build-seme` = `sviluppo/giro802-lati-piazzati-seme` (giri 791, 795, 798, 801, 802) + main (7.999.277).

## Causa misurata
Nel ramo `!t||t==="build"` del dispatcher degli archi (src/12) tre punti usavano ancora il sorteggio non seminato:
- costruzione-gol: profondità `Math.random()*3` e lato `_rz*6`;
- consegna all'eroe smarcato (7.311/7.467): jitter laterale `_rz*1.5`;
- appoggio corto (3DV-14): lato `_rz*12`.

Braccio rosso del guardiano (il codice di prima), due corse sulla stessa pagina pulita, stesso esito forzato: 3/3 diverse (gi140/0 bersaglio z 11,43 contro 8,71; gi60/2 z 15,06 contro 4,40; gi118/2 z 0,50 contro 0,55).

## Cosa cambia
- `src/12-three-match-view.jsx`: lo stesso generatore `_r801`/`_rz801` dei giri 801-802 vale anche per la costruzione, col sale `|build|lato805`. I tre punti sopra usano `_r801()`/`_rz801`. Rosso `__CPM_NO_G805` = il sorteggio di prima.
- Testimone solo banco `__CPM_TIRO801` esteso alla costruzione, e ora porta anche `ob` (scena senza palla) e `rw` (premio).
- Guardiano `npm run tiro-801`: braccio «costruzione» (gi118/2, gi140/0, gi60/2), `CPM_FAM=costruzione` per girarlo da solo, `CPM_B805=g:a,...` per cambiare campione; `CPM_ROSSO=1` accende anche `__CPM_NO_G805`. Il guardiano ha già la sua riga nella MAPPA (src/12-13).

## Cosa NON cambia
- La riga `const _rz=(Math.random()-.5)` resta (marcatore dell'estrattore di data-coherence); nel modello analitico il generatore torna Math.random.
- Tiro, testa, rigore, punizione, cross, contrasto, dribbling: stessi sali, stessi punti (guardiano intero verde).
- Il bersaglio della consegna allo smarcato resta la posizione dell'eroe (7.467): cambia solo il jitter di ±1,5 u.

## Limiti dichiarati
- Sul banco solo l'appoggio corto arma l'arco di costruzione. La costruzione-gol diventa «chance» prima del 3D (src/15, 7.8.10) e le due scene senza palla del catalogo (gi37, gi158) non armano l'arco di costruzione: quei due rami sono seminati ma il guardiano non li vede. Non posso confermarli con una misura.
- Nella costruzione la qualità del motore è vuota (`q null`): il seme viene da chiave della scena + etichetta dell'azione.

## Controlli
- `tiro-801` intero, esito «success»: tiri 8/8, rigore 2/2, punizione 4/4, cross 4/4, contrasto 2/2, dribbling 2/2, costruzione 3/3 identici.
- `tiro-801` costruzione, esito «fail»: 3/3 identici (intercettato/contrastato).
- `tiro-801` costruzione rosso (`CPM_ROSSO=1`): 0/3 uguali, prova del rosso riuscita.
- `situations-3d-validation`: guards ALL OK, coerenza FAIL 0; il conteggio combo «FAIL: 6» è identico sul ramo del giro 802 (preesistente).
- `mappa-unica` verde · `check-src` verde, build ricomposta.
- Non girati qui: gate completo e catena completa (ho toccato src/12, va la completa). Li lascio al trenino su GitHub Actions.

## Resta aperto
- Voce nuova: in gi126/0 (testa «header_flick», sponda verso il compagno) il bersaglio cambia fra due corse sulla stessa scena (4,51,−6,94 contro 3,02,−2,94) anche col seme: dipende da dove sta il compagno, non dal lato seminato. Visto durante la ricerca delle scene, non indagato.
- Non posso confermare l'effetto in partita vera: il guardiano forza le scene sul banco.
