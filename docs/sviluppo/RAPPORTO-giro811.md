# Rapporto giro 811 (PO-1055, PO-1056) — ri-taglio con la rete e stacchi doppi

Ramo `sviluppo/giro811-stacchi-doppi`, da main 5d161710 (7.999.277) + `sviluppo/giro807-stacco-mancato` (c77d6f29, che porta 792 e 797).
Tocca `src/12-three-match-view.jsx`, `src/15-live-match.jsx`, il ricomposto `CARRIER-MANAGER-AV.html`, una sonda-guardiano
(`tests/visual/misura-811.mjs`), uno script npm (`stacchi-811`) e una riga della MAPPA. GAME_VERSION, main e docs/governo non toccati.

## 1. PO-1055 — il ri-taglio di staging (giro 758) senza la rete della richiesta persa
**Causa (misurata al giro 807, ripetuta qui):** se lo stacco chiesto dal ri-taglio non arriva a schermo, il ri-taglio aspetta il tetto
di 2,5 s e scatta a vista. La macchina del giro 792 ha invece la rete «richiesta persa» (nessun nero montato dopo la richiesta entro
max(400 ms, 4 fotogrammi): richiede, al piu' 2 volte).
**Cosa cambia (src/12, blocco del 758):** stessa rete, stesso conto delle richieste: se dopo la richiesta piu' recente non e' montato
nessuno stacco entro max(400 ms, 4 fotogrammi), il ri-taglio richiede; dopo 2 richieste scatta. Testimone `persa758` in `__CPM_CUT807`.
Rosso `__CPM_NO_G811A` = senza rete (come prima).
**Provocazione solo sonda `__CPM_PROV811A`:** dalla prima richiesta del ri-taglio di ogni scena, per 300 ms ogni richiesta del
render-loop si perde (chiesta, mai arrivata a React). Serve perche' il caso naturale del giro 807 (con `NO_G807`+`PROV807`) l'ho visto
solo in 2 corse su 6: non basta per un guardiano.

## 2. PO-1056 — due stacchi nello stesso fotogramma: vinceva l'ultimo
**Causa (giro 807):** alla prima scena il ri-taglio 758 chiede 1200 ms e 8 ms dopo l'apertura del giro 261 ne chiede 340; `setCutFx`
teneva l'ultima. Riprodotto qui: nel braccio rosso le coppie montano sempre la durata piu' corta (22 su 22), e 3 ri-tagli su 6
finiscono a vista (il nero pieno dura un terzo).
**Cosa cambia (src/15):** tutte le richieste di stacco (render-loop e LiveMatch, 12 punti) passano da `chiediStacco811(dur)`: se c'e'
uno stacco chiesto e NON ancora montato, vince il piu' lungo (a pari durata resta il primo). Uno stacco gia' montato non si tocca:
una richiesta nuova ne apre uno nuovo, come prima. Testimone `fuso` in `__CPM_CUT807`. Rosso `__CPM_NO_G811B` = vince l'ultima.
**Provocazione solo sonda `__CPM_PROV811`:** a ogni richiesta del render-loop ne segue subito una seconda lunga la meta' (min 200 ms).

## 3. Cosa NON cambia
Durate degli stacchi chiesti, le finestre di nero pieno (18-52%), i tetti 2,5 s e «al piu' 2 richieste» di 758/792, lo spegnimento
del giro 807, chi chiede gli stacchi, la firma golden.

## 4. Esiti (sessione cloud, gi6 su pagina nuova, CPU 4x, corpi spenti)
| Controllo | Esito |
|---|---|
| `misura-811` braccio A verde, 2 corse | ✅ 0 ri-tagli a vista su 6 · rete intervenuta 6 volte (attese 1,4 s, a nero pieno) |
| `misura-811` braccio A rosso (`CPM_NO_G811A=1`), 2 corse | ❌ atteso: 2 a vista su 6 (attese 2542-2549 ms, prima scena, 2 corse su 2) |
| `misura-811` braccio B verde, 2 corse | ✅ 0 accorciati su 11 coppie |
| `misura-811` braccio B rosso (`CPM_NO_G811B=1`), 2 corse | ❌ atteso: 22 accorciati su 22 coppie (e 3 ri-tagli a vista) |
| `misura-807` gioco com'e', 3 corse (non regressione) | ✅ 0 perse su 13 · 0 scoperti su 19 scatti |
| `test:logic` | ✅ 51/51 |
| `mappa-unica` | ✅ verde |
| `npm run stacchi-811` (i quattro bracci, 4 corse ciascuno) | script aggiunto; non girato intero qui (i bracci sono le corse sopra, 2 corse) |
| gate 14/14, catena completa, `camera-cut-mask`, `camera-nero-792`, `stacco-807` intero | ⏳ non girati qui: li fa il trenino su GitHub Actions |

Prima prova del braccio A con la provocazione del giro 807 (`NO_G807`+`PROV807`): verde 0 a vista con rete intervenuta 2 volte su 6
corse; rosso 1 a vista in 1 corsa su 2 (due giri). Troppo raro per un guardiano: da qui la provocazione `PROV811A`.

## 5. Limiti
- Sul telefono non ho misurato quanto spesso due richieste cadano nello stesso fotogramma ne' quanto spesso una richiesta si perda:
  non posso confermarlo. Le provocazioni rendono certi i casi misurati al giro 807, non ne dicono la frequenza.
- Il caso «stacco gia' montato e richiesta piu' lunga» resta come prima (si apre uno stacco nuovo): non era nella voce.

## 6. Aperto
Nessuna voce nuova.
