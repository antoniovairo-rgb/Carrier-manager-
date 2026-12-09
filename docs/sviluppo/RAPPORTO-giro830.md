# Rapporto giro 830 (PO-1060) — via i lettori morti di `matchPlayersRef`

Antonio, ecco com'è andata. Base: main 7.999.278 + ramo del giro 813 (unito qui; un conflitto nella riga `src/15-` di `ci-runner.mjs`, risolto tenendo entrambe le liste).

## Misura (prima di togliere)
Sonda nuova `misura-830.mjs` (`npm run misura-830`): per ogni lettore conta le chiamate (`n`) e quelle a motore assente (`senza`).
- **Motore acceso, 6 partite intere** (5 nomi, 1×/1,5×/2×, prompt «starter» e «default», 92-96'): chiamati solo `preludio219`, `n555` e, in 2 partite su 6, `cw642`. Gli altri 22 mai.
- **Motore spento (`__CPM_NO870`), 2 partite**: tutti gli altri girano (decine di chiamate), tutte con `senza` = `n`: lì `_mp813` rende già lo specchio com'è.
- **Banco** (`misura-830-banco.mjs`, provino aperto come il gate e 77 scene forzate e risolte): **nessun** lettore chiamato, né col motore né senza.
- Dal 813: 17 partite, `rcv860` era chiamato col motore acceso. Lo tengo.

Quindi **vivi: 4** (`preludio219`, `n555`, `rcv860`, `cw642`); **morti: 21** (non 22: `cw642` è comparso nelle mie partite, era sfuggito alle 17 del 813).

## Cosa cambia
- `src/15-live-match.jsx`: i 21 lettori morti tornano a `(matchPlayersRef.current||[])`, come prima del 813. Con motore spento il risultato è identico (`_mp813` rendeva già lo specchio); con motore acceso non giravano. I 4 vivi restano su `_mp813`.
- `lettori-813.mjs`: lista dei vivi a 4, nuovo controllo statico C (nessun morto torna sotto `_mp813`, solo 4 `_mp813('…')` nel file). Rosso statico `CPM_NO_G830=1` (rimette `n639` sotto `_mp813`): **cade**.
- Nuove sonde `misura-830.mjs` e `misura-830-banco.mjs` (non guardiani).

## Controlli
- `build-src` + `check-src`: ok. `lettori-813` (statico + 4 pagine): **verde**; rosso `__CPM_NO_G813` cade come prima (usato diverso 1+1); 1× = 2× (85 voci uguali). `mappa-unica` verde.
- **Non girati**: catena completa e `riproduci-175`, `npd-756`, `npd-699` e gli altri guardiani della riga `src/15-`: li fa il trenino.

## Limiti / aperto
- Il «mai chiamato» è misurato su 8 partite + 77 scene, non dimostrato: un percorso raro (rigori, nazionale KO) potrebbe chiamare un morto col motore acceso, e quel lettore leggerebbe lo specchio (il difetto del 813). Un testimone sui morti non l'ho messo: sarebbe codice morto in più. Se vuoi la certezza si può far girare `misura-830` sul treno con più partite e contesti. Non posso confermarlo oltre la misura.
- Non ho toccato GAME_VERSION né docs/governo.
