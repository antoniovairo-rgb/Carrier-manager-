# Giro 880 · PO-1005 «Il patto con la curva» — pezzo 2 di 2: gli striscioni in 3D

Ramo `sviluppo/giro880-patto-curva-2`, base `sviluppo/giro872-patto-curva-1` (bc1572d). GAME_VERSION e docs/governo non toccati.

## Cosa chiedevi
«Mantenere = nome nei cori e striscione per te, tradire = fischi e striscione contro per qualche partita.» Il pezzo 1 (giro 872)
aveva lo striscione solo nella cronaca; qui lo striscione si vede nello stadio 3D.

## Prima della modifica (misura)
Sulla base 872, partita vera dal salvataggio S12 col patto mantenuto: la cronaca dice «🧣 In curva lo striscione per …», ma
nella scena 3D sul muro della curva c'è solo lo striscione del gruppo ultras (uno per curva, largo 30, al centro). Nessun
oggetto con la scritta del patto (`__CPM_SCRITTE458`, le scritte davvero disegnate: nessuna del patto).

## Cosa cambia
- **src/15**: `LiveMatch` passa a `ThreeMatchView` la prop `patto880` = `{str, tipo, cid}` presa da `pattoInPartita872` (la stessa
  funzione della cronaca: stesso testo, stesse 3 partite, niente in Nazionale né al provino).
- **src/12** (scenografia del tifo, accanto allo striscione ultras): se c'è lo striscione, la curva del **club del patto** lo appende
  al muro, accanto a quello del gruppo. Stessa quota (`_muroY` 2,42), stessa faccia del muro (`_muroX`), stesso disegno di stoffa
  (`_mkStriscione`). I due drappi si dividono il muro: 24 + 24 con i centri a ±13 (il muro è largo almeno 60), nessuno copre l'altro.
  - per te: colori del club; contro: fondo quasi nero e bordi rossi.
  - lato: curva di casa se il club del patto gioca in casa, settore ospiti se gioca fuori (solo se il settore ha tifo, come tutto
    l'arredo ospite). Per «resta» tradito lo striscione contro lo appende la curva del vecchio club.
  - testimone `__CPM_PATTO880` (lato, testo, posizione, colori), scritto in entrambi i bracci.
- È arredo dello stadio, non folla: c'è con la folla a **corpi 3D** e con le **sagome** (giro 499), misurato in tutte e due.
- Le curve stanno dietro le porte (x ±59): lontanissime dal varco del tunnel (lato panchine, x fra −4,77 e 4,77, giro 245).

## Scelta notturna (la più sobria, da confermare se vuoi)
1. Quando c'è lo striscione del patto, quello del gruppo ultras si stringe da 30 a 24 e si sposta di lato, invece di mettere il
   patto sopra le prime file (avrebbe coperto i tifosi) o di toglierlo. Nelle altre partite lo striscione del gruppo resta com'era.
2. In trasferta lo striscione «per te» lo appendono i tuoi tifosi nel settore ospiti (non la curva di casa avversaria, che non
   avrebbe senso). Se il settore ospiti è vuoto, lo striscione non c'è (la cronaca lo dice comunque).

## Cosa NON cambia
Logica del patto, cronaca, cori, diario (pezzo 1); motore e highlight; posizione e numero della folla; striscioni delle tribune
e del muro della curva senza patto; tunnel e bordo campo.

## Controlli
- `npm run patto-880` (nuovo, MAPPA riga src/12|src/13): **verde OK** e **rosso atteso OK** (`__CPM_NO_G880`: niente striscione).
  Tre partite vere dal salvataggio S12 a 412 (notte, stadio moderno, folla piena): folla 3D patto mantenuto · sagome patto mantenuto
  · sagome patto tradito. Per ognuna: testimone col lato (qui «ospiti», la partita è in trasferta), scritta disegnata, nella scena
  due striscioni sullo stesso muro (x −59,46) larghi 24 a z −13 e +13, forma della folla davvero quella chiesta, colori «contro»
  sul tradito, la cronaca dice lo stesso testo. Zero errori di pagina.
- `mappa-unica`: verde col verde, rosso con la mappa vecchia. `test:logic`: 51 pass · 0 fail.
- `tunnel-245`: in locale oltre 9 minuti (tetto della chiamata), non concluso: lasciato al treno su GitHub.
- Trenino automatico del giro (corsa 48216455352): **non giudicato**, «nessun posto libero (treno in corsa)»: 0 verdi, 0 rossi.
- Treno avviato a mano (corsa 48216463977, `rilascio=no`, elenco folla-499 partita-vera tunnel-245 patto-872 patto-880): **annullato
  senza girare** (GitHub tiene una sola corsa in attesa per gruppo: una corsa più nuova l'ha sostituita). Non l'ho rilanciato: alle
  04:16 UTC in attesa c'era una corsa su main, e rilanciare l'avrebbe annullata. folla-499, partita-vera, tunnel-245 e patto-872
  restano **non giudicati** su questo ramo: li deve girare il treno all'unione.
- Catena completa (gate 14/14 ecc.): non girata nella sessione; la fa il trenino del rilascio.

## Foto (412 px, nome di prova, nessuna figurina)
`docs/sviluppo/giro880/curva-3d-per-te-412.jpg` (muro della curva con i due striscioni, folla 3D) ·
`curva-sagome-contro-412.jpg` (striscione contro, sagome) · `vicino-3d-per-te-412.jpg` · `vicino-sagome-contro-412.jpg`.
Camera di collaudo `__CPM_CAM904` puntata sulla curva (sul telefono la regia vede la curva soprattutto su punizioni e rigori).

## Resta aperto
- Nessuna voce nuova. PO-1005 è completo con questo pezzo, salvo le due scelte notturne qui sopra.
