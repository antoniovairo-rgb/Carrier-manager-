# Giro 740 (PO-986) — sul palo e sul fuori del compagno il portiere non si tuffa più all'incornata

Ramo `sviluppo/giro740-tuffo-palo-fuori`, base `sviluppo/giro735-tuffo-vecchio` (73f1423, non ancora su main).
GAME_VERSION non toccata, docs/governo non toccati.

## 1. Causa misurata

Sonda nuova `misura-740.mjs` (copia di `misura-735`): partite vere dal salvataggio S12, pilota automatico «assist», esiti del tiro
del compagno provocati (si riscrive solo l'esito che `giocaScena` restituisce: `CPM_ESITO=wide|post|fp`), corpi accesi (GLB), pagina
nuova per partita. Il testimone `__CPM_W735` registra ora anche `uGk` (primo punto del volo col gesto del portiere armato) e `uGw`
(primo punto con la clip di tuffo a peso >= 0,05).

Versione di partenza (base 735), semi 7 e 2021:

| prova | tiri | col tuffo | tuffo già armato a inizio volo (u 0,06) | armamento |
|---|---|---|---|---|
| fuori provocati | 9 | 4 | **4** (clip a peso pieno) | T3 |
| palo provocati | 6 | 6 | **3** | T3 |

Stessa causa del giro 735: **T3**, il tuffo «al secondo tocco» del cross (src/12, incornata del compagno), si arma all'incornata,
prima che il ramo del giro 726 legga l'esito. Sul fuori il portiere si tuffa a vuoto; sul palo T3 prende il canale del portiere e
il tuffo «battuto» del giro 726 (a metà volo, verso il palo colpito, corto) non parte più. Negli altri 3 pali il tuffo era già quello
del 726 (u 0,62).

## 2. Cosa cambia (solo src/12, scena 3D)

- **T3** non arma il tuffo quando l'esito è «occasione» e il motore ha deciso che il colpo del compagno va **fuori** o sul **palo**
  (`P.hlMate298` = `wide`/`post`). Rosso `__CPM_NO_G740`. Il murato resta come nel giro 735 (`__CPM_NO_G735`).
- Sul palo il tuffo lo arma il ramo del giro 726 (u 0,55 del volo, verso il palo, un terzo della strada): tuffo vero, battuto.
- Testimone solo-sonde (`?cpmtest=1`): `uGk`/`uGw`/`uMax` dentro `__CPM_W735`.

## 3. Cosa NON cambia

Esito, chiave, riquadro, cronaca, voto, tabellino: decide il motore. Parata e gol del compagno (T3 si arma come prima), murato
(giro 735), traiettorie di fuori e palo (giro 726). Nessun salvataggio nuovo.

## 4. Misura dopo

| prova (corpi accesi) | tiri | col tuffo | tuffo a inizio volo | primo u del tuffo | mostrati come deciso |
|---|---|---|---|---|---|
| fuori, prima | 9 | 4 | 4 | 0,06 | 8 su 9 |
| fuori, dopo | 9 | **0** | 0 | — | 8 su 9 |
| palo, prima | 6 | 6 | 3 | 0,06 ×3 · 0,62 ×3 | 6 su 6 |
| palo, dopo | 6 | 6 | **0** | **0,62 ×6** | 6 su 6 |

Il fuori «altro» (1 su 9) è lo stesso nei due bracci: la sonda legge male uno dei fuori, non dipende da questa modifica.

Foto (corpi accesi, seme 2021, scena 1, a circa un terzo del volo; sopra prima, sotto dopo):
`docs/sviluppo/giro740/740-palo-prima-dopo.jpg` (prima il portiere è già a terra col pallone ancora in volo; dopo è in piedi e il
tuffo parte dopo, verso il palo) · `740-fuori-prima-dopo.jpg` (prima il portiere è a terra; dopo resta in piedi e guarda il pallone
uscire). Le due inquadrature non coincidono al fotogramma: la foto la scatta la sonda quando la vede, a pochi fotogrammi al secondo.

## 5. Guardiano

`npm run tuffo-740` (gira `misura-740` con fuori e palo a rotazione, semi 7 + 2021, corpi accesi, verde e rosso in parallelo, ~9 min):
verde = almeno 4 tiri e uno per esito, fuori senza nessun tuffo (gesto armato o clip >= 0,05), palo sempre col tuffo e mai prima di
u 0,4, mostrati come deciso >= 85%; rosso (`__CPM_NO_G740`) = almeno 2 tiri col tuffo a inizio volo (u <= 0,2).
Prima corsa: **verde** fuori 0/4 col tuffo, palo 1/1 a u 0,62, 5/5 mostrati · **rosso** 2 tuffi a inizio volo (T3) → ✅.
Riga nella MAPPA (`src/12|src/13`, accanto a `muro-735`), fra i LENTI. `mappa-unica` verde.

## 6. Controlli

Catena del giro `node ci-runner.mjs giro tuffo-740` sul build finale (base 7.999.265 del ramo 735): **18/18 verdi** — mappa-unica,
test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298,
web-237, **tuffo-740** (346 s, verde + rosso), career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
`check-src` coerente col ricomposto; `mappa-unica` verde con la riga nuova. Non girati da me (li gira il treno): muro-735, tiri-726,
parata-710, highlight-95, portiere-295.

## Resta aperto

- Il guardiano ha pochi pali per corsa (1-2): la misura a parte (6 pali su 6) è nel paragrafo 4.
- Il tuffo del palo parte a u 0,55-0,62 del volo: sul banco si vede, sul telefono (più fotogrammi) non posso confermare che sembri
  «in tempo». Se va anticipato o allungato, è una taratura del ramo 726.
- Le foto sono del banco (pochi fotogrammi al secondo).
