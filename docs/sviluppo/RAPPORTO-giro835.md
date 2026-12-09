# Giro 835 (PO-554) — il nastro della competizione in piedi

Decisione tua del 19/11: «Pannello in piedi».

## Com'era (misurato su main 7.999.278)
Il nastro col nome della competizione (`_mkCompBanner`, src/12) era un piano steso a terra: y 0,48, spesso 0,56 in z
(-35,18..-34,62), lungo 100 sul lato fronte e in due tratti (-50..-4,77 · 4,77..50) sul lato panchine (giro 285).
Misura del nuovo guardiano col rosso, 3 stadi su 3: alto 0,00, spesso 0,56.

## Cosa cambia
- Il nastro diventa un **pannello verticale alto 0,55** che corona i cartelloni di bordo campo: poggia sul loro bordo alto
  (y 1,85..2,40), 0,04 dietro il loro piano, faccia verso il campo, scritta nel verso di chi guarda dal campo.
- I tratti si costruiscono **sopra i cartelloni veri** del lato (`_cart222`): dove il cartellone manca (davanti alla bocca del
  tunnel, x -6,05..6,05) il pannello si interrompe e non resta mai sospeso. In più ogni tratto è tagliato fuori dal varco
  ±4,77 del giro 245. Misurato in 3 stadi: lato panchine -44,35..-6,05 e 6,05..44,35, lato fronte -44,35..44,35.
- Etichetta `ost245 = 'nastro-competizione'` mantenuta; testimone `__CPM_NASTRO835`.
- Scritta: trama ripetuta 4 volte (lettere non stirate) e passo che divide la tela, così non c'è la cucitura con la parola tagliata
  (vista nella prima foto e corretta).
- Rossi: `__CPM_NO_G835`, e anche i rossi dei giri 245/246/285, rimettono il nastro steso di prima.

## Cosa NON cambia
Cartelloni, striscia LED, varco del tunnel, scorrimento della scritta, colori. Nessun tocco a motore, partita o carriera.

## Controlli
| controllo | esito |
|---|---|
| `npm run nastro-835` (nuovo, 3 stadi di notte) | verde 3/3 · rosso visto 3/3 (nastro steso) |
| `npm run tunnel-285` | verde 5/5 · rosso visto 5/5 |
| `npm run tunnel-245` | verde 20/20 · rosso 245 visto 3/3 · rosso 255 visto |
| `npm run tunnel-529` | verde · rosso visto |
| `npm run test:logic` | 51/51 |
| `npm run mappa-unica` | verde (nastro-835 nella riga src/12) |
| check-src | ricomposto identico ai frammenti |

Non girati qui (al treno su GitHub Actions): catena grafica completa (`griglia-mobile`, `design-system`, `career-critical`,
`save-compat`) e `guardalinee-222` (usa solo `_cart222`, dove il pannello non entra: non posso confermarlo senza girarlo).

Nota della prima corsa di tunnel-285: il suo rosso usciva cieco (il pannello nuovo prendeva il posto del nastro anche col suo
interruttore); corretto facendo rispettare al pannello i rossi dei giri precedenti, rigirato: rosso visto 5/5.

## Foto (corpi accesi, notte, comunale)
- `giro835/prima-comunale-night-glb-panchine.jpg` → `giro835/dopo-comunale-night-glb-panchine.jpg`: pannello in piedi sopra il
  cartellone, si ferma prima della bocca del tunnel.
- `giro835/prima-comunale-night-glb-fronte.jpg` → `giro835/dopo-comunale-night-glb-fronte.jpg`: lato fronte leggibile.

## Aperto
- Il pannello copre un poco le teste di chi sta subito dietro i cartelloni sul lato panchine (si vede nella foto «panchine»).
- Durata del nuovo guardiano: ~25 s a stadio; da aggiungere a DURATE-GUARDIANI.json (docs/governo, lo fa il treno).
