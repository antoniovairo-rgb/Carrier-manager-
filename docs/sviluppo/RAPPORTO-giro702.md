# Rapporto giro 702 — PO-906: il tuffo del portiere non è sincronizzato col pallone (codici 111/112)

**Base:** `main` 7.999.265 (`064481f`) · **Ramo:** `sviluppo/giro702-tuffi-portiere`
**Parole del PO (06/12 15:15):** «occhio alla sincronizzazione dei tuffi del portiere, in alcune scene ancora non lo è».
**Rosso:** `window.__CPM_NO_G702` · **Guardiano:** `npm run portiere-702` (riga della MAPPA di `src/12-|src/13-`, accanto a `portiere-525`).
`GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI` non toccati.

## 1. Prima misura: dove il tuffo non è sincronizzato, su main

Sonda dei giri 410/525 (`misura-410-vere.mjs`: salvataggio S5, pilota automatico 2x, corpi GLB accesi, teatro armato
`__CPM_PRESENT=1` + `__CPM_CINE=1` + `__CPM_REALWAIT`), 9 partite vere su main (semi 13, 2021, 101, 404, 31, 7 + ripetizioni).
Ho guardato **tutte** le reazioni del portiere avversario, non solo le parate (che il giro 525 aveva già chiuso e che restano pulite:
pallone a 0,07-0,42 u dal bacino visibile).

Il difetto vero sta sui **GOL**: al contatto (pallone sul piano del portiere) il pallone passa **attraverso** il corpo che si tuffa.

| seme · scena | tipo | lato (pallone − portiere a inizio reazione) | pallone dal bacino visibile al contatto |
|---|---|---|---|
| 2021 · 0 | tiro dell'eroe | 0,7 | **0,08 u** (quota corpo 0,81, pallone 0,63) |
| 13 · 2 | tiro dell'eroe | 0,2-0,3 | **0,09 u** / 0,04 u |
| 31 · 3 | tiro dell'eroe | 0,3 | **0,26 u** |
| 404 · 3 | tiro dell'eroe | 1,7-2,0 | 0,74-0,92 u |
| 31 · 5 | passaggio, tiro del compagno | 0,3 | **0,22-0,52 u** (pallone raso, 0,22) |
| 404 · 5 / 13 · 6 | cross, incornata del compagno | 0,1-0,6 | **0,06-0,26 u**, clip del tuffo a 0,02-0,15 s al contatto |

Un gol che entra dove il portiere è disteso si legge come «parata mancata fuori tempo»: è il «codice 111/112» del taccuino.

## 2. Causa misurata

- **Gol dell'eroe** (`src/12`, ramo di tiro/testa/punizione, 6.74 «3D-3»): sul gol il tuffo «battuto» va al **55% della distanza**
  dal punto in cui il pallone passa. Il commento del 6.74 lo dava per buono perché pensava a tiri lontani dal portiere; quando il
  pallone passa a meno di 1-2 u, il 55% mette il corpo **sul** pallone (0,3 u di lato → 0,15 u). La regola del giro 223 («sfiora,
  non attraversa», mano a 1,3 u) valeva solo per il tiro fuori/palo.
- **Gol del compagno** (siti T2-T6: in_net, incornata su cross, assist): il tuffo va sulla z del pallone (o al 55%), stesso effetto.
- **Arco che finisce davanti al portiere** (trovato con le scene forzate, `foto-702.mjs` gi9/gi11): il bersaglio dell'arco sta a x 43-46
  col portiere a 47; il pallone entra poi in rete col post-arco `in_net` a **z quasi costante** (bersaglio −1,62 → pallone sul piano a −1,7;
  −1,46 → −1,3). La curva disegnata finiva «lontana» (2,1 u) ma il pallone passava a 0,1 u dal bacino.

## 3. Cosa cambia (solo `src/12-three-match-view.jsx` + ricomposto)

1. **Ramo dell'eroe, sul gol** (tiro, testa, punizione; `hlSuccess` vero ed esito nullo), subito prima di `_diveBallY/_diveDur`:
   la distanza fra corpo disteso e pallone si misura lungo tutta la traiettoria disegnata (`_minD223`, la stessa del giro 223) **e**
   sul punto in cui il pallone attraversa il suo piano dopo l'arco (z del bersaglio, se l'arco finisce davanti a lui).
   Se è sotto una mano (1,3 u): prima si **accorcia** il tuffo verso il pallone; se il pallone gli passa addosso anche da fermo
   (o il tuffo resterebbe sotto 0,6 u), il portiere è **spiazzato** e si tuffa dall'altra parte (corpo ad almeno 1,6 u).
   Un riflesso (`gk_block`) armato su un gol che gli arriva addosso diventa tuffo dall'altra parte.
2. **Guardia del driver per i gol del compagno**: al primo fotogramma del tuffo col pallone in moto verso il portiere, la z di
   passaggio stimata dalla velocità vera del pallone (come il riflesso del 7.999.162) decide accorciato/spiazzato con la stessa
   regola. Una decisione per scena, prima che la clip scelga il lato. Il pallone del fotogramma prima si tiene in `sr.current._pb702`.
3. Testimone `__CPM_G702` (solo `?cpmtest=1`): decisione per scena (libero / accorciato / spiazzato) con le distanze.

**Cosa NON cambia:** esito, arco, bersaglio e durata del volo; parate, tiri fuori e pali (giri 223/252/295/410/525); il rigore; i
tempi del tuffo (7.465: distesa = progresso dell'arco; 7.800: tempo di reazione); il portiere di casa; nessun sorteggio nuovo.
Il gate gira coi corpi spenti e forza le scene: non vede questo difetto.

## 4. Dopo — misure

**Guardiano `portiere-702`** (partite vere, vivaio di semi a gruppi di 3, corpi accesi). Difetto: su un gol col contatto (pallone sotto
quota 2) pallone a meno di 0,9 u dal bacino visibile (0,5 u sul cross).

| braccio | esito |
|---|---|
| **VERDE** | **0 difetti su 3 gol** — tiro 31·3 a 1,62 u · passaggio 31·5 a 1,15 u · tiro 2021·0 a 1,71 u |
| **ROSSO** `__CPM_NO_G702` | **4 difetti su 5 gol** — 2021·0 a 0,57 · 13·2 a 0,04 · 404·3 a 0,74 · cross 404·5 a 0,06 (101·6, cross con il pallone a 5,5 u, pulito) |

Altre corse del verde durante il lavoro: 13·2 spiazzato a 1,69-1,93 u · 404·3 0,91 u (prima della correzione del punto 2.3) ·
incornate su cross 0,62 u e 0,91 u (prima 0,06-0,26).

**Scene forzate a gol** (`foto-702.mjs`, 8 corse su 6 scene: gi165, gi90, gi9, gi11, gi7, gi4): dopo la correzione il pallone sta a
1,03-1,89 u dal bacino visibile nel fotogramma del congelamento; decisioni `libero` 4, `accorciato` 2, `spiazzato` 2.

Foto: `docs/sviluppo/giro702/702-gol-portiere-prima-dopo.jpg` — prima (main) il pallone entra sulle mani del portiere che si tuffa;
dopo, stessa scena, il portiere è spiazzato; e un gol col tuffo accorciato (il portiere sfiora).
⚠️ Le scene forzate non sono identiche fra prima e dopo (il bersaglio del gol cambia da una corsa all'altra): la foto mostra il tipo di
scena, i numeri delle partite vere sono la misura.

## 5. Catena del giro

`node ci-runner.mjs giro portiere-702 portiere-525 portiere-410 portiere-295 portiere-265 portiere-223 gk-dive-sync tiri-367`
(+ 17 sentinelle):
**✅ 24/24 verdi** sul build del ramo (ricomposto), nessun passo rifatto, nessuna soglia cambiata — `portiere-702` (1452 s) ·
`portiere-525` (1164 s) · `portiere-410` (938 s) · `portiere-295` (574 s) · `tiri-367` (386 s) · `portiere-223` (363 s) · `portiere-265` (334 s) ·
`gk-dive-sync` (175 s) · le 17 sentinelle (`mappa-unica`, `test:logic`, `save-compat`, `replay`, `migrazione-194`, `design-system`, `tema-unico`,
`griglia-mobile`, `render-3d-023`, `tunnel-285`, `home-298`, `web-237`, `career-critical`, `battito-264`, `partita-vera`, `schermate-97`, …).
Il registro `docs/governo/STABILITA.json` e le schermate di `docs/collaudo-grafico` riscritte dalla catena non sono state committate (mandato).

`npm run mappa-unica`: ✅ verde. Ricomposizione `CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs` pulite.

## 6. Cosa resta aperto

- **Incornata del compagno su cross:** il tuffo parte col colpo di testa (sito T3, «al 2° tocco») e il pallone arriva al portiere in
  0,1-0,2 s: al contatto la clip è a 0,02-0,15 s, cioè il portiere è ancora in piedi. Ora il pallone non gli passa più addosso (0,62-0,91 u
  invece di 0,06-0,26), ma il tuffo resta **tardivo per costruzione**. Voce nuova sotto.
- Il verde del guardiano ha visto 3 gol (il minimo): i gol per partita sono pochi (1-2). Non ho misurato altri tipi di gol del compagno
  (dribbling/pressing in rete, sito T2 puro) separatamente: non posso confermare che siano tutti coperti, la guardia del driver vale
  per qualunque tuffo su un gol ma l'ho vista scattare solo su passaggio e cross.
- La sonda `misura-410-vere.mjs` ora stampa anche `RIEPILOGO702`/`JSON702` (gol) e, con `CPM_G702LOG=1`, le decisioni del gioco.

**Voce nuova:** sull'incornata del compagno da cross che finisce in gol il portiere avversario parte col colpo di testa e al contatto è
ancora in piedi (clip a 0,02-0,15 s): serve un portiere che si sposti già durante il volo del cross (piazzamento sul secondo palo) per
avere un tuffo visibile. Misura: giro 702, semi 404 e 13 di `misura-410-vere.mjs`.

## 7. File toccati

- `src/12-three-match-view.jsx` (+ `CARRIER-MANAGER-AV.html` ricomposto).
- `tests/visual/portiere-702.mjs` (guardiano), `tests/visual/foto-702.mjs` (sonda/foto, neutra per il trenino),
  `tests/visual/misura-410-vere.mjs` (righe 702), `tests/visual/package.json`, `tests/visual/ci-runner.mjs` (MAPPA e `LENTI`).
- `docs/sviluppo/RAPPORTO-giro702.md`, `docs/sviluppo/giro702/702-gol-portiere-prima-dopo.jpg`.
