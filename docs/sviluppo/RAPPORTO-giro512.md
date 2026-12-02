# Giro 512 — riferimento della prova A di `ritiro-489` (decisione PO 02/12 «Cambia riferimento»)

Ramo: `sviluppo/giro512-ritiro-riferimento` (da `sviluppo/giro508-rossi-224`, `1f84b00`). Toccato **solo** `tests/visual/ritiro-489.mjs`.
Non toccati: il gioco (`src/`, `CARRIER-MANAGER-AV.html`), `GAME_VERSION`, `main`, `docs/governo`.
Banco: sessione cloud, Chromium headless, telefono 390×844 a densità 2, ora `day` (quella di default del guardiano).

## 0. In breve

- Il riferimento ora è **il ritratto nella stessa zona che il testimone legge in 3D, pixel per pixel**, con una maschera sola (quella del 3D)
  e la stessa regola di campionamento (R>G>B, R>70, mediana per canale). La corrispondenza fra pixel 3D e pixel del ritratto è
  esatta: immagini in `docs/sviluppo/giro512/zona-*.jpg`.
- **Il verde NON è verde: 6 visi su 12 oltre 12** (prima del giro: 1 su 12, Rossi 18,2). Non ho alzato la soglia e non ho toccato il gioco.
  Il motivo è misurato: con il riferimento giusto, i visi cotti sono resi **più chiari del ritratto** (L* da +4,9 a +16,8 sui sei fuori soglia).
- Rosso esistente: cade. Rosso nuovo «viso uniforme a `p` × 0,45»: cade 12/12. **A × 0,6 cade solo 3/12**: un viso scuro del 40% il
  guardiano non lo vede.
- Teste spente: il guardiano resta quello di prima (verde, e il rosso si vede).
- `teste-470` ✅ · `test:logic` 51/51 ✅ · `pelle-240` ❌ su un corpo (parata, eroe-0, 14,0), stabile 3 volte su 3, **non toccato da questo giro**.
- **Serve una decisione del PO** (sezione 6).

## 1. Cosa cambia nel guardiano

1. **Si giudicano le teste finite.** Prima la prova A partiva 3 s dopo la foto, e a quel punto le teste cotte erano 2 su 12 (giro 508). Il
   guardiano misurava quindi un misto di teste vecchie, tinte uniformi a `p`, e di teste cotte. Ora aspetta che ogni corpo con la testa nuova
   l'abbia indossata (`userData.testa470.pronta`, tetto 120 s). Sul banco: 12/12 in 13,7–16,5 s.
2. **Riferimento = ritratto nella zona del testimone** (blocco A, commento in testa al blocco):
   - il guardiano rifà la camera del testimone `misuraPelle240` (src/16): stesse ossa, stessi passi (testa + 0,07·k lungo il collo + 0,09·k
     in avanti, distanza 0,48·k, 30°), **sulla posa vera** del corpo;
   - disegna per conto suo i triangoli della testa da quella camera: vertici con la pelle dello scheletro applicata (`boneTransform` di
     three) e z-buffer;
   - per ogni pixel sa quale punto del ritratto vi si vede, con la stessa proiezione che il gioco usa per cuocere la testa (`R.px` sul
     vertice di base);
   - per ogni pixel della foto del testimone (`W.foto`, già nel gioco) che la regola del testimone chiama pelle prende il pixel del ritratto
     corrispondente. Il riferimento è la mediana per canale di questi pixel;
   - non giudicato se meno di 30 pixel, se il riquadro esce dalla foto, o se oltre un quarto della pelle 3D non ha un punto di testa dietro.
3. **Riquadro 0,10 invece di 0,18.** Il riquadro deve stare tutto nella foto del testimone, che è di 360 px di lato (fissata nel gioco). Il
   giro 331 l'aveva allargato perché un riquadro piccolo cadeva ora sulle labbra ora sulla guancia. Con una maschera sola il riferimento
   segue lo stesso punto, quindi quel problema non c'è più.
4. **Corpi senza testa nuova** (teste spente, bozze del rosso): riquadro 0,18 e riferimento occhi-naso, cioè **il guardiano di prima,
   invariato**. Una testa vecchia è tinta uniforme e non è dipinta dal ritratto, quindi non ha una «stessa zona». È dichiarato nella stampa
   («occhi-naso (testa vecchia, tinta uniforme)»).
5. **Braccio ROSSO-VISO**, nuovo e fatto solo dal banco. Su ogni viso la trama cotta viene sostituita da una trama 1×1 alla carnagione della
   figurina × `SCURO` (0,45). Capelli e forma restano giusti, quindi la sola misura del viso deve cadere su almeno 9 corpi.
6. Solo misura: `CPM_NO_TESTE=1`, `CPM_RAGGIO`, `CPM_SCURO`, `CPM_DIAG512=1`. Quest'ultimo salva in `out/g489/diag512-*` la foto del
   testimone accanto al ritratto visto dalla stessa camera.

### Come ci sono arrivato (tre versioni bocciate dalla misura)

| Versione | Cosa faceva | Perché bocciata |
|---|---|---|
| a | stesso riquadro nella **posa di legame** dello scheletro | i corpi della foto sono accovacciati o a testa alta: k va da 0,67 a 1,19 e l'inclinazione da −15° a −31° (`giro512/raggio018-primi-piani.jpg`); proiezione lontana fino a 19‰ da quella del gioco |
| b | posa vera, punto della testa per **piano frontale + solo osso della testa** | proiezione entro 2‰ al centro, ma su Mancini (testa all'indietro) la zona del ritratto cadeva ~2 cm più in alto (baffi invece di labbra) |
| c | come b, con la **regola R>G>B, R>70 applicata ai due lati separatamente** | la barba resa in 3D è più scura (<70) e viene scartata, quella del ritratto passa: «stessa regola» non vuol dire «stessi pixel». Riquadri più piccoli peggioravano (Mancini 29,7 a 0,08) |
| **finale** | testa disegnata con z-buffer, maschera del 3D applicata al ritratto | zone coincidenti: `giro512/zona-mancini.jpg`, `zona-rossi.jpg`, `zona-taddei.jpg` |

## 2. Misure per giocatore (verde, ora day)

- **Prima**: guardiano del giro 489 invariato (`git show HEAD:…`), stesso banco. Riproduce la CI del 508 (Rossi 18,2 contro 18,3).
- **Vecchio rif., teste cotte**: lo stesso riferimento occhi-naso, ma a teste pronte e con riquadro 0,10.
- **Dopo**: il guardiano di questo giro.
- **ΔL\* / ΔC**: scomposizione del «dopo» (reso − ritratto) in luminosità e cromaticità (a\*b\*).
- **Stima luce**: il riferimento «dopo» corretto con la «luce del ritratto» della cottura (src/16, `_leggi470`: la luminosità locale della
  pelle viene portata a metà verso la carnagione, esponente 0,55). L'ho applicata a mano alla mediana, è una **stima** e **non è nel guardiano**.

| Giocatore | Prima: reso · rif. → dE | Vecchio rif., teste cotte → dE | Dopo: reso · ritratto stessa zona → dE | ΔL\* | ΔC | Stima luce dE |
|---|---|---|---|---|---|---|
| Christian Silvestri | 227,187,162 · 228,171,140 → 9,6 | 12,8 | 232,195,173 · 224,165,131 → **15,6** | +8,9 | 12,8 | 15,3 |
| Simone Rossi | 193,141,99 · 158,94,59 → **18,2** | 13,2 | 180,127,86 · 178,108,78 → 10,5 | +4,9 | 9,2 | 12,0 |
| Toni Romano | 189,123,81 · 205,137,102 → 6,9 | 4,8 | 201,143,107 · 213,149,118 → 4,4 | −3,0 | 3,3 | 3,4 |
| Enrico Mantovani | 201,148,111 · 204,138,106 → 6,5 | 11,1 | 215,164,132 · 204,137,107 → 11,4 | +8,2 | 8,0 | 11,4 |
| Sergio Taddei | 221,175,147 · 229,169,146 → 6,2 | 7,7 | 229,184,157 · 209,143,115 → **16,6** | +12,8 | 10,6 | 15,0 |
| Cosimo Bianco | 201,132,89 · 203,126,85 → 4,0 | 10,5 | 213,150,108 · 200,125,88 → 10,1 | +7,7 | 6,5 | 10,0 |
| Diego De Luca | 202,135,102 · 224,155,114 → 8,3 | 11,7 | 209,126,93 · 181,106,79 → 9,3 | +8,4 | 4,0 | 2,6 |
| Eros Molinari | 215,161,140 · 229,168,147 → 4,2 | 23,2 | 214,123,88 · 171,96,73 → **15,0** | +12,0 | 8,9 | 3,3 |
| Edoardo Antonelli | 222,167,142 · 237,176,143 → 6,2 | 4,7 | 227,166,128 · 186,118,89 → **17,8** | +16,8 | 5,9 | 11,8 |
| Ettore Mancini | 213,152,120 · 224,158,121 → 4,4 | 6,1 | 220,145,107 · 175,100,76 → **17,6** | +16,5 | 6,2 | 10,5 |
| Marco Ferrante (eroe) | 205,148,119 · 207,148,115 → 2,5 | 3,3 | 215,149,119 · 185,114,89 → **13,0** | +12,3 | 4,0 | 9,4 |
| Aldo Benvenuti (mister) | 219,159,128 · 225,157,121 → 4,8 | 13,2 | 187,124,84 · 212,144,110 → 8,9 | −8,1 | 3,7 | 11,2 |
| **Fuori soglia (>12)** | **1/12** | **4/12** | **6/12** | | | **2/12** |

Letture:
- Nella colonna «prima» il reso di 10 corpi su 12 è quello della testa **vecchia** (coincide col braccio a teste spente). Il guardiano del
  489 quindi non giudicava le teste nuove: le misurava 3 s dopo la foto, quando 10 non erano ancora cotte.
- Con il riferimento giusto **l'errore è soprattutto luminosità**: ΔL\* positivo su 10 corpi su 12. I visi cotti sono resi più chiari del
  ritratto. La stima con la «luce del ritratto» ne spiega una parte (Molinari 15,0 → 3,3, De Luca 9,3 → 2,6), ma non tutto (Taddei 15,0,
  Silvestri 15,3). Il resto sono le luci della scena e la compensazione dello shader (`uK470`): **non l'ho attribuito**.
- La riga di un corpo cambia fra una corsa e l'altra, perché la posa nella foto non è identica e il riquadro cade su punti un po' diversi.
  Rossi «dopo»: 8,6 · 10,5 · 15,5 in tre corse. Su più corse i corpi fuori soglia sono stati 6 o 7 su 12, mai meno di 6.
- Ora `dusk`, misurata su una versione intermedia (piano frontale, ma già con la maschera unica presa dalla foto) e non sulla finale: 4 su
  12 fuori. In una versione precedente `night` dava numeri identici a `dusk` su questa scena. **Sulla versione finale non l'ho misurata.**

## 3. Il rosso

| Braccio | Esito |
|---|---|
| ROSSO esistente (`__CPM_NO_G489` + `__CPM_RITIRO481`, corpi dal seme) | cade su A (capelli e pelle), B e C, come prima ✅ |
| ROSSO-VISO, viso uniforme a `p` × **0,45** | **12/12** fuori soglia (dE 16,2–30,2) ✅ |
| ROSSO-VISO, viso uniforme a `p` × **0,6** | **3/12** fuori ❌ — cieco |
| (scartato) tinta dello shader `uK470` × 0,55 | **1/12**: i visi scuriti si **avvicinano** al ritratto (dE 2,3–9,5). Conferma che il verde è troppo chiaro |

Il valore 0,45 l'ho scelto **dopo** aver visto che 0,6 non cade, ed è dichiarato nel guardiano. Con questo riferimento la prova A ha poco
potere di separazione: il rendering schiarisce i visi di una quantità che cambia da corpo a corpo, e quella quantità sta nello stesso
intervallo dei difetti che la prova dovrebbe vedere.

## 4. Teste spente (`__CPM_NO_TESTE496`)

| Riquadro per le teste vecchie | Verde | Rosso esistente | Rosso-viso |
|---|---|---|---|
| 0,10 (il nuovo, usato anche per le teste vecchie: versione scartata) | ❌ 3/12 (De Luca 15,9 · Antonelli 16,2 · Benvenuti 14,5): il riquadro piccolo cade sulle labbra, la lezione del giro 331 | — | 10/12 |
| **0,18 (finale: guardiano di prima)** | ✅ massimo 8,3 | ✅ | ✅ 11/12 |

Uscita del guardiano a teste spente: `✅ ritiro-489 verde (e il rosso si vede)`.

## 5. Gli altri guardiani (stesso banco, dentro il turno)

| Comando | Esito |
|---|---|
| `npm run test:logic` | ✅ 51/51 |
| `npm run teste-470` (otto passi: 470 ×5 bracci, 488 ×2, volto-478) | ✅ uscita 0 |
| `npm run pelle-240` | ❌ un corpo: `verde · parata: eroe-0: viso reso 234,204,177 contro figurina 225,173,141 → 14`. Stabile (3 corse su 3, stessi numeri). Il rosso cade in tutte le scene. Questo giro non tocca né `pelle-240` né il gioco: il rosso è del ramo di partenza. Stessa famiglia del ritiro, un viso cotto più chiaro del riferimento. |
| `npm run ritiro-489` | ❌ verde 6/12 (sezione 2) · rosso ✅ · rosso-viso ✅ 12/12 |

Uscite complete in `tests/visual/out/g489/` (non versionate): `corsa-finale-day.txt`, `corsa-teste-spente.txt`, `pelle-240.txt`, `teste-470.txt`.

## 6. Cosa serve decidere (PO)

Il riferimento chiesto è fatto e funziona: la zona è la stessa, pixel per pixel. Con quel riferimento, però, la misura dice che **le teste
nuove sono rese più chiare del ritratto**, e la prova A resta rossa. Le strade che vedo, nessuna applicata:

1. **Il difetto è vero, si corregge il gioco**: la resa delle teste cotte (luce del ritratto in cottura, compensazione `uK470`/resa per
   scena). È un lavoro sul gioco, fuori dall'ambito di questo giro.
2. **Il riferimento include la «luce del ritratto» della cottura**: la prova giudicherebbe «il ritratto come il gioco ha deciso di
   dipingerlo». Stima: 2/12 fuori (Taddei 15,0 · Silvestri 15,3). Resta rossa, e una parte del riferimento verrebbe dal gioco stesso.
3. **Si giudica la sola cromaticità (ΔC)**: oggi è ≤ 12,8 su tutti (un solo corpo sopra 12). Sarebbe un criterio diverso dal CIE76 dei
   giri 225/240: va deciso, non è «la stessa soglia».

## 7. Cosa NON è verificato

- **CI**: niente. Solo banco.
- **Versione finale a `dusk`/`night`**: non misurata (sezione 2).
- **Deriva della posa**: la camera del testimone e quella del guardiano sono calcolate in due momenti diversi, a pochi fotogrammi di
  distanza, sulla scena ferma della foto. Il «reso dalla foto» (pixel della foto, maschera del guardiano) sta entro poche unità per canale
  dal «reso» del testimone (massimo osservato: 7, Mantovani). Lo scarto residuo non è misurato.
- **Foto del testimone in JPEG** (qualità 0,85): la maschera si calcola sulla foto, non sui pixel letti dal testimone.
- **Proiezione**: il guardiano usa la `R.px` del gioco, quindi se il gioco proiettasse il ritratto nel posto sbagliato questa prova non lo
  vedrebbe: è lavoro di `teste-470`/`visi`. Una formula indipendente ricavata dal catalogo concordava entro 2‰ al centro del riquadro, ma
  per vertice arrivava a 32‰ e non ho capito perché: l'ho tolta invece di lasciare nel guardiano un numero che non so spiegare.
- `pelle-240` rosso: origine non indagata (sezione 5).
