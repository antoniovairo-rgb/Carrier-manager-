# Rapporto giro 573 — il mister in giacca in partita, in tuta nel ritiro (PO-648)

**Voce del PO.** PO-648: «Il mister è davvero brutto … è vestito da vecchio» · «meglio vestito in tuta o vestito con giacca e
cravatta!». **Decisione PO 04/12 18:08: «Giacca in partita, tuta in ritiro».**

**Base:** ramo `sviluppo/giro564-mister-sguardo` (3c2a3c5, sopra il 553) con **main 7.999.246 unito** (conflitti solo in
`tests/visual/package.json` e `ci-runner.mjs`, risolti tenendo entrambe le parti) · **ramo:** `sviluppo/giro573-mister-vestito` ·
GAME_VERSION, main e `docs/governo` non toccati. Misure sul **banco** (Chromium headless, grafica software, corpi accesi), non sul
telefono del PO.

## 1. Prima (misurato, braccio rosso `__CPM_NO_G573`)

Il mister e il vice in panchina, il mister della premiazione e il mister del ritiro erano il corpo del calciatore con la divisa a
tinta unita: maglietta a maniche corte, calzoncini, calzettoni e scarpe bianche da calcio (panchina e premiazione «abito scuro»
`#232a35` del 7.904, che di notte appare grigio-azzurro; ritiro tutto `#1c2330`). Foto: colonna PRIMA di
`docs/collaudo-po/573-mister-giacca-tuta-prima-dopo.jpg`.

## 2. Cosa cambia

Un solo punto, **`_vesti573(corpo, 'giacca'|'tuta', club)`** dentro `kitCG489` (src/12, la stessa fabbrica delle maglie usata da
partita e ritiro), chiamato dopo `_applyHyperKit` e prima della pelle. Le trame del pacchetto CGTrader restano intatte: si dipinge
una **copia** (come i calzettoni del giro 61 e la tuta dei giri 457/465, di cui riprende le regole misurate).

- **Giacca** (panchina: mister e vice di casa e ospiti; premiazione): giacca antracite con **revers, scollo a V, camicia bianca e
  cravatta nel colore del club** (casa = club dell'eroe; se il colore è troppo vicino alla giacca, secondo colore o bordeaux),
  bottoni, tasche e taschino. Disegno sulla maglia dalla mappa del corpo (`_shirtGeoMap`: angolo attorno al busto e altezza, la
  stessa delle strisce del giro 25), quindi il V sta davanti al petto su ogni corporatura. **Maniche lunghe** (la trama delle
  braccia diventa manica, le mani restano pelle), **pantaloni lunghi** (la gamba sopra la scarpa diventa pantalone; dei calzoncini
  resta solo la fascia della vita, tagliata nello shader sotto 0,85 come nel 465, ora scura come una cintura), **scarpe scure**.
- **Tuta** (ritiro: tutte le scene, comprese le sedute di tiri e il «campo»; nel gioco non esiste un'altra scena 3D di
  allenamento): giacca nel colore del club scurito (`coloriTuta457`), **cerniera**, collo alto, **profili col secondo colore** su
  fianchi e spalle, maniche e pantaloni lunghi, scarpe scure.
- **Pelle**: la tinta della figurina (`_pelle225`, src/16) legge la **maschera** di ciò che è vestito (`_MASC573`) e lì rimette il
  colore dell'abito: mani e viso restano della figurina, maniche e pantaloni non diventano color pelle.
- Tre difetti trovati e corretti durante la misura: la fascia della vita usciva **grigio chiaro** (tinta unita non convertita nello
  spazio delle trame: ora `convertSRGBToLinear`, come il 457); all'inguine si vedeva **lo sfondo** (il «buco all'anca» del 465:
  provato colorando i pezzi uno per uno, era il vuoto lasciato dai calzoncini tagliati): ora fra le gambe resta il cavallo dei
  calzoncini (|x| < 0,055 sopra 0,72); i texel trasparenti delle trame (RGB bianco) prendono il colore dell'abito.
- Testimone `__CPM_MISTER553().abito` (solo banco): l'abito **letto dai materiali vivi** del corpo (maglia dipinta, maniche e gambe
  vestite, fascia della vita, maschera della pelle).

Rosso: `window.__CPM_NO_G573` (la tinta unita di prima).

## 3. Guardiano `npm run abito-573`

`misura-573.mjs`, corpi accesi: panchina (partita vera dal salvataggio save-190 col prepartita), premiazione (league) e ritiro
(scena «mister» forzata dal banco). Giudizio: **G** quattro dello staff e mister della premiazione in giacca con maglia dipinta,
maniche, gambe, fascia della vita, maschera della pelle e pelle delle mani applicata; **T** mister del ritiro in tuta, stessi pezzi;
**K** cravatta di casa diversa da quella degli ospiti e uguale a quella della premiazione; «non giudicato» = rosso.
Esiti: verde **nessun rosso** · rosso **cade su G (5 corpi) e T** → ESITO VERDE. Riga nella MAPPA (src/12|src/13 e src/16),
`npm run mappa-unica` verde.

Foto (guardate): `docs/collaudo-po/573-mister-giacca-tuta-prima-dopo.jpg` — PRIMA | DOPO per panchina (busto e figura di tre
quarti, mister di casa; busto del mister ospite), premiazione (busto e figura) e ritiro (busto e figura), ritagliate alla sola vista
3D. Le foto del ritiro sono rifatte dopo la correzione dell'inguine; quelle della panchina e della premiazione sono del build precedente
(la correzione tocca solo il taglio dei calzoncini, coperto dalla giacca).

## 4. spalle-146: lo sguardo del 564 NON sposta le spalle dell'eroe (misurato)

Sonda `scenaPartita` di spalle-146 (highlight gi18 + gi3, poi premiazione) ripetuta, stessa misura del guardiano:

| Build | corse | premiazione rossa (spalle/statura 0,283, collo e protrazione fuori) | `highlight/m0` rosso (> −0,43) |
|---|---|---|---|
| **main 7.999.246** (senza 553 e 564) | 10 | **2** | **2** (−0,427, −0,418) |
| ramo 564, sguardo acceso | 8 | 2 | 3 (−0,429, −0,428, −0,412) |
| ramo 564, sguardo spento (`__CPM_NO_G564`) | 8 | 2 | 0 |

- I due rossi ci sono **anche su main**, dove il codice del 553 e del 564 non esiste: 4 corse rosse su 10.
- In premiazione `alzaTesta564` **non viene mai chiamata** (0 chiamate nella finestra di misura, contate avvolgendo la funzione):
  la panchina è fuori quadro. La funzione tocca solo collo e testa dello staff (ossa proprie: corpi clonati con SkeletonUtils).
- La premiazione ha tre stati alla lettura, gli stessi con e senza 564: mani sul trofeo (0,239, presa 0,09), presa più bassa
  (0,245, 0,07) e **trofeo sopra la testa** (0,283, presa 0,29-0,33: la presa del giro 24 sposta la coppa sopra la testa e le
  spalle salgono). Quale dei tre si legge dipende dall'istante in cui cadono i 4 s di attesa dopo `__CPM_CERT_SET`; senza le scene
  degli highlight prima (solo premiazione, 11 corse, anche con la CPU caricata) esce sempre il primo.
- `m0` è un compagno in campo letto in un istante della sua clip: sta a ridosso della soglia (−0,41..−0,47) con e senza 564.

**Causa:** l'istante che il guardiano fotografa, non lo sguardo dello staff. Il rosso «trofeo sopra la testa» è però una postura
vera dell'eroe in quel momento dell'alzata (collo −0,060 contro −0,045, protrazione 0,047 contro 0,035): non è di questo giro e non
l'ho toccata; la sonda è il cantiere del giro 571. Esiti delle tre corse di spalle-146 sul build finale: sezione 6.

## 5. Cosa NON cambia / cosa resta aperto

- I pantaloni sono la gamba del calciatore tinta: da vicino restano **aderenti** (vedi foto). Pantaloni più larghi = scala delle ossa
  della coscia o un corpo «allenatore» nuovo (opzioni 2 e 3 del giro 465): da decidere.
- La manica corta della maglia lascia un **gradino** sull'omero (geometria della maglia, non si tocca); il disegno della giacca a
  512 px ha i bordi del V **a scalini** visti da molto vicino.
- Il preparatore del ritiro resta nella sua tuta grigia (giro 518); i giocatori non cambiano.
- `actor-presenter.glb` (ritirata del 553 senza pacchetto) resta com'era.
- Peso: tre tele 512 px per abito e club (maglia, braccia, gambe) + due maschere, in cache; nessun download. Non misurato sul telefono.
- Il 573 dipende dal 564 e dal 553 (stessi file): va unito insieme a loro.

## 6. Catena ed esiti

`node ci-runner.mjs giro abito-573 mister-553 sguardo-564 pelle-240 cerimonie-192 ritiro-489 ritiro-518 teste-502 panchina-293
validate-situations` (+ 17 sentinelle): **26/27 verdi**.

| Controllo | Esito | Nota |
|---|---|---|
| abito-573, mister-553, sguardo-564, pelle-240 (tocca `_pelle225`), cerimonie-192, ritiro-489, ritiro-518, teste-502 | verdi | |
| validate-situations (gate 14/14) | verde | 787 s |
| sentinelle: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97 | verdi | |
| panchina-293 | **rosso** (2 prove su 2: «piedi dal suolo 0,168 > 0,15») | lo stesso rosso di main (0,157) e dei rami 553/564: media delle due punte con un piede alzato dalla clip `idle` (rapporto 564 §5); il 571 ci lavora |

Dopo la catena ho cambiato solo il taglio dei calzoncini (inguine): rigirati `npm run abito-573` (verde **nessun rosso**, rosso **36
rossi** → ESITO VERDE) e le foto del ritiro. `docs/governo/STABILITA.json` e le foto di `docs/collaudo-grafico` riscritte dalla
catena sono state rimesse com'erano.

**spalle-146 sul build finale (braccio verde, da solo, tre corse): 0 verdi su 3.**
- corsa 1: premiazione/eroe col trofeo sopra la testa (spalle/statura 0,293, collo −0,069, protrazione 0,047);
- corse 2 e 3: `highlight/m0` −0,422 e −0,420 contro −0,43.

Sono i due rossi che compaiono anche su main senza 553/564 (§4). Il mandato chiedeva spalle-146 verde 3 su 3: **non l'ho
ottenuto**. Non ho abbassato soglie né cambiato la sonda (giro 571). Per farlo verde nel gioco servirebbe correggere la postura
dell'eroe nell'alzata col trofeo sopra la testa (collo e protrazione, regola 146b) e capire perché un compagno in lettura sta a
ridosso di −0,43: due lavori sul corpo dei giocatori, fuori da PO-648, da decidere.
