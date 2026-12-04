# Giro 565 — `cerimonie-192`: il braccio «B eroe capitano» giudica l'alzata anche sul runner lento

Ramo `sviluppo/giro565-cerimonie-192` da `main` (`afd8476`, 7.999.244). Proposta (3) del giro 558 (`RAPPORTO-giro558.md` § 4).
Toccata **solo la sonda** `tests/visual/cerimonie-192.mjs`. Nessun file di `src/`, nessun ricomposto, `GAME_VERSION` invariata.

## 1. Causa (dal giro 558, riconfermata qui)

La cerimonia avanza sul tempo di scena (`ceremonyT += aDt`, `dt` tappato a 0,05). Con l'eroe capitano i beat sono `present` (~3,2 s
di scena) e poi `lift`: il braccio aspettava più di 12 fotogrammi di `lift`, cioè ~80 fotogrammi dall'inizio. Sul runner e con
la CPU ×6 i fotogrammi sono così lenti che l'alzata non arriva nei 300 s → «non giudicato» = rosso.

## 2. Cosa cambia

Non è servito un gancio nuovo: il gioco ne ha già due, solo banco, dal 7.429:
- `window.__CPM_CERT_SET` riscrive l'orologio della cerimonia (letto solo con `_CPM_TEST||_SIT_TEST`, cioè `?cpmtest=1`);
- `window.__CPM_CER425.beatsD` dichiara le durate seedate dei beat.

La sonda ora, per i due bracci «eroe capitano», fa ripartire l'orologio dall'**inizio del beat** che le serve (somma delle durate
precedenti + 0,02 s), invece che da 0:
- verde (`__CPM_EROE_CAPITANO192`): salta a `lift` (t = 3,16 s). Giudica: nessun capitano, nessun passaggio, coppa alle mani
  dell'eroe (mediana ≤ 0,6) in almeno 10 fotogrammi d'alzata, e il salto davvero preso dal gioco (`__CPM_CERT_SET` tornato `null`).
- rosso (`__CPM_NO_G192B`): salta a `pass` (t = 6,3 s). Giudica: capitano e passaggio presenti, salto preso.

`CPM_EC_PIENO=1` rimette il percorso intero di prima (camminata, presa dal piedistallo, alzata) coi criteri di prima.

## 3. Cosa NON cambia

- Il gioco: nessuna riga di `src/`.
- I bracci A, C, D e i bracci «B verde» e «B rosso» (coppa che non vola durante consegna e capitano): identici.
- **Cosa si perde, dichiarato:** senza `CPM_EC_PIENO` il braccio eroe capitano non guarda più la camminata fino al piedistallo e la
  presa (volo e salto della coppa nel beat `present` con l'eroe capitano). Il volo della coppa nella consegna resta giudicato da
  «B verde» (col capitano); la presa dell'eroe capitano si giudica solo col percorso intero.
- Il testimone del mister adattato dal giro 553 (`__CPM_COACH77`, nomi delle ossa del pacchetto) sta in `src/12` su quel ramo, non
  ancora su `main`; tocca il braccio A, non il B. Le due modifiche non si sovrappongono (qui solo la sonda, lì solo il gioco).

## 4. Esiti misurati

| Prova | Esito | Durata |
|---|---|---|
| Banco normale, solo B | verde, ogni rosso si vede · eroe capitano: alzata 0,337, 13 fotogrammi, attesa 1 s · rosso: capitano + passaggio, attesa 0 s | 86 s |
| **CPU ×6, solo B** (`CPM_CPU_LENTO=6`) | **verde**, ogni rosso si vede · eroe capitano: alzata 0,337, 13 fotogrammi, **attesa 3 s** · rosso: **attesa 1 s** | 740 s |
| Banco normale, solo B, `CPM_EC_PIENO=1` (percorso di prima) | verde · eroe capitano: 63 campioni, volo 0,27, alzata 0,422, attesa 6 s | 93 s |
| Banco normale, tutto (A,B,C,D) | verde | 167 s (main: 185-190 s, giro 558) |
| Riferimento giro 558: main, CPU ×6, solo B | rosso, eroe capitano non giudicato | 1.096 s |

**Durata nuova:** sul banco 167 s per il guardiano intero; con la CPU ×6 il solo punto B passa da 1.096 s (rosso) a 740 s (verde).
Dei 740 s, **600 sono i bracci «B verde» e «B rosso»** (sotto).

## 5. Cosa resta aperto

- Con la CPU ×6 anche «B verde» e «B rosso» **non arrivano** al passaggio in 300 s (`giunto: false`, 62 e 60 campioni) e passano
  lo stesso, perché il loro criterio guarda i fotogrammi di consegna e capitano (≥ 15), che arrivano. Non è un rosso, ma costa
  600 s di attesa a vuoto sul runner. Proposta (non fatta, fuori dal mandato): far finire quei due bracci dopo N fotogrammi di
  `present`+`captain` invece di aspettare `pass`/`lift`. Da decidere.
- La prova sul runner vero la darà il prossimo treno: qui ho la sola CPU ×6 del banco. Non posso confermare l'esito sul runner.
- Non girati: catena completa e `mappa-unica` (nessun file di `src/`, nessun guardiano nuovo, la sonda ha già la sua riga).

## File toccati

- `tests/visual/cerimonie-192.mjs` · questo rapporto.
