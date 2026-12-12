# Rapporto — il mister in tuta in tutte le scene (numero di giro da assegnare dal treno)

**Voce del PO.** Antonio, 09/12 20:00: «Mister, siccome il vestito viene davvero male, trasformalo con la tuta. Se la tuta viene bene,
sicuramente è meglio evitare l'abito.» Il 10/12 ha segnalato il mister ancora in abito nello spogliatoio («difendiamoci tutti insieme»).
Il giro memoria del 12/12 aveva trovato che le due mappe del busto a 1024 (`_shirtGeoMap(...,1024)` + `_liscia581`) servono solo alla giacca.

**Base:** main 14dc55a (7.999.284) · **ramo:** `claude/mister-tuta` · GAME_VERSION, main e `docs/governo` non toccati. Modello: Opus.
Misure sul banco (Chromium headless, grafica software, corpi accesi), non sul telefono.

## Cosa cambia
- `abitoMister(a)` (src/12, accanto a `coloriAbito573`): chi veste il mister passa `'giacca'` da qui e riceve `'tuta'` (la tuta del
  ritiro del giro 573: giacca della tuta nel colore del club scurito, cerniera, collo alto, profili col secondo colore, pantaloni lunghi).
  Usata in: **panchina** (mister e vice di casa e ospiti), **premiazione**, **spogliatoio prima della partita** (src/16, giro 854),
  **ufficio dei colloqui** (src/16, giro 862). Il ritiro era già in tuta.
- In panchina il preriscaldamento a pezzi della giacca (`_scalda720`) non parte più col mister in tuta: le mappe a 1024 non si calcolano.
- Testimone `window.__CPM_MAPPE1024`: quante mappe del busto a 1024 sono state calcolate.
- Rosso: `window.__CPM_NO_GTUTA` (il mister torna in giacca).

## Cosa NON cambia
- La giacca del 573/581 resta nel codice per chi non è mister: il **padre** in tribuna (giro 860) e l'**eroe alla serata di beneficenza**.
  Quelle due scene, rare, calcolano ancora la mappa a 1024 quando compaiono.
- Il mister procedurale di riserva della premiazione (senza corpi GLB, src/12 «abito scuro») non è toccato.
- Il mister dell'ufficio resta in piedi (la richiesta «al colloquio deve stare seduto» è un'altra voce).

## Misure
- **Guardiano nuovo `npm run mister-tuta`** (misura-573 sulla partita vera dal salvataggio save-190): verde = 4 dello staff in panchina
  e mister della premiazione in tuta, maglia dipinta, maniche, pantaloni, fascia della vita, pelle delle mani, 0 mappe a 1024 → **nessun
  rosso, ESITO VERDE**. Rosso (`CPM_ROSSO=tuta`, arma `__CPM_NO_GTUTA`) → **G 5 (abito giacca invece di tuta) · M 1 (2 mappe a 1024)
  → il guardiano lo vede**. Riga nella MAPPA (src/12|src/13), `mappa-unica` verde.
- **Memoria** (`memoria-275 --guardiano`, una corsa per braccio, heap dopo GC):

  | | avvio 1ª partita | avvio 2ª partita (pulito) |
  |---|---|---|
  | mister in giacca (`__CPM_NO_GTUTA`) | 281 MB | 319 MB |
  | mister in tuta | 272 MB | **287 MB** |

  Circa −9 MB alla prima partita e −32 MB alla seconda. Una corsa per braccio: qualche MB è rumore, non posso confermare il decimale.
  memoria-275 verde nel braccio tuta.
- `ufficio-862` verde (aggiornato: ora vuole l'abito `tuta`) · `mister-622` verde (ora vuole `tuta`) · `test:logic` 51/51.
- **Non girati** (crediti stretti fino a lunedì): gate 14/14, catena grafica completa, `abito-573`/`abito-581` (ora con `CPM_GIACCA=1`,
  giudicano la giacca che resta per padre e beneficenza), `save-compat`, `career-critical`. Da lasciare al treno.

## Foto
`docs/collaudo-po/mister-tuta-prima-dopo.jpg` — a sinistra PRIMA (giacca), a destra DOPO (tuta): spogliatoio, ufficio, panchina busto,
panchina figura intera, premiazione. Sonda fotografica `node foto-tuta.mjs` (spogliatoio e ufficio nei due bracci).

## Cosa resta aperto
- La tuta da vicino: la cerniera ondeggia leggermente e il bordo della riga sulla spalla è un po' seghettato (disegno a 512 del 573,
  senza la lisciatura del 581). Voce nuova: «tuta del mister più pulita da vicino (cerniera dritta, righe lisce)», se serve dopo la foto.
- Il gradino della manica corta sull'omero si vede ancora in panchina (geometria della maglia, come col 581).

## Seconda tornata: le mani (Antonio 12/12 17:42 «Perché ha i guanti?», scelta «Solo le mani» 17:43)
- **Causa misurata.** La manica lunga colora la trama del braccio salvo una zona fissa per la mano (px > 0,68·S e py > 0,71·S, o py > 0,94·S).
  Sonda sulle ossa del corpo: i vertici guidati da `hand_l/hand_r` stanno su u 0,29-0,99 e v 0,04-0,99 (isole sparse), quindi il dorso
  della mano cadeva fuori dalla zona e prendeva il colore della manica: restavano nude solo le dita. C'era già con la giacca.
- **Cosa cambia** (`_trama573`, src/12): per le maniche la zona della pelle si prende dal corpo: ogni triangolo coi tre vertici guidati
  dalle ossa della mano e delle dita è disegnato sulla trama e lasciato pelle. Vale per tuta e giacca. Rosso `__CPM_NO_GMANI`.
- **Guardiano** `mister-tuta` ora a tre bracci: verde nessun rosso · rosso tuta G 5 · M 1 · **rosso mani H 5 (dorso vestito su
  4 staff + premiazione), altri 0** → ESITO VERDE in tutti e tre.
- Foto: `docs/collaudo-po/mister-mani-prima-dopo.jpg` (ufficio e spogliatoio, a sinistra prima, a destra dopo).
