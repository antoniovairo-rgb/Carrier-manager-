# Rapporto giro 869 · PO-1090 «Posa e capelli del mister in ufficio»

Seguito del giro 862 (PO-976). Ramo `sviluppo/giro869-ufficio-posa`, base `sviluppo/giro862-ufficio-mister`. GAME_VERSION non toccato.

## Cosa c'era (misurato, salvataggio S12, mister «Tarantola», corpi accesi, telefono 412×915)

- **Testa bassa.** La clip `idle` guarda a terra: sguardo della testa (`sguardo564`, gradi sotto l'orizzonte) **24-34°** a seconda del
  momento della clip; la camera (cioè il giocatore davanti alla scrivania) sta a **5,6-5,8°**.
- **Capelli più chiari.** Testimone nuovo della calotta (`misuraCalotta869`, src/16): il metro di pelle-240 portato sulla chioma — primo piano
  dall'alto sulla sommità della testa, stessi pixel, ritratto cotto (senza luci) contro resa; i pixel della chioma sono quelli della maschera
  della chioma cotta (`cov8`). Ritratto **131,91,64** (castano) → resa **197,131,83** (arancio chiaro): **CIE76 24,2, +18 L\***.
  Causa: la compensazione delle luci dell'ufficio (`RESA240.ufficio`, tarata sulla pelle) moltiplica anche la chioma cotta, che sotto la
  plafoniera e il sole dall'alto prende molta più luce del viso.

## Cosa cambia (src/16)

1. **Sguardo** (`UfficioStage862`): a ogni fotogramma collo e testa ripartono dalla base presa prima della clip (invariante 261, nessun
   accumulo), poi clip → `_spalle146` → `alzaTesta564` (la funzione del giro 564 della panchina), due passi, con la mira = angolo vero
   testa→camera. Misurato: **~30° → 6,4-7,1°** (mira 5,7°).
2. **Chioma**: fattore per canale per scena sulla sola chioma cotta (`C869.ufficio = [0,446, 0,718, 0,96]`, uniforme `uC869` nel materiale
   delle teste cotte, dove `cov8` vale 1). Le altre scene non hanno voce → fattore 1, resa identica.
3. **Pelle dell'ufficio ritarata**: con la testa alzata il viso prende più luce dall'alto (viso contro ritratto 5,8 → 10,8 su soglia 12).
   `RESA240.ufficio` da `[2,75, 1,76, 1,50]` a `[2,53, 1,37, 1,13]` → **3,7-4,3**. Il fattore della chioma è ritarato di conseguenza.
   Esiti: calotta **1,7-2,2**, viso **3,7-4,3**.

Rosso `window.__CPM_NO_G869`: niente sguardo, fattore chioma 1, `RESA240.ufficio` del 862.

## Cosa NON cambia

Testi, risposte, effetti dei colloqui; finestra normale; partita, ritiro, cerimonie (il materiale delle teste cotte ha un'uniforme in più
che vale 1 fuori dall'ufficio). Nessun campo nel salvataggio.

## Guardiano

`npm run ufficio-862` esteso: **E** sguardo (clip >15° sotto, dopo entro 3° dalla mira) · **F** calotta (CIE76 ≤ 12, ≥1.000 px) · terzo
braccio `__CPM_NO_G869` (testa a 25-30° dalla mira, calotta 22,6-23,8 → visto). Sonda `misura-869.mjs` (taratura: `CPM_C869`, `CPM_FOTO=1`).
Foto con i corpi accesi, solo la scena 3D: `docs/sviluppo/giro869/869-ufficio-prima-dopo.jpg`.

| Controllo | Esito |
|---|---|
| ufficio-862 (A-F, rosso 862, rosso 869) | ✅ VERDE (4 giri durante la taratura, ultimo tutto verde) |
| test:logic | ✅ |
| save-compat | ✅ 15/0 |
| design-system | ✅ |
| mappa-unica | ✅ (il guardiano ha già la sua riga) |
| check-src | ✅ (HTML ricomposto) |

Non girati qui (al trenino): `pelle-240` completo (shader delle teste cotte con l'uniforme nuova = 1 fuori dall'ufficio: resa attesa
identica, non posso confermarlo senza il giro), `griglia-mobile`, `career-critical`, `sguardo-564` (la funzione è usata, non modificata).

## Cosa resta aperto

- La variante del corpo resta «blond» (`capelli: blond` nel testimone 240): conta solo sotto la chioma cotta; la chioma che si vede è quella
  del ritratto, castana. La figurina 2D dello stesso mister non l'ho misurata contro il ritratto: non posso confermare che sia «grigia».
- Taratura su un solo mister (carnagione chiara, castano): altre chiome (bionde, nere, brizzolate) non misurate.
- La variazione fra giri è di ±0,5 sul viso e ±0,5 sulla calotta (la clip si muove).
