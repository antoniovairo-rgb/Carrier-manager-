# Rapporto giro 698 — PO-868: una fine vera per le scene forzate del banco

Ramo `sviluppo/giro698-fine-scena-banco`, da main (064481f8 al momento dell'ultimo controllo; partito da 5b8061b8). Il giro 683
(`sviluppo/giro683-banco-posizioni-ferme`, tocca `lib/harness.mjs` e `misura-598.mjs`) **non è su main**: sono partito da main e ho
scritto in punti diversi dei due file (fondo di harness.mjs; ramo `tempoScena` di scene598), così l'unione non dovrebbe avere conflitti.
Non posso confermarlo senza provarla.

## Causa misurata
Sonda nuova `misura-698.mjs` (corpi accesi, teatro acceso, `__CPM_CINE`, scene gi18 e gi47, esito riuscito e fallito, 16 s di scena
guardati dopo la risoluzione, 6,3 fps):
- la fase **non lascia mai** `hl_result` (4 scene su 4);
- il 3D smette di essere occupato a 3,9-6,8 s di scena;
- il gioco **chiama già** `handleContinue` dall'auto-avanzamento (finestra d'esito + attesa della scena 7.461): il registro
  `__CPM_WAIT461` lo mostra (ultimo passo con il 3D libero, poi niente più attese). Ma sotto forzatura `handleContinue` esce alla
  prima riga (6.78: la scena forzata è un campione statico) e non lo segna da nessuna parte (`__CPM_CONT461` è scritto dopo l'uscita,
  `__CPM_FINE241` solo con `__CPM_REC241`).

Quindi la fine della scena c'era, era solo invisibile alle sonde: aspettavano un'uscita da `hl_result` che non arriva e finivano
sempre sul loro tetto (scene598 e scene642: 3,5 s di scena fissi, cioè spesso prima che la conclusione finisse).

## Cosa cambia
- **src/15** (`handleContinue`, prima dell'uscita della forzatura): solo sotto banco (`cpmtest`/`_SIT_TEST`) si scrive un record in
  `window.__CPM_FINE698` (numero progressivo `__CPM_FINE698N`, scena, fase, orologio di scena `ck`, 3D occupato sì/no, forzatura sì/no).
  Solo un push in try/catch: nessun effetto sul gioco né sul percorso del giocatore. Rosso `__CPM_NO_G698`.
- **lib/harness.mjs**: `fineScena698(page)` (contatore) e `fineScena698Dopo(page, n0)` (record).
- **misura-598.mjs** (`scene598`, ramo `tempoScena`) e **misura-642.mjs** (`scene642`, ramo `tempoScena`): la scena finisce quando il
  gioco la chiude (fine segnata, almeno 0,5 s / `minimo` di scena); `tetto` 20 s di scena (rete 150 s di parete) è solo la rete e chi ci
  arriva va in `tetti` = non giudicata. Ritirata: `fine:false` o `CPM_NO_FINE698=1` = percorso dei giri 663/672.
- Guardiano **`npm run fine-698`** (riga src/15 della MAPPA, `mappa-unica` verde).

## Cosa NON cambia
La forzatura resta un campione statico: `hl_result` non si chiude e nessun gestore cambia (la fine è un testimone, non un'uscita). Il
percorso non-`tempoScena` di scene598/642 (bracci rossi dei giri 663/672) è intatto. Il gate (forzato, senza `__CPM_CINE`) scrive solo
il record in più.

## Esiti dei controlli
- `fine-698` verde: fine a 6,8 · 5,05 · 5,8 · 3,85 s di scena, sempre col 3D libero, forzatura attiva, fase ancora `hl_result`;
  scene598 chiusa dalla fine a 5,15 s, nessun tetto. Rosso: nessuna fine segnata, scene598 sul tetto (10 s) → come atteso.
- Guardiani costruiti sulle sonde, col percorso nuovo: `piede-598` ✅ (verde+rosso), `scatto-638` ✅, `angolo-642` ✅, `fallo-631` ✅,
  `deviazione-628` ✅ **da solo** (8 deviazioni, max 0,53 u).
- ⚠️ `deviazione-628` è **rosso sotto carico con entrambi i percorsi**: in parallelo con un altro guardiano il percorso nuovo ha dato
  max 0,61 u e 0,89 u su gi22/fail (soglia 0,60), il percorso vecchio (`CPM_NO_FINE698=1`) «non giudicato» (4 deviazioni toccate su 5).
  Non dipende da questa modifica; la soglia non l'ho toccata.
- `test:logic` ✅ · `save-compat` ✅ 15/15 · `replay` ✅. `check-src` ok dopo `build-src`.
- **Non girati**: gate 14/14 e catena completa (la modifica al gioco è un testimone sotto banco). Il trenino del ramo li sceglierà
  dalla riga src/15; `lib/harness.mjs` non ha una riga sua, quindi probabilmente farà girare il treno completo.

## Cosa resta aperto
- Le altre sonde che aspettano «l'uscita da hl_result» fuori da scene598/scene642 (es. `lib/camera-241.mjs`, `misura-364.mjs` usano
  `__CPM_FINE241` con `__CPM_REC241`) non le ho toccate: possono passare a `fineScena698` quando servirà.
- Le scene adesso durano di più (4-7 s invece di 3,5): una scena forzata parte coi corpi lasciati dalla precedente, quindi le scene
  successive partono da posizioni un po' diverse rispetto a prima.

Voce nuova: `deviazione-628` è rosso quando gira in parallelo con un altro guardiano (gi22/fail piede-pallone 0,61-0,89 u, oppure 4
deviazioni su 5 col percorso vecchio), verde da solo: è un guardiano sensibile al carico, come scatto-638 (voce del giro 663).
