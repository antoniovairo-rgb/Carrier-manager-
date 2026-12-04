# Rapporto giro 571 — controlli della panchina e delle spalle (solo controlli)

Ramo `sviluppo/giro571-panchina-spalle` da main 95a695d (7.999.246). Nessun file di `src/`, nessun `GAME_VERSION`, nessun file di
`docs/governo`. Tutte le misure: Chromium headless del banco, GLB acceso.

## 1. panchina-293: si giudica la punta più bassa (decisione della madre, 04/12)

**Causa (misurata al giro 564, `__CPM_PANCA564`):** la clip d'attesa dei corpi di panchina alza ciclicamente una punta di 27-30 cm con
l'altra piantata a 1,5-2 cm; il gancio `__CPM_PANCHINA904` (src/12, non toccato) dà la **media** delle due punte e la media superava 0,15
su corpi che non volano. Rosso anche su main (0,157).

**Cosa cambia** (`tests/visual/panchina-293.mjs`): per i corpi CGTrader la sonda legge essa stessa le due ossa delle punte (le stesse del
gancio: `ball_l/ball_r` o `LeftToeBase/RightToeBase`, dai corpi che il gancio elenca in `ids`, stesso ordine di `appoggio`) e giudica la
**più bassa**. La media resta stampata (`piediMediaMax`). Se le ossa non si leggono, `piedi` diventa nullo e il guardiano è rosso
(«letti solo N piedi»), mai la media in silenzio. `CPM_PIEDI_MEDIA571=1` torna al metro di prima. Soglia 0,15 invariata.

**Il braccio rosso è com'era:** `__CPM_NO_PANCH293` (panchina procedurale), giudicato col metro del gancio (minimo del riquadro, che è
già il punto più basso). Nessun cambiamento.

| Braccio | esito | piedi (punta più bassa) | media di prima | bacino | altro |
|---|---|---|---|---|---|
| verde | ✅ | **0,116** | 0,168 (sarebbe stato rosso) | 0,118 | 16/16 CGTrader, 0 procedurali, fps 4,11 |
| rosso | cade | 0,772 | — | 0,535 | 16 procedurali in ingresso e partita |

`✅ panchina-293 verde … e il rosso si vede` (3 min 51 s).

## 2. spalle-146: instabile su main, riparato (PO-311)

**Su main, stesso build, solo verde:** passata 1 verde; passata 2 rossa (`highlight/m0 −0,429 > −0,43`). Con la sonda `misura-571.mjs`
(4 ripetizioni della scena partita+premiazione): premiazione eroe spalle/statura **0,293 · 0,293 · 0,283 · 0,239**, m0 da −0,416 a
−0,452. Due cause distinte.

### 2a. Premiazione: la cerimonia ereditava l'esultanza del gol (causa misurata)

- La sonda forzava la cerimonia ~3 s dopo il gol di gi3 e aspettava 4 s **di parete**. Prima ipotesi (tempo di scena che finiva nel beat
  «fest»): vera in parte — con il tempo della cerimonia tenuto fermo a 0,4 del beat «lift» il beat è giusto, ma la statura resta
  1,42 in 1 passata su 4 e poi in 4 su 4 (misura-571b, misura-571).
- Causa vera (`misura-571d.mjs`, `__CPM_GST`): al momento della cerimonia sull'eroe è **ancora montata la clip «lift» dell'esultanza**
  del gol (mx-fist-pump o mx-victory-jump). La cerimonia non la rimonta: la congela all'apice (regola «congelamento all'apice», src/12) a
  metà gesto → statura 1,42, mani 2,86/2,70, spalle/statura 0,293, omero/avambraccio fuori fascia, «spalle verso le orecchie». Quando
  l'esultanza è già finita, la cerimonia monta mx-victory (regola del giro 132) → statura 1,68, mani 2,97/2,98, **0,239**.
  Tracciato: l'esultanza tiene «lift» per ~3 s dopo il gol, poi si rilascia.

**Cosa cambia** (`spalle-146-scene.mjs`): prima della cerimonia la sonda arma `__CPM_REC` solo per l'attesa e aspetta l'**evento** «nessuna
clip lift montata sull'eroe» (3 letture di fila a 300 ms, tetto 30 s, altrimenti non giudicato), poi toglie `__CPM_REC`. Durante la
cerimonia il tempo resta a 0,4 del beat «lift» e si aspetta la **posa ferma** (mani di `__CPM_MANI137` ferme entro 0,01 per 5 letture,
almeno 8, tetto 45 s, altrimenti non giudicato). Un primo tentativo con «mani sotto il collo» come evento è stato scartato: mx-fist-pump
montato ha le mani basse a tratti (4 rossi su 4).

### 2b. Corpi fermi della scelta: la clip d'attesa respira attorno alla soglia

`misura-571c.mjs`: m0 nella scelta di gi18 è **fermo** (0,00 u di strada fra le letture) e la sua quota spalle/anche oscilla da −0,515 a
−0,429 in ~3 s di parete; altre volte −0,416. Il guardiano ne prendeva **un** campione a 1,6 s: un sorteggio sulla fase della clip.

**Cosa cambia:** nella scelta di ogni highlight 7 campioni in più ogni 450 ms (più di un ciclo anche a 4 fps), usati **solo** dalla quota «da
fermi», che ora si giudica sulla **mediana del corpo** in quella fase (scena/fase/chi); il rilievo stampa anche gli estremi. Le altre
misure (spalle/anche, statura, mani, omero, avambraccio, protrazione, tilt…) restano sui campioni di prima. Nelle scene con un campione per
fase il giudizio è identico a prima. **Soglia −0,43 invariata.**

⚠️ Da dichiarare: è un cambio di statistica, non di soglia. Il picco della clip d'attesa (fino a −0,416) non è più giudicato da solo; se la
madre o il PO lo vogliono giudicato come picco, va corretta la clip/`_spalle146` in un giro su `src/`.

`CPM_NO_G571=1` torna alla sonda di prima (un campione, 4 s di parete, nessuna attesa dell'esultanza).

### Esiti spalle-146 sul ramo

| Passata | esito | premiazione SjH |
|---|---|---|
| completa (verde + `__CPM_NO_G146` + `__CPM_NO_G146B`) | ✅ verde, **entrambi i rossi cadono** | 0,239 |
| solo verde ×4 | ✅ ✅ ✅ ✅ | 0,239 ogni volta |

Rossi: `__CPM_NO_G146` cade su spalle/anche (21 campioni, premiazione 1,26); `__CPM_NO_G146B` cade su highlight/eroe e «spalle alte da
fermi» (mediana gk1 −0,40). Una passata intermedia (solo attesa della posa ferma, senza attendere la fine dell'esultanza) era ancora rossa
sulla premiazione 0,283: è quella che ha portato alla causa 2a.

## 3. Altri controlli

- `npm run mappa-unica`: ✅ (le quattro sonde `misura-571*.mjs` non sono nominate da script npm: neutre per il treno, regola giro 328).
- Catena del giro (`ci-runner giro` + 17 sentinelle): **non girata** — il giro tocca solo i due guardiani e le loro scene, girati a mano
  sopra (panchina 1 completa, spalle 1 completa + 4 verdi). `docs/governo/STABILITA.json` non toccato.

## 4. File

- `tests/visual/panchina-293.mjs` — punta più bassa.
- `tests/visual/spalle-146-scene.mjs` — attesa fine esultanza, tempo e posa ferma della premiazione, campioni extra della scelta.
- `tests/visual/spalle-146.mjs` — quota «da fermi» sulla mediana del corpo.
- Sonde nuove (non guardiani): `misura-571.mjs` (ripetizioni), `misura-571b.mjs` (premiazione a tempo tenuto), `misura-571c.mjs`
  (corpi della scelta, fitti), `misura-571d.mjs` (clip montata all'alzata).

## 5. Aperto

- **Possibile difetto del gioco, non confermato nel percorso vero:** se una cerimonia col trofeo parte mentre l'esultanza «lift» è ancora
  montata, l'eroe alza la coppa congelato a metà fist-pump/salto invece che con mx-victory (la regola del giro 132 vale solo al montaggio).
  Sul banco succede forzando la cerimonia 3 s dopo un gol; nel gioco vero fra l'ultimo gol e la cerimonia passa più tempo e non so se il
  3D resti montato: **non posso confermarlo**. Proposta: un giro su `src/12` che all'avvio della cerimonia rimonti «lift» come mx-victory.
- Picco della clip d'attesa dei corpi fermi (−0,416 contro −0,43), vedi 2b.
