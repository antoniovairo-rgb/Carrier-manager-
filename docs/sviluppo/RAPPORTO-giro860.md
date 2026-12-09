# Rapporto giro 860 — PO-1087 «Il figlio d'arte»: il padre in tribuna anche nel 3D

Ramo `sviluppo/giro860-padre-tribuna`, base `sviluppo/giro857-figlio-arte-3` (6fed3d8). Toccati: `src/01` (volto del padre),
`src/11` (palco VIP e posti liberi), `src/12` (corpo del padre e stacco all'ingresso), `src/15` (passa il padre al 3D), `src/16`
(figurina del padre), HTML ricomposto, guardiano nuovo, script npm e riga di MAPPA. GAME_VERSION e docs/governo non toccati.

## Com'era (misurato, braccio rosso `__CPM_NO_G860`)
Dal giro 852 il padre «è in tribuna» nelle partite importanti solo nel pre-partita e sugli spalti del campo 2D. Nel 3D non c'era:
nessun corpo nel palco VIP, e nessuna inquadratura lo mostrava (la camera degli highlight non guarda mai il palco).

## Cosa cambia
- **Il padre nel palco VIP.** Nelle stesse partite del 2D (finale, Nazionale, derby, coppa europea, big match, vecchio club del
  padre: `visitaPadre852(...).tribuna`) il padre siede nella Tribuna Ovest, nel palco VIP sopra il tunnel, su una poltroncina scura
  con una piccola pedana. In giacca, con la cravatta del club del figlio. Corpo del pacchetto dei giocatori (LOD alto), seduto con un
  fotogramma fermo della clip della panchina: nessun costo per fotogramma.
- **Pelle e capelli dalla sua figurina (pelle-240).** La figurina del padre è il volto che aveva da eroe (`famiglia.padre.voltoEroe`,
  chiave «volto-N» di tipo «padre» in `voltoId23`); senza volto salvato, il primo candidato del suo aspetto (come per l'eroe). Il corpo
  dichiara `chi240`, quindi il testimone di pelle-240 lo vede come ogni altro corpo con un nome.
- **Lo stacco all'ingresso.** Finito il giro dello stadio, alla prima inquadratura della fila (dopo lo stacco del giro 285), 2,8 s di
  scena sul padre: camera ferma dal campo verso il palco, a mezza figura (5,5 u), poi si stacca sulla fila. Entrata e uscita sono
  tagli, non voli attraverso lo stadio.
- **Posti liberi davanti a lui.** Il tifoso in piedi della fila davanti gli copriva il viso (prima foto): il suo posto e le tre file
  davanti, larghe 3 u, restano vuote nella folla 3D (21 posti sul derby di prova). Si decide alla costruzione dello stadio, quindi
  vale anche per il declassamento a sagome.
- **Tunnel (tunnel-245).** Il padre sta a x −6 in mondo, fuori dal varco (±4,77); pedana e poltroncina sono nella tribuna, non sul
  bordo campo. Tutto è figlio del gruppo della Tribuna Ovest: gira con lo stadio alla ripresa (7.732).
- **Salvataggio:** nessun campo nuovo. Niente SAVE_VERSION.

## Scelte notturne (la più sobria, da confermare quando vuoi)
1. **Un solo stacco, all'ingresso in campo** (2,8 s), niente inquadrature del padre durante la partita né dopo un gol: dopo il gol
   c'è già l'esultanza e il palco è lontano dall'azione.
2. **Seduto e fermo** (niente applausi): è un fotogramma fermo come i panchinari, costa zero per fotogramma.
3. **In giacca con la cravatta del club del figlio**, come il mister in panchina.
4. **Statura dal seme del nome (1,74-1,86).** Il salvataggio del padre non porta la statura (il giro 850 non la scrive).

## Controlli
- `npm run padre-860` (nuovo, GLB acceso, telefono 412x915, notte): **verde PASS, partita normale senza padre, rosso bocciato.**
  Verde (derby forzato): corpo nel palco con figurina n. 2 (chiave «volto-2», tipo «padre»), stacco 2,85 s di scena, testa al centro
  del quadro (ndc 0 · 0,10) a 5,47 u, testimone pelle-240: 5 materiali tinti, capelli «black», viso reso a ΔE 7,7 dalla figurina
  (soglia di pelle-240: 12; qui è informativo), corpo a x −6, 0 errori di pagina. Normale: nessun corpo, nessuno stacco.
  Rosso: nessun corpo, stacco 0 s, testimone pelle senza padre.
- `npm run save-compat`: 15 pass · 0 fail.
- `tunnel-245` (braccio verde, `node tunnel-245.mjs`): **20 stadi · 0 guasti** (percorso libero, camera sulla bocca). I due bracci rossi
  dello script npm non li ho rigirati (provano il guardiano, non il mio cambio; la prima corsa completa è finita oltre i 10 minuti).
- `npm run mappa-unica`: verde (padre-860 nella riga `src/12-|src/13-`).
- `node tools/check-src.mjs`: HTML ricomposto, coerente coi frammenti.
- Non girati qui (al trenino): catena completa, gate 14/14, partita-vera, pelle-240 completo, ingresso-206. Il motore di partita non
  è toccato; cambiano la folla della Tribuna Ovest (solo con il padre) e la regia dell'ingresso (solo con il padre).

## Foto (412 px, GLB acceso)
`docs/sviluppo/giro860/verde-padre-412.png` (il padre nel palco durante lo stacco). Col rosso lo stacco non c'e': la foto sarebbe
il campo 2D col nome del giocatore, quindi non la tengo. Nome del padre inventato («Marco Ferrante»); nessuna figurina 2D nella foto.

## Cosa resta aperto
- Non posso confermare la resa sul telefono vero: in headless lo stacco si vede, ma la poltroncina è più chiara che sul resto del
  palco sotto le luci della notte; di giorno e al tramonto non l'ho fotografata.
- Negli stadi a un anello (`tiers` 1) il punto del palco è stimato dalla divisione delle bande della tela; misurato solo sullo
  stadio della fixture (due anelli).
