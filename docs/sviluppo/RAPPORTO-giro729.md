# Rapporto giro 729 · PO-870 — la tabella delle figurine si rigenera senza scipy

Antonio, ecco il giro in breve.

## Causa misurata
- `python3 tools/teste-470-figurine.py` su main (aeb32bf), sessione cloud: `ModuleNotFoundError: No module named 'scipy'`.
- Lo strumento della tabella (`assets/teste470/figurine.json`) NON usa scipy per nessun calcolo. Caricava `tools/teste-470.py` come modulo
  solo per leggere due liste di numeri, `ATT_AZ` e `ATT_Y` (la linea dell'attaccatura, scritta in `figurine.json` alla chiave `att`).
  Caricarlo esegue le sue importazioni in testa: `scipy.ndimage`, `scipy.spatial.cKDTree`, `scipy.sparse`, `scipy.sparse.csgraph.dijkstra`.
  Quelle servono SOLO alla parte che rifà le maglie e la trama della testa (`assets/teste470/*.glb`/`pelle.webp`): lisciatura del cranio
  (dijkstra sulla maglia), vicini piu' prossimi (cKDTree), maschere dei capelli (ndimage). Nessuna di queste entra nella tabella.
- L'altro ingresso della tabella, `assets/aspetto/teste-467.json` (`tools/teste-467.py`), usa solo numpy e Pillow.

## Cosa cambia
- `tools/teste-470-figurine.py`: `ATT_AZ`/`ATT_Y` si leggono dal TESTO di `tools/teste-470.py` con `ast` (senza eseguirlo): stessi numeri,
  una sola sorgente. Lo strumento ora usa solo la libreria standard di Python.
- Nuova opzione `--controlla`: rigenera in memoria e confronta col file su disco byte per byte (esce 1 se differiscono).
- Guardiano `npm run figurine-729` (statico, ~1 s): fa girare lo strumento con scipy reso introvabile (un finto `scipy` in testa a
  `PYTHONPATH` che alza ImportError, cosi' vale anche dove scipy c'e'). Riga nuova nella MAPPA per `tools/teste-4(67|70|70-figurine).py` e
  il guardiano stesso.

## Cosa NON cambia
- `figurine.json`, `teste-467.json`, il gioco (`src/`), GAME_VERSION, docs/governo: invariati.
- `tools/teste-470.py` (maglie e trama) e `tools/teste-470-pelle.py` restano su scipy: rifare dijkstra/cKDTree/ndimage in numpy con
  uscita byte per byte identica e' un lavoro diverso e non richiesto qui.

## Esiti misurati
- Prima: `teste-470-figurine.py` → ModuleNotFoundError scipy.
- Dopo: `teste-470-figurine.py --controlla` → «figurine 1000 · IDENTICA al file su disco (159823 contro 159823 byte)», uscita 0.
  Rigenerando davvero il file: md5 `ad22e0ac…` prima e dopo, `git status` pulito.
- Catena intera rifatta in cloud: `python3 tools/teste-467.py` (1 min 12 s) riscrive `teste-467.json` identico (git pulito), poi la tabella
  identica come sopra.
- Prova che `--controlla` vede una differenza: una cifra cambiata a mano in `att` → «DIVERSA», uscita 1 (file poi ripristinato).
- `npm run figurine-729`: verde 0; braccio rosso `CPM_NO_G729=1` (caricamento di prima) cade su ImportError scipy → rosso come atteso.
- `npm run mappa-unica`: verde (e rosso sulla mappa vecchia).
- Catena del gioco non girata: non tocco `src/` ne' asset.

## Resta aperto
- Voce nuova: le maglie e la trama della testa (`tools/teste-470.py`, `tools/teste-470-pelle.py`) si rigenerano ancora solo con scipy.
