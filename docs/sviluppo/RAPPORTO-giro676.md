# Rapporto giro 676 — PO-689 «la bozza del taccuino legga il contatto vero (__CPM_CONT121)»

Ramo: `sviluppo/giro676-bozza-cont121` (base `main`, 7.999.263, a74e8371). `GAME_VERSION`, `main` e `docs/governo` non toccati.

## Misura prima (sulla versione di main)

Sonda nuova `tests/visual/bozza-676.mjs` con `CPM_TUTTI=1 CPM_BRACCIO=verde` lanciata **prima** della correzione: 13 casi, pagina
nuova per caso, GLB acceso, teatro acceso. I casi: gli 8 colpi di testa d'angolo e di cross del giro 419 (`CASI419`, percorso vero
con l'origine `_ORIG26`), 4 casi «lontani» presi da `angolo-117` e un tiro forzato (scena 3).
Per ogni caso: l'angolo che scrive la bozza (`draftBugNote` sullo snapshot vero `__CPM_WATCH_SNAP`), l'angolo di `__CPM_CONT53` e
quello della riga del gesto dell'eroe in `__CPM_CONT121`.

| casi | bozza (= CONT53) | CONT121 (contatto vero) | scarto |
|---|---|---|---|
| 12 colpi di testa (angolo, cross, lontani) | 0° | 0° | 0° |
| tiro scena 3 | 6° | 6° | 0° |

Anche `misura-419.mjs` (la sonda del giro 419, con `__CPM_REC`) su `angolo-dx-fail` e `cross-dx-fail` dà oggi 0° su tutti e due i
testimoni, con eroe nello stesso punto (x 42, z 4,8 e x 38, z 2).

**Il divario 74-95° contro 43-63° del giro 419 oggi non si riproduce** sui casi misurati: dopo la correzione del corpo del giro 419
i due testimoni danno lo stesso angolo. Il motivo per cui la bozza deve comunque leggere CONT121 è strutturale, misurato nei giri
121 e 419: CONT53 scatta nel primo fotogramma con `ballArcT>=0`, e sulle attese del colpo di testa (TESTA146, ARRIVO31) quel
fotogramma è l'attesa, col pallone ancora in convergenza. Non posso confermare che sul telefono il divario sia sparito: lo strumento
ora legge il fotogramma giusto in ogni caso.

## Cosa cambia

- `src/12-three-match-view.jsx`, snapshot del taccuino (`__CPM_WATCH_SNAP`): il campo `cont` ora viene da `__CPM_CONT121`, solo le
  righe del gesto dell'eroe (`act` valorizzato). Nota: la conclusione in `hl_result` vola con `ballArcIsBG=true` (6.71.0), quindi il
  flag `bg` non distingue l'eroe; il gesto (`act`) sì. Rosso `__CPM_NO_G676`: il campo torna a `__CPM_CONT53`, com'era.
- `src/10-folla-stadi-ritiro.jsx`: solo il commento di `draftBugNote` (la riga della bozza e il suo testo restano identici; prende
  l'ultima riga del gesto dell'eroe della scena, che nell'uno-due è il tiro).
- `tests/visual/contatto-53.mjs`: il braccio rosso ora spegne **entrambi** i testimoni (`__CPM_NO_CONT53` + `__CPM_NO_CONT121`),
  perché la bozza non legge più CONT53 e con il solo CONT53 spento la riga resterebbe. Il verde è invariato. Prova che la sorgente è
  cambiata: nel verde di contatto-53 la bozza scrive «z 14.9» dove CONT53 dice 14,8 (stesso angolo, fotogramma diverso).
- Guardiano nuovo `npm run bozza-676` (riga nella MAPPA di `src/12-|src/13-`).

## Il guardiano

Visto che oggi gli angoli coincidono, un confronto di angoli non separerebbe i bracci: il guardiano prova la **sorgente**. In entrambi
i bracci `__CPM_CONT53` è spento; 5 casi (`angolo-dx-fail`, `cross-sx-ok`, `angolo-centro-fail`, `cross-lontano-fail`, `tiro-sit3`).
- VERDE: la bozza scrive «corpo↔porta al contatto» con esattamente l'angolo della riga del gesto in CONT121 → **5/5, scarto 0°**.
- ROSSO (`__CPM_NO_G676`): con il contatto presente in CONT121, la bozza resta senza la riga → **5/5 visti**.
- `CPM_CONFRONTO=1` non spegne nulla e stampa CONT53 accanto a CONT121 (la misura del prima); `CPM_TUTTI=1` gira i 13 casi.

## Controlli

- `CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs`: ricomposto, privacy coerente.
- `node ci-runner.mjs giro bozza-676 contatto-53` (guardiani del giro + 17 sentinelle): **19/19 verdi** su 7.999.263
  (bozza-676 328 s · contatto-53 59 s · mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico ·
  griglia-mobile · render-3d-023 · tunnel-285 · home-298 · web-237 · career-critical · battito-264 · partita-vera · gk-dive-sync ·
  schermate-97). Le foto e `STABILITA.json` riscritti dalla catena sono stati riportati com'erano (il giro non scrive docs/governo).
- La mappa intera non l'ho girata: la gira il treno.

## Cosa NON cambia

Il gioco: nessuna scena, nessun corpo, nessun esito. Il testimone CONT53 resta acceso (lo usano altre sonde: angolo-117, distanze-125,
highlight-95…). Il testo della riga della bozza è lo stesso.

## Aperto

- Il divario del giro 419 non si riproduce oggi in headless: va guardato nelle prossime note del taccuino scritte dal telefono, che ora
  portano l'angolo del fotogramma in cui parte l'arco.
- Gli angoli dei colpi di testa d'angolo/cross misurano 0° tondi in tutti i 12 casi: plausibile (il giro 419 gira il corpo verso la
  porta), ma non l'ho verificato con una foto.
