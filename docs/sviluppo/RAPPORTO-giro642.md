# Giro 642 — PO-825 e PO-826: il tiro deviato dice che è deviato e, se esce, dà calcio d'angolo

Ramo `sviluppo/giro642-deviazione-angolo`, creato da main (7.999.257, fb0cbbd) con dentro il ramo del giro 628
(`sviluppo/giro628-scivolata-tiro`, la deviazione sul tiro), che su main **non c'è ancora**: misurato con `git merge-base
--is-ancestor` dopo `git fetch --unshallow` (main remoto fermo a 7.999.257). L'unione ha avuto due conflitti risolti tenendo
entrambe le parti (`tests/visual/misura-598.mjs`: testimoni 626 e 628; MAPPA di `ci-runner.mjs`: riga src/12 col 622 e il 628).
GAME_VERSION e docs/governo non toccati.

## Causa misurata (prima)
Sonda nuova `misura-642` (partita vera avviata fino al 3', poi scena di tiro forzata con esito fallito, corpi accesi, teatro acceso,
la scena chiusa con «Continua» come in partita), braccio rosso `__CPM_NO_G642` = comportamento del 628:
- **PO-826**: scena 22 «Sprint e tiro», il difensore del 628 tocca il pallone (testimone `__CPM_DEV628`: deviato, esito wide), la
  cronaca dice solo «😬 Tiro fuori!» e il riquadro dell'esito «Tiro fuori!». Nessuna parola sulla deviazione. Stesso sulle parate
  deviate (scene 2, 62, 145: «Tiro debole, para comodo»).
- **PO-825**: chiusa la scena, la ripresa segue la regola 202 (src/15): tiro fuori o parato → pallone all'avversario più vicino
  (`chiedi.riprendi` lato away). Misurato sul motore: dopo il tiro deviato ed uscito «volo:away», nessun fermo, nessun angolo.
  La causa di fondo: la deviazione la decide il 3D nel fotogramma del contatto, e il live non lo sapeva.

## Cosa cambia
- **src/12** (3D): nel fotogramma del tocco del 628 il 3D chiama `onDev642` (prop nuova) con chiave di scena, esito, lato del
  fondo (z del bersaglio → y logica) e il nome scritto sopra il difensore (`mesh._name`). Gancio solo collaudo
  `__CPM_DEV642_LARGO` (letto solo sotto `?cpmtest=1`): chi sta sulla linea del tiro arriva comunque, per provocare la deviazione
  nel guardiano (in partita la deviazione dipende da dove sono i corpi ed è rara).
- **src/15** (live):
  - riga di cronaca dopo quella dell'esito (se l'esito è già uscito, subito; altrimenti subito dopo di lui; se non esce mai,
    alla chiusura della scena): «🔀 Deviazione di X: il tiro esce sul fondo, calcio d'angolo.» · parata «🔀 Il tiro, deviato da X,
    finisce sul portiere.» · palo «🔀 Deviato da X, il pallone si stampa sul legno.» · gol «🔀 Deviazione di X: il pallone cambia
    direzione e si infila in rete.»;
  - nel riquadro dell'esito, sotto il testo, una riga «🔀 Deviato da X: calcio d'angolo» (o «🔀 Deviato da X»);
  - alla chiusura della scena, se il tiro deviato è uscito: niente regola 202, `chiedi.angolo` per la nostra squadra dal lato dove
    è uscito; la riga del motore sull'angolo dice «il tiro deviato è uscito sul fondo» invece di «la difesa ha spazzato».
  - testimoni `__CPM_D642` (riga detta) e `__CPM_A642` (com'è ripartita ogni scena), solo con `__CPM_REC` o sul banco.
- **src/14** (motore): `chiedi.angolo({lato,y})` = la stessa bandierina di `fuoriCampo` (conta fuori e angoli, evento `corner`
  con `dev:1`).
- Rosso `__CPM_NO_G642`: niente riga, niente riquadro, ripresa come prima.

## Cosa NON cambia
- L'esito del motore e le sue probabilità: la deviazione resta il modo in cui il 3D arriva all'esito già deciso. Un gol deviato
  resta gol, una parata resta parata (con la regola 202), solo il tiro uscito diventa angolo.
- La scelta di chi devia e dove (giro 628), il banco del gate (corpi spenti: nessuna deviazione, quindi niente di nuovo).
- Nessun salvataggio toccato.

## Misure (dopo)
Guardiano nuovo `npm run angolo-642` (scene 22, 2, 62, 145 a giro, esito fallito; si ferma appena ha 2 tiri deviati e usciti, +1
deviato non uscito nel verde; al massimo 5 giri). Esito sul codice finale:

| braccio | deviati e usciti | ripresa | riga «Deviazione … calcio d'angolo» dopo l'esito | deviati non usciti |
|---|---|---|---|---|
| verde | 2 (gi145, gi22) | **corner:home 2/2** | 2/2 | 2 parate: riga «deviato», nessun angolo |
| rosso `__CPM_NO_G642` | 2 (gi2, gi145) | nessun angolo 2/2 | 0 | 1 parata, nessuna riga |

Un tiro deviato la cui ripresa non viene scritta entro 20 s (misurato una volta su gi2: dopo «Continua» la partita è entrata
subito in un altro highlight, prima del battito di ripresa) non si giudica e lo dichiara la riga del guardiano.

Foto `docs/sviluppo/giro642/642-prima-dopo-deviazione.jpg` (telefono 412×915, sonda `foto-642.mjs`): a sinistra il rosso (scena 2:
riquadro «Tiro fuori!», alla ripresa il pallone è a metà campo all'avversario), a destra il verde (scena 145: riquadro «Tiro fuori!» +
«🔀 Deviato da VALLONE: calcio d'angolo», alla ripresa «Fotoverde batte l'angolo»). Nomi: solo quelli di prova e inventati.

## Controlli girati
`node ci-runner.mjs giro angolo-642 deviazione-628 validate-situations` (sul primo commit del giro): **19/20 verdi** —
deviazione-628 ✅ 284 s · validate-situations ✅ 783 s (run-summary con impronta 00001505) · le 17 sentinelle ✅ (mappa-unica,
test:logic, save-compat 109 s, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298,
web-237, career-critical 304 s, battito-264 342 s, partita-vera 398 s, gk-dive-sync 206 s, schermate-97).
**angolo-642 ❌ al primo giro, «non giudicato»**: 1 solo tiro deviato e uscito su 8 scene (sotto carico, due passi in parallelo, molte
scene finivano «caso»/«lontano» per il 628). Corretto il guardiano, non le soglie: ora gioca finché ha i casi. Rigiocato da solo sul
codice finale: verde ✅ e rosso ✅ (tabella sopra).
Dopo la catena è cambiata una riga di src/15 (la deviazione della scena precedente si azzera quando se ne risolve una nuova, per il
caso della catena di highlight): rigirati `check-src`, `test:logic`, `replay` ✅ e angolo-642 verde+rosso ✅; validate-situations e
le sentinelle lente NON rigirate su quella riga.
File rigenerati dai controlli (collaudo-grafico, STABILITA.json) rimessi com'erano. Non girati: catena `notte`, mappa intera (le fa
il treno), goal-postarc / outcome-not-goal (consigliati al treno: la ripresa dopo il tiro cambia).

## Resta aperto
- Il nome del difensore è quello scritto sopra il suo corpo in 3D (`mesh._name`): nella foto non si vede l'etichetta di chi scivola,
  quindi non posso confermare a occhio che sia lui; la sorgente è la stessa dell'etichetta.
- La regola «una deviazione per scena» e la lettura dell'esito (`rip202Ref`) valgono per il tiro dell'eroe in scena: i tiri del
  motore in gioco fluido hanno già il loro angolo da deviazione (7.913 A8) e non passano da qui.
- Se dopo «Continua» la partita entra subito in un altro highlight (catena), la ripresa della scena deviata non avviene e l'angolo
  non viene dato: la riga di cronaca resta. Scelta voluta (la partita è già andata avanti), da confermare col PO.
- Il gancio `__CPM_DEV642_LARGO` serve solo al guardiano (in partita la deviazione dipende da dove sono i corpi).
- Non collaudato sul telefono del PO.
