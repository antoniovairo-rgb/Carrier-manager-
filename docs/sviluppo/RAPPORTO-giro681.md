# Rapporto giro 681 · PO-809 — teste-chiare-532, il rosso «non giudicato»

Ramo `sviluppo/giro681-teste-chiare-532`, da main (f0fd7d21, 7.999.263). Toccata solo la sonda del guardiano; il gioco no.

## Causa misurata

Il guardiano chiede almeno 12 teste cotte nel ritiro, e il ritiro ne ha **esattamente 12** (nessun margine): basta una testa
non pronta perché il braccio esca «non giudicato». La sonda (`misura-532.mjs`, `ritiro`) aspettava le teste cotte con un tempo
**fisso di 90 s** dopo la foto di squadra. Le teste però arrivano una alla volta, e il tempo misurato dalla foto all'ultima testa è:

| braccio | banco libero | banco carico (3 processi che occupano un core ciascuno) |
|---|---|---|
| verde | 71 s | — |
| rosso (`__CPM_NO_G532`) | 84 s | 86 s |

Il rosso cuoce più lento del verde e sta a pochi secondi dal tetto: sul banco libero passa (4 corse su 4 giudicate 12/12),
appena il banco è carico (come nel giro 627, che girava in parallelo con volti-507) l'ultima testa resta cruda → 11 < 12.
Lo stesso tetto spiega anche il «verde non giudicato 9 < 12» del giro 627 in parallelo.

## Cosa cambia

- `misura-532.mjs`: nuova `attendiTeste(page)`. Si aspetta l'**evento** (ogni corpo con nome ha la sua testa pronta), sondando
  ogni secondo il conto delle teste pronte. Ci si ferma prima solo se il conto **non cresce per 90 s** (cottura ferma) o dopo
  un tetto assoluto di 360 s. Restituisce `{pronte, totale, ms, esito}`, che il risultato del ritiro porta in `attesa`.
- `teste-chiare-532.mjs`: accanto al riassunto stampa «teste cotte N/12 in X s (esito)», così un «non giudicato» dice da solo
  se la cottura si è fermata o se mancava tempo.
- Braccio di confronto: `CPM_NO_G681=1` rimette l'attesa fissa di 90 s.

## Cosa NON cambia

Gioco (`src/`, `CARRIER-MANAGER-AV.html`), soglie (`SOGLIA_R` 4,5 · `SOGLIA_P` 4 · `MIN_R` 12 · `MIN_P` 4), misura del colore,
braccio verde, scena partita. GAME_VERSION e docs/governo intatti. La riga della MAPPA c'è già (teste-chiare-532 sta nella riga di
src/16; `misura-532.mjs` è importata dal guardiano, quindi lo fa girare).

## Esiti

| controllo | esito |
|---|---|
| rosso, banco carico (4 processi), **attesa fissa** (`CPM_NO_G681=1`) | ❌ non giudicato: **8/12** teste in 90 s |
| rosso, banco carico (4 processi), **attesa sull'evento** | ✅ 12/12 in 139 s · dL med +10,0 (> 4,5: il difetto si vede) |
| guardiano intero (verde + rosso) col banco ancora carico all'avvio | ✅ verdeR 12/12 in 145 s, dL med +2,7 · verdeP 6 corpi, dL med −0,1 · rossoR 12/12 in 79 s, dL med +10,1 |
| rosso da solo, banco libero, prima della modifica (4 corse) | ✅ 12/12 tutte e quattro, dL med +8,7…+11,1 |
| `npm run mappa-unica` | ✅ |

Il verde con l'attesa fissa a 145 s sarebbe uscito «non giudicato»: la stessa correzione toglie anche quell'instabilità.

## Aperto

- Il guardiano ora può durare di più su un banco lento (fino a ~6 min per braccio nel caso peggiore, contro i ~2 di prima):
  è il prezzo di aspettare l'evento. Se il treno lo trova troppo lungo, la mossa è nel gioco (cuocere le teste del ritiro più in
  fretta), non nell'abbassare `MIN_R`.
- La scena partita usa ancora la sua attesa a 120 s (`ok >= n-1`): non l'ho toccata perché chiede 4 corpi su ~22 e non si è mai
  vista non giudicata. Non posso confermare che resti stabile su un banco molto carico.
- Catena: non ho girato la catena completa né quella grafica, perché la modifica tocca solo la sonda di questo guardiano.
