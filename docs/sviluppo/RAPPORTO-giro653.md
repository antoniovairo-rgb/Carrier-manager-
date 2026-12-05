# Giro 653 — PO-835: l'angolo del tiro deviato si dà anche quando dopo «Continua» è pronta un'altra scena

Ramo `sviluppo/giro653-angolo-dopo-continua`, creato da main (7.999.259, 3ec03a5) **con dentro il ramo del giro 642**
(`sviluppo/giro642-deviazione-angolo`), che su main **non c'è ancora** (main remoto fermo a 7.999.259 il 05/12 sera, verificato con
`git fetch` + `git log`): questo giro corregge un caso lasciato aperto dal 642 e senza il suo codice non c'è niente da correggere.
Unione con un conflitto nella MAPPA di `ci-runner.mjs`, risolto tenendo le righe di main e aggiungendo `angolo-642` dove il 642 lo metteva
(src/12-13, src/14, src/15). GAME_VERSION e docs/governo non toccati.

Decisione PO (05/12 19:05, scheda nel thread): «Aspetta un battito, angolo giocato» — la scena successiva aspetta il battito dell'angolo.

## Causa misurata (prima)
- **Partite vere** (sonda nuova `misura-653`, 2 partite in autoplay, nome variato, registro acceso): su 11 scene chiuse in gioco fluido,
  **1** apre la scena successiva al primo battito, **prima** della ripresa del motore (testimone `__CPM_RIP202` non scritto fra le due
  scene). Le catene (hl_result → hl_intro, la stessa azione) sono contate a parte (2).
- **Perché l'angolo si perde**: nel battito, il ramo che apre la scena (src/15, «_apre803») ritorna prima del blocco del motore, dove sta
  la ripresa del giro 642 (`chiedi.angolo`). La deviazione resta in `dev642Ref` finché non si risolve la scena nuova, che la azzera
  (giro 642, «una scena nuova si risolve: la deviazione della precedente non vale più»): la riga di cronaca esce, l'angolo no.
- **Braccio rosso del guardiano** (`__CPM_NO_G653`, = codice del 642): 2 tiri deviati e usciti con la scena pronta, **2 su 2** senza
  angolo: la scena nuova parte (fasi `playing>hl_intro`) e la ripresa non viene mai scritta.

## Cosa cambia (src/15)
- Nel battito, se una scena è pronta ad aprirsi e c'è l'angolo della deviazione in sospeso (`dev642Ref.ang`, cioè la ripresa del giro
  642 non è ancora avvenuta), la scena **aspetta un battito**: nello stesso battito il blocco del motore fa la ripresa con
  `chiedi.angolo` (calcio d'angolo per noi, riga «🚩 … il tiro deviato è uscito sul fondo»). L'occasione del battito prima
  (`occEroe879Ref`) si lascia cadere: è di prima che il pallone uscisse. La scena successiva nasce dal fatto seguente del motore
  (nel guardiano verde la scena si apre subito dopo l'angolo: fasi `playing>hl_intro`).
- Testimone `__CPM_A653` (solo `__CPM_REC` o banco): `{min, rinv}` per ogni scena pronta con l'angolo in sospeso.
- Gancio solo collaudo `__CPM_APRI653` (letto solo sotto `?cpmtest=1`): al primo battito dopo una scena chiusa la scena successiva
  trova un fatto, come quando l'occasione è rimasta valida. Si consuma quando la scena si apre.
- Rosso `__CPM_NO_G653` (anche `__CPM_NO_G642` lo spegne): la scena parte subito come prima.

## Cosa NON cambia
- Le altre riprese: con una scena chiusa senza angolo di deviazione la scena successiva continua a poter partire al primo battito
  (1 su 11 in partita vera, misura sopra). Non l'ho toccato: fuori ambito e cambierebbe la regola 202 in tutte le scene.
- L'esito del motore, la scelta di chi devia (628), la riga e il riquadro del 642, le catene (hl_result → hl_intro).
- Nessun salvataggio toccato.

## Guardiano `npm run angolo-653`
Sonda `misura-642` (allargata: parametro `continua`, ganci armati sul tocco di «Continua» **solo dopo un tiro deviato e uscito**;
senza il parametro si comporta come prima, quindi `angolo-642` non cambia). Scena forzata gi2 (la scena forzata mette `hlIdx`
all'indice della scena: solo un indice basso lascia libero il posto della scena successiva, misurato: con gi72/gi145 `hlIdx` 73-146
contro 3-5 posti, la scena pronta non c'era mai), esito fallito, corpi accesi, deviazione provocata (`__CPM_DEV642_LARGO`), al più
30 giri, si ferma con 2 casi.

| braccio | tiri deviati e usciti con la scena pronta | rinviata | ripresa | riga «Deviazione … calcio d'angolo» |
|---|---|---|---|---|
| verde | 2 | 2/2 | **corner:home 2/2** | 2/2 |
| rosso `__CPM_NO_G653` | 2 | 0/2 | non scritta 2/2 (parte la scena nuova) | 2/2 (la cronaca del 642 resta) |

Prima stesura non giudicata due volte (corretta la sonda, non le soglie): con le scene 72/22/2/62/145 la scena pronta non c'era mai
(vedi sopra); con gi2 e 16 giri il rosso ha avuto 0 tiri deviati e usciti (la deviazione e il tipo d'esito dipendono dai corpi e dal
seme del minuto) → giri portati a 30, si ferma appena ha i casi. Il verde passato è del giro con 16 tentativi, il rosso di quello con
30: codice di gioco identico fra i due.

## Controlli girati
- `check-src` ✅ · `test:logic` 51/51 ✅ · `replay` ✅ · `mappa-unica` ✅
- `node ci-runner.mjs giro angolo-653 angolo-642`: **19/19 verdi** sul codice finale: angolo-653 ✅ 443 s (verde + rosso) · angolo-642 ✅ 534 s · le 17 sentinelle ✅ (mappa-unica, test:logic, save-compat 115 s, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical 327 s, battito-264 365 s, partita-vera 407 s, gk-dive-sync 200 s, schermate-97). File rigenerati dai controlli (collaudo-grafico, STABILITA.json) rimessi com'erano. Non girati: validate-situations (il banco del gate ha i corpi spenti: nessuna deviazione, quindi il codice nuovo non scatta), catena `notte`, mappa intera (le fa il treno), goal-postarc / outcome-not-goal (consigliati al treno, come per il 642)

## Resta aperto
- Il guardiano è lento (13-25 minuti per braccio): la deviazione è rara anche col gancio del 642 e il tipo d'esito non si forza.
- Il caso «scena pronta prima della ripresa» esiste anche senza deviazione (1 su 11): lì la ripresa della scena chiusa (regola 202)
  non avviene. Voce nuova: «Dopo una scena chiusa, la successiva può partire prima della ripresa del motore (1 scena su 11 in partita
  vera, sonda misura-653): decidere se deve sempre aspettare il battito di ripresa».
- Non collaudato sul telefono del PO.
