# Rapporto del giro 926 · PO-1034 — la punizione battuta dal compagno si vede

**Richiesta (dal giro delle punizioni guadagnate, facoltativa):** scena di «sola visione» per la punizione battuta dal compagno, come
quella del giro 204 per il rigore. Interruttore rosso `window.__CPM_NO_G926`. Guardiano `npm run punizione-926`.

## Causa misurata (main, 7.999.28x)
- Dal giro delle punizioni guadagnate la punizione dal limite, senza il premio «piaz», la calcia il punizionista della Rosa (un
  compagno). Il motore la calcia in porta (`tira(...,{intent:"freekick"})`) ma nel gioco si vedeva solo la riga di cronaca: la scena di
  sola visione esisteva solo per il rigore (giro 204/249).
- Quante sono (banco del motore, 48 partite S12 col punizionista compagno): **32 punizioni dirette del compagno**, cioè ~0,67 a
  partita; esiti 18 fuori · 8 barriera · 4 parate · 1 palo · 1 gol. Nelle partite vere del browser (3 su 4 partite) il motore le dà al
  29', 80' e 91'.

## Cosa cambia
- **src/15 (apertura):** nel battito del motore, accanto al rigore del compagno (giro 249), se fra i fatti c'è un tiro `freekick`
  della nostra squadra con un compagno si apre la scena di sola visione (stesso stato `vis204`, con `pun926={x,y,ty}`): cronometro
  fermo ~5 s, nessuna scelta, nessun gol in più (il gol l'ha già contato il motore). Il punto del pallone è quello del fallo e passa
  sempre da `fuoriArea343`. Il racconto in alto dice «CALCIO DI PUNIZIONE · min'», «<nome> sul pallone…» e poi l'esito, con
  **«BARRIERA!»** quando il motore dice `blocked`. Testimone `__CPM_PUN926M` (ogni punizione diretta del compagno: aperta sì/no e
  perché). Strumento solo collaudo `__CPM_VIS926_FORCE(esito,x,y,ty)` (stesso costruttore `vis926Da`).
- **src/12 (scena 3D, ramo `pun926` prima del ramo del rigore):** pallone sul punto del fallo; barriera di 4 avversari a 8,7 u (9,15 m)
  sulla retta pallone → primo palo; portiere sulla linea spostato verso il secondo palo; battitore = il compagno col cognome del motore
  (altrimenti il più vicino), dietro il pallone; 5 compagni (eroe compreso) e 5 avversari in area. Rincorsa, clip del calcio sul canale
  `_mateFx`, la barriera salta, il pallone scavalca la barriera con effetto e arriva dove dice il motore (rete · parata · palo · fuori ·
  contro la barriera), tuffo del portiere sul canale `gk_dive`. Tutti fermi sul loro punto a ogni fotogramma (misurato: con
  `animOne` la barriera scivolava di 2-3 u in 4 s). Il pallone ha l'ultima parola prima del disegno (`_b926`, come `_soHold58`);
  camera 11 u dietro il pallone verso la porta; nel roster ridotto dei corpi si disegnano anche barriera e area. Testimone a fine
  fotogramma `__CPM_PUN926` (pallone e corpi DISEGNATI: corpo GLB se visibile).
- **tests/visual:** `punizione-926.mjs` (guardiano, riga src/15 della MAPPA), `partite-926.mjs` (partite vere, anche come strumento).

## Cosa NON cambia
- Il motore: nessuna riga di src/14, nessun sorteggio in più; il punizionista resta quello del giro delle punizioni.
- Rigore del compagno e lotteria: il ramo del rigore è lo stesso (il nuovo ramo scatta solo con `pun926`).
- La punizione dell'eroe (scena interattiva) e le punizioni degli avversari: invariate. La punizione dell'eroe già calciata dal motore
  (ramo del giro 191) resta senza scena di sola visione: non era richiesta, la si può aggiungere allo stesso modo (vedi Voce nuova).
- Salvataggio: nessun campo nuovo. GAME_VERSION non toccata.

## Esiti dei controlli (in sessione)
- `punizione-926` **(A) banco, GLB acceso, 412×915 — verde 6/6:** gol / parata / palo / fuori / barriera e un punto DENTRO l'area
  (86,63 → esce a 30,5; 8,84 di mondo). Barriera sui corpi disegnati 8,7-8,8 u (4 GLB), battitore al calcio a 0,6-0,9 u dal pallone,
  pallone sopra la barriera 2,54-2,57, arrivi: gol x 48,96 · parata x 47,87 · palo |z| 3,45 · fuori |z| 6,8 · barriera fermata a
  37,4 contro la barriera; pallone, battitore (tutto il corpo), porta e i 4 della barriera in quadro prima del calcio; esito scritto
  uguale al motore. **Rosso** `__CPM_NO_G926`: 0 campioni su 6 (il 3D rifà il vecchio rigore dal dischetto).
- `punizione-926` **(B) partite vere — verde 3/3:** p926-1 (29' barriera), p926-2 (80' barriera), p926-3 (92' barriera): tutte aperte,
  racconto «THORNTON sul pallone…» → «BARRIERA!» in gioco fluido, punto fuori area, barriera 8,70-8,75 u. **Rosso:** stesse 3
  punizioni viste, 0 aperte, 0 racconti.
- Prima stesura misurata e corretta in sessione: barriera che scivolava (11,2 u), pallone sul bordo basso del quadro, battitore sul
  bordo destro (ndc 0,87-0,91) — ora dentro.
- `mappa-unica` verde · `test:logic` 51/51 · `build-src` + `check-src` ok.
- **Non girati qui:** `difesa-343`, gate (`validate-situations`) e `partita-vera`, `piazzato-204`: li gira il trenino su GitHub
  Actions. Al momento del push c'erano già un trenino in corsa (giro 903) e uno in coda (giro 914): come da mandato non ne ho avviato
  un altro. Non posso confermare che siano verdi finché non girano.
  Ricontrollato alle 08:55, 09:36 e 10:17 ora di Roma: sempre un trenino in corsa e uno in coda (giri 912 e 903). Non l'ho
  avviato: va lanciato dalla madre o dal treno, con `elenco="punizione-926 difesa-343 validate-situations partita-vera piazzato-204"`,
  `tipo=mappa`, `rilascio=no`, sul ramo `sviluppo/giro926-punizione-compagno`.

## Foto
`docs/sviluppo/giro926/926-punizione-compagno.jpg` (412×915, GLB acceso, partita di prova): prima del calcio · pallone in volo ·
punizione dal lato (palo) · pallone contro la barriera. Il nome «PROVA» è quello dello strumento di collaudo.

## Aperto
- Nelle 3 partite vere tutte le punizioni del compagno sono finite sulla barriera: è il motore (sul banco la barriera è 8 su 32). Gol,
  parata, palo e fuori sono provati solo sul banco forzato.
- Durante la scena resta visibile in basso l'ultima riga d'esito della scena precedente («Troppo lento — il marcatore intercetta.»):
  c'era già con la scena del rigore, non l'ho toccata.
- Voce nuova: la punizione **dell'eroe** già calciata dal motore (ramo «già calciato» del giro 191) potrebbe usare la stessa scena di
  sola visione, come fa il rigore.
