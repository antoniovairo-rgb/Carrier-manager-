# Rapporto giro 674 — PO-670: riparare il guardiano `portatore-286` (gi54)

Ramo `sviluppo/giro674-portatore-286`, da main `17bb9962` (7.999.262). Nessun file del gioco toccato, nessun cambio di
GAME_VERSION, docs/governo non toccato.

## Esito in breve

Il difetto stava nel **guardiano**, non nel gioco. Su gi54 («L'avversario passa») l'avversario col pallone lo passa a un
compagno durante la lettura; il guardiano giudicava per tutta la finestra il corpo «più spesso vicino al pallone», quindi
giudicava anche il **ricevente prima che ricevesse**, mentre faceva la sua attesa attiva (0,4-0,7 u, legittima: il giro 286
ferma solo chi ha il pallone). Ora ogni portatore si giudica solo mentre ha il pallone. Verde 0 su 9 e rosso 7 su 7 in tre
corse complete, due delle quali in parallelo fra loro e una con tre processori occupati.

## Causa misurata

Sonda nuova `tests/visual/misura-674.mjs` (pagina nuova per caso, GLB acceso, `__CPM_PRESENT=1`, un campione per fotogramma col
tempo di scena, più tempo reale, pallone logico e corpi 15-19).

- **Il pallone logico della scena difensiva lo muove il pressing a orologio da polso**: `_tick84` in src/15, `setInterval` a
  700 ms **reali** nelle scene `def`. La finestra del guardiano si conta in **secondi di scena** (giusto, ma sul banco un
  secondo di scena costa 1,3 s reali senza carico e circa 2,2 s con 4 processori occupati).
- Più tempo reale per secondo di scena = più passi del pallone logico dentro la finestra. Quando il pallone logico arriva
  3 u più vicino a un altro avversario, il 3D riaggancia (regola del giro 293) e il pallone viaggia 17 → 16: un passaggio,
  che è proprio il contenuto della scena.
- Stesso nome (stesso seme), 8 pagine: **senza carico 0 su 8** con il passaggio nella finestra, **con 4 processori occupati
  4 su 8**. Nelle tracce il 17 dopo aver passato resta fermo (blocco `lk286`), il 16 è fermo dal primo fotogramma in cui è
  portatore (`tc=1` → `_k286=0`). Il movimento contato come difetto è solo quello del 16 *prima* del passaggio.
- È il «2 difetti su 16» del giro 364 e il «si aggancia al 19 invece che al 15» (numerazione di allora): il guardiano
  sceglieva il corpo sbagliato da giudicare, non il gioco il portatore sbagliato.

Confronto sulle **stesse registrazioni** (`CPM_CONFRONTO=1`, gi54 × 8, nome fisso `ProvaHv`, 4 processori occupati):
regola di prima **2 difetti** (1,2 inversioni/s, escursione 0,51 u, entrambi nei casi col passaggio), regola nuova **0**.
In una delle corse in parallelo la regola di prima segnava anche **gi31** (cambio di portatore 19 → 20, 1,18 inversioni/s):
stessa famiglia, la nuova regola lo giudica verde (0 inversioni nei due tratti).

## Cosa cambia (solo `tests/visual/portatore-286.mjs`)

- Il portatore è l'ultimo corpo arrivato **entro 1 u dal pallone in due degli ultimi tre fotogrammi** (un pallone in volo che
  sfiora un corpo non lo fa portatore; il battitore del rosso, che sta sul pallone un fotogramma sì e uno no, sì) e resta tale
  finché un altro non ci arriva. Ogni portatore si giudica nel suo tratto; durata, inversioni al secondo ed escursione massima
  si sommano sui tratti. Soglie invariate (1 inversione/s, 0,5 u, isteresi 0,12 u, minimo 2,5 s di scena giudicabili).
- La riga di ogni caso dice i tratti («tratti col pallone 16 2,5 s, 17 1,6 s»).
- Interruttori del banco: `CPM_NO_G674=1` giudica con la regola di prima; `CPM_CONFRONTO=1` stampa le due regole sulla stessa
  registrazione; `CPM_NOME=<nome>` stesso seme per tutti i casi (gi54 con `ProvaHv` è quella che passa il pallone).
- Prima stesura bocciata dal mio braccio rosso: con «due fotogrammi di fila» i tre battitori del rosso uscivano «non
  giudicati» (rosso 4 su 7, «il guardiano non separa»). Corretto con «due su tre».

## Cosa NON cambia

Il gioco (nessun file in src/), le soglie del guardiano, le scene e i nomi dei casi, il braccio rosso del gioco
(`__CPM_NO_G286`). Il pressing a orologio da polso resta com'è: sul telefono a 60 fotogrammi tempo reale e tempo di scena
coincidono, il passaggio arriva semplicemente più tardi; non è un difetto visibile. Il guardiano aspettava già in secondi di
scena (`__CPM_SCENET`): la soluzione del giro 663 qui era già applicata, il problema era cosa giudicare, non quanto aspettare.

## Controlli

| Controllo | Esito |
|---|---|
| `portatore-286` corsa C (in parallelo con D) | verde 0/9 · rosso 7/7 · uscita 0 |
| `portatore-286` corsa D (in parallelo con C) | verde 0/9 · rosso 7/7 · uscita 0 |
| `portatore-286` corsa E (3 processori occupati) | verde 0/9 · rosso 7/7 · uscita 0; gi54 del verde col passaggio (16 2,5 s + 17 1,6 s) giudicata verde |
| gi54 × 8 sotto carico, `CPM_CONFRONTO=1` | regola di prima 2 difetti, nuova 0 |
| `npm run mappa-unica` | verde |

Il guardiano ha già la sua riga nella MAPPA (righe src/12-/13-); `misura-674.mjs` non è nominata da script npm né da codice,
quindi è neutra per il trenino. Catena del gioco non necessaria: nessun file del gioco toccato.

## Cosa resta aperto

- `portatore-286` è in `ROSSI-DICHIARATI.json` («già rosso nel treno della 7.999.200»): toglierlo è compito della madre/treno,
  dopo una corsa del treno che lo veda verde.
- Non posso confermare che il «già rosso» del treno 7.999.200 fosse solo questo caso: quel log non è sul ramo. Le misure qui
  dicono che l'unico rosso riprodotto (gi54, e gi31 una volta) è questo.
