# Rapporto giro 623 (PO-798): tacco e rabona in partita normale

Decisione del PO (05/12, opzione 1): «Farli uscire anche in partita normale, ogni tanto e solo per chi ha dribbling alto».

## Causa misurata
- `gesti-motore-068` su main (1a1f47a): rosso, «nuove varianti perse dal motore: cross/cross_rabona, pass/heel». Raggiunte 24/28:
  i registri del motore (P6_*, src/04) non avevano nessuna opzione con «tacco» o «rabona»; ci arrivava solo il catalogo scritto,
  che in partita non si usa piu'.
- Partite vere prima (`misura-623-vere.mjs`, salvataggi con dribbling 55 / 68 / 86, 2 semi ciascuno, 6 partite tutte finite):
  **37 scene del motore, 0 con tacco o rabona**.

## Cosa cambia (solo src/04)
- `P6_LINEE` (fra le linee, serve un compagno vicino) e `P6_SPALLE`: opzione «🦶 Colpo di tacco per <compagno>» (pass/heel, clip tacco576).
- `P6_FASCIA`: opzione «🦶 Cross di rabona» (cross/cross_rabona, clip rabona587).
- Peso `_w623`: 0 sotto dribbling 78; sopra, l'opzione entra solo in una quota delle scene decisa dal SEME della scena
  (`c.g623`, nessun sorteggio in piu'): 12% a 78, 20% a 86, tetto 30%; in quella quota pesa 0,8. Se la clip del gesto e' scollegata
  (`gestoCollegato`) l'opzione non esce. `_p6Costruisci` passa il dribbling dell'eroe ai pesi (`c.drb`).
- Prima taratura scartata (peso basso sempre, 0,30 e poi 0,15 a dribbling 86): 7 offerte su 44 scene in 8 partite con ENTRAMBI i
  pesi. In partita i registri hanno spesso 3-4 opzioni vive e anche un peso piccolo entra fra le tre scelte; la quota col seme
  tiene la frequenza qualunque sia la forma del registro.
- Rosso: `window.__CPM_NO_G623`.

## Cosa NON cambia
Nessuna altra opzione, nessun peso esistente, nessuna clip, nessun sorteggio in piu' (il seme della scena consuma gli stessi numeri).
Catalogo scritto, GAME_VERSION, docs/governo intatti. Sotto dribbling 78 il motore offre esattamente le stesse scene di prima.

## Misure dopo
| Braccio | Partite | Scene del motore | Offerte tacco/rabona | Giocate → variante del 3D |
|---|---|---|---|---|
| prima (main), dribbling 55/68/86 | 6 | 37 | 0 | – |
| dopo, dribbling 86 (s12, semi 1-8) | 8 | 44 | **3 (6,8%)** | rabona → cross_rabona · tacco → heel · rabona → cross_rabona |
| rosso `__CPM_NO_G623`, dribbling 86 (semi 1-8) | 8 | 45 | 0 | – |
| dopo, dribbling 55 (s1, 3 semi) + 68 (s5, 1 seme) | 4 | 26 | 0 | – |

Nota: due partite di s5 (semi 2-3) sono cadute per la pagina chiusa (quattro browser insieme su 4 core); s5 ha comunque dribbling 68,
sotto soglia per costruzione. Generatore puro (2.000 semi per strato): dribbling 86 → fra le linee 10,1% · spalle 10,4% · fascia 5,2%
delle scene; dribbling 60 → 0%.

In pratica: un giocatore da dribbling 86 vede un tacco o una rabona circa una volta ogni 2-3 partite.

## Guardiano
`npm run gesti-motore-068` (riga src/04 della MAPPA, gia' esistente). Ora gira le occasioni con due eroi (dribbling 60 e 88) e
pretende tacco e rabona col secondo e MAI col primo. Base 24 → **26** (piu' severa).
- verde: 26/28, «[623] col dribbling 88: pass/heel, cross/cross_rabona · col dribbling 60: nessuno» ✅
- `CPM_ROSSO623=1` (`__CPM_NO_G623`): tacco e rabona di nuovo fuori dal motore ✅ (rosso visibile)
- `CPM_ROSSO068=1`: 20 < 26 ✅ (rosso visibile)

## Catena
Riga src/04 della MAPPA (quella che il trenino giochera'), lanciata a mano su 4 core:
- ✅ gesti-motore-068 (verde + due rossi), classifica-102, save-compat (15/0), catalogo-022, difesa-343 (verde + rosso), partita-rigiocata-194 (verde + rosso).
- ❌ assist-nome-98: rosso su D7 «Chiudi la stagione non raggiunto» (fine stagione, carriera), e' in ROSSI-DICHIARATI dalla 7.999.200;
  le parti sulle scene (D1 nome coerente 100%, D3, D4) sono verdi.
- ❌ scena-motore-147: «zona di partenza senza il punto del motore» su scene senza tacco ne' rabona (fra le linee min 15/63, angolo,
  conclusione); in ROSSI-DICHIARATI («rosso identico alla base»).
- ❌ esiti-96: barra comandi 1 su 3, tocchi su opzioni disabilitate, esiti difensivi gi31/gi128, titoli troncati: scene del catalogo
  forzate, nessuna con tacco o rabona; in ROSSI-DICHIARATI dal giro 349.
- Non girati: highlight-95 (60-80 min) e le 17 sentinelle: il giro con ci-runner e' stato fermato da me dopo 50 minuti perche'
  ripeteva assist-nome-98 (rosso dichiarato, ~37 min a giro). Li giudica il trenino.
I tre rossi non li ho rigiocati su main: non posso confermare che siano identici, ma nessuna delle voci rosse tocca le opzioni nuove
(e il seme della scena non consuma numeri: sotto la quota le scene sono identiche a prima).

## Aperto
- La variante giocata e' stata letta su 3 scene vere (tutte giuste); non ho fotografato i gesti in partita (corpi spenti per la velocita'):
  le clip sono quelle dei giri 576 e 587, gia' collaudate.
- Taratura «ogni tanto» = stima mia (una volta ogni 2-3 partite a dribbling 86): se il PO li vuole piu' o meno spesso basta cambiare
  la quota in `_w623`.
