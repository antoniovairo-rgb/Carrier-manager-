# Rapporto giro 658 · PO-847 «I pulsantini sopra non sono allineati al centro»

Richiesta di Antonio del 5/12 21:43, con lo screenshot della partita al telefono (barra in alto: pausa · «0 - 0» · audio,
sotto «44'» e «COPPA»).

## Causa misurata
Sullo screenshot (1220 px reali, 412 CSS) il gruppo pausa+punteggio+audio ha il centro circa 53 px dell'immagine a 900 di
larghezza (≈ 24 px CSS) a sinistra del minuto, di «COPPA» e del centro schermo. Verticale: allineato (scarto 0 px misurato).

Nel codice (`src/15-live-match.jsx`, testata 475) ai lati del punteggio ci sono due gruppi da due posti:
a sinistra pausa + velocità, a destra audio + nota (spenta, con un segnaposto da 28 px). In «solo salienti» (giro 173) la
velocità sparisce **senza segnaposto**, mentre a destra il segnaposto della nota resta: il gruppo di destra è 28 + 16 = 44 px
più largo e il punteggio scivola di 22 px a sinistra. Misura sul banco a 412×915 col rosso: punteggio −22 px, minuto 0.

## Cosa cambia
- I due gruppi ai lati del punteggio hanno sempre la stessa larghezza (due posti, 72 px), stretti verso il punteggio
  (`_ali658`): sinistra `flex-end`, destra `flex-start`.
- Rosso `window.__CPM_NO_G658` = gruppi di prima.

## Cosa NON cambia
Tasti (forma, misura, area di tocco, colori), punteggio, minuto, competizione, strisce delle squadre (restano `flex:1`, quindi
ognuna perde 22 px di larghezza in «solo salienti»; i nomi si adattano con `NomeSquadra182`, `testata-475` controlla che non
siano tagliati: verde). Nessun cambio al motore, alla carriera o al salvataggio. GAME_VERSION non toccata (rilascio automatico).

## Misure (412×915, telefono)
| caso | punteggio | gruppo tasti | minuto | competizione | tasti dy |
|---|---|---|---|---|---|
| prima (rosso), solo salienti | −22 px | −22 px | 0 | 0 | 0 |
| dopo, solo salienti | 0 | 0 | 0 | 0 | 0 |
| dopo, partita intera (pausa+velocità · audio) | 0 | non giudicato per scelta (2 tasti a sinistra, 1 a destra) | 0 | 0 | 0 |

Foto: `docs/collaudo-po/658-prima-dopo-salienti.png` (prima = braccio rosso, che ripristina gli stili di prima; linea = centro).

## Guardiano
`npm run pulsantini-658` (provino vero, 412×915 touch): H punteggio/minuto/competizione sull'asse della colonna, gruppo dei
tasti visibili quando sono simmetrici, ±1 px; V ogni tasto in riga col punteggio ±1 px. Rosso `__CPM_NO_G658` in «solo
salienti» deve dare lo scarto. Riga nella MAPPA di `ci-runner.mjs` su `src/15-`.

## Controlli (catena grafica + testata)
- pulsantini-658: verde (salienti + intera) e rosso riprodotto (−22 px)
- griglia-mobile: uscita 0 (14 schermate × 5 larghezze)
- design-system: OK
- career-critical: PASS
- test:logic: verde
- save-compat: 15 pass · 0 fail
- testata-475: verde + rosso
- mappa-unica: verde col verde, rosso con la mappa vecchia

## Resta aperto
- In partita intera il gruppo visibile resta asimmetrico per costruzione (velocità a sinistra, nessun tasto al posto della
  nota a destra): il punteggio è al centro. Se Antonio vuole anche lì il trio simmetrico serve una scelta (spostare la
  velocità o togliere il posto della nota): non posso deciderlo io.
- Non verificato sul telefono di Antonio: misurato solo sul banco a 412 px.
