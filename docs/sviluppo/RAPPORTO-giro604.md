# Rapporto giro 604 — PO-775: orbite e piega sotto le sopracciglia scure al tramonto

Ramo `sviluppo/giro604-orbite-tramonto` da main (7.999.253). GAME_VERSION e `docs/governo` non toccati.

## Esito in breve

- **Il difetto c'era su main ed è misurato** (ritiro al tramonto, corpi accesi, primi piani del testimone 532: resa con le luci e, sugli
  stessi pixel, il ritratto cotto senza luci). «Pixel scuro» = luce L* più di 25 sotto il ritratto, tolta la mediana del viso, contato
  nella fascia alta del ritaglio (righe 0-45 %: sopracciglia, piega, occhi). A occhio: una striscia bruna sopra l'occhio.
- Braccio rosso (normali di prima): **1,07 · 2,95 · 6,36 · 6,7 · 11,1 · 12,25 %** su 6 volti. Dopo: **0 % su tutti e 6**.
- Foto prima/dopo, senza nomi: `docs/collaudo-po/604-orbite-tramonto-prima-dopo.jpg` (riga sopra prima, riga sotto dopo; corsa del guardiano,
  i ritagli sono presi in due pagine diverse quindi l'inquadratura cambia un poco).

## Causa misurata (sonda `tests/visual/sonda-604.mjs`)

Stessa famiglia del giro 596, zona diversa: le facce della piega sotto l'arcata guardano in basso, al tramonto la luce è quasi tutta
direzionale e le prende solo il terreno dell'emisfero; il ritratto cotto ha già l'ombra dipinta della piega. Prova a esclusione sulla
stessa pagina: piegando le sole normali della fascia occhi-sopracciglia (scritte dalla sonda sulla geometria viva) la striscia sparisce
(4 volti: da celle al 10-25 % nelle prime righe della griglia a 0).

## Cosa cambia

- `src/16-scene-3d-cerimonie.jsx`, accanto a `_naso596`: nuova `_orbite604`. Nella fascia y 1,615-1,672, |x| < 0,065, z > 0,03 (bordi
  sfumati) le normali che guardano in basso si mescolano al 75 % col raggio orizzontale dall'asse della testa; quelle che guardano di lato
  o in alto non cambiano. Forma, trama, luci, D532/RESA240 non cambiano. Rosso `window.__CPM_NO_G604`.
- `tests/visual/macchie-556.mjs`: il braccio rosso spegne anche la 604. Le macchie verde oliva del giro 556 stavano anche nella piega, e con
  le normali nuove il rosso non si vedeva più (0/1,68/0/0, poi 0/0,4/0/0); con entrambi spenti 0,85/5,82/0,1/1,67 e nella corsa finale
  1,88/17,04/0,61/0,23. Soglie invariate.

## Cosa NON cambia

Corpo, collo, capelli, naso (596), teste non cotte, luci delle scene, compensazioni, nessuna logica di partita o carriera.

## Guardiano

`npm run orbite-604` (~4 min, corpi accesi), verde e rosso nello stesso comando, riga nella MAPPA `src/16-` accanto a naso-596:
- verde: ritiro al tramonto, almeno 3 volti (fascia con ≥ 500 pixel di testa), ognuno al massimo 0,5 % → **0 ×6**
- rosso (`__CPM_NO_G604`): almeno 2 volti sopra 1 % → **12,25 / 6,36 / 2,95 / 1,07 / 6,7 / 11,1**

## Controlli eseguiti

| controllo | esito |
|---|---|
| orbite-604 (verde + rosso) | ✅ |
| naso-596 (verde + rosso) | ✅ verde 0×4, rosso 3,25/5,62/5,14/2 |
| teste-chiare-532 (verde + rosso) | ✅ (verde ritiro dL med +4,0 su 12 teste; partita +2,4) |
| macchie-556 | ❌ prima corsa: rosso non visto (vedi sopra) → ✅ col rosso che spegne anche la 604 |
| volti-507 (verde + rosso) | ✅ |
| mappa-unica · test:logic · save-compat · design-system · career-critical · griglia-mobile (14×5) | ✅ |

Catena: **grafica** + guardiani dei volti. Non girati: gate 14/14 e catena completa (nessuna logica di partita o carriera): restano al treno.

## Aperto

- teste-chiare-532 verde al ritiro: dL mediano +4,0 (rapporto 596: +2,2). Dentro la soglia del guardiano; non posso dire se è la 604
  (che schiarisce solo facce rivolte in basso nella fascia degli occhi) o la variabilità fra corse senza più corse.
- **Voce nuova: chiazze scure a poligoni sulle guance (lati del viso) al tramonto sui volti cotti.** Visibili nelle foto del guardiano in
  entrambi i bracci (sotto la soglia dei 25 L*, quindi non contate); non toccate qui.
- Partita al tramonto e scene senza D532 non misurate per le orbite.
