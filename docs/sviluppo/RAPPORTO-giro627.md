# Rapporto giro 627 — PO-783: chiazze scure a poligoni sulle guance al tramonto

Ramo `sviluppo/giro627-guance-tramonto` da main (7.999.255). GAME_VERSION e `docs/governo` non toccati.

## Esito in breve

- **Il difetto c'era su main ed è misurato** (ritiro al tramonto, corpi accesi, primi piani del testimone 532: resa con le luci e, sugli
  stessi pixel, il ritratto cotto senza luci). «Pixel scuro» = luce L* più di **12** sotto il ritratto, tolta la mediana del viso (la soglia 25
  di naso-596/orbite-604 non vedeva queste chiazze), contato nelle guance (colonne < 30 % e > 70 %, righe 25-95 % del ritaglio).
  A occhio: una macchia bruna col bordo dei triangoli sulla guancia lontana dal sole, su tutti e 6 i volti.
- Prima (main, sonda): guancia lontana dal sole **22-55 %** dei pixel; guance intere 10-27 %.
- Guardiano: rosso (normali di prima) **9,4 · 22,2 · 1,6 · 4,9 · 6,0 · 14,8 %**; verde **1,2 · 4,1 · 0,3 · 0,3 · 0 · 0,3 %**.
- Foto prima/dopo, senza nomi: `docs/collaudo-po/627-guance-tramonto-prima-dopo.jpg` (riga sopra prima = main, riga sotto dopo; due pagine
  diverse, stessi sei volti nello stesso ordine).

## Causa misurata (sonda `tests/visual/sonda-627.mjs`, prove sulla stessa pagina)

La testa cotta ha 1911 vertici; nella zona guance gli spigoli fra normali vicine fanno 16 gradi di media (nessun vertice doppio con normali
diverse: non è una cucitura). Al tramonto il sole arriva basso da un lato solo (-26, 11, 24); la guancia dell'altro lato la prende solo il
pannello del fotografo per la parte di normale che guarda avanti, e sui triangoli grandi il passaggio luce/ombra segue i poligoni.

| prova (6 volti) | guancia lontana dal sole | guancia al sole |
|---|---|---|
| com'è (main) | 22-55 % | 0-11 % |
| sole spento | 0 % | 20-52 % (la luce di lato cambia lato) |
| pannello del fotografo spento | 52-84 % | 0 % |
| normali lisciate sui vicini (3 passi) | 0-27 % (due volti restano) | 0-1 % |
| normali verso il raggio orizzontale dall'asse, 50 % | 5-25 % | 0-1 % |
| **normali verso il raggio orizzontale, 80 %** (scelta) | **0-6 %** | 0-2 % |
| lisciate + raggio 50 % | 0-5 % | 0-1 % |

Ho scelto il raggio all'80 % senza lisciatura: stesso risultato della combinazione, un solo passaggio sui vertici come `_naso596`/`_orbite604`,
nessuna tabella dei vicini da costruire a ogni testa.

## Cosa cambia

- `src/16-scene-3d-cerimonie.jsx`, accanto a `_orbite604`: nuova `_guance627`. Nella zona |x| 0,03-0,095 dall'asse, y 1,52-1,65, davanti
  (z ≥ 0), bordi sfumati, la normale si mescola all'80 % col raggio orizzontale dall'asse della testa. Forma, trama, luci, D532/RESA240
  non cambiano. Rosso `window.__CPM_NO_G627`.
- `CARRIER-MANAGER-AV.html` ricomposto (`build-src` + `check-src`).

## Cosa NON cambia

Corpo, collo, capelli, naso (596), orbite (604), teste non cotte, luci delle scene, compensazioni, soglie degli altri guardiani; nessuna logica
di partita o carriera.

## Guardiano

`npm run guance-627` (~4,5 min, corpi accesi), verde e rosso nello stesso comando, riga nella MAPPA `src/16-` accanto a orbite-604:
- verde: ritiro al tramonto, almeno 3 volti (≥ 300 pixel di guancia), ognuno al massimo 5 % → **max 4,1** (margine stretto: vedi Aperto)
- rosso (`__CPM_NO_G627`): almeno 2 volti sopra 8 % → **9,4 / 22,2 / 14,8** sopra

## Controlli eseguiti

| controllo | esito |
|---|---|
| guance-627 (verde + rosso) | ✅ |
| orbite-604 (verde + rosso) | ✅ verde 0×6, rosso 7,0/3,5/0,2/5,9/8,3/9,0 |
| naso-596 (verde + rosso) | ✅ verde 0×4, rosso 6,5/7,3/5,7/1,5 |
| macchie-556 (verde + rosso) | ✅ verde 0 ovunque, rosso 1,4/5,2/0,3/0 |
| volti-507 (verde + rosso) | ✅ (rosso girato da solo: la prima corsa in coppia era stata tagliata dal tempo) |
| teste-chiare-532 | verde ✅ (ritiro dL med +4,2 su 12 teste, partita −0,6) · **rosso «non giudicato» (11 teste < 12) tre volte, e uguale su main** (vedi Aperto); prima corsa in parallelo con volti-507: verde non giudicato 9 < 12, rifatta da sola verde |
| mappa-unica · test:logic · save-compat (15/15) · design-system · career-critical · griglia-mobile (14×5) | ✅ |

Catena: **grafica** + guardiani dei volti. Non girati: gate 14/14 e catena completa (nessuna logica di partita o carriera): restano al treno.

## Aperto

- Verde di guance-627 a 4,1 % con soglia 5: un solo volto (il secondo) tiene una traccia sulla guancia al sole. Non posso dire senza più corse
  se la soglia regge sempre; se il treno lo vede tremare, la mossa è aggiungere la lisciatura (sonda: 0-5 %), non alzare la soglia.
- **Voce nuova: teste-chiare-532, braccio rosso «non giudicato» su main** (7.999.255): il ritiro col rosso misura 11 teste cotte su 12 richieste,
  tre corse su tre (due sul ramo, una su main), quindi il guardiano esce rosso anche senza il giro 627.
- Partita al tramonto e scene senza D532 non misurate per le guance (la correzione è nella geometria, vale anche lì).
