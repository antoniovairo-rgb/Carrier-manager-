# Rapporto giro 596 — PO-760: ali del naso scure al tramonto

Ramo `sviluppo/giro596-naso-tramonto` da main (7.999.249). GAME_VERSION e `docs/governo` non toccati.

## Esito in breve

- **Il difetto c'era ed è misurato** (ritiro al tramonto, corpi accesi, primi piani del testimone 532: resa con le luci e, sugli stessi
  pixel, il ritratto cotto senza luci). «Pixel scuro» = luce L* più di 25 sotto il ritratto, tolta la mediana del viso.
  Nella finestra del naso del ritaglio (colonne 30-80 %, righe dal 35 % in giù): **1,8-6,2 % dei pixel** su 4 volti (tre corse);
  di giorno **0 %**. A occhio: le ali del naso sono una macchia bruna a poligoni.
- **Dopo la correzione: 0 % su tutti i volti** al tramonto (tre corse), 0 % di giorno.
- Foto prima/dopo, senza nomi: `docs/collaudo-po/596-naso-tramonto-prima-dopo.jpg` (colonne: ritratto · prima, braccio rosso · dopo).

## Causa misurata (sonda `tests/visual/sonda-596.mjs`)

1. Sulla testa cotta, dei ~85 vertici del naso **32-36 hanno la normale rivolta in basso** (y < -0,3; minimo -0,99): sono le ali.
2. Le luci del ritiro al tramonto: emisfero cielo `8f86c8` / terreno `3d4a2a` 0,62, sole basso `ffb478` 1,05 da (-26, 11, 24),
   controluce `7f9fff` 0,25, pannello del fotografo `ffd2a8` 0,85 da (2, 7, 30). Di giorno l'emisfero è 0,85 con cielo chiaro.
   Le ali che guardano in basso non le prende nessuna direzionale, solo il terreno dell'emisfero; di giorno l'emisfero è forte e
   restano leggibili, al tramonto la luce è quasi tutta direzionale e, con la compensazione che schiarisce il viso, diventano scure.
3. Prova a esclusione sulla stessa pagina: **terreno = cielo** riduce poco (resta 1-5 % oltre 25 L* sul viso): non è il colore della
   luce. **Normali del naso piegate** (scritte dalla sonda sulla geometria viva): le ali tornano chiare.

Il ritratto cotto ha già l'ombra dipinta delle ali: la geometria la contava una seconda volta.

## Cosa cambia

- `src/16-scene-3d-cerimonie.jsx`, `_chioma470` (normali della testa cotta) → nuova `_naso596`: sul solo naso (|x| < 0,042 dall'asse,
  y 1,562-1,646, z > 0,05, bordi sfumati) la normale si mescola al 75 % col **raggio orizzontale** dall'asse della testa. La forma
  della testa, la trama, le luci, la compensazione D532/RESA240 non cambiano.
- Prima stesura scartata (misurata): raggio dal centro della testa, che sta all'altezza delle sopracciglia → piegava in basso tutto
  il naso e scuriva il viso (misura-532 ritiro: dL mediano da +0,5 a -4,5 al tramonto, da +2,6 a -5,0 di giorno).
  Con il raggio orizzontale: dL mediano +2,2 al tramonto e di giorno (12 teste), cioè come prima entro la variabilità delle corse.
- Rosso `window.__CPM_NO_G596`: normali di prima.

## Cosa NON cambia

- Corpo, collo, capelli, teste non cotte; luci delle scene; D532, RESA240, la correzione 556; soglie di altri guardiani.
- Nessuna logica di partita o carriera: sola resa delle teste cotte. Barba e capelli (giro 589) e difesa delle trame GPU (giro 590)
  non toccati.

## Guardiano

`npm run naso-596` (~6 min, corpi accesi), verde e rosso nello stesso comando, riga nella MAPPA `src/16-` accanto a macchie-556:
- verde: ritiro al tramonto, almeno 3 volti, ognuno al massimo 0,5 % di pixel scuri nella finestra del naso → **0 / 0 / 0 / 0**
- rosso (`__CPM_NO_G596`): almeno 2 volti sopra 1 % → **4,3 / 5,3 / 5,0 / 3,7**

## Controlli eseguiti

| controllo | esito |
|---|---|
| naso-596 (verde + rosso) | ✅ |
| macchie-556 (verde + rosso) | ✅ verde 0 ovunque, rosso 10,6/15,4/0,5/0,9 |
| teste-chiare-532 (verde + rosso) | ✅ |
| volti-507 (verde + rosso) | ✅ verde 0 prove fallite · rosso cade come atteso |
| mappa-unica | ✅ |
| test:logic · save-compat · design-system · career-critical · griglia-mobile (14 schermate x 5 larghezze) | ✅ |

Catena scelta: **grafica** (sola resa delle teste cotte) + i guardiani dei volti. Non girati: gate 14/14 e catena completa
(nessuna logica di partita o carriera); restano al treno.

## Partita al tramonto

misura-532 partita al tramonto (800x450): nella finestra del naso il difetto era quasi assente anche prima (rosso 0,4 % su un volto,
0 sugli altri tre), dopo 0. Il dE mediano del viso è uscito 5,0 (verde, 6 teste) contro 3,1 (rosso, 7 teste): teste diverse fra le
due corse, dL mediano uguale (-0,9 / -0,4). Non posso confermare che sia rumore senza più corse; la partita al tramonto non è nel
guardiano.

## Aperto

- **Voce nuova: orbite e piega sotto le sopracciglia scure al tramonto sui volti cotti.** Fuori dalla finestra del naso restano
  1,8-6,9 % dei pixel oltre 25 L* sotto il ritratto al tramonto (0-0,3 % di giorno): stessa famiglia (facce rivolte in basso, luce del
  tramonto quasi tutta direzionale), zona diversa. Non toccata qui per non allargare l'ambito.
- Scene senza D532 (serata, parata, premiazione, festa, galà): la correzione vale anche lì (è nella geometria), non misurate.
