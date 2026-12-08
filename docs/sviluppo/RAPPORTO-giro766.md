# Rapporto giro 766 (PO-957) — il braccio rosso di npd-699 torna a vedere il difetto

Antonio, in breve: il guardiano `npd-699` aveva il braccio rosso cieco. Ora la sonda provoca da sola lo specchio avanti e il rosso cade di nuovo. Il gioco non è toccato (nessun file in `src/`, nessun cambio di versione).

## Misura (prima)
- Sulla build attuale (main, 7.999.272) lo specchio `matchPlayersRef` non era mai avanti: `same` = 1 su tutte le righe in 6 giri (9, 9, 9, 14, 14, 14 righe), e `npd` = `npdC` ovunque. Conferma quanto visto sul banco della 273 (0 righe su 13).
- Provocazioni che NON bastano: CPU rallentata ×6 e ×20 (1 riga su 9, solo l'ultima, forse effetto dello stop); compiti di React ritardati di 30, 150, 400, 900 ms (0 righe).

## Causa (misurata con una strumentazione temporanea, già tolta)
Lo specchio è avanti solo quando l'aggiornamento delle posizioni (battito del motore) viene eseguito «subito», dentro la chiamata, invece che al disegno dopo. Contati 310 aggiornamenti in 14 minuti di gioco: 32 «subito» (~10%). La riga di cronaca esce al battito del minuto; lo specchio è avanti su quella riga solo se proprio quel battito era «subito». Col disegno quieto succede troppo di rado per essere visto in 13 righe.
- Un doppio tocco sulla pausa (due clic nello stesso istante, il clock non si ferma) ogni P ms fa rifare disegni al componente fra un battito e l'altro: gli aggiornamenti «subito» salgono da 34 a 70 per giro.
- Sul gioco pulito, 14 righe: P=450 → 2 righe con `npd` ≠ `npdC`; P=200 → 3; P=120 → 4. Non posso confermare il perché esatto dentro React (è una mia ipotesi sullo stato del componente), confermo solo il numero.

## Cosa cambia
- `tests/visual/npd-699.mjs`: `provoca766()` accende il doppio tocco sulla pausa ogni 120 ms (`CPM_P699` per cambiarlo, 0 lo spegne) su entrambe le pagine di ENTRAMBI i bracci.
- `tests/visual/sonda-npd-699.mjs`: stessa provocazione con `P=<ms>`.
- Il verde ora regge anche sotto provocazione: è un controllo più forte di prima.

## Cosa NON cambia
Gioco, `GAME_VERSION`, docs/governo, soglie di altri guardiani, regole del verde/rosso di `npd-699`.

## Esiti
- `npm run npd-699` due volte di fila, ~102 s ciascuna: VERDE 2/2. Verde: 13 righe, `npd` identico sulle due pagine, 0 righe fuori dal confermato (specchio avanti su 12 e 15 righe, ignorato). Rosso: 8 e 7 righe lette dallo specchio avanti, 2 e 1 diverse fra le due pagine.
- `npm run mappa-unica`: verde (il guardiano non cambia riga né file di MAPPA).
- Non girato qui: catena completa e trenino (il guardiano è un controllo; le prove pesanti le fa il trenino sul push del ramo).

## Aperto
- La provocazione è statistica (7-8 righe su 13 nei due giri, mai zero): se un giorno il rosso torna cieco, il numero di righe fuori dal confermato scende a 0 e il guardiano lo dice già («non vede il difetto»).
- Voce nuova: `npd-699` con la provocazione sta in ~102 s, uguale a prima; nessun cambio a DURATE-GUARDIANI.
