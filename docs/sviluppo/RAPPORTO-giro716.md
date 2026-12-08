# Giro 716 — PO-854: dopo «Continua» la scena successiva aspetta sempre che il gioco riprenda

Ramo `sviluppo/giro716-scena-aspetta-ripresa`, creato da main (7.999.266, 2f09fd6). GAME_VERSION, main e docs/governo non toccati.

Decisione PO (07/12 13:13, DECISIONI.md): «Sì, aspetta sempre la ripresa». La scena nuova parte solo quando il pallone è ripartito,
in ogni caso, anche senza deviazione.

## Misura prima (onesta: il difetto in partita vera NON l'ho riprodotto)
- **Sonda del giro 653** (`misura-653`, partite vere in autoplay, 4 partite, 21 scene chiuse in gioco fluido) sul codice di main
  (braccio `__CPM_NO_G716`): **3 su 21** «scena successiva prima della ripresa», in linea con l'«1 su 11» del giro 653.
- **Ma il numero viene dalla sonda, non dal gioco.** La sonda conta la ripresa col testimone `__CPM_RIP202`, che il gioco scrive solo
  quando il motore era fermo per la scena (`_st0.scena`): se al battito di ripresa il motore era già libero, la ripresa c'è ma il
  testimone no. In più legge le fasi ogni 80 ms dall'esterno: se il battito di ripresa cade prima che la sonda veda `playing`, lo
  conta come già avvenuto. Le due scene «senza ripresa» nominate (28'→30', 48'→50') hanno due minuti di gioco in mezzo.
- **Testimone nuovo nel gioco** `__CPM_AP716`: ogni scena aperta dal battito dice se la ripresa dopo la scena precedente c'è stata.
  Stesse 4 partite, codice di main: **22 scene aperte, 0 senza ripresa**. Con la correzione: 22 su 22, 0 senza ripresa, stesse scene.
- Il caso esiste nel codice (il ramo che apre la scena torna prima del blocco del motore, dove sta la ripresa): si provoca col gancio
  del giro 653 `__CPM_APRI653` (un fatto pronto al primo battito dopo la scena). Lì, sul codice di main, **3 scene su 3** si aprono
  prima della ripresa. In partita vera non l'ho visto in 4+4 partite: **non posso confermare quanto spesso succeda davvero**.

## Cosa cambia (src/15)
- `rip716Ref`: diventa vero quando la partita entra in una fase `hl_*` (scena aperta dal battito, incatenata o forzata) e torna falso
  al primo battito del motore fuori dagli highlight, cioè alla ripresa (riprendi / angolo del 642 / motore già libero).
- Nel battito, se una scena è pronta e la ripresa non c'è ancora stata, la scena **aspetta un battito** (come il giro 653 faceva solo
  per l'angolo): in quel battito il motore riprende e la scena nasce dal fatto seguente. L'occasione del battito prima si lascia
  cadere (è di prima della ripresa), **salvo il rigore**, che non si perde mai.
- Testimoni (solo `__CPM_REC` o banco): `__CPM_R716` (scena pronta prima della ripresa, rinviata o no), `__CPM_RIPB716` (battito di
  ripresa dopo ogni scena), `__CPM_AP716` (scena aperta, con o senza ripresa prima).
- Rosso `__CPM_NO_G716`. Anche `__CPM_NO_G653` lo spegne: il rosso del 653 è il codice di prima, che non aveva nemmeno questa regola
  (altrimenti il braccio rosso di `angolo-653` sarebbe diventato verde).

## Cosa NON cambia
- Le catene (stessa azione, `hl_result → hl_intro` senza passare dal gioco): restano come sono, sono il seguito della scena.
- Il caso dell'angolo del 642/653: passa ancora dal suo ramo (`_rinv653`), la regola nuova lo esclude.
- L'esito del motore, il numero di scene in partita vera (22 = 22 nei due bracci), nessun salvataggio.

## Guardiano `npm run ripresa-716` (riga nella MAPPA su src/15)
Partita vera fino al 3', scena gi2 forzata (indice basso: lascia il posto alla successiva), esito fallito, su «Continua» si arma
`__CPM_APRI653`. Si ferma a 3 casi (al più 6 giri per braccio).

| braccio | scene pronte prima della ripresa | rinviate | aperte prima della ripresa |
|---|---|---|---|
| verde | 3 | 3/3 | 0/3 |
| rosso `__CPM_NO_G716` | 3 | 0/3 | 3/3 |

Prima stesura del braccio rosso «non giudicata»: la sonda cercava la scena nuova solo dopo aver visto `playing`, ma col rosso la scena
si apre così in fretta che la fase `playing` non si vede mai. Corretta la sonda (ogni fase `hl_` dopo «Continua» è la scena nuova), non
le soglie.

## Controlli girati
- `check-src` ✅ IDENTICO · `mappa-unica` ✅
- `node ci-runner.mjs giro ripresa-716 angolo-653`: **18/19 verdi**. ripresa-716 ✅ 365 s (verde + rosso) · le 17 sentinelle ✅
  (mappa-unica, test:logic, save-compat 109 s, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023,
  tunnel-285, home-298, web-237, career-critical 300 s, battito-264 361 s, partita-vera 406 s, gk-dive-sync 208 s, schermate-97).
- **angolo-653 ❌ nel braccio ROSSO** (il verde passa): «col rosso la scena aspetta o l'angolo arriva». Rifatto una volta sul ramo
  (stesso rosso) e **una volta su main 7.999.266 senza questo giro (worktree pulito): stesso rosso, stesso schema**. Nel braccio rosso
  `__CPM_NO_G653` spegne anche la regola di questo giro, quindi il codice di gioco che il braccio misura è quello di main. Lo schema:
  dopo molti giri forzati (fino a 30) la scena «pronta» non si apre per un'altra ragione (probabilmente il tetto delle 7 scene) e il
  motore riprende col calcio d'angolo anche senza la riparazione del 653. È un difetto del guardiano del 653, non di questo giro:
  non l'ho toccato (fuori ambito, e non abbasso le soglie di altri guardiani).
- Non girati: validate-situations (il banco forza le scene, non passa dal battito), catena `notte`, mappa intera (le fa il treno).

## Resta aperto
- In partita vera il difetto non l'ho riprodotto (0 su 22 col testimone nel gioco): la correzione è la garanzia che hai chiesto
  («aspetta sempre»), provata col gancio. Il numero «1 su 11» del giro 653 va letto come errore della sonda, non del gioco.
- `misura-653` ora stampa anche i due testimoni del gioco: per giudicare questo caso conta `__CPM_AP716`, non `__CPM_RIP202`.
- Voce nuova: «il braccio rosso di angolo-653 è instabile anche su main (7.999.266): la scena pronta non si apre per un'altra ragione
  e l'angolo arriva lo stesso; il guardiano va reso indipendente dal numero di giri forzati».
- Non collaudato sul tuo telefono.
