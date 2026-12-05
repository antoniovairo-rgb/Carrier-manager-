# Rapporto giro 581 — il mister veste meglio: pantaloni da abito, camicia col colletto, cravatta col nodo e le righe (PO-766, da PO-648)

**Voce del PO.** «Migliora il mister e relativo vestito» (04/12) e, visto il primo risultato, «Migliora ancora l'abito, camicia,
cravatta» (04/12 22:08). Il giro all'inizio si chiamava 574: il coordinatore l'ha rinominato 581 (PO-766), stesso ramo. Scelta di Antonio sulla domanda «Cosa vuoi migliorare per primo
nel mister?», 04/12 20:45 ora di Roma: **«Abito più convincente»** (pantaloni più larghi, scollo della giacca liscio, giacca che veste
meglio busto e spalle).

**Base:** `sviluppo/giro573-mister-vestito` (38674f5) · **ramo:** `sviluppo/giro581-mister-abito` · GAME_VERSION, main e
`docs/governo` non toccati (la riga del BACKLOG spetta alla madre). Misure sul **banco** (Chromium headless, grafica software, corpi
accesi), non sul telefono del PO. Il 581 dipende dal 573, 564 e 553: va unito con loro.

## 1. Prima (misurato, braccio rosso `__CPM_NO_G581` = abito del 573)

- **Pantaloni aderenti:** sono la gamba nuda tinta. Sonda `sonda-581-gambe.mjs` (sezioni della gamba nel file): raggio medio
  **0,039 alla caviglia**, 0,060 al polpaccio, 0,090 alla coscia; letto dal testimone su tutti e sei i corpi vestiti: caviglia 0,040.
- **Scollo a scalini:** il disegno era a 512 px, un campione per texel, e la mappa del corpo è lineare a pezzi (un pezzo per
  triangolo): V, revers e cravatta piegavano a ogni lato di triangolo.
- **Fascia nera ai fianchi:** sotto l'orlo della maglia la fascia della vita era quasi nera (`#101114`) e sembrava biancheria.
- **Pantaloni a chiazze:** il chiaroscuro della pelle (luminanza della trama ×0,30) lasciava il ginocchio scuro e l'anello del calzettone.

## 2. Cosa cambia (src/12, solo corpi vestiti da `_vesti573`; i calciatori non cambiano)

- **`_pantaloni581(geom)`**: copia della geometria della gamba (pesi delle ossa intatti, si piega come prima; normali del file
  intatte). Ogni vertice va almeno al raggio di un pantalone dritto attorno al centro della sua sezione: orlo 0,062, ginocchio 0,068,
  coscia 0,092, vita 0,100; dove la gamba è già più larga +4%. Sotto 0,085 (scarpa) niente; fra 0,085 e 0,11 rampa. In cache per
  geometria. **Caviglia misurata dopo: 0,062-0,063** (sei corpi su sei).
- **Giacca disegnata a 1024 e ridotta a 512** (4 campioni per texel) e **mappa lisciata** (`_liscia581`: media mobile pesata sul
  busto, raggio S/88, due passate per asse, angolo come seno e coseno). La cravatta, che con la mappa lisciata usciva sottile, è
  +45%. Solo la giacca: la tuta del ritiro ha righe dritte e resta quella del 573 (provato: lisciata perdeva le righe sulle spalle).
- **Fascia dei fianchi nel colore della giacca** (scurito del 10%): la giacca scende sui fianchi. Solo giacca; la tuta tiene l'elastico.
- **Stoffa dei pantaloni uniforme:** sfumatura 0,92 + 0,12·luminanza invece di 0,80 + 0,30.
- Testimone `__CPM_MISTER553().abito` ora porta anche `larghi`, `caviglia` (dalla geometria viva) e `campioni`.

Rosso: `window.__CPM_NO_G581` (abito del 573).


## 2b. Seconda tornata: camicia, cravatta, giacca (dopo «Migliora ancora l'abito, camicia, cravatta»)

Nuovo disegno della giacca (solo col 581 acceso; rosso = disegno del 573):
- **Cravatta**: lama più larga che si allarga verso il basso con la punta, **bordo scuro** e **righe diagonali** chiare (riga
  regimental); **nodo** più scuro e più largo **sotto il mento**. Primo tentativo col nodo in cima alla camicia: coperto dal collo
  (foto), spostato più in basso.
- **Camicia**: **colletto a punte** ai lati del nodo con la linea d'ombra, ombra dei revers e della cravatta sulla camicia.
- **Giacca**: tacca del revers, asola sul revers sinistro, **pochette** nel taschino (colore della cravatta schiarito), tasche con la
  **pattina**, **bottoni tondi**, trama leggera della stoffa (±4,5%, deterministica: hash del texel, nessun `Math.random`).
- Testimone: `dettagli581` (texel disegnati di cravatta, righe, colletto, revers, pochette) nella trama e in `__CPM_MISTER553().abito.dettagli`.
- Guardiano, giudizio **D**: i cinque dettagli presenti su ogni corpo in giacca. Esiti: verde nessun rosso · rosso 581 **L 6 · S 5 ·
  D 5 · altri 0** → ESITO VERDE.
- Foto: `docs/collaudo-po/581-mister-camicia-cravatta-prima-dopo.jpg` — PRIMA = la foto della prima tornata che Antonio ha visto,
  DOPO = seconda tornata (busti di casa e ospiti in panchina, premiazione, figure intere).

## 3. Guardiano `npm run abito-581`

Stesso strumento del 573 (`misura-573.mjs`), due giudizi nuovi su ogni corpo vestito: **L** (due gambe allargate e raggio alla
caviglia ≥ 0,055) e **S** (giacca a 4 campioni per texel). Il braccio `CPM_ROSSO=581` deve cadere su L per tutti e sei i corpi e su S
per i cinque in giacca, e solo lì.
Esiti: verde **nessun rosso** · rosso 581 cade su L per sei corpi e su S per i cinque in giacca, nient'altro → ESITO VERDE (nella catena, sotto).
Riga nella MAPPA (src/12|src/13 e src/16), `npm run mappa-unica` verde.

Foto (guardate): `docs/collaudo-po/581-mister-abito-prima-dopo.jpg` (prima tornata) — PRIMA (573) | DOPO (581): panchina figura e busto, premiazione
figura e busto, ritiro figura e busto, ritagliate alla sola vista 3D.

## 4. Cosa resta aperto

- Il V da molto vicino è più pulito ma **non perfettamente dritto**: le pieghe modellate della maglia spostano la superficie e
  l'angolo attorno al busto ondeggia. Provato a disegnare con la distanza di lato invece dell'angolo: cravatta sparita e V deformato,
  ritirato.
- I pantaloni sono più larghi ma restano la gamba del calciatore: niente piega stirata, niente orlo vero. Un corpo «allenatore» nuovo
  resta l'opzione 3 della domanda.
- Il gradino della manica corta sull'omero resta (geometria della maglia).
- Tasche e taschino, a 4 campioni, si vedono meno di prima.
- Peso: una tela 1024 temporanea per club in giacca (ridotta a 512) e una geometria di gamba in più per corpo vestito. Non misurato sul telefono.

## 5. Catena ed esiti

`node ci-runner.mjs giro abito-581 abito-573 mister-553 pelle-240 cerimonie-192 ritiro-489 ritiro-518` (+ 17 sentinelle, fra cui
partita-vera, career-critical, save-compat, test:logic, mappa-unica, render-3d-023, web-237): **24/24 verdi** sia dopo la prima tornata sia dopo la seconda (camicia e cravatta), nessuna ripetizione.
`validate-situations` (gate 14/14) **non** è nella catena giro e non l'ho girato. `docs/governo/STABILITA.json` e le foto di
`docs/collaudo-grafico` riscritte dalla catena sono state rimesse com'erano.
