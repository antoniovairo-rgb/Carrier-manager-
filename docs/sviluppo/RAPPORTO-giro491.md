# RAPPORTO giro 491 — i visi deformati (PO-713)

Giro del 30/11/2026. Base: `sviluppo/giro488-teste-volti-partita`. Ramo: `sviluppo/giro491-visi`.
Il gioco **non cambia**: le teste PO-700 restano dietro `window.__CPM_TESTE470`, spento di default. `GAME_VERSION`, `main` e
`docs/governo` non toccati. Rosso del giro: `window.__CPM_NO_G491` (la testa torna quella del 488).

**In una riga.** Le cause erano due, e nessuna era nel ritratto: (1) **in partita la corporatura allargava o stringeva tutta la testa**
solo in larghezza e profondità; (2) **la testa 3D è una sola forma per tutti**, con mascella più stretta, naso più lungo e un solco
sotto la bocca rispetto alle figurine. Ora la testa non segue più la corporatura, e la forma del volto segue la figurina.

## 1. Le cause, misurate

| Difetto visto dal PO | Causa misurata | Numero |
|---|---|---|
| «facce schiacciate in verticale o orizzontale» (partita) | `cgCorporatura` (src/12) scala il corpo **intero** in x e z (girth 0,90-1,08): la testa la seguiva | rapporto larghezza/altezza della testa resa: **858 = 1,079** (il giocatore in rosso dell'esempio: «viso stirato in larghezza»), **84 = 0,942**; sui 22 corpi della partita mediana **4,0 %**, massimo **7,1 %** |
| «viso deforme», mascella | mascella della testa 3D **102 mm** contro la sagoma delle figurine (stessa scala occhi-bocca del gioco) | figurina/3D: mascella mediana **×1,142**, oltre ±8 % in **830 su 1.000**; bocca ×1,036 (338); zigomi ×1,030 (120) |
| «tutti col nasone» | naso 3D più lungo della figurina: punta a 0,535 e base a 0,715 della distanza occhi→bocca | figurine: punta **0,490** (p10-p90 0,46-0,53), base **0,680**; scarto della punta mediano **3,2 mm** sulla testa; sporgenza dalla radice 25,6 mm (già accorciata del 18 % nel 488) |
| «macchia sul labbro» (mister 1) e, di profilo, labbra/baffi «staccati» (84) | sotto la riga della bocca la geometria costruita ha un **solco**: il labbro inferiore non c'è e il mento sta più avanti delle labbra; con la luce dall'alto il solco è scuro | profilo di mezzeria: **91,8 mm** a quota 1,560 contro 98,8 della retta mento → labbro superiore: **6,2-7,0 mm** di solco |

Come ho misurato: `tools/visi-491.py` legge **tutte le 1.000** figurine (sagoma su fondo chiaro, punti veri del 488, profilo di luce
lungo l'asse del naso) → `assets/teste470/visi-491.json` (38 KB, letto solo a interruttore acceso). In partita:
`tests/visual/misura-491-partita.mjs` misura i vertici resi della testa (orecchio-orecchio, radice del naso-mento, naso-nuca) sui 22 corpi.
Due trappole incontrate e corrette nella misura: un overflow numerico (int16) nella luminanza delle figurine e la cima della testa
spostata dai capelli (si misura dalla radice del naso).

## 2. Le correzioni (tutte in `src/16`, dentro `TESTE470-INIZIO…FINE`, dietro `_v491()`)

1. **Corporatura** — `_corp491`: dalla matrice di mondo della maglia si legge il fattore per asse; la geometria della testa si costruisce
   col fattore inverso, pieno dal mento in su e nullo alla base del collo (la cucitura col corpo non si sposta). Costo: zero per fotogramma.
2. **Forma del volto** — `_forma491(riga di visi-491.json)`: una funzione continua della posizione, uguale sui tre livelli, usata **sia**
   dalla geometria **sia** dalla proiezione del ritratto (come le orbite del 488): mascella/bocca/zigomi alla larghezza della figurina
   (limiti 0,95-1,22 · 0,92-1,20 · 0,92-1,15); naso accorciato in proporzione alla figurina (fattore 0,84-1,04, dalla punta e — se non
   è un baffo — dalla base); labbro inferiore che riempie il solco. Le letture inaffidabili (capelli lunghi accanto al viso) usano un
   valore medio, dichiarato.

## 3. Misure prima / dopo — guardiano `npm run visi-491`

| Misura | 488 (`__CPM_NO_G491`) | 491 | Soglia |
|---|---|---|---|
| A1 mascella, scarto mediano figurina/3D | 14,05 % | 0,27 % | ≤ 2,3 % |
| A1 mascella, figurine oltre l'8 % | 809 / 979 | 27 / 979 | ≤ 65 |
| A1 bocca (mediana · oltre 8 %) | 5,35 % · 321 | 0 % · 5 | |
| A1 zigomi (mediana · oltre 8 %) | 3,59 % · 105 | 1,13 % · 5 | |
| A2 punta del naso, scarto mediano | 3,22 mm (p95 6,1) | 1,06 mm (p95 2,5) | ≤ 2,1 |
| A3 solco sotto la bocca, il peggiore | 6,22 mm | 1,85 mm | ≤ 4,0 |
| A4 sporgenza del naso dalla radice, mediana | 25,6 mm | 23,6 mm (21,5-26,6) | ≤ 24,6 |
| B partita vera: deformazione dalla corporatura, la peggiore | 7,11 % (mediana 4,01) | 0,31 % (mediana 0,12) | ≤ 3,5 % |

A = banco, su **tutte le 1.000** figurine (letture scartate e dichiarate: 15 zigomi, 17 bocca, 21 mascella); B = ingresso in campo, corpi
accesi, 22 corpi. Soglie a metà strada fra i due bracci (`tests/visual/visi-491-soglie.json`). Guardiano in `ci-runner.mjs`, riga `src/16`.
Il braccio rosso esce rosso su A1, A2, A3, A4 e B.

Cose dette chiare:
- A1 confronta **larghezze della sagoma di fronte**, non la forma 3D: di lato e di tre quarti il giudice restano le foto;
- A4: la sporgenza cala solo di 2 mm (dove la figurina dice un naso più corto): il naso resta quello del pacchetto in forma (vedi domanda 2);
- la guardia del 488 (`teste-488-volti`) campionava la resa sulla testa *prima* della deformazione e su 84 dava E5 0,023 (soglia 0,019):
  ora legge lo stesso spostamento che applica il gioco, come già faceva per le orbite; tutte verdi, rosso invariato. Somiglianza davanti
  di 84: 0,754 (488: 0,763), non una misura indipendente (vedi rapporto 488);
- il naso «base» delle figurine con baffi non è leggibile (0,74-0,77 = il baffo): lì vale solo la punta.

## 4. Le foto (in `docs/collaudo-po/`)

- **`491-partita-{giorno,notte}-primi-piani.png`** — i due casi dell'esempio `221-viso-deforme` (858 in rosso, 84 bianconero) + 129,
  ingresso in campo vero: figurina · 488 davanti/45°/profilo · 491 davanti/45°/profilo. 858: la mascella torna quella squadrata della
  figurina e il volto non è più «stirato» dalla corporatura; naso più corto di profilo. 84: di profilo bocca e baffi non sporgono più a
  muso; volto in proporzione.
- **`491-vicino-{858,84,773}.png`** — banco, da vicino: riga alta 488, riga bassa 491 (davanti · 30° · 60° · profilo). 773 = mister 1:
  il labbro inferiore riempie il solco che faceva la macchia scura.
- **`491-foglio-16-volti.jpg`** — 16 figurine a caso (seme 491: 164 249 344 405 439 483 508 560 575 590 631 664 782 821 846 857),
  figurina · davanti · 45° · profilo, banco, giorno.

**Difetti che vedo ancora** (non di questo giro, già nel 488 o nel catalogo): chiazza scura/verdastra sulla mascella di 84; chioma
riccia dove la figurina ha capelli corti (classe del catalogo); una macchia arancione sulla mascella del rosso con barba (figurina 664,
foglio, riga 6 a destra); naso ancora uguale nella forma per tutti; l'attaccatura alta del 858.
**Non verificato**: telefono; cerimonie e mister in partita (stessa funzione, non fotografati); le 1.000 a vista (16 + 4 guardate).

## 5. Domande al PO

1. **Accendo?** — Consigliato **no**: prima guardi le foto (interruttore spento, come ora).
2. **Il naso** — Ora è accorciato dove la figurina lo dice più corto (mediana −2 mm di sporgenza). Se di profilo è ancora un «nasone»:
   (a) accorciare ancora la sporgenza a tutti (es. −30 % invece di −18 %), (b) lasciare così.
3. **La mascella** — ora segue la sagoma della figurina (fino a ×1,22). Se qualche volto ti sembra troppo «squadrato» dimmelo col numero
   della figurina: il limite si abbassa.

## 6. File, ramo, catena

| Toccati | |
|---|---|
| `src/16-scene-3d-cerimonie.jsx` + `CARRIER-MANAGER-AV.html` ricomposto | `_v491`, `_corp491`, `_forma491`, aggancio in `_leggi470`, `_chioma470`, `_veste470`, `_prep470` |
| `tools/visi-491.py` · `assets/teste470/visi-491.json` | nuovi |
| `tests/visual/visi-491.mjs` · `visi-491-soglie.json` · `misura-491-partita.mjs` | nuovi (guardiano, soglie, sonda) |
| `tests/visual/teste-488-volti.mjs` · `teste-470-partita.mjs` · `vicino-488.mjs` · `teste-470.html` · `package.json` · `ci-runner.mjs` | campionamento con lo spostamento del 491; braccio 488 e scelta delle figurine nelle sonde; camera più bassa sul banco; script e riga della mappa |

| `tests/visual/teste-470-guardiano.mjs` | la batteria 470-478 campiona la resa dove il gioco mette il vertice (orbite + forma del 491), come per le orbite nel 488 |

**Catena** (`node ci-runner.mjs giro teste-470 visi-491 pelle-240 aspetto-412 tunnel-245` + 17 sentinelle, 30/11, sul codice di gioco
del commit `d4d5466`, che dopo non e' cambiato): **21 verdi su 22**, nessun passo ripetuto. Rosso: `teste-470`, braccio verde, figurina
6 (fianchi del naso 0,696 · somiglianza lod2 0,732 · colore lod2 12,2): la batteria del 470 campionava la resa sulla testa NON deformata.
Corretta la sonda (non il gioco, nessuna soglia toccata) e rifatto `npm run teste-470` per intero: **tutti i bracci come attesi** (verde
0 fallite · rosso 129 · rosso 474 D1-D5 · rosso 478 D6 D7 · verde senza 488 · volti 488 verde e rosso · volto-478).
Verdi: `visi-491`, `pelle-240`, `aspetto-412`, `tunnel-245` e le 17 sentinelle (`mappa-unica`, `test:logic`, `save-compat`, `replay`,
`migrazione-194`, `design-system`, `tema-unico`, `griglia-mobile`, `render-3d-023`, `tunnel-285`, `home-298`, `web-237`,
`career-critical`, `battito-264`, `partita-vera`, `gk-dive-sync`, `schermate-97`). I file che la catena riscrive da se'
(`docs/governo/STABILITA.json`, schermate di `docs/collaudo-grafico/`) riportati com'erano.

**Non eseguiti**: gate 14/14 completo, guardiani di carriera oltre a `career-critical`, prova sul telefono, treno su GitHub (ramo `sviluppo/**`).
