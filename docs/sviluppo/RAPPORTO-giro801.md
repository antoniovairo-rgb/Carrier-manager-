# Giro 801 (PO-1043): il lato dei tiri col seme della scena

**Esito: nei tiri e nei colpi di testa lato, profondità e apertura del bersaglio ora vengono dal seme della scena. La stessa scena giocata due volte manda il pallone nello stesso punto (8 famiglie su 8). Prima andava ogni volta in un punto diverso (0 su 8).**

Ramo `sviluppo/giro801-lato-tiri-seme` = main (7.999.276) + `sviluppo/giro798-passaggio-compagno-seme` (giri 791, 795, 798).

## Causa misurata
Nei rami `t==="shot"` e `t==="header"` di src/12 il bersaglio dell'arco usava:
- `_rz`, cioè il `Math.random()-0,5` non seedato della testa del dispatcher, per il lato (da fuori, potenza, di prima, pallonetto, volée, testa in tuffo, testa sul primo palo, sponda di testa senza compagno, rimbalzo sul corpo che mura);
- altri `Math.random()` per la profondità (x del bersaglio), l'apertura del tiro a giro e del secondo palo di testa, e il lato dell'uno contro uno.

Misura col guardiano nuovo, braccio rosso (il codice di prima): 8 scene × 2 corse sulla stessa pagina pulita, stesso esito forzato. Lato uguale **0 su 8**, bersaglio uguale **0 su 8** (es. volée −0,37 contro +0,15, bersaglio z −2,52 contro +1,00; testa sul secondo palo x 44,92 contro 46,30).

## Cosa cambia
- `src/12-three-match-view.jsx`, una riga sotto la testa del dispatcher: per tiro e testa un generatore locale `_r801` seminato con chiave della scena + etichetta dell'azione + qualità decisa dal motore (già seminata) + «tiro801», e `_rz801 = _r801() − 0,5`. Sostituisce `_rz` e `Math.random()` nei rami tiro e testa e nel rimbalzo del tiro murato. Stessa ricetta del seme del giro 795.
- Rosso `__CPM_NO_G801` = il sorteggio di prima (`_rz801=_rz`, `_r801=Math.random`).
- Testimone solo banco `__CPM_TIRO801` (dopo la normalizzazione della durata): lato, bersaglio x/z/quota, durata, variante, esito.
- Guardiano `npm run tiro-801` (`tests/visual/tiro-801-test.mjs`), riga nella MAPPA di src/12-13.

## Cosa NON cambia
- La riga `const _rz=(Math.random()-.5)` resta com'è: è il marcatore dell'estrattore di data-coherence. Nel modello analitico (nessuna chiave di scena né `hashStr`) `_rz801`/`_r801` tornano `_rz`/Math.random, quindi il modello e le sue guardie non cambiano.
- Rigore (ha il suo gancio di banco `__CPM_RZ738`), punizione, cross, passaggio, contrasto, dribbling: come prima.
- Il punto del gol e della parata quando il motore dichiara l'evento `tiro` (B3, `_tiro23`): resta quello del motore. Il fuori lo decide ancora il blocco del giro 223/367.

## Controlli
- `tiro-801` verde con esito «success» (8/8 lato e bersaglio uguali) e con esito «fail» (8/8: sei parate e due murati, gi8 e gi62), rosso `CPM_ROSSO=1` riuscito (0/8 e 0/8).
- `tiri-367` (il guardiano dei tiri fuori, verde + rosso): verde, 19 tiri su 19, mediana 1,20 m dal palo, massimo 4,00.
- `passaggio-795` (verde): lato 4/4, compagno in arrivo 3/3.
- `situations-3d-validation` (data-coherence): FAIL 0, guards ALL OK.
- `mappa-unica` verde · `check-src` verde, build ricomposta.
- Non girati qui: gate completo e catena completa (ho toccato src/12, quindi va la completa). Li lascio al trenino su GitHub Actions.

## Resta aperto
- Voce nuova: anche rigore, punizione, cross, contrasto e dribbling prendono ancora lato e profondità da `_rz`/`Math.random()` non seminati. Si possono seminare allo stesso modo, uno per volta, ciascuno col suo guardiano.
- Il seme dipende dalla qualità decisa dal motore e dall'etichetta dell'azione: due scene uguali con qualità diversa calciano in punti diversi, ed è voluto.
- Non posso confermare l'effetto in partita vera: il guardiano forza le scene sul banco.
