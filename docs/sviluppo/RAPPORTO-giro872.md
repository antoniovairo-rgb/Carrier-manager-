# Giro 872 · PO-1005 «Il patto con la curva» — pezzo 1 di 2

Ramo `sviluppo/giro872-patto-curva-1`, base `origin/main` (7.999.278). GAME_VERSION e docs/governo non toccati.

## Cosa chiedevi
«Una volta a stagione il capo curva (nome inventato) ti chiede un gesto (segna nel derby, resta, vieni sotto la curva dopo una
sconfitta); mantenere = nome nei cori e striscione per te, tradire = fischi e striscione contro per qualche partita.»
Pezzo 1 = richiesta, verifica, conseguenze nel testo (cronaca, cori, diario). Pezzo 2 (voce nuova) = striscioni in 3D.

## Prima della modifica (misura)
Su main il patto non esisteva: nessun campo nel salvataggio, nessun riquadro, nessuna riga di cronaca o coro con questo legame
(grep di `capo curva`, `patto` lato curva: nulla). Esiste già la «curva ha un volto» (`curvaView`, legame per club derivato) e i
cori col cognome a fine partita (`cori291`): li ho lasciati come sono.

## Cosa cambia
- **src/08** (funzioni pure, accanto ai cori): `pattoProposta872`, `pattoSconfitta872`, `pattoVerdetto872`, `pattoApplica872`,
  `pattoInPartita872`, `coroPatto872`; capo curva con soprannome inventato fisso per club (`Tamburo`, `il Professore`, `Baffo`…).
- **Richiesta** (src/18, blocco «Da decidere» della Home): settimane 4-14, da professionista, non in prestito né svincolato, una
  volta a stagione (anche se dici no). Tipo: «segna nel derby» solo se in calendario c'è un derby di campionato ancora da giocare
  (2 volte su 3 in quel caso), altrimenti «resta fino a fine stagione» o «vieni sotto la curva dopo la prossima sconfitta».
  Tasti «🤝 Prometto» / «Non prometto niente» (dire no non costa nulla).
- **Verifica** (un solo `useEffect` in CareerApp, idempotente: vale per Simula, partita dal vivo e Avanza):
  derby → gol nel derby = mantenuto, 0 gol = tradito, infortunato/non giocato = chiuso senza conseguenze;
  resta → nuova stagione = mantenuto, cambio club nella stessa stagione = tradito, prestito = chiuso senza conseguenze;
  curva → dopo la prima sconfitta compare «La curva ti aspetta»: «🧣 Vado sotto la curva» = mantenuto, «Rientro negli spogliatoi» = tradito.
- **Conseguenze nel testo**: mantenuto = popolarità +4, morale +3, voce nel diario, cognome nei cori di sostegno del tuo club
  (35% dei cori di sostegno, finché resti nel club) e riga di cronaca «🧣 In curva lo striscione per …» nelle 3 partite dopo;
  tradito = popolarità −4, morale −3, voce nel diario, fischi nei cori (45% dei cori di sostegno) e riga «📢 Fischi dalla curva per
  … Lo striscione dice: «…»» nelle 3 partite dopo (per «resta»: quando ritrovi il vecchio club, fino alla stagione dopo).
  Niente in Nazionale né al provino.
- Campo nuovo pigro `player.patto872` (nessun salto di SAVE_VERSION: un salvataggio senza il campo semplicemente non ha patti).

## Scelte notturne (la più sobria, da confermare se vuoi)
1. «Non segnare nel derby» conta come patto tradito (stessa pena del tradimento vero, solo 3 partite). Alternativa: solo «deluso».
2. Dire «Non prometto niente» non ha conseguenze.
3. Cambio club con un patto derby/curva aperto, derby non giocato, stagione senza sconfitte: patto chiuso senza conseguenze.
4. Il cognome nei cori resta finché resti nel club (non scade); lo striscione per te dura 3 partite.
5. I testi dei cori del patto sono in italiano anche nelle leghe estere (come i cori col cognome di oggi, `cori291`).

## Cosa NON cambia
Motore, highlight, 3D, economia, classifiche; i cori ambientali senza patto; `curvaView`; i cori di fine partita col cognome.

## Controlli
- `npm run patto-872` (nuovo, MAPPA riga src/18|src/10): **verde OK** e **rosso atteso OK** (`__CPM_NO_G872`: A, B e C cadono).
  A logica pura (3 tipi di richiesta, 11 verdetti, applica, partita, coro) · B Home vera a 412: riquadro in «Da decidere», promessa
  scritta, «La curva ti aspetta» → mantenuto, diario, popolarità 50→54 · C due partite vere dal salvataggio S12: riga di cronaca
  dello striscione (per te / fischi) e un coro del patto entro 90 s (per il coro la sonda fissa il dado con `__CPM_R872`, solo banco).
  Prima stesura: un coro dei fischi non arrivato in 90 s su un giro (dado al 45%): riparato provocandolo dalla sonda, non abbassando nulla.
- `audit-copyright`: verde (nessun riferimento al mondo reale).
- `save-compat`: 15 pass · 0 fail.
- `tripath-chokepoint`: PASS. `mappa-unica`: verde col verde, rosso con la mappa vecchia. `test:logic`: 51 pass · 0 fail.
- `career-critical` (11 passi, career-invariants compreso): tutti PASS, uscita 0. `stab-nat-trigger-test`: coerente da tutti i path. `career-sim-test`: CARRIERA OK su 2 stagioni, 0 errori di pagina.
- Catena completa (gate 14/14, partita-vera, ecc.): **non girata nella sessione**, la fa il trenino su GitHub come da mandato.

## Foto (412 px)
`docs/sviluppo/giro872/patto-richiesta-412.png` (la richiesta) · `patto-sconfitta-412.png` (dopo la sconfitta). Nome di prova, nessuna figurina.

## Resta aperto
- Pezzo 2 (voce nuova): **striscioni del patto in 3D** sulla balaustra della curva (per te / contro), stessi testi di `pattoInPartita872`.
- Le cinque scelte notturne qui sopra, se vuoi cambiarne qualcuna.
