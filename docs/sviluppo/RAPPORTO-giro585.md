# Rapporto giro 585 — PO-759: il tunnel fatto da noi e la sua scena di nuovo in partita

Ramo `sviluppo/giro585-tunnel`. Base: `sviluppo/giro584-elastico` (commit cf3c6db, contiene 577 e 578). Il punto in comune
di `_mkGestures` (src/12) è stato rispettato: il tunnel si aggiunge dopo l'elastico, con lo stesso schema.
GAME_VERSION e docs/governo non toccati. Zone dei giri 581 (abito del mister) e 582 (difesa) non toccate.

## Causa misurata
- Dal 01/10 (7.999.95) il tunnel non aveva né una clip né una scena: gi98 era diventata «Dribbling stretto in area!» con
  «Dribbling stretto e tiro netto», la parola «tunnel» era vietata da `etichette-95` e la regola di `GESTI_PROMESSI` (src/04)
  avrebbe sospeso la scheda.
- Misurato col braccio rosso del guardiano (codice nuovo spento): `gestoCollegato('tunnel')` falso, gi98 sospesa, `deriveHL`
  dava pre `dribble_feint`, nessuna clip `tunnel` sul corpo, nessun tratto del pallone di tipo «tunnel».

## Cosa cambia
- **src/12**
  - Blocco `TUNNEL585-INIZIO..FINE`: tabella `CHIAVI585` per `_sterzata570` (base = conduzione). Il destro si allunga avanti
    a punta in fuori e tocca il pallone in avanti (u 0,12-0,24), poi la corsa. Destro e specchiato per il mancino.
  - Posa `gambe585` per il difensore: idle fermo (`_fermo577`) con le cosce aperte di traverso (`CHIAVI585D`) e i piedi a
    terra (`_aTerra366`). Senza, le caviglie erano a 0,25-0,30 u, meno del pallone (diametro 0,40).
  - `_mkGestures` monta `tunnel` e `gambe585`; `_scegliGesto23` sceglie la clip (specchiata per il mancino); il tratto
    «feint» della sequenza la arma.
  - Volo del pallone («TUNNEL585 VOLO»): resta al piede fino al tocco, poi corre a terra in linea fino al punto fra le
    caviglie del difensore (misurato sulle ossa del corpo disegnato), poi 2,6 u oltre. Nel tratto «raccolta» rotola sulla sua
    linea, mai indietro, fino al piede dell'eroe, che intanto gli gira attorno.
  - Il difensore del duello sta davanti all'eroe sulla sua linea, guarda l'eroe, non viene spinto di lato dalla separazione
    dei corpi né dalla guardia del giro 226 finché il pallone non è passato.
  - **Attesa dell'uomo**: il tocco non parte finché il difensore non è a 1,5 u dal suo posto (3,2 u davanti all'eroe), al
    massimo 1,2 s. Aggiunta dopo che `dribbling-226` ha trovato un difetto vero (vedi sotto).
  - Testimone `__CPM_TUN585` (solo banco).
- **src/11**: `hlPreDribble` riconosce `tunnel|tra/fra/in mezzo alle gambe` → `'tunnel'`; nuovo copione della sequenza
  DRIBBLE_SHOT col tunnel: conduzione, tocco fra le gambe, raccolta, scatto, tiro.
- **src/04**: `GESTI_COLLEGATI.tunnel='tunnel585'`; gi98 torna «🌀 Tunnel in area! Passa in mezzo.» con «🌀 Tunnel e tiro netto».
- **Guardiano** `npm run tunnel-585` (nuovo, nella riga della MAPPA accanto a `elastico-584`), provini `npm run provini-585`,
  sonda foto `foto-585.mjs`.
- **`lib/dribbling-226.mjs`**: i fotogrammi dei tratti di tipo «tunnel» non contano più come «pallone controllato al piede».
  Lì il pallone lascia il piede apposta; quel tratto lo giudica `tunnel-585`. Nessuna soglia cambiata.
- Rosso `__CPM_NO_G585`: niente clip, scheda di nuovo sospesa, pre torna `dribble_feint`, nessun tratto «tunnel».

## Cosa NON cambia
- Probabilità ed esiti di gi98; le sue altre azioni.
- gi40 «Dribbling stretto e tiro» (un tempo «Tunnel perfetto») resta com'è: il mandato chiedeva la scena del tunnel.
- Sombrero, rabona e hocus pocus restano per i prossimi giri.

## Controlli (corpi accesi)
- **tunnel-585**: PASS, 125 s. Verde 3/3:
  - fallito, destro (pagina nuova): fra le caviglie, margine 0,292 u, varco 0,626, quota 0,22, eroe-difensore minimo 1,11 u;
  - riuscito, destro: margine 0,445, varco 0,952, minimo 1,05 u;
  - riuscito, mancino: margine 0,406, varco 0,837, minimo 1,01 u.
  - Rosso come atteso: tabella rossa, provini rossi, partita 0/3.
- **Provini** (clip misurate fuori dal gioco): tunnel585 piede avanti 57,3 cm a u 0,27, punta in fuori 35,6° (conduzione
  destra 46,2 cm, 13,6°); specchiato 68,3 cm, 34,3° (conduzione sinistra 53,2 cm, 0,3°); gambe585 caviglie a 93,4 cm contro
  47 della posa ferma; sotto il prato 0. ⚠️ Le soglie dei provini sono state fissate dopo la prima misura.
- **dribbling-226** (catalogo intero, 15 azioni × riuscito/fallito):
  - prima stesura: gi98 rosso nei due esiti. Misurato su pagina nuova col tunnel fallito: difensore a 11 u all'inizio della
    conduzione e a 5,9 u al tocco; il pallone partiva di traverso verso di lui (z da -1,9 a -6,2). Difetto vero, corretto con
    l'attesa dell'uomo.
  - dopo la correzione: VERDE 29/30. gi98 fallito duello 1,5 u, riuscito 1,32 u, pallone al piede fuori dal tunnel max 0,95 u.
  - **rosso residuo**: gi110 k0 riuscito (velo, giro 578), «duello NON GIUDICATO», 2 volte su 2. Misurato sulla base del giro
    584 senza il tunnel (stessa sonda, due pagine): duello non giudicato anche lì. È precedente a questo giro e non viene dal
    tunnel.
  - braccio rosso (`__CPM_NO_G226`): rosso come atteso.
- **validate-situations**: 14/14 PASS, fingerprint 00001505, 0 fallimenti (ripetuto dopo la correzione).
- Prima della correzione dell'attesa, tutti verdi: `mappa-unica`, `etichette-95` (parole ancora vietate: solo hocus, rabona),
  `scene-disegnabili` (sospesa solo 138), `gesto-vocabolario`, `elastico-584` (102 s). Non li ho ripetuti dopo: la correzione
  tocca solo i rami del tunnel (`_tn6`, `_tn585d`) e la misura di `dribbling-226`.

## Foto (`/mnt/project-files/giro585/`, copia in `docs/sviluppo/giro585/`)
- `prima-conduzione.jpg`, `prima-difensore-fermo.jpg`: com'era (conduzione generica, difensore a gambe chiuse).
- `dopo-tunnel-destro.jpg`, `dopo-tunnel-sinistro.jpg`, `dopo-difensore-gambe-aperte.jpg`: la clip e la posa.
- `dopo-tunnel-partita-sequenza.jpg`: quattro momenti del tocco in partita; a 0,36 e 0,48 il pallone è fra le gambe aperte.
  Le foto sono di prima dell'attesa dell'uomo; la scena dopo il tocco non cambia.

## Cosa resta aperto
- Non verificato sul telefono: non posso confermare la resa sul dispositivo.
- In headless la camera è lontana dall'azione: il gesto si vede piccolo.
- Il ginocchio dell'eroe nell'accompagnamento sale parecchio.
- In partita il pallone, alla raccolta, aspetta l'eroe e scivola di circa 0,9 u verso il piede.
- Se il difensore non arriva entro 1,2 s il tocco parte lo stesso verso di lui: non l'ho visto succedere dopo la correzione,
  ma non posso escluderlo.
- gi110 velo: duello non giudicato nel riuscito, precedente (giro 578).
