# Rapporto giro 884 — PO-1094 «una clip di chi gesticola mentre parla»

Ramo `sviluppo/giro884-gesti-parlato`, base `sviluppo/giro879-spogliatoio-sconfitta` (2985e34). GAME_VERSION e docs/governo non toccati. Il mister dell'ufficio non è in questo giro (dopo l'unione dei rami, come da mandato).

## Cosa vedi
Nello spogliatoio dopo una sconfitta pesante (giro 879), mentre sotto c'è «Capitano · nome» e la sua frase, il capitano **gesticola**: palmi aperti in su all'altezza del petto, battute alternate delle mani (guida la destra), e ogni 2,6 s le mani si aprono di lato. Il gesto entra in 0,5 s quando inizia a parlare ed esce in 0,6 s quando la camera passa a te. Gambe, bacino e piedi restano quelli di prima (idle): il corpo non si sposta e non scende.

Foto (GLB acceso, 412x915 a 2x, banco): `docs/sviluppo/giro884/884-capitano-rosso-1.jpg` (prima: fermo, braccia lungo i fianchi) e `884-capitano-verde-1.jpg` (dopo: mani alzate, palmi aperti).

## Perché non una clip del pacchetto (misurato)
Sonda sul corpo CGTrader dello spogliatoio, ogni clip a 31 istanti, radice inchiodata come nella scena:

| clip | bacino si sposta | piede più basso | testa | giudizio |
|---|---|---|---|---|
| idle (oggi) | 0,01 m | 0,09-0,12 | 1,66-1,68 | fermo |
| mx-goalkeeper-directing | **4,76 m** | 0,22-0,31 | 1,56-1,80 | gesti veri ma cammina e sta in guardia da portiere |
| mx-goalkeeper-directing-2 | **3,47 m** | 0,17-0,23 | 1,50-1,74 | idem |
| mx-disappunto | 1,98 m | **-0,02** | **1,10** | scende sotto il pavimento (il caso del 879) |
| rohr-clapping-and-agree | 0,01 m | 0,10 | 1,69 | sul posto, ma mani giunte che applaudono |
| rohr-swaying-arms | 0,09 m | 0,11-0,12 | 1,65-1,68 | braccia che dondolano, non un discorso |
| rohr-yellow-card | 0,08 m | 0,10 | 1,69 | è il gesto dell'arbitro |

Ho provato anche a mettere le sole braccia di `directing`/`directing-2` sopra idle: le mani finiscono sulla faccia o sui fianchi (le braccia della clip sono pensate per un busto piegato da portiere). Quindi la strada scelta è un **gesto sulle sole braccia, scritto sulle ossa** (stesso metodo del saluto del giro 144): la clip del capitano diventa `idle` **senza le 8 tracce delle braccia** (omero, avambraccio, torsione, mano, due lati) e le braccia le punta `_parla884` in spazio mondo, ripartendo ogni fotogramma dalla base (giro 261: niente accumulo), senza Math.random.

## Le tre richieste del mandato
- **_aTerra366**: vive dentro `ThreeMatchView` (src/12) e non è raggiungibile dalle cerimonie. Qui non serve: gambe e bacino sono le tracce di idle, che nel pacchetto ha il bacino inchiodato a 95,3 come le altre, e lo spogliatoio già rimette la suola a terra a ogni fotogramma con `terra()` (giro 854, stessa regola del 366). La quota del capitano col gesto è **identica** a quella senza (0,029 m contro 0,029 m).
- **volano-366**: misura i corpi in partita nelle fasi `hl_*`, non apre lo spogliatoio. La suola qui la misura il nuovo guardiano (TERRA).
- **_spalle146 dopo**: il gesto gira dopo il mixer e prima di `terra()` e di `_spalle146`, che resta l'ultima a scrivere spalle e clavicole (contatore in crescita nel guardiano).

## Guardiano `npm run gesti-884` (riga src/16 della MAPPA, prima di spogliatoio-879)
Esito (4 corse giudicate su 4): `PASS (verde VERDE · rosso ROSSO)`.

| controllo | verde misurato |
|---|---|
| GESTO | peso 1, 3,5-3,7 s di gesto, clip `idle-senza-braccia884`, 8 tracce tolte |
| MANI | mani fra +0,19 e +0,33 m sopra il bacino (soglia ≥ 0,12; in idle pendono sotto) |
| MOTO | la mano destra percorre 0,63-0,72 m (soglia ≥ 0,25) |
| TERRA | quota 0,029 m (uguale al rosso), deriva 0, nessuno scatto della suola (max 0,02 m/s) |
| QUADRO | mani nell'inquadratura del capitano in 18 campioni su 18 |
| SPALLE | _spalle146 chiamata durante il gesto |
| CALO | peso a 0 dopo la scelta |

Rosso `window.__CPM_NO_G884`: il capitano fermo in idle come il 879 (GESTO/MANI/MOTO rossi, TERRA verde).
`CPM_FOTO=1` fa solo le foto e non giudica: con le schermate a 2x la scena scende sotto i 4 fotogrammi al secondo e il gesto (orologio della pagina, passo massimo 0,25 s) non arriva a 1,5 s nel tempo del beat. La prima corsa con le foto era uscita FAIL per questo (1,4 s di gesto, peso 0,82 dopo la scelta).

## Catena
check-src identico · mappa-unica verde · design-system OK · test:logic verde · save-compat 15/0 · typing-shortcuts verde · spogliatoio-879 PASS · gesti-884 PASS.
**NON girati qui (al trenino su GitHub Actions)**: spogliatoio-854, pelle-240, career-critical, validate-situations, replay, partita-vera. Il codice nuovo è tutto sotto la prop `dopo` del 879 e sotto `_g884()`; sul resto non posso confermarlo senza la corsa.

## Scelte notturne (la più prudente)
1. Gesto procedurale sulle braccia invece di una clip: nessuna clip del gioco parla sul posto senza spostare o affondare il corpo.
2. La testa resta quella di idle (il capitano guarda in basso, coerente con la sconfitta): non ho aggiunto lo sguardo verso i compagni.
3. Dopo il gesto le braccia restano nella posa di idle del momento in cui ha cominciato (il capitano a quel punto è fuori quadro o piccolo).
4. Niente mister dell'ufficio.

## Cosa resta aperto
- Non provato su telefono vero: il ritmo delle mani è sull'orologio della pagina, ma su un telefono sotto i 4 fps il gesto rallenta (passo massimo 0,25 s).
- Voce nuova: «Riusare `_parla884` per il mister dell'ufficio e per chi parla nelle altre scene (conferenze, discorsi)».
- Voce nuova: «Il capitano alza lo sguardo verso i compagni mentre parla».
