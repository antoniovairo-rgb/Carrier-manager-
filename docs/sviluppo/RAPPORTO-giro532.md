# Rapporto giro 532 — PO-730: teste 3D cotte più chiare del ritratto

Ramo `sviluppo/giro532-teste-chiare` da main (7.999.231). GAME_VERSION non toccata, governo non toccato.

## Esito in breve

- **Il difetto c'era ed è misurato**: nel ritiro di giorno 12 teste cotte su 12 erano più chiare del ritratto nella stessa zona,
  di **+8,1 L\*** di mediana (fino a +10,5). In partita lo scarto è piccolo: +3,0 di notte e +2,4 di giorno (6 teste).
- **Dopo la correzione**: ritiro di giorno **+0,8 / +1,0 / +1,9** di mediana in tre corse (prima +8,1 / +8,3 / +8,7);
  ritiro al tramonto +0,7; partita di notte −0,9 / +0,6 / +1,9, di giorno +0,3, al tramonto +1,0.
- **ritiro-489 è diventato VERDE** (verde e rosso come atteso; il viso più lontano è Simone Rossi a 11,2 contro la soglia di 12,
  prima era 19). Non l'ho tolto dai rossi dichiarati: lo fa la madre.
- Foto prima/dopo (primi piani del viso, senza nomi): `docs/collaudo-po/532-teste-prima-dopo-ritiro-giorno.png`.

## Come si misura («stessa zona del ritratto», decisione PO 02/12)

Il giro 512 non ha lasciato codice sul repo (nessun ramo né rapporto 512): il riferimento l'ho costruito qui, in modo che sia
davvero la stessa zona.

Testimone nuovo `_rif532` (src/16, solo con `window.__CPM_G240W.rif532`, sola lettura): dentro il primo piano del testimone 240
(stessa camera, riquadro di raggio 0,18), subito dopo la lettura della resa, ridisegna **la sola testa cotta col ritratto com'è**
(trama cotta, nessuna luce, nessuna compensazione, uscita lineare = i valori sRGB della figurina); il resto del corpo è verde puro e
si scarta. Sui **stessi pixel** di pelle della resa si prende la mediana del ritratto (`rif532`) e quella della resa (`reso532`).
Scarto di luce dL = L\*(resa) − L\*(ritratto). Sonda `tests/visual/misura-532.mjs` (ritiro: foto di squadra, telefono;
partita: 800x450, tre passate per corpo, mediana).

## Causa misurata

La testa cotta è il ritratto moltiplicato per `uK470` (pelle del ritratto → pelle compensata del corpo) e per la compensazione delle
luci della scena (RESA240). Quella compensazione è tarata sulla pelle del CORPO e sulla mediana del riquadro della figurina
(ombre di occhi e narici comprese): applicata al ritratto stesso lo schiarisce e lo sbiadisce. Nel ritiro, dove i fattori RESA240
sono alti (luce da prato: 3,16 / 1,72 / 1,90), l'effetto è grande; in partita piccolo.

## Cosa cambia

- `src/16-scene-3d-cerimonie.jsx`: tabella `D532` (fattore per canale, per scena e ora) moltiplicata nello shader della testa cotta
  (`_materiale470`), **solo sulla pelle**: fuori dalla chioma cotta (`cov8`, la stessa maschera del giro 496). Ritiro: per scena
  (`scena240` del corpo); partita: un vettore condiviso aggiornato con l'ora della partita (`d532Partita`, chiamata da src/12 accanto
  alla compensazione viva del giro 240). Valori tarati con le iterazioni di misura-532:
  - ritiro di giorno 0,770 / 0,731 / 0,739 · ritiro al tramonto 0,683 / 0,786 / 0,848
  - partita notte 0,947 / 0,970 / 0,964 · giorno 0,985 / 0,924 / 0,958 · tramonto 0,950 / 0,912 / 0,925
- `src/12-three-match-view.jsx`: una chiamata a `d532Partita(tod)`.
- Interruttore di ritirata/rosso `window.__CPM_NO_G532` (fattore 1 ovunque); taratura solo sul banco con `window.__CPM_D532`.
- Testimone `_rif532` (sopra). HTML ricomposto, `check-src` ok.

## Cosa NON cambia

- Scene non misurate (serata, parata, premiazione, festa, galà): fattore 1, identiche a prima.
- Corpo, collo, capelli e riccioli del pacchetto, teste del file (non cotte): invariati. La chioma cotta sulla testa: invariata.
- RESA240, ESP240, SCURA433 e soglie di altri guardiani: invariati.

## Guardiano

`npm run teste-chiare-532` (~5,5 min, GLB acceso), verde e rosso nello stesso comando:
- R · ritiro di giorno: almeno 12 teste cotte, mediana dL entro ±4,5 → verde **+1,0**
- P · partita di notte: almeno 4 teste cotte, mediana dL entro ±4 (tetto) → verde **+1,9**
- rosso (`__CPM_NO_G532`): ritiro con mediana dL sopra 4,5 → **+8,3** (il difetto si vede)

Soglie fissate dopo la misura dei due bracci. Dichiarato: in partita i due bracci **non si separano bene** (verde −0,9…+1,9, rosso
+1,3…+3,0 su 6 corpi in movimento, rumore ±2), quindi lì il guardiano fa solo da tetto; la separazione è sul ritiro.
Riga nella MAPPA: `src/16-` (quella esistente). `npm run mappa-unica` verde.

## Controlli eseguiti (su questo ramo)

| controllo | esito |
|---|---|
| teste-chiare-532 (verde + rosso) | ✅ |
| ritiro-489 (verde + rosso) | ✅ — **ora verde** |
| pelle-240 (verde + rosso) | ✅ |
| teste-470 (catena completa con teste-488-volti e volto-478) | ✅ |
| volti-507 (verde + rosso) | ✅ |
| volti-difesa-520 (verde + due rossi) | ✅ |
| capelli-526 | ❌ alla 1ª corsa (serata di notte, Max Stanley 5,5 punti contro 5), ✅ alla 2ª (3,5). Nella serata il fattore D532 vale 1: il cambio non tocca quella scena; nel rapporto 526 la serata stava a 3,6–3,8 di massimo, quindi 5,5 è una corsa storta, non un effetto di questo giro (non posso escluderlo del tutto senza ripeterla sulla base). Instabile, da segnalare. |
| mappa-unica | ✅ |
| test:logic · save-compat · design-system · griglia-mobile · career-critical | ✅ (career-critical uscito per tempo a 290 s alla prima, verde in 5 min alla seconda) |

Non girati: gate 14/14 e catena completa (il cambio è nella resa delle teste, nessuna logica di partita o carriera); restano al treno.

## Aperto

- **Macchie verde oliva su naso e palpebre** nei primi piani del ritiro, in tutti e due i bracci (si vedono nella foto prima/dopo):
  non nate qui, non misurate. Da registrare come voce a parte se il PO le vede anche lui.
- In partita la misura copre 6 corpi in movimento (la sonda arriva al gioco, non all'ingresso): non posso confermare la resa sui 22.
- Scene delle cerimonie (serata, parata, premiazione, festa): non misurate con il riferimento nuovo.
- Lo scarto per singolo viso resta (dE mediana 5–6, massimo ~10–14): il fattore è uno per scena, le differenze fra un viso e l'altro
  vengono dalla tinta del ritratto, non dalla luce.
