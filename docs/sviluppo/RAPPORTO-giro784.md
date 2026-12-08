# Rapporto giro 784 — PO-1000: «Tobia Ferrante» diverge a velocità diverse

Ramo `sviluppo/giro784-riproduci175`, da main 7.999.275 (724bf265).

## In breve
La divergenza c'era davvero ed era nel gioco. La scena del 29' faceva nascere l'eroe dal **bersaglio del pallone del gioco fluido**, un valore che all'apertura della scena dipende dal tempo reale. Ora, nel gioco vero col motore, il punto di nascita viene dallo **stato del motore**. Dopo la correzione: `riproduci-175` dà 5 nomi su 5 identici a 1×, 1,5× e 2×, e sotto carico 28 partite su 28 sono identiche (prima 2 su 64 divergevano).

## Misura prima di correggere
- **Su main, in condizioni normali, non si riproduce:** due prove complete, 5 nomi su 5 identici. «Tobia Ferrante» fa 0-3 a tutte le velocità. Stesso esito sul commit del giro 756 e con il processore rallentato via CDP (×3, ×6).
- **Sul treno di stanotte (8/12, corsa 47960091661, parte 14) è rosso a 1×, non a 1,5×:** 3-2 contro 0-3, prima differenza alla voce 105: `turn motore-contrasto 30'` invece di `scena reattiva 32'`. È la stessa voce che il giro 756 aveva visto a 1,5×.
- **In locale esce solo sotto carico.** Con la sonda nuova `sonda-784.mjs` (10-14 partite di «Tobia Ferrante» insieme) diverge 2 volte su circa 64 partite, sempre alla voce 105.

## Causa misurata
`sonda-784` registra ogni chiamata al motore (tick e richieste). Il risultato:
1. Fino al 29' il motore riceve gli stessi ingressi, chiamata per chiamata, nel giro buono e in quello divergente. Anche l'occasione «fra le linee» del motore è la stessa (64,7 / 43,7).
2. La prima differenza è la posizione dell'eroe nella scena del 29': **65,052 / 41,829** nei giri buoni, **65,145 / 41,834** in quello divergente. Questa posizione entra nel motore tramite `xgPunto`, `probEroe` e `riprendi`, e da lì la partita si separa (3-2 contro 0-3).
3. Il punto di nascita (`_pv`, src/15) era il bersaglio del pallone del gioco fluido (`ballTargetRef`). All'apertura vale 65,052 / 41,829, mentre il pallone del motore è fermo a 65,25 / 43,69. Il testimone `__CPM_W784` lo mostra in ogni giro. Quel valore lo scrivono la posizione dell'eroe a schermo e il congelamento del bersaglio al cambio di fase. L'eroe a schermo alterna lo specchio del motore e la deriva a intervallo, quindi quale valore c'è all'apertura dipende da quanto è caricato il processore.

Non sono riuscito a isolare quale scrittore produce esattamente 65,052. Sono 34 punti di scrittura, e serve solo sapere che il valore non viene dal motore. **Non posso confermare quale dei due arrivi per ultimo.**

## Cosa cambia
- `src/15-live-match.jsx`, messa in scena di una scena **non incatenata e non forzata**, nel gioco col motore: il punto di nascita è il bersaglio del pallone calcolato dallo **stato del motore**, con la stessa regola dello specchio `_specchi898` (arco, poi volo, poi pallone). Fra il battito che apre la scena e la messa in scena il motore è fermo (guardia 712), quindi il punto dipende solo dalla partita.
- Rosso `__CPM_NO_G784`: ripristina il comportamento di prima.
- Gancio solo collaudo (`?cpmtest=1`): `__CPM_SPOSTA784=d` sposta di d il bersaglio che la messa in scena trova. Serve a provocare la differenza in modo ripetibile.
- Testimone solo collaudo: `__CPM_W784` registra il punto del motore e il bersaglio che c'era prima.
- `CARRIER-MANAGER-AV.html` è ricomposto con `build-src`, e `check-src` non segnala problemi.

## Cosa NON cambia
- Le scene incatenate (punto d'assestamento del giro 175), le scene forzate (banco, «Rivedi»), i piazzati con `lockMovement` e le partite senza motore restano come prima.
- Il gate forza le scene, quindi non è toccato.
- Nessuna soglia di altri guardiani toccata. Nessun cambio a GAME_VERSION, main, docs/governo o ROSSI-DICHIARATI.
- I risultati delle partite cambiano, perché le scene nascono in un punto diverso: «Tobia Ferrante» ora fa 3-2 e «Collaudo Salienti» 2-0, a tutte le velocità. È un effetto atteso: le partite cambiano, ma ora sono identiche fra le velocità.

## Guardiano `npm run riproduci-784` (~3 min)
- **A, statico:** il punto prende prima il motore, con la regola dello specchio. Esclude incatenate, forzate e interruttore. Il gancio vive solo sotto cpmtest.
- **B, partite:** «Tobia Ferrante» a 1× senza modifiche e a 2× con `__CPM_SPOSTA784=0,3`, fino al 40', confronto fino al 37'.
  - **VERDE:** identiche (141 voci). Il testimone dice che la scena del 29' nasce su 65,25 / 43,69, il pallone del motore, mentre il bersaglio vecchio era 65,052 / 41,829.
  - **ROSSO (`__CPM_NO_G784`):** si separano **alla voce 105**, la stessa del treno e della divergenza naturale.
- **MAPPA:** `riproduci-784` è in testa alla riga `src/15-`, e c'è una riga sua per `tests/visual/(riproduci|sonda)-784.mjs`. `npm run mappa-unica` è verde.

## Esiti dei controlli
| Controllo | Esito | Note |
|---|---|---|
| `riproduci-784` | **verde / rosso cade** | vedi sopra |
| `mappa-unica` | verde | |
| `riproduci-175` braccio B | **verde, 5 su 5** | 1× · 1,5× · 2× identici per tutti i nomi (Tobia 3-2, 290 voci) |
| `riproduci-175` braccio C (corpi 3D accesi) | **rosso, 2 su 2 uguale** | vedi «Cosa resta aperto» |
| sonda-784 sotto carico | 28 su 28 identiche | 2 giri da 14 partite insieme, fino al 37'. Prima della correzione erano 2 divergenti su ~64 |
| catena completa | **non girata qui** | la gioca il trenino su GitHub al push (righe `src/15-` della MAPPA + sentinelle) |

## Cosa resta aperto
- **Braccio C di `riproduci-175`:** «Collaudo Salienti» coi corpi accesi diverge al 65' (voce 201: `angolo642` contro `rip202`). La traccia di `sonda-784` mostra il motivo: alla ripresa dopo la scena del 65' il motore riceve `riprendi lato home` + `chiedi.angolo` coi corpi accesi, e `riprendi lato away` coi corpi spenti. È la **deviazione del giro 642**: la tocca il corpo 3D del difensore e decide la ripresa (calcio d'angolo) nel motore. Succede in 2 giri su 2, quindi non dipende dal tempo reale ma dal fatto che il 3D sia acceso. Prima di questo giro non usciva perché la partita di «Collaudo Salienti» era un'altra (sul treno di stanotte C era verde). Va contro la direttiva «l'highlight 3D rappresenta ciò che il motore ha già deciso». Non l'ho toccata: serve che sia il motore a decidere la deviazione, ed è un'altra voce. Per questo **`riproduci-175` resta rosso**, ma per il braccio C e non più per la velocità.
- Lo scrittore esatto del vecchio bersaglio (65,052) non è identificato: vedi «Causa misurata».

Voce nuova: la deviazione del giro 642 (decisa dal corpo 3D del difensore) cambia la ripresa nel motore (`chiedi.angolo` e lato di `riprendi`), quindi una partita coi corpi accesi non è uguale a quella coi corpi spenti. Si vede in `riproduci-175` braccio C, «Collaudo Salienti» al 65', 2 su 2. Il motore deve decidere la deviazione e il 3D mostrarla.
Voce nuova: altri lettori del bersaglio del pallone del gioco fluido (`ballTargetRef`) dentro la logica che entra nel motore potrebbero avere lo stesso difetto d'istante (vicina a PO-1001). La sonda `sonda-784` serve a cercarli: traccia gli ingressi del motore sotto carico.
