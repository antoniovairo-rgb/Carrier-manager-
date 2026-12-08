# Rapporto giro 748 (PO-898) — le consegne d'apertura che l'anello non vedeva

Ramo `sviluppo/giro748-aperture-varco`, da main bb57546. Tocca solo la sonda `tests/visual/ball-jump-census.mjs`, uno script
npm (`aperture-748`) e una riga della MAPPA. Il gioco (src/, HTML) non è toccato.

## 1. La domanda
Il giro 691 ha lasciato una differenza senza spiegazione: il varco `__CPM_BJ478` contava 30 salti, l'anello del testimone 25.
I 5 in più erano consegne d'apertura. Ipotesi: chiave di scena diversa fra anello e varco, o scena troppo corta.

## 2. Causa misurata: nessuna delle due
**È il primo fotogramma 3D di ogni partita, che dura più di mezzo secondo.** La sonda scartava ogni coppia dell'anello con più di
0,5 s di parete fra due campioni («buco della registrazione»). Il primo fotogramma della prima scena di una partita (corpi e
shader da preparare dopo il campo 2D) dura 1,7-1,9 s, e la consegna d'apertura sta proprio lì: il varco la registrava, l'anello
no.

Misurato su main (censimento a 10 scene, 2 partite, GLB acceso, 2x):

| | valore |
|---|---|
| voci del varco / coppie dell'anello abbinate | 13 / 11 |
| voci non abbinate | 2: `consegna` 18,6 u, `hl_intro`, chiave 0, dentro lo stacco, primo fotogramma dopo il campo 2D |
| dove | il primo campione della scena 0, una per partita (t 33571 con la scena che parte a 33519; t 24386 con 24342) |
| parete della coppia scartata | 1884 ms e 1737 ms (soglia 500 ms) |
| chiave di scena | uguale nei due strumenti (0 = 0) |
| scene sotto 8 campioni | 0 (la scena più corta ne aveva 104) |

Una per partita torna col giro 691: 5 partite, 5 voci in più. Le scene dopo la prima non hanno il problema perché il loro primo
fotogramma è normale (la coppia d'apertura è abbinata, `ta` = inizio scena).

## 3. Cosa cambia (solo la sonda)
- La coppia oltre 0,5 s (2 s col rallentamento) con almeno la soglia di distanza non si butta più: si porta in node marcata
  `oltre` e si tiene solo se il varco ha una voce nella sua finestra (è un fotogramma solo, giudicato come gli altri). Senza voce
  del varco resta un «buco», contato e stampato, non giudicato.
- Ogni voce del varco che nessuna coppia ha preso è un **orfano**, stampato con partita, scena, scrittore, fase e motivo
  (scena sotto 8 campioni o nessuna coppia nella finestra). La riga `anello e varco [giro 748]` dà i due conti affiancati.
- **Il censimento esce rosso (1)** se c'è un orfano >= 6 u fuori dalle prove: anello e varco devono contare gli stessi salti.
- Il dump `CPM_DUMP691` porta anche orfani, buchi e scene piccole.
- Guardiano `npm run aperture-748` (3 scene, ~105 s): orfani 0 e almeno una coppia lunga coperta dal varco (altrimenti il caso
  non si è presentato e il verde non vale). Rosso `CPM_NO_G748=1` = lo scarto di prima. Riga nella MAPPA accanto a `salti-691`.

## 4. Cosa NON cambia
Il gioco. La soglia di 6 u, le classi del giro 691, la partita del censimento (GLB, 2x, tasto 0, tetto 30 min, pavimento 26),
le soglie di altri guardiani.

## 5. Esiti (sessione cloud, una corsa per braccio)
| Braccio | Scene | Varco | Abbinate | Orfani | Coppie lunghe tenute | Esito |
|---|---|---|---|---|---|---|
| censimento 10 scene, main (prima) | 10/10 | 13 | 11 | 2 (non stampati allora) | — | uscita 0 |
| censimento 10 scene, ramo | 10/10 | 12 | 12 | 0 | 2 (1884, 1737 ms → 1 per partita) | ✅ uscita 0, 392 s |
| `aperture-748` verde | 3/3 | 4 | 4 | 0 | 1 | ✅ uscita 0, 104 s |
| `aperture-748` rosso `CPM_NO_G748=1` | 3/3 | 4 | 3 | 1 (consegna 18,6 u, scena 0) | 0 | ❌ uscita 1 (atteso), 105 s |
| censimento completo (26 scene) | 26/26 | 33 | 33 | 0 | 5 (una per partita, 5 partite) | ✅ uscita 0, 1164 s |
| `salti-691` (provocato, CPU 3x) | 4/4 | 44 | 44 | 0 | 1 | ✅ uscita 0, 174 s (10 veri scoperti tutti dalla prova, 8 viste · 20 di velocità) |

Le due coppie lunghe ritrovate sono `vero-coperto` (dentro lo stacco): nessun salto visibile al giocatore in più.
`npm run mappa-unica`: verde. Nessun pageerror.

## 6. Cosa non ho girato
- Catena completa e `node ci-runner.mjs giro aperture-748`: il gioco non è toccato, cambia solo la sonda.
- Una corsa per braccio: le scene giocate variano fra corse.

## 7. Aperto
- Voce nuova: `docs/governo/DURATE-GUARDIANI.json` con `aperture-748` ≈ 105 s (governo, alla madre).
