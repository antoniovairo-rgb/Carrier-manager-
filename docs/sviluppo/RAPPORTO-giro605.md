# Giro 605 — PO-778: l'allungo dell'eroe arriva al pallone

Ramo `sviluppo/giro605-allungo-eroe`, creato da main (7.999.253). GAME_VERSION e docs/governo non toccati.
Punto aperto dal giro 598: «nell'allungo dell'eroe (gi45, gi132) il piede resta a 0,86-1,18 u dal pallone, che passa alto (0,6-0,9 u)».

## Prima misura: il numero del 598 era su esiti FALLITI
Sonda nuova `tests/visual/misura-605.mjs` (corpi GLB accesi, teatro acceso, tutte le scene difensive con un'azione di famiglia
`lunge`, esito riuscito e fallito; testimone `__CPM_SCIV381` allargato in sola lettura con esito, descrittore della traiettoria
difensiva e gol subito).

- La sonda 598 forzava l'esito con `'ok'`, che il gioco non riconosce (vuole `'success'`): **tutte le sue scene «ok» erano esiti
  falliti**. Su gi45 e gi132 il fallito è un **gol subito** (`toOwnGoal`): il tiro passa di fianco all'eroe per decisione PO del
  7.248 («sembra un autogol» se l'eroe lo tocca). Lì 0,86-1,18 u è voluto e **non l'ho cambiato**.
- Su gi45 e gi132 **riusciti** il piede tocca già: 0,17 u.
- Il difetto vero, su 21 scene (main): nei recuperi **riusciti che ripartono** (pass_start, counter) e nelle respinte fallite
  (short_clear, loose_second) il pallone aspetta fermo 1,3-1,6 u davanti alla radice dell'eroe, l'arco d'esito parte a u 0,25 della
  clip (attesa ARRIVO31, 0,31 s) quando la gamba non è ancora distesa (la parte distesa di allungo582 sta fra u 0,40 e 0,62) e la
  gamba distesa arriva comunque solo a ~0,85 u dalla radice. Piede-pallone: gi31 0,94 · gi33 0,85 · gi127 0,98 · gi130 1,09 · gi137
  0,78 · gi146 0,67 · gi155 0,65 · gi184 0,71 · gi189 0,87 · gi190 0,80 u; respinte fallite 0,54-0,59 u; il pallone parte e si alza
  (0,4-0,8 u) accanto all'eroe. Un secondo errore trovato strada facendo: il piede «del nome della clip» non è sempre quello che si
  allunga (gi190), quindi si prende il piede più lontano dalla radice.

## Cosa cambia (solo src/12 + strumenti)
Blocco «giro 605» prima dell'avanzamento dell'arco (accanto ad ARRIVO31) e una riga nel driver dell'eroe. Solo coi corpi accesi e
fuori dal banco del gate (`_cineTest`): il gate resta bit-identico.
1. Mentre il pallone d'esito aspetta (ballArcT <= 0) e l'eroe suona allungo582 su un esito **con tocco** (riuscito tranne la presa
   del portiere; fallito: respinta corta/lunga, seconda palla, rimessa, angolo), il bersaglio dell'eroe diventa «pallone meno lo scarto
   piede-radice» (piede che si allunga, scarto almeno 0,7 u lungo la gamba), entro 4 u.
2. L'arco non parte finché un piede non è sul pallone (3D <= 0,32 u) o la clip non ha passato la parte distesa (u 0,66), tetto
   1,3 s: mai un pallone inchiodato.
3. Dopo il tocco il bersaglio resta lì finché la clip suona; poi l'appoggio del giro 31 tiene il punto raggiunto.
4. Testimoni: `sr.current._g605` (letto da `__CPM_SCIV381`), `__CPM_G605` (solo con `__CPM_REC`). Rosso `__CPM_NO_G605`.

## Cosa NON cambia
- Gol subiti e «saltato» (beaten): il pallone passa di fianco all'eroe come prima (gi33 fallito 1,70 u, gi45 fallito 0,86 u).
- Clip `allungo582`, tabella GESTI, esiti, bersagli e durate degli archi, scivolate degli avversari (giro 598), punteggi, salvataggi.

## Misure (dopo)
Guardiano `npm run allungo-605` (12 riusciti + 5 falliti, corpi accesi):

| braccio | giudicati | mediana | entro 0,40 u | pallone basso al tocco |
|---|---|---|---|---|
| verde | 15 | **0,19 u** | 15/15 | 15/15 |
| rosso `__CPM_NO_G605` | 15 | 0,78 u | 3/15 | 4/15 |

Sonda su tutte le 21 scene riuscite (verde): fra 0,18 e 0,33 u. Gol subiti nel verde: nessun tocco (gi33 1,70 · gi45 0,86 u).
Riga nella MAPPA (`src/12-|src/13-`, accanto a piede-598); `mappa-unica` verde col verde e rosso con la mappa vecchia.

## Controlli girati
Catena `node ci-runner.mjs giro allungo-605 validate-situations piede-598 difesa-582 difesa-343 scivolate-381 gesto-vocabolario` sul
codice finale (c4b5bcb): **24/24 verdi**, nessun passo ripetuto: allungo-605 495 s · validate-situations **14/14, impronta 00001505** ·
piede-598 · difesa-582 · difesa-343 · scivolate-381 · gesto-vocabolario · le 17 sentinelle (mappa-unica, test:logic, save-compat,
replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical,
battito-264, partita-vera, gk-dive-sync, schermate-97). `check-src` verde. I file che la catena riscrive (STABILITA.json, foto del
collaudo grafico) non sono committati: docs/governo resta della madre.
Non girati: catena `notte` e mappa intera (le fa il treno). Nessuna foto: la resa si giudica in movimento, non posso confermare
a occhio come si legge sul telefono.

## Voce nuova
- Voce nuova: le sonde `misura-598`/`piede-598` forzano l'esito con `'ok'`, che il gioco legge come fallito: le loro scene «ok» sono
  tutte fallite. Il guardiano 598 resta valido sulle scivolate degli avversari ma non copre mai un esito riuscito; da correggere in
  `'success'` (cambia le scene giudicate: va ritarato).
- Voce nuova (da decidere col PO): sul gol subito «saltato di fianco» l'eroe si allunga nel verso della porta mentre il tiro gli passa
  0,6-1 u dietro e 0,6-0,9 u da terra: il «quasi» si legge poco. Si potrebbe girare l'allungo verso il pallone lasciando il mancato
  tocco (decisione 7.248 intatta).
