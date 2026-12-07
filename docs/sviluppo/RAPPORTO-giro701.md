# Rapporto giro 701 — scene del ritiro naturali (PO-905, PO-910, PO-911, PO-912)

**Richieste (parole di Antonio, 6/12):** «nelle scene del ritiro, si vedono tifosi pupazzi. I giocatori e l'allenatore saltellano anche
quando parlano» (PO-905) · «In questa scena sembrano soldati i giocatori» (PO-910, pagina «Destinazione», scena *arrivo*) · «Qui si muovono
inutilmente sul posto» (PO-911, pagina «La decisione dello staff», scena *mister*) · «Qui passeggiano senza senso ed i soliti tifosi
disegnati male» (PO-912, pagina «La vita del ritiro», scena *tifosi*).

Foto prima/dopo: [`giro701-prima-dopo.jpg`](giro701-prima-dopo.jpg) (righe: arrivo · mister · tifosi · primo piano della tribunetta · riposo).

## Causa misurata (main, 064481f)

Sonda nuova `tests/visual/misura-701.mjs`: sul corpo vero del ritiro misura, per ogni clip, quanta strada fanno i piedi (ossa `foot_l`/`foot_r`)
e quanto salgono, in % della statura.

| clip | piedi in pianta | piede che si alza | nota |
|---|---|---|---|
| `idle` (usata da TUTTI quelli fermi nel ritiro, mister compreso) | **44,4%** | **17,1%** | e' l'attesa attiva del calciatore in campo: passi sul posto |
| `rohr-swaying-arms` | 2,0% | 0,6% | in piedi, braccia rilassate |
| `rohr-clapping-and-agree` | 0,2% | 0,1% | mani giunte, annuisce |
| `look-over-shoulder` | 9,2% | 1,2% | |

- **Saltelli / passi sul posto (PO-905, PO-911):** chi ascoltava il mister, chi firmava autografi e il mister stesso giravano `idle`. In piu' il
  mister ruotava di ±0,65 rad sui piedi fermi (i piedi scivolavano).
- **Soldati (PO-910):** nell'arrivo i 12 camminavano in fila indiana sulla stessa linea (fascia larga 0,23 u), a distanza fissa 1,75 (CV delle
  distanze 0,00), tutti alla stessa velocita' e con la stessa clip.
- **Passeggiano senza senso (PO-912):** nella scena degli autografi chi aspettava andava avanti e indietro lungo la linea (5,6 u e inversione di
  marcia); idem i due del riposo.
- **Tifosi pupazzi (PO-905, PO-912):** i 20 spettatori erano cilindro + sfera + cilindro (InstancedMesh `spettatori518`).

## Cosa cambia (solo `src/16-scene-3d-cerimonie.jsx`, scene del campo vivo del ritiro)

1. **Chi sta fermo non fa passi:** in campo vivo `idle` diventa una clip calma per corpo (`calmo701`: `rohr-swaying-arms` o
   `rohr-clapping-and-agree`, velocita' 0,42-0,62). Il mister quando parla al gruppo non ruota piu' sui piedi: alterna la clip calma e un
   gesto con la mano (`rohr-clap-twice-hand-up`) ogni 4,2 s. Chi firma autografi ha le mani giunte.
2. **Arrivo a gruppetti:** gruppi da uno a tre affiancati (0,78 u), distanze fra gruppi 1,6-5 u, passo diverso per gruppo, i vicini si
   girano leggermente l'uno verso l'altro.
3. **Autografi:** chi aspetta il turno sta in due capannelli rivolti al centro, fermo, invece della passeggiata avanti e indietro.
4. **Riposo:** i due che passeggiavano arrivano dal campo fino al gazebo e si fermano a parlare fra loro.
5. **Tifosi veri:** 20 corpi CGTrader (livello di dettaglio leggero `lod2`, 4.190 triangoli) in tuta di cinque colori (`_vesti573`),
   capelli e corporatura dal seme, in piedi alla transenna e seduti sulla tribunetta. Clip: applausi / pugno alzato / braccia al cielo
   quando arriva la squadra o si firmano autografi, braccia ciondoloni e telefono negli altri momenti. Le sagome restano come ripiego se il
   pacchetto non si carica. Le clip Rohr (`assets/cgtrader-clip-rohr.glb`, gia' nel repo e usate dalla serata) si caricano nel ritiro.

Rosso `window.__CPM_NO_G701` = comportamento del giro 518. Testimone `__CPM_R518.g701` (tifosi, sagome, clip dei tifosi).

## Cosa NON cambia

- La **foto di squadra**: resta con `idle` com'era. Provata con la clip calma, `ritiro-489` diventava rosso sul colore dei visi (mister
  dE 20,4 e due compagni dE 23-25 contro la soglia 12): i visi sono tarati su quella posa. Non tocco la taratura.
- La scena *stretching* tiene `look-over-shoulder` (9% di piedi in pianta) per meta' del cerchio; la seduta di tiri (`tiri481`) invariata.
- Partita, carriera, salvataggi, GAME_VERSION, docs/governo: non toccati.

## Peso (banco, 412x838, scena tifosi)

| | chiamate | triangoli | trame nella scena | `renderer.info` trame |
|---|---|---|---|---|
| prima | 132 | 170k | 44 (21,7 MP) | 123 |
| dopo | 271 | 261k | 59 (25,6 MP) | 278, stabile dopo 37 s (nessuna perdita) |

Gli fps sul telefono non li ho potuti misurare: **non posso confermare** che il ritiro resti fluido sui telefoni lenti. Se scatta, la leva e'
il numero di tifosi (oggi 20).

## Esiti dei controlli (tutti sul build finale salvo dove detto)

- **`npm run ritiro-701` (nuovo)**: verde **0 difetti** (fermi: piedi max 1,8-6,6% · inversioni 0 · arrivo fascia 1,66 u, CV distanze 1,13 ·
  20 tifosi, sagome spente); rosso cade su **P, W, S, T** (26 corpi fermi con piedi 25-38%, 3 avanti-e-indietro, fascia 0,23 u e CV 0,00,
  0 tifosi). Riga nella MAPPA (`src/16-`), `npm run mappa-unica` verde.
- `ritiro-518` verde (e rosso visto) · `ritiro-489` verde (e rosso visto) — girati prima del cambio delle sole tinte delle tute (8 → 5 colori).
- Catena grafica: `test:logic` verde · `save-compat` 15/15 · `design-system` verde · `griglia-mobile` uscita 0 · `career-critical` verde.
- Non girati: gate 14/14 e la catena completa (non ho toccato motore, partita o carriera), `pelle-240` (i tifosi non hanno figurina).

## Resta aperto

- I volti dei tifosi sono tutti il volto di base del corpo (cambiano solo capelli, corporatura, statura, tuta): da lontano non si nota,
  da vicino si'.
- Nessuna clip vera di «stretching»: la scena stretching resta un cerchio di gente in piedi.
- Voce nuova: «scena stretching del ritiro senza esercizi veri (manca una clip di stretching nel pacchetto)».
- Voce nuova: «volti dei tifosi del ritiro tutti uguali (solo capelli e tuta cambiano)».
