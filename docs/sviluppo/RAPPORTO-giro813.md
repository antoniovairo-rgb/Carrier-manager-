# Rapporto giro 813 (PO-1001) — i lettori di `matchPlayersRef` nel tick leggono il motore

Antonio, ecco com'è andata.

## Cosa ho trovato (grep + misura)
In `src/15-live-match.jsx` ci sono 50 righe che nominano `matchPlayersRef`. Le ho divise così:
- **25 lettori di logica** (posizioni usate per decidere qualcosa): `decidi715`, l'assemblaggio del match state (711), il cast della scena (preludio 219), i candidati di squadra/portiere della scena (mpA, mpO, gkO), le catene 551/730, contropiede 750 (3 punti), gol costruito 847, geometria 856, n639, n555, npdN, portatore 641/642, ricevente 860, i due «portatore più vicino» (A e T).
- **Non toccati, e perché:** gli strumenti (`__CPM_MP`, `__CPM_SPOT073`, `__CPM_POS959`, i testimoni sotto `__CPM_REC`), i lettori che usano solo il nome o `gk` (rigorista 257, punizionista, cognome del marcatore 814, 6376), la nascita del motore (7067: il motore non c'è ancora), il ritorno al motore sotto i rossi 870/B3, le scritture dello specchio, il pressing 84 e la scena 23 (vivono nella scena, non nel tick), e `npd` (già sul motore dal giro 756).

Ho messo un testimone su ciascuno dei 25 (`window.__CPM_MP813`, solo con `__CPM_MP813ON`): per ogni lettore conta le chiamate, quante volte lo specchio era diverso dal motore in quell'istante e di quanto. Misurato con la sonda `misura-813.mjs` su **17 partite** (5 nomi, 1×/1,5×/2×, fino al 45' o al 90'):
- Col motore acceso **solo 3 lettori su 25 vengono chiamati**: `preludio219`, `n555`, `rcv860`. Gli altri 22 stanno in percorsi che il motore spegne (catene, contropiede, gol costruito…): con lui acceso non girano mai in queste partite.
- `n555` (il ricevente del passaggio che non torna indietro): **specchio 0,41 indietro al 23'** di «Marco Bellandi» e da lì la partita cambia (prima voce diversa del libro mastro al 25').
- `preludio219` (posizione del ricevente nel cast della scena): **7,07 di scarto al 78'** di «Livio Corradini». Il libro mastro non cambia (quella posizione va alla scena 3D, non al registro).
- `rcv860`: chiamato, mai diverso.

**Che dipenda dalla pagina l'ho visto**, ma non sempre: con lo specchio, 5 pagine su 6 della sonda trovavano `n555` indietro di 0,41; una pagina del giro (con la macchina carica) lo trovava allineato, e la sua partita era uguale a quella del motore. Quindi con lo specchio la stessa partita può uscire in due modi diversi a seconda della pagina: è lo stesso difetto d'istante del 699/756. Fra velocità diverse, invece, nelle mie partite non è mai cambiato niente (né col motore né con lo specchio).

## Cosa cambia nel gioco
- `src/15-live-match.jsx`: nuovo `_mp813(sito)` accanto a `_npdM756`. Rende lo specchio con x/y dei ventuno presi dal **motore** (`motoreRef.current._g`, stesso arrotondamento a 2 decimali di `stato()`, stesso abbinamento indice per indice di `_specchi898`); nomi, squadra e `gk` restano dallo specchio, l'eroe e l'arbitro restano dallo specchio. Senza motore rende lo specchio come prima. Non chiama `stato()` (che copia anche i contatori), quindi costa poco.
- I 25 lettori di logica passano da `_mp813('<nome>')`.
- **Rosso `window.__CPM_NO_G813`** = tutti i lettori sullo specchio, come su main.
- Effetto visibile: in alcune partite (es. «Marco Bellandi») la partita è diversa da quella di main dal momento in cui lo specchio era indietro; ora è la stessa su ogni pagina.

## Cosa NON cambia
- `matchPlayersRef`, `_mpC699`, `_npdM756` e chi scrive lo specchio: invariati.
- Nessuna soglia di altri guardiani toccata, nessun GAME_VERSION, niente in `docs/governo`.

## Guardiano `npm run lettori-813` (~85 s)
- **Statico:** A i 25 lettori passano da `_mp813` (una volta ciascuno); B `_mp813` rende lo specchio solo col rosso. Rosso statico `CPM_NO_G813=1` (testo coi lettori rimessi sullo specchio): **cade**.
- **Partite:** «Marco Bellandi» fino al 30', quattro pagine in parallelo (verde 1× e 2×, rosso 1× e 2×).
  - VERDE: il testimone ha visto lo specchio diverso dal motore almeno una volta (se no «non giudicato» = rosso), nessuna lettura ha usato una posizione diversa dal motore, libro mastro identico fra 1× e 2×.
  - ROSSO (`__CPM_NO_G813`): almeno una lettura ha usato lo specchio diverso dal motore, oppure le due pagine rosse danno partite diverse.
- Esiti: **3 verdi su 3** dopo la riparazione (rosso: 2+1, 1+1, 1+1 letture sullo specchio sbagliato; verde contro rosso: prima voce diversa 71, al 25').
- ⚠️ La prima versione (una sola pagina rossa) è stata **instabile** nel giro: una pagina rossa ha trovato lo specchio allineato. Ora le pagine rosse sono due, e il motivo è scritto nel guardiano.
- MAPPA: `lettori-813` nella riga `src/15-` e riga sua per `tests/visual/lettori-813.mjs`. `npm run mappa-unica` verde.

## Controlli
- `node ci-runner.mjs giro lettori-813` (guardiano + 17 sentinelle) su 7.999.277 col nuovo build: **18/18 verdi** (lettori-813 segnato instabile alla prima prova, poi riparato come sopra; save-compat, replay, career-critical, battito-264, partita-vera, gk-dive-sync, griglia-mobile, design-system, web-237, tunnel-285, home-298, schermate-97…).
- `build-src` + `check-src`: identico byte per byte.
- Non ho girato la catena completa né la mappa: le prove pesanti le fa il trenino quando il giro entra in un `lavoro/`. In particolare non ho girato `riproduci-175`, `npd-756`, `npd-699` e gli altri guardiani dei libri mastri di src/15: stanno nella riga `src/15-` e girano lì.

## Aperto
- Voce nuova: 22 dei 25 lettori di logica non vengono mai chiamati col motore acceso (17 partite). Sono percorsi che il motore ha sostituito: valutare se toglierli (meno codice da mantenere) o tenerli per i rossi 870/B3. Non l'ho fatto: fuori ambito.
- Voce nuova: `riproduci-175` «Tobia Ferrante» a 1,5× (dal 756): con la sonda di questo giro (prompt «starter», 90') 1× e 1,5× sono identici sia col motore sia con lo specchio, quindi non posso confermare che la causa sia uno di questi lettori.
- La sonda `misura-813.mjs` resta in tests/visual (non è un guardiano).
