# Giro 741 (PO-981) — il tiro del compagno sul palo arriva davvero sul palo

Ramo `sviluppo/giro741-palo-tiri-compagni`, base `sviluppo/giro726-tiri-compagni` (4776476: non ancora su main).
GAME_VERSION non toccata, docs/governo non toccati.

## 1. Domanda

Il giro 726 aveva lasciato aperto: nel guardiano `tiri-726` un tiro sul palo su due letto «altro» (verde 6/7). Sonda o gioco?

## 2. Causa misurata: è il gioco (e la sonda lo copriva)

Sonda `misura-726` con soli pali provocati (`CPM_ESITO=post`), 4 partite vere S12 (semi 1234, 99, 2021, 7), sul ramo del 726:
**11 pali, 9 letti «palo» e 2 «altro»**. Guardando le coordinate del pallone al rimbalzo, il difetto non è nei 2: è in tutti e 11.

| | x massima del pallone | |z| al rimbalzo |
|---|---|---|
| palo vero (linea dei pali) | 48,6 (pallone a 48,4) | 3,35 |
| 11 pali del ramo 726 | **47,4 – 48,1** | 3,08 – 3,81 |

Il pallone si avvicinava al palo «col freno» (ogni fotogramma copre una frazione fissa della strada che resta: `aDt*3.4`) e il
rimbalzo partiva a u 0,9 del volo **dovunque fosse il pallone**: in 0,72 s di scena il freno lascia l'8-9% della strada, cioè
0,5-1,4 u davanti alla linea. In un caso (seme 2021) il pallone era anche **fuori dal palo** (|z| 3,81). La sonda leggeva il
fotogramma PRIMA del rimbalzo con una soglia larga (x ≥ 47,6, |z| 2,9-3,8): così il pallone che rimbalzava nel vuoto passava per
«palo» 9 volte su 11, e le 2 «altro» erano solo i casi un po' più corti (x 47,24) o più larghi (|z| 3,81) della soglia.

## 3. Cosa cambia

- **src/12** (ramo `post` del tiro del compagno, `_m298`): il pallone copre a velocità costante la strada che resta fino al
  rimbalzo (`(0,9 − u) × 0,80 s`) e nel fotogramma del rimbalzo è sul legno (x 48,4 · |z| 3,35, il punto che il ramo già mirava).
  Rosso `__CPM_NO_G741` = il freno di prima.
- **tests/visual/misura-726.mjs**: il palo si legge nel fotogramma del **contatto** (primo `deflect`, arco a 0) e **stretto** sul
  legno: x ≥ 48,2 e |z| 3,1-3,6 (era: fotogramma prima, x ≥ 47,6, |z| 2,9-3,8). `CPM_PALO_VECCHIO=1` rimette la lettura del 726.
- **tests/visual/tiri-726.mjs**: verde pretende in più **tutti** i pali sul legno; braccio nuovo **rosso741** (`__CPM_NO_G741`,
  solo pali provocati): nessun palo sul legno. Il pavimento 85% e le altre soglie restano com'erano.

## 4. Cosa NON cambia

Esito, riquadro, cronaca, voto: decide il motore. Fuori, murato, parata e gol del compagno non toccati. Tuffo del portiere sul palo
(giro 726) e rimbalzo dopo il legno (`hlPostVY=5`, `hlPostVZ=-zs*6`) uguali. Nessun salvataggio nuovo.

## 5. Misura prima/dopo (stessi 4 semi, soli pali provocati, testimone `__CPM_W710` sul fotogramma disegnato)

| braccio | pali | pallone al contatto | sul legno (lettura nuova) |
|---|---|---|---|
| prima (`__CPM_NO_G741`) | 11 | x 47,44 – 48,07 · |z| 3,08 – 3,72 | **0 / 11** |
| dopo | 11 | x 48,40 · |z| 3,35 in tutti | **11 / 11** |

Guardiano `npm run tiri-726` (semi 1234 + 99), tre corse: **verde 7/7** (fuori 3/3 · palo 2/2 · murato 2/2) tre volte su tre
(una con i semi 2021 + 7), **rosso 0/7** (7 parate), **rosso741 0/6** pali sul legno → ✅.

Foto: provate con i corpi accesi (seme 7, prima e dopo), ma la camera di quella scena è lontana e lo scatto della sonda arriva un
fotogramma dopo il contatto: 0,8 u davanti al palo non si distinguono a occhio. Non le ho committate; la prova è nei numeri.

## 6. Controlli

Catena del giro `node ci-runner.mjs giro tiri-726`: **18/18 verdi** (build 7.999.265 del ramo): mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system,
tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, **tiri-726** (360 s, verde + rosso + rosso741),
career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97. `check-src` IDENTICO dopo la ricomposizione.
Non girati da me (li gira il treno): parata-710, highlight-95, assist-298, portiere-295.

## Resta aperto

- Dopo il legno il pallone rimbalza verso il centro della porta e passa a 0,8-0,9 u dal portiere tuffato (visto nei fotogrammi di
  seme 7): non è il difetto di questo giro e non l'ho toccato. Non posso dire se a schermo sembri una parata.
- Il giro 740 (tuffo su palo e fuori) tocca la stessa materia: il mio cambio sta solo nelle due righe del pallone del ramo `post`
  (`_m298`, src/12) e non tocca il tuffo; all'unione va guardato quel blocco.
- Resa sul telefono non vista da me: non posso confermarla.
