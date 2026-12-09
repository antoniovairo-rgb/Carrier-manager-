# RAPPORTO giro 832 — PO-1074: cosa costa il runner di GitHub (seguito del giro 752)

Ramo `sviluppo/giro832-lentezza-runner`. Non tocco `src/`, GAME_VERSION, main né docs/governo. Nessun guardiano nuovo: è una misura.

## In breve
Il runner non è lento sul JavaScript (anzi è più veloce del banco) e non perde tempo in rete né per macchina «rumorosa»: **è lento sul
disegno software** (SwiftShader, la scheda grafica finta di Chromium). Lo stesso browser, la stessa pagina e la stessa partita fanno
lavorare il processo grafico su **tutti e 4 i core** (2,2 core in media in partita; sul banco 0,4), e la macchina arriva al 76-80% di CPU
(banco 38%). Il fotogramma mediano resta a 17-18 ms, ma le code peggiorano (p95 27-35 ms contro 21-26, massimo 230-270 ms contro 47-67) e
qualunque lavoro in più (un secondo browser, il bordo animato del giro 752, due guardiani sulla stessa macchina) non trova più spazio.
**Cosa resta da escludere**: perché, a parità di lavoro, il processo grafico consuma sul runner ~6 volte più secondi-CPU per fotogramma
(vedi «Non confermato»). Non ho girato `portiere-525` stesso sul runner: il legame col tetto di 540 s è per ragionamento, non misurato.

## Come ho misurato
Sonda nuova `tests/visual/misura-832.mjs` (host · micro-prove di pagina · partita vera · rete; secondi di CPU per processo da `/proc`,
anche per thread del processo grafico) e workflow a mano `lentezza-runner-832.yml` (solo `workflow_dispatch`, nessuna scrittura nel repo).
Un workflow nuovo non si può avviare finché non sta su `main`: le tre corse sono partite dal workflow `memoria-runner-800` modificato
SOLO su questo ramo (la modifica è stata tolta prima del commit finale). Tre corse su ubuntu-latest (AMD EPYC 9V74, 4 vCPU, 16 GB,
Chrome for Testing 159) e il confronto con questa sessione cloud (Xeon 2,1 GHz, 4 CPU, Chrome 158).

## Numeri (runner / banco)
| misura | runner | banco |
|---|---|---|
| JS puro (4e8 passi) | 1,2-1,46 s | 1,79 s |
| CPU rubata (steal) | 0% | 0,1% |
| Pagina vuota / canvas 2D | 16,7 ms | 16,7 ms |
| WebGL software, 4 passate a schermo pieno | 53-64 ms | 31 ms |
| WebGL software, 16 passate | 202-246 ms | 131 ms |
| CPU del processo grafico in 3 s di WebGL (x1) | 10-11,5 s (3,4-3,8 core) | 2,3 s (0,8 core) |
| Velo CSS inset animato sopra una tela viva (meccanismo del 752) | 24-33 ms | 16,7 ms |
| Partita, fotogramma in gioco fluido: mediana · p95 · massimo | 17,5-18,7 · 27-35 · 230-270 ms | 16,7-17,5 · 21-26 · 47-67 ms |
| CPU in partita, processo grafico | 71-98 s in ~44 s (≈2,2 core) | 22,5 s in 53 s (0,4 core) |
| CPU in partita, renderer | 30-40 s in ~44 s (≈0,9 core) | 54 s in 53 s (≈1,0 core) |
| CPU della macchina | 76-80% | 38% |
| Rete (richieste, byte) | 78 richieste, 26,2 MB, CDN serviti dal banco | uguali |
Tre giri sul runner coincidono entro il 3%: non è rumore di una corsa. Il browser non c'entra: stessa corsa con Chrome 158 e 159 sul
runner, uguale (x4 53-65 ms, partita p95 27-33 ms, CPU grafica 76 s).

## Cosa dicono le prove di variazione (runner)
| prova | esito |
|---|---|
| browser legato a 2 CPU | partita 32-33 ms (×1,9), GPU 39 s |
| browser legato a 1 CPU | partita 63-74 ms (×4), velo 56 ms: è il difetto del 752 riprodotto |
| `--num-raster-threads=1` | nessun effetto |
| `--disable-gpu-compositing` | velo CSS 16,7 ms (costo azzerato), CPU grafica in partita 72 → 38 s, p95 28 → 18-21 ms, WebGL x16 212 → 162 ms |
Il processo grafico ha 4 thread «Thread<00-03>» (uno per core) che in 30 s di partita consumano ~26 s ciascuno: sono loro a occupare la
macchina. Il costo che sparisce senza compositing su scheda grafica è quello del compositore, non delle funzioni del gioco.

## Non confermato
- Perché sul runner la stessa grafica software costa ~6× più CPU per fotogramma (x16: 3,9 core × 244 ms contro 1,1 core × 131 ms). Ipotesi
  (non verificata): i thread di SwiftShader aspettano in attesa attiva, oppure il codice generato per la CPU dell'EPYC è meno efficiente.
  Per separarle servono i contatori di cicli (`perf`) o lo stesso test su un'altra macchina da 4 core; sul banco non ho confrontato i thread uno per uno.
- Il legame con `portiere-525` (tetto 540 s) e con il ×2,64 di `lentezza-540`: coerente (partita lunga + code a 230-270 ms + 2 browser sulla
  stessa macchina), ma non provato con una corsa di quei guardiani.

## Proposte (nessuna applicata, tocca il banco di tutti i guardiani)
1. Provare `--disable-gpu-compositing` come argomento di `launchBrowser` sul solo runner, e rigiocare `lentezza-540`, `portiere-525` e
   `bordo-752` (verde+rosso) prima di adottarlo: dimezza la CPU grafica e azzera il costo del velo.
2. Fino ad allora, non mettere due partite aperte sulla stessa macchina del treno dove un tempo è soglia.
Voce nuova: «Provare `--disable-gpu-compositing` sul runner» (giro a parte, rischio sulle foto dei guardiani visivi: la resa del compositore cambia).

## File
`tests/visual/misura-832.mjs` (sonda) · `.github/workflows/lentezza-runner-832.yml` (avvio a mano, da `main` in poi) · questo rapporto.
