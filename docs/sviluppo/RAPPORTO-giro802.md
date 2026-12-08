# Giro 802 (PO-1047): il lato di rigore, punizione, cross, contrasto e dribbling col seme della scena

**Esito: anche rigore, punizione, cross, contrasto e dribbling ora prendono lato e bersaglio dal seme della scena. La stessa scena giocata due volte manda il pallone nello stesso punto in tutte le famiglie (13 scene su 13 con esito riuscito, 12 su 12 con esito fallito). Prima, col sorteggio, cambiava ogni volta (12 scene su 12 diverse, il contrasto a parte).**

Ramo `sviluppo/giro802-lati-piazzati-seme` = main (7.999.276) + `sviluppo/giro801-lato-tiri-seme` (giri 791, 795, 798, 801).

## Causa misurata
Nel dispatcher degli archi di src/12 i rami `penalty`, `freekick`, `cross`, `tackle` e `dribble` usavano ancora `_rz` (il `Math.random()-0,5` non seminato della testa del dispatcher) per il lato e altri `Math.random()` per profondità e apertura. Braccio rosso del guardiano (il codice di prima), due corse sulla stessa pagina pulita, stesso esito forzato:
- rigore 2/2 diversi: il pallone cambia **palo** (gi5: z −2,77 contro +2,77);
- punizione 4/4 diverse (es. diretta x 43,73 contro 45,11);
- cross 4/4 diversi (es. arretrato z −2,68 contro −4,73);
- dribbling 2/2 diversi (es. gi30 z 10,73 contro 9,24);
- contrasto: il lato sorteggiato cambia (2/2) ma il bersaglio no, vedi sotto.

## Cosa cambia
- `src/12-three-match-view.jsx`, riga del seme del giro 801: lo stesso generatore `_r801`/`_rz801` ora vale anche per le cinque famiglie, con il sale della famiglia (`|<famiglia>|lato802`). Tiro e testa tengono il sale «tiro801»: i loro punti non cambiano per costruzione (stesso sale, stessa sequenza).
- Nei cinque rami `Math.random()` → `_r801()` e `_rz` → `_rz801`, compresi il segno del rigore fuori (giro 393), lo stile del rigore (7.999.79) e il segno della punizione fuori (giro 746). Il gancio di banco `__CPM_RZ738` del rigore resta com'era.
- Rosso `__CPM_NO_G802` = il sorteggio di prima su queste cinque famiglie (`__CPM_NO_G801` resta per tiro e testa).
- Testimone `__CPM_TIRO801` esteso alle cinque famiglie.
- Guardiano `npm run tiro-801` esteso: un braccio per famiglia (rigore 2 scene, punizione 4, cross 4, contrasto 2, dribbling 2, più gli 8 tiri), ogni famiglia giudicata a parte; `CPM_ROSSO=1` accende entrambi i rossi; `CPM_FAM=tiri` gira solo il campione del 801. Riga della MAPPA aggiornata.

## Cosa NON cambia
- La riga `const _rz=(Math.random()-.5)` resta (marcatore dell'estrattore di data-coherence); nel modello analitico il generatore torna Math.random, quindi il modello non cambia.
- La costruzione (`build`) e il passaggio non sono toccati (il passaggio ha già il suo seme, giro 795).
- Contrasto difensivo: nelle scene del catalogo il contrasto è sempre difensivo e il bersaglio è già deterministico (punto dell'eroe, poi `resolveDefensiveOutcome`). Il ramo offensivo seminato non ha scene nel catalogo: per il contrasto il guardiano controlla l'uguaglianza ma non chiede la prova del rosso, ed è dichiarato.
- Dribbling perso: il gioco non arma alcun arco («salta l'arco di tiro»), quindi non c'è sorteggio; con `CPM_ESITO=fail` la famiglia non si gioca.
- Cross: col regime cinematico acceso il pallone del cross lo muove in parte la timeline (nota 7.788). Qui è seminato il bersaglio dell'arco, non la timeline.

## Controlli
- `tiro-801` verde con esito «success»: tiri 8/8, rigore 2/2, punizione 4/4, cross 4/4, contrasto 2/2, dribbling 2/2 identici.
- `tiro-801` verde con esito «fail»: tiri 8/8, rigore 2/2, punizione 4/4, cross 4/4, contrasto 2/2.
- `tiro-801` rosso (`CPM_ROSSO=1`): prova del rosso riuscita in ogni famiglia (sopra).
- `punizione-746` verde (verde + rosso).
- `situations-3d-validation` (data-coherence): FAIL 0, guards ALL OK.
- `mappa-unica` verde · `check-src` verde, build ricomposta.
- `tiri-367`: verde (verde + rosso)
- Non girati qui: gate completo e catena completa (ho toccato src/12: va la completa). Li lascio al trenino su GitHub Actions.

## Resta aperto
- Voce nuova: anche la costruzione (`build`, gol vero dopo la corsa) prende il bersaglio da `_rz`/`Math.random()` non seminati. Si può seminare allo stesso modo.
- Il seme dipende dalla qualità decisa dal motore e dall'etichetta dell'azione: due scene uguali con qualità diversa finiscono in punti diversi, ed è voluto.
- Non posso confermare l'effetto in partita vera: il guardiano forza le scene sul banco.
