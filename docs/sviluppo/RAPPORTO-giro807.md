# Rapporto giro 807 (PO-1041) — la richiesta di stacco che non arriva a schermo

Ramo `sviluppo/giro807-stacco-mancato`, da main 5d161710 (7.999.277) + il ramo `sviluppo/giro797-scatto-nero-vero` (che porta il 792;
unione senza conflitti). Tocca `src/15-live-match.jsx` (la correzione), `src/12-three-match-view.jsx` (solo una riga di testimone),
il ricomposto `CARRIER-MANAGER-AV.html`, una sonda-guardiano (`tests/visual/misura-807.mjs`), uno script npm e una riga della MAPPA.
GAME_VERSION, main e docs/governo non toccati.

## 1. La domanda (voce del giro 792)
Una richiesta di stacco del render-loop (`onCutNeeded`) e' rimasta 2,5 s senza nero a schermo su gi6, poi la camera e' scattata a vista.
Vista una volta, causa non trovata.

## 2. Misura
Testimone nuovo `__CPM_CUT807` (solo sonde: scrive se la sonda lo arma): ogni richiesta (`req`), ogni montaggio dello stacco
nell'effetto di LiveMatch (`com`), ogni spegnimento (`null`) e, nel braccio rosso, lo spegnimento che toglie uno stacco piu' nuovo
(`uccide`). Sonda: gi6 forzata con esito fallito 3 volte per corsa, **pagina nuova a ogni corsa**, CPU 4x, corpi spenti.
- **Gioco com'e' (codice di prima), 7 corse, 36 richieste: 1 richiesta spenta** (corsa 6): lo stacco A finiva, il suo timer
  (`setTimeout(()=>setCutFx(null), dur+80)`) e' scattato dopo che React aveva gia' montato lo stacco B chiesto 158 ms prima ma prima
  dell'effetto di B (la pulizia che cancella il timer di A corre solo li'). `setCutFx(null)` ha tolto B: nero appena chiesto, sparito.
  In quella corsa l'ha salvata la rete del giro 792 (seconda richiesta 17 ms dopo, scatto a nero 1).
- **La causa del caso del 792:** quando il timer di A scatta PRIMA che React disegni B, B non viene mai montato (l'ultimo
  aggiornamento in coda e' `null`). Il ri-taglio di staging del giro 758 non ha la rete della «richiesta persa» del 792: aspetta il
  nero fino al tetto di 2,5 s e poi scatta. Provocato (sotto): **4 corse su 4, `__CPM_P758` con attesa 2570 ms, nero mai visto,
  scatto a vista** sulla prima scena di gi6 — il difetto descritto dal giro 792.
- Ritardo richiesta → montaggio misurato: mediana 171-200 ms, massimo 886 ms (CPU 4x). E' la finestra in cui il timer di uno
  stacco vivo puo' cadere.

## 3. Cosa cambia (src/15, effetto dello stacco)
- Lo spegnimento tocca SOLO lo stacco che l'ha armato: `setCutFx(c => c === mio ? null : c)`. Se nel frattempo ne e' arrivato un
  altro, resta, e il suo effetto arma il suo timer.
- Rosso `__CPM_NO_G807` = spegnimento cieco (`null` comunque, come dal 7.471).
- Provocazione solo sonda `__CPM_PROV807`: quando arriva una richiesta con uno stacco ancora vivo, lo stacco vivo scade in
  quell'istante (fra la richiesta e il suo effetto). Rende certo il caso visto 1 volta su 7.
- src/12: una riga di testimone nel ramo «richiesta persa» del 792 (`persa`), nessuna logica.

## 4. Cosa NON cambia
Durata e forma dello stacco, le macchine d'attesa dei giri 758/792/797 e i loro tetti, chi chiede gli stacchi, la firma golden.

## 5. Esiti (sessione cloud)
| Controllo | Esito |
|---|---|
| `misura-807` gioco com'e', codice di prima, 7 corse | 1 richiesta spenta su 36 (salvata dalla rete 792) |
| `misura-807` gioco com'e', codice nuovo, 7 corse | ✅ 0 perse su 34 · 0 scoperti su 39 scatti (il caso non e' capitato: non prova da solo) |
| `misura-807` **provocato rosso** (`CPM_NO_G807=1`), 4 corse | ❌ atteso: **8 perse su 28 · 4 scatti scoperti** (ri-taglio 758 dopo 2570 ms senza nero, 4 corse su 4) |
| `misura-807` **provocato verde**, 4 corse | ✅ **0 perse su 24 · 0 scoperti su 26** · 10 provocazioni |
| `npm run stacco-807` (verde + rosso provocati) | script aggiunto; i bracci sono le due corse qui sopra |
| `test:logic` | ✅ 51/51 |
| `mappa-unica` | ✅ verde |
| gate 14/14, catena completa, `camera-cut-mask`, `camera-nero-792` | ⏳ non girati qui: li fa il trenino su GitHub Actions |

Uscite: `docs/sviluppo/foto-giro807/` (`naturale-prima`, `naturale-dopo`, `provocato-rosso`, `provocato-verde`). Nella
`naturale-prima` la sonda contava ancora come «spenta» ogni `null` fra richiesta e montaggio: il caso della corsa 6 e' quello vero
(nel codice di prima ogni `null` spegne).

## 6. Limiti
- Il caso naturale sul banco e' raro (1 su 7 corse, 1 su 36 richieste). Sul telefono non l'ho misurato: non posso dire quanto spesso
  capiti li'.
- La provocazione anticipa la scadenza dello stacco vivo: e' la stessa sequenza misurata, resa certa, non una misura di frequenza.

## 7. Aperto
- Voce nuova: il ri-taglio di staging (giro 758) non ha la rete della «richiesta persa» che ha il 792: se uno stacco chiesto non
  arriva per un'altra causa, aspetta 2,5 s e scatta a vista. Con la causa di oggi chiusa non serve, ma sarebbe la stessa rete.
- Voce nuova: due richieste nello stesso fotogramma si fondono e vince l'ultima: alla prima scena una richiesta di 1200 ms (758)
  viene sostituita da una di 340 ms (apertura del giro 261) 8 ms dopo. Lo stacco lungo chiesto per i fotogrammi lenti si perde.
