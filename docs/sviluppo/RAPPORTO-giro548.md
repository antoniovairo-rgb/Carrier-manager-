# Rapporto giro 548 — PO-582: la scossa della camera arriva sullo schermo?

Ramo: `sviluppo/giro548-scossa-camera` (base main a0c382c, 7.999.240). GAME_VERSION, main e `docs/governo` non toccati.
Riporta il giro 405 (ramo `sviluppo/giro405-scossa`, commit 2323e8e), che non è mai arrivato su main. Il ramo del 405 era
~330 commit indietro: il cherry-pick dava conflitti in quattro file, quindi la correzione è stata **riscritta a mano su main**
(stessa logica, nomi del giro 548), senza unire nient'altro di quel ramo.

## Risposta

**Su main la scossa arriva smorzata.** Sulla camera disegnata arriva fra lo 0% e il 6% della scossa chiesta su 4 scene su 5,
e fra lo 0% e il 33% sul palo «tiro potenza» (gi3), a seconda del giro. Dopo la correzione ne arriva il 99-103%, e la camera
di regia non la vede (−1% … 3%).

## Dove si perde (misurato sul codice di main)

La scossa (`shakePow`: gol 0,55 · palo/traversa 0,38 · pallone in rete 0,15-0,20 · rigore segnato 0,5) è sommata al
**bersaglio di posizione** `tPx/tPz` (src/12, «Sprint 3D-11A»). Da lì passa per le passate di regia successive e per il
**lerp di posizione** (`kp ≈ dt·2`, un passa-basso), che la spegne quasi tutta.

Secondo difetto, confermato su main: `Math.sin(now*24)` con `now = performance.now()`, cioè in **millisecondi**. Sono 24 rad
al millisecondo: rumore a frequenza di fotogramma, non la scossa da circa 4 Hz descritta nel commento.

## Cosa cambia (solo `src/12-three-match-view.jsx` + ricomposto)

1. La scossa non si scrive più sul bersaglio di posizione. Si somma alla posizione della camera **disegnata**, subito prima
   del disegno, dopo ogni passata di regia (arbitro d'inerzia 7.521, lerp, quadro dell'eroe 96a). Dopo il disegno si toglie
   e si aggiorna la matrice della camera. Quindi nessun lerp la smorza, e la regia (codice 007) non la vede.
2. Frequenze 24 e 18 rad al **secondo** (`now/1000`). Ampiezza (0,7 × potenza) e decadimento (×(1−6·dt) a fotogramma) sono
   quelli di prima.
3. Rosso `window.__CPM_NO_G548`: rimette il codice di main (scossa sul bersaglio, tempo in ms), con il solo testimone in più.
4. Testimone `window.__CPM_SCOSSA548 = []` (solo collaudo): per fotogramma registra la scossa chiesta e la posizione della
   camera disegnata e di regia.

## Cosa NON cambia

Quando scatta la scossa e quanto è forte. La regia, la taglia, il quadro dell'eroe, l'arbitro d'inerzia. Le scene senza
scossa: il blocco non fa nulla con `shakePow` a 0. GAME_VERSION.

## Guardiano `npm run scossa-548`

Usa 5 scene forzate, ognuna su una pagina e un browser nuovi, con i corpi GLB accesi, `__CPM_PRESENT=1` e il giorno:
gol gi8 (tiro da fuori) · gol gi86 (testa) · rigore gi5 · palo gi8 · palo gi3.
**Resa** = guadagno in fase del passa-alto (seconda differenza) della posizione della camera sulla scossa chiesta. Una
traslazione della camera sposta l'immagine dello stesso fattore per la scossa chiesta e per quella resa, quindi questa è la
resa a schermo.
Soglia dichiarata prima della misura (`docs/sviluppo/giro548-soglia.md`, stessa del 405): **≥ 0,50 sulla camera disegnata in
ogni scena**. Il rosso deve stare sotto 0,50 in almeno una. Una scena senza scossa è NON GIUDICATA, cioè rossa.
Ha la sua riga nella MAPPA (src/12|src/13), e `mappa-unica` è verde.

## Misure (headless, dt = 0,050, stesso build, tre esecuzioni del rosso e una del verde)

| scena | rosso (= main): disegnata | verde: disegnata | verde: regia |
|---|---|---|---|
| gi5 rigore segnato | 0,05 · 0,05 | **1,00** | 0,00 |
| gi8 gol da fuori | 0,06 · 0,04 | **0,99** | −0,01 |
| gi86 gol di testa | 0,05 · 0,05 | **1,00** | 0,00 |
| gi8 palo | 0,01 · 0,00 | **1,02** | 0,02 |
| gi3 palo potenza | 0,33 · −0,00 | **1,03** | 0,03 |

Nel rosso la camera di regia e quella disegnata coincidono, perché la scossa sta solo nel bersaglio. In tutte le scene il
quadro dell'eroe (96a) era attivo: la scossa si somma dopo di lui.
⚠️ In headless il lerp vale `kp = 0,10` a fotogramma (`dt` col tetto a 0,05). Sul telefono a 60 fps vale circa 0,033, quindi
su main la scossa lì è smorzata ancora di più. Questo l'ho dedotto dalla formula: sul dispositivo non posso confermarlo.
Il verde non dipende dagli fps.

## Controlli

- `scossa-548` verde + rosso: ✅ (sopra).
- `mappa-unica`: ✅.
- Catena del giro (`node ci-runner.mjs giro scossa-548 camera-241` = 2 guardiani + 17 sentinelle) sul build del commit
  46a1c97: **19/19 verdi**, nessun passo ripetuto. Passi: scossa-548 · camera-241 · mappa-unica · test:logic · save-compat ·
  replay · migrazione-194 · design-system · tema-unico · griglia-mobile · render-3d-023 · tunnel-285 · home-298 · web-237 ·
  career-critical · battito-264 · partita-vera · gk-dive-sync · schermate-97.
  Le foto rigenerate dalla catena in `docs/collaudo-grafico` e `docs/governo/STABILITA.json` non sono committate.
- Non girati: il gate `validate-situations` e il resto della riga src/12 della MAPPA (li gira il treno al push su `lavoro/**`).

## Cosa resta aperto

- Quanto si sente la scossa (0,2-0,5 u per circa 0,3-0,6 s) va giudicato sul telefono: è una scelta di gusto, non una misura.
- Il ramo `sviluppo/giro405-scossa` si può cancellare dopo l'unione di questo giro: tutto ciò che serviva è qui.
