# Rapporto giro 733 · PO-881 · la festa-537 gioca anche il big match

Ramo `sviluppo/giro733-festa-big-match`, da main 7.999.268. GAME_VERSION, main e docs/governo non toccati.

## Causa misurata (perché serviva)
`festa-537` giocava solo partite col peso 1 (provini `p:N` e campionato dal salvataggio c177-s5w20 `c:N`: lì `calcMatchWeight` vale 1, ed è giusto, vedi giro 684). Quindi il ramo «partita importante» della festa (`_imp23 = mw >= 7 || coppa/KO`, src/15) non era mai esercitato dal guardiano: se la festa smettesse di guardare il peso, festa-537 resterebbe verde **per costruzione**.
Misura sul verde di questo giro: 6 partite, l'unica festa a schermo è venuta dal big match (`b:1`, 2-1 in trasferta, 0 gol, 1 assist, voto 6,7: niente prestazione super, la festa nasce SOLO dal peso 7). Le quattro vinte `c`/`p` (voti 7,3-7,5, un gol) restano senza festa, come vuole la regola.

## Cosa cambia
- `tests/visual/big-match-deriva.mjs` (nuovo): la derivazione del salvataggio del giro 684 (giornata 37, seconda a −2 dalla vetta → mw 7; scenario B col rivale → mw 9), estratta così la usano due guardiani da una sola sorgente.
- `tests/visual/big-match-684.mjs`: importa la derivazione da lì (nessun cambio di logica).
- `tests/visual/festa-537.mjs`: nuovo tipo di seme `b:N` = big match scenario A. In più per il big match: peso al calcio d'inizio (`__CPM_MW684`) e al fischio ≥ 7, avversario quello dello scenario. Copertura del verde: anche **un big match vinto con la festa a schermo**, sennò non giudicato = rosso. Secondo braccio rosso `rosso733`.
- `src/15-live-match.jsx` (+ HTML ricomposto): gancio solo banco `__CPM_NO_G733` (letto solo con `?cpmtest=1`): la festa ignora il peso della partita. Per i giocatori `_CPM_TEST` è falso: il gioco non cambia.
- `tests/visual/ci-runner.mjs`: commento della riga di festa-537 nella MAPPA (riga src/15, già presente) aggiornato.

## Cosa NON cambia
Regola della festa, pesi delle partite, cerimonie, salvataggi: nessun cambio di comportamento in gioco.

## Esiti
- `festa-537` verde: 6 partite · vinte con festa 1 (big match 1) · non vinte senza festa 1 · big match giudicati 2 · difetti 0 · non giudicate 0.
- `festa-537` rosso 537 (`__CPM_NO_G537`): 3 partite, 3 difetti visti; sul big match anche il punteggio rovesciato («2 – 1» contro 1 – 2).
- `festa-537` rosso big (`__CPM_NO_G733`): 5 big match; `b:1` vinto senza festa → «vinta con merito ma NESSUNA festa». Le partite `p`/`c` non possono vederlo: col peso 1 il gancio non cambia nulla (per costruzione, non misurato a parte).
- `big-match-684` verde (A «festa» mw 7, B «bigwin» mw 9, 131 s) e rosso (peso 1 visto su entrambi).
- `mappa-unica` verde.
- Giro del runner (`ci-runner.mjs giro festa-537` + 17 sentinelle) su 7.999.268 col ramo: **17/18 verdi** (festa-537 668 s). Rosso: `career-critical` «non giudicato» in attese-543 («scelta d'evento applicata: tetto 15000 ms scaduto», due volte), con passi lenti in parallelo. Rifatto da solo una volta: **verde** («✅ PASS — una Coppa intera si chiude…»). Il giro non tocca la carriera; lo segnalo come possibile instabile da tenere d'occhio, non posso confermare la causa.

## Cosa resta aperto
- Le vittorie nel big match sono rare coi semi attuali: in tre giri `b:1` ha sempre vinto, `b:2`..`b:5` mai (persa/pari). Il risultato non è riproducibile sul banco (tabellino-228), quindi se un giorno `b:1` perde il guardiano cerca fino a `b:6` nel verde e `b:8` nel rosso big; se nessuno vince dice «non giudicato» (rosso), mai verde a vuoto.
- Durata: il verde gioca ora almeno 3 partite in parallelo (~2,5 min) e i due rossi altre 3-5: in `DURATE-GUARDIANI.json` festa-537 è «stimata 300 s», da riaggiornare dal treno (docs/governo non è del giro).
- Nessun difetto nuovo del gioco emerso: nessuna voce nuova.
