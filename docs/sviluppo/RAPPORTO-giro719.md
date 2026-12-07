# Rapporto giro 719 — PO-949 «la clip del tuffo del portiere parte anche quando la posizione non si sposta, dal lato sbagliato rispetto al pallone»

Ramo `sviluppo/giro719-tuffo-lato`, creato dal ramo del giro 710 (`323a173`, non ancora su main: main era a 7.999.266).
GAME_VERSION, main, docs/governo, ROSSI-DICHIARATI non toccati.

## 1. Misura: su quali rami succede

Testimoni nuovi (src/12, solo sonde, `window.__CPM_REC719`):
- `__CPM_W719` nel driver del tuffo: per ogni tuffo eseguito il sito che l'ha armato (tag di `__CPM_GK799`), il lato deciso
  (`oppDiveDir`), partenza e bersaglio in z, il pallone nel fotogramma più vicino al piano del portiere e, a corpi accesi, dove sta la
  TESTA del corpo disegnato rispetto alla radice (il lato che si vede);
- `__CPM_M719` al montaggio della clip GLB (lato chiesto `_lato23`); `__CPM_X719` per fotogramma: clip a schermo del lato opposto a quello deciso.

Sonda `tests/visual/misura-719.mjs`: partite vere dal salvataggio S12 (pilota automatico, «seeded» e «assist»), pagina nuova per partita.

| corsa | tuffi | lato deciso sbagliato rispetto al pallone | clip a schermo dal lato opposto |
|---|---|---|---|
| corpi spenti, semi 1234 e 7, «seeded» | 12 | 0 | — |
| corpi spenti, semi 1234 e 99, «assist» | 10 | 0 | — |
| corpi accesi, semi 1234 e 7, «seeded» + «assist» | 21 | 0 | **2** (stessa scena, seme 7, nei due piloti) |

Il lato **deciso** è giusto su tutti i siti misurati (T2, T3, T5, assist del giro 710, tuffi della cronaca). Il difetto è a schermo:

**Causa (seme 7, «Cross sul primo palo», assist).** Nella stessa scena partono due tuffi: il primo all'incornata (sito T3, lato −1,
clip `mx-goalkeeper-diving-save-2`), il secondo sul tiro del compagno (giro 710, lato +1, corpo da z −3,74 a −0,59). Il montaggio
della clip GLB (src/12, blocco dei gesti) rimonta solo se `_gName!==_want`: la clip è ancora «dive», quindi **non si rimonta**. Il
corpo trasla verso il pallone e la clip resta quella del tuffo di prima: testa a −4,07 u dalla radice, cioè dall'altra parte
(44 fotogrammi su 44 di quel tuffo).

Altro visto, non corretto qui:
- **gol del compagno (sito T5)**: 4 tuffi su 4 «fermi» (bersaglio a 0,05-0,1 u dalla partenza) col pallone che passa a 0,01-0,45 u
  dalla radice: la clip si stende di lato e il pallone entra dove stava. È il difetto che il **giro 702** (ramo
  `sviluppo/giro702-tuffi-portiere`, non ancora su main) cura con la guardia del gol del compagno («spiazzato»). Non l'ho duplicato.
- **Ramo «palo/fuori/murato» del tiro del compagno (giro 298) mai raggiunto**: `src/12` legge `P.hlMate298`, ma `src/15` non passa mai
  quella prop a `ThreeMatchView` (nessun commit l'ha mai passata: `git log -S"hlMate298={"` vuoto). Forzando l'esito «post» il 3D
  mostra comunque la parata. Quel ramo arma anche un tuffo senza portiere, lato e bersaglio. Voce nuova sotto.

## 2. Cosa cambia (src/12, un punto + un contatore)

- Il driver del portiere tiene un'identità del gesto (`sr.current._id719`): cresce a ogni armamento nuovo (oppActT riportato indietro,
  o primo fotogramma dopo un fotogramma senza gesto, o portiere diverso).
- Al montaggio della clip: se il portiere in reazione ha già montata «dive»/«block», il tuffo è NUOVO e la clip montata è del lato
  opposto a quello deciso, si rimonta (scelta del lato `_lato23` di sempre). Stesso lato: niente rimontaggio, niente scatto.

Rosso `__CPM_NO_G719` (torna il percorso di prima).

## Cosa NON cambia

Lato deciso, bersaglio, durata e tempi del tuffo; esiti, archi, respinte; il tuffo del giro 710; il portiere di casa; i corpi spenti
(il gate non vede questo difetto).

## 3. Dopo — misure (corpi accesi, seme 7, «seeded», pagina nuova)

| braccio | tuffi con la clip | con la clip opposta | fotogrammi opposti | tuffi nuovi su clip opposta / rimontati |
|---|---|---|---|---|
| verde | 7 | **0** | **0 su 300** | 1 / 1 |
| rosso `__CPM_NO_G719` | 7 | 1 | 44 su 308 | 1 / 0 |

Prima prova (stesso seme): verde 0 su 303, rosso 44 su 307. Nel verde il criterio «testa dall'altra parte del pallone» passa da 1 a 0.

Foto `docs/sviluppo/giro719/719-tuffo-prima-dopo.jpg` (corpi accesi, 412×915, ritagliata sulla porta, pallone sul piano del portiere):
prima il portiere è a terra verso il palo sinistro col pallone a destra; dopo è disteso verso il pallone.

Guardiano `npm run tuffo-719` (misura-719 a corpi accesi, seme 7, verde e rosso in parallelo, ~10 min): verde ≥3 tuffi con la clip, il
caso deve esserci (un tuffo nuovo su clip opposta), zero fotogrammi opposti; rosso almeno un tuffo con la clip opposta. Riga nella
MAPPA `src/12-|src/13-` e fra i LENTI.

## Controlli

Catena del giro `node ci-runner.mjs giro tuffo-719` sul build finale: **18/18 verdi** (mappa-unica, test:logic, save-compat, replay,
migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, **tuffo-719** 308 s,
career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). `mappa-unica` verde con la riga nuova.

Non girati da me (li gira il treno): parata-710, portiere-702 (non su questo ramo), gk-miss-229, portiere-295/410/525, che toccano
lo stesso portiere. Il rimontaggio scatta solo su un tuffo nuovo con clip del lato opposto (1 volta in una partita), quindi mi aspetto
verde, ma non posso confermarlo.

## Resta aperto

- I due tuffi nella stessa scena (incornata + tiro del compagno) restano: ora la clip segue il secondo, ma un portiere che si tuffa
  due volte in un'azione resta da valutare a occhio sul telefono. Non posso confermare la resa sul dispositivo.
- Voce nuova: «il tiro del compagno fuori / sul palo / murato (giro 298) non si vede mai in 3D: la prop `hlMate298` non arriva a
  ThreeMatchView, e il ramo del palo arma un tuffo senza portiere, lato né bersaglio».
- Il gol del compagno col pallone che attraversa il portiere: curato dal giro 702 quando sarà unito.
