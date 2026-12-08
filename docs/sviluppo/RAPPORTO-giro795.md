# Giro 795 (PO-1037): il bersaglio del passaggio col seme della scena

**Esito: il solo sorteggio nel bersaglio del passaggio ora viene dal seme della scena. Il resto della variazione vista dal giro 791 non era un sorteggio, ma corpi e pallone ancora in viaggio sul banco.**

Ramo `sviluppo/giro795-bersaglio-passaggio-seme` = main (7.999.276) + `sviluppo/giro791-gesture-window-pass`.

## Causa misurata
Sonda `tests/visual/misura-795.mjs` (scene di passaggio forzate con esito «success», testimone al lancio):
- Nel ramo del passaggio (src/12, `else if(t==="pass")`) l'unico valore casuale è `_rz`, cioè il `Math.random()-0,5` della testa del dispatcher. Decide il lato del pallone nei tre ripieghi: punto cieco +9, muro del dai-e-vai senza compagno (`_phz+_rz*4`), filtrante senza uomo (`_phz+_rz*6`). Prima della modifica: 4 corse di gi121 → 4 lati diversi (0,011 · −0,304 · 0,440 · 0,320).
- Il bersaglio parte dal pallone **vivo** (`ball.position`, scelta del 7.414) e, quando c'è un ricevente, dalla sua posizione **viva** al lancio. Sul banco lo stacco di scena è spento: aprendo la scena senza `__CPM_PRESENT` il pallone e i corpi arrivano ancora in viaggio dalla scena prima. Esempio gi121 su pagina nuova: origine 15 in 3 corse e 21,4 nella quarta, durata 0,24 contro 0,42 (la durata si misura dal punto logico dell'eroe, quindi un'origine spostata la allunga). È da qui che veniva la maggior parte di «0,24 → 0,93 s».
- Con le scene aperte come in partita (`__CPM_PRESENT=1`, pallone assestato prima della scelta), 12 scene × 2 corse: dopo la modifica bersaglio e durata uguali su 9 scene su 11 giudicate (gi152: ricevente ancora in movimento, 20,52 contro 21; gi27: ricevente diverso, #8 contro #5). gi56 non arma il testimone (nessun passaggio al lancio).

## Cosa cambia
- `src/12-three-match-view.jsx`, ramo del passaggio: nuovo `_rz795` = hash di chiave della scena + etichetta dell'azione + qualità decisa dal motore (`hlQuality`, già seminata), riportato in [-0,5; 0,5). Sostituisce `_rz` nei tre ripieghi. Rosso `__CPM_NO_G795` = il sorteggio di prima.
- Testimone solo banco `__CPM_PASS795` (dopo la normalizzazione della durata): origine, lato, bersaglio finale, durata, indice del ricevente.
- Guardiano `npm run passaggio-795` (riga nella MAPPA di src/12-13), sonda `misura-795.mjs`.

## Cosa NON cambia
- La riga `const _rz=(Math.random()-.5)` in testa al dispatcher resta com'è: è il marcatore dell'estrattore analitico di data-coherence, e il lato di tiri, tackle e costruzione resta sorteggiato come prima (fuori ambito).
- Scelta del ricevente, durata, origine sul pallone vivo: invariate.

## Controlli
- `passaggio-795` verde 2 corse su 2 (lato uguale 4/4, ripiego di gi111 uguale: 43,4/4,57); rosso 1 su 1 (lato uguale 0/4, ripiego 2,92 contro 3,28).
- `mappa-unica` verde. `check-src` verde, build ricomposta.
- `pass-forward` (giro 732, il guardiano vicino sul bersaglio del passaggio): verde, col suo braccio rosso (npm run, uscita 0).
- Non girati qui: gate completo e catena completa (tocco src/12, quindi la catena è la completa): li lascio al trenino su GitHub Actions.

## Resta aperto
- Voce nuova: quando il bersaglio è un compagno, il punto segue la posizione viva del suo corpo al lancio; sul banco (e su un telefono lento) dipende dal ritmo dei fotogrammi e in 2 scene su 11 cambia fra due corse anche con la scena aperta come in partita. Non è un sorteggio e il seme non lo copre: servirebbe fissare il punto sul tempo di scena. Non posso dire se in partita vera, a 60 fotogrammi, si veda.
- Voce nuova: il lato di tiri e contrasti (`_rz` della testa del dispatcher) è ancora un `Math.random` non seminato; seminarlo vuol dire toccare l'estrattore di data-coherence.
- Le sonde sul passaggio (come `gesture-window`) dovrebbero aprire le scene con `__CPM_PRESENT=1` e il pallone assestato: senza, misurano il viaggio dalla scena prima.
