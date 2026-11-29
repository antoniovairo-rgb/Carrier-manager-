# Rapporto giro 482 (482b) — PO-709 «l'eroe era con le braccia alzate ed ha volato per tutta l'azione»

Base `main` (punta `12eff48`), ramo `sviluppo/giro482-volo-braccia`. Il lavoro del giro 482 interrotto era perso: rifatto da capo.
`GAME_VERSION` non toccata (rilascio automatico acceso), `docs/governo` non toccato.

Nota del PO (gioco 7.999.220, S.2 W.1, 72', vs FC Queensway 3-2): SIT [shot] «⚡ Dribbling riuscito, LAMB resta indietro!», azione
«🌀 Punta il portiere e piazzala» → gol.

## Risposta in breve
- **Il volo è riprodotto, misurato e corretto alla radice.** La finta riuscita arma una reazione dell'eroe (il «pugno di vittoria»
  procedurale, `heroPostType="fist"`: corpo alzato fino a 0,30 u e braccio destro su, 1,6 s di scena). Quando si esce dal risultato
  (tocco su CONTINUA → secondo tempo della catena), il gioco spegneva la reazione **senza** rimettere a zero quota, testa e braccia
  che la reazione scrive in assoluto. Nessun altro le riscriveva: l'eroe restava alla quota di quel fotogramma per **tutta** la scena
  del tiro (introduzione, scelta, corsa, calcio), fino all'esultanza.
- **Secondo scrittore trovato dal guardiano**: due varianti di tiro a terra alzavano ancora il corpo 3D durante il calcio, l'eccezione
  che il giro 177 aveva tolto alle altre: pallonetto (`shot_chip`, fino a +0,38 u) e «piazzato basso»/1 contro 1 (`shot_one_on_one`,
  fino a +0,10 u). Due delle cinque scelte dopo il dribbling passano di lì.
- **Le «braccia alzate» per tutta l'azione: Non posso confermarlo sul corpo 3D.** Col corpo GLB il braccio del pugno procedurale non si
  vede (le mani misurate restano sotto la testa, prima e dopo); le braccia al cielo sul corpo 3D esistono solo come esultanza (giro 31,
  `_celLift371`), che parte dopo il gol. Ipotesi non dimostrata: il PO ha visto l'esultanza a braccia al cielo subito dopo un'azione
  giocata «in volo», oppure il corpo procedurale (che si vede se i modelli 3D non si caricano, dove il braccio del pugno è alzato e
  resta congelato con lo stesso difetto — anche questo ora azzerato).

## Riproduzione e causa (No Blind Fix)
Sonda `tests/visual/misura-482.mjs` (non guardiano), corpi GLB accesi, teatro acceso (`__CPM_PRESENT` + `__CPM_CINE`), testimone
`__CPM_VOLA366` (suola dei vertici disegnati, quota del corpo procedurale `py`, testa, ora anche le mani):
1. **Scena forzata da sola** (`CHAIN_SITS.dopo_dribbling` + «Punta»): l'eroe corre e calcia coi piedi a terra. Non riproduce.
2. **Catena vera in revisione** (`__CPM_REVIEW`: la scena del motore «🌀 Finta e cambio di passo» riuscita, premio «chance» →
   `handleContinue` → secondo tempo costruito da `scenaSecondoTempo` → «Punta il portiere e piazzala»): il risultato del dribbling dura
   1,1 s, non riproduce. Ma nel risultato del dribbling la quota del corpo sale 0 → 0,28 u.
3. **Come nel gioco vero**: il risultato del dribbling resta a schermo finché si tocca il tasto vero `continua-hl-v2`. Toccato a 7 s
   (pugno finito): radice a 0,02 u per tutta la scena del tiro. Toccato **al picco del pugno**: **radice a 0,261 u ferma per tutta la
   scena del tiro**, suola 0,18-0,47 u sopra il prato, fino all'esultanza. Riprodotto.
4. **Chi scrive**: trappola temporanea sul setter di `hero.position.y` (tolta dopo l'uso): l'ultima scrittura sopra 0,05 è il pugno
   (`hero.position.y=_fu*(1-_fd)*0.3`, src/12 r. ~11446); dopo il tocco nessuno scrive più la quota. Lo stato del testimone dice
   `heroPostT=-1`: la reazione era stata spenta. Lo spegnimento è in src/12 r. 7566 (uscita da `hl_result`: `heroPostT=-1;
   heroPostType=null;`) **senza** la pulizia che la stessa reazione fa alla sua fine naturale (r. ~11452: quota, testa, braccia a zero).
   Una prima correzione al cambio di chiave di scena (r. 9064) non agiva — la reazione era già spenta da r. 7566 — ed è stata tolta.

## Correzione (src/12-three-match-view.jsx, rosso `window.__CPM_NO_G482`)
- r. 7566, uscita da `hl_result`: se la reazione è viva, prima di spegnerla si azzerano `hero.position.y`, testa (`_hd.rotation.x`) e
  braccia (`_aL`/`_aR` x e z) — la stessa pulizia della fine naturale.
- `_q482()` (accanto a `_g177On`): tiri a terra col corpo 3D → la quota la porta la clip. Usata in `shot_chip` (era `sw*0.38`) e
  `shot_one_on_one` (era `sw*0.1`). Volée e rovesciata (salti veri) non toccate.
- Testimone `__CPM_VOLA366` (solo collaudo): + `mani` (ossa `hand_l`/`hand_r`), + `hp` (stato della reazione), + `lsk`.

Cosa NON cambia: l'armo della reazione (resta in `hl_result`), la durata del pugno, l'esultanza (arriva dopo il gol, come prima), le
clip, il motore, i salvataggi.

## Misure prima / dopo
Guardiano `volo-482`, una pagina per scelta, tocco su CONTINUA al picco del pugno (evento: `heroPostT >= 0,75 s` di scena), azione =
dalla scena del tiro alla fine del gesto (esultanza esclusa, contatore del gioco `__CPM_CELN`), corsa = prima del contatto.

| Scelta dopo il dribbling (risolta, variante) | Prima (rosso): quota corpo max · in volo nella corsa · suola mediana | Dopo (verde): quota max · suola mediana · mano-testa max nella corsa |
|---|---|---|
| 💥 Conclusione in corsa (`shot_power`) | 0,299 u · 100% · 0,325 u | **0,000** · 0,031 u · −0,245 u |
| 🎯 Piazzato nell'angolo basso (`shot_one_on_one`) | 0,299 u · 100% · 0,094 u | **0,000** · 0,026 u · −0,249 u |
| 🌀 Punta il portiere e piazzala | 0,299 u · 100% · 0,330 u | **0,000** · 0,026 u · −0,249 u |
| 🎯 Pallonetto sul portiere (`shot_chip`) | 0,379 u · 100% · 0,185 u | **0,000** · 0,026 u · −0,249 u |
| ↩️ Scarico al compagno (passaggio) | 0,282 u · 100% · 0,232 u | **0,000** · −0,051 u · −0,249 u |

(Mano-testa negativo = mani sotto la testa. Nel *follow-through* del calcio la clip porta un braccio fino a +0,08 u sopra la testa:
è il gesto dopo il contatto e non si giudica.)

## Guardiani
| Guardiano | Esito |
|---|---|
| `npm run volo-482` (nuovo: 5 scelte, verde + rosso `__CPM_NO_G482`; registrato nella riga `src/12-|src/13-` della MAPPA e in package.json) | ✅ verde + rosso alla prima esecuzione pulita (una prima esecuzione è stata invalidata: due corse scrivevano lo stesso registro) |
| `node tools/check-src.mjs` | ✅ (sorgente e ricomposto coerenti dopo `build-src`) |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |
| `npm run volano-366` | ✅ verde + rosso |
| `npm run esultanza-420` | ✅ verde (bracci verde + rosso) |
| `npm run esultanza-braccia` | ✅ PASS (4 gol, braccia al cielo nell'esultanza 29/29 fotogrammi) |
| `npm run dribbling-226` | ✅ verde 22/22 senza violazioni (0 instabili) · rosso: finta nel vuoto in 5/12 (minimo 3) · 733 s |

Non eseguiti in questo giro: gate completo e catena completa (li giudica il treno sul vagone).

## Foto (corpi GLB accesi, dSF 2, stessa scena, fase di scelta del tiro, tocco al picco)
- `docs/collaudo-po/482-prima.png` (rosso `__CPM_NO_G482`) · `docs/collaudo-po/482-dopo.png` · `docs/collaudo-po/482-confronto.png`
  (ritaglio ingrandito affiancato). Guardate: **prima** i piedi dell'eroe stanno all'altezza della sommità del pallone e l'ombra è
  staccata sotto; **dopo** il piede d'appoggio è sul prato accanto al pallone e l'ombra è attaccata. In nessuna delle due le braccia
  sono alzate.

## Ramo e commit
`sviluppo/giro482-volo-braccia`. Commit del giro: `1f2f183` (correzione all'uscita da hl_result) · `f7395e0` (guardiano, testimone mani)
· `82e0f7e` (pallonetto e piazzato basso) · `24976cd`/`d0e6e69` (taglio dell'azione e criterio del rosso) · `c055577` (foto, rapporto)
· l'ultimo è il commit che contiene questa riga (`git log -1 origin/sviluppo/giro482-volo-braccia`).

## Residui
1. **Braccia alzate per tutta l'azione** sul corpo 3D: Non posso confermarlo (vedi sopra). Se il PO lo rivede dopo questa
   correzione, serve una nota col codice della scena e possibilmente se i corpi erano i modelli 3D o quelli semplici.
2. Volée e rovesciata alzano ancora il corpo procedurale col corpo 3D (salti veri, fuori ambito); non misurati qui.
3. La sonda e il guardiano provocano la scena di dribbling sul banco (situation 40 con l'azione del motore «Finta e cambio di passo»):
   non è una partita intera. Il percorso della catena (`handleContinue` → `scenaSecondoTempo`) e il tasto CONTINUA sono quelli veri.
