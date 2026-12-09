# Rapporto giro 844 (PO-1079 poi PO-1078 · PO-644): gol della partita vissuta vicino alla simulata

**Esito: la partita vissuta passa da 2,28 a 2,70 gol a partita sulle stesse 40 partite distinte (simulata 2,80, non superata).**

## 1. Perché due semi davano la stessa serie (giro 839)
Il seme di una partita nasce da avversario + stagione + settimana + **nome del giocatore** (nota 7.496 di CLAUDE.md). Il guardiano
`partita-vera` apriva ogni partita col nome fisso «Pv»: tutte le 40 partite del giro 839 erano **la stessa partita**, cambiava solo
il seme dell'autopilota (le scelte dell'eroe). Due pezzi hanno fatto le stesse scelte e quindi gli stessi punteggi.
Rimedio: con `CPM_PV_SEED0` il nome porta il seme (`Pv<seme>`); senza, il guardiano resta com'era (nome «Pv»).

## 2. Misura (GitHub Actions, `misura-gol-844.yml`, 8 pezzi × 5 partite vere, autoplay, partita fino a `ended`)
| braccio | corsa | partite | gol | media |
|---|---|---|---|---|
| base, rosso `__CPM_NO_G844` (fattore solo nella simulata, come oggi) | 48177617504 | 40 | 91 | **2,28** |
| fattore 1,25 anche nella vissuta | 48177617504 | 40 | 123 | **3,08** (oltre 2,80) |
| fattore **1,12** nella vissuta (adottato) | 48184349037 | 40 | 108 | **2,70** |

Le 40 serie di punteggi sono tutte diverse fra loro. Errore standard della media ~0,2 gol (40 partite): il confronto fra bracci
sulle stesse partite regge, il decimale no. Con 1,25 la vissuta cresceva più che in proporzione (+35%) e superava la simulata,
quindi il fattore della vissuta è suo: `GOL844_K = 1,12` in src/14, accanto a `GOL347_K = 1,25` della simulata.

## 3. Cosa cambia nel gioco
- src/15: la creazione del motore della partita vissuta passa `gol347: GOL844_K` (rosso `__CPM_NO_G844` = `false`, cioè come prima).
- src/14: `GOL844_K`; se `cfg.gol347` è un numero è il fattore, altrimenti 1,25 (la simulata non cambia: `gol347:true`).
- Rigori e punizioni dirette restano il loro xG, come nel giro 347.

## 4. Guardiani
- `gol-347` verde (simulata 2,81 · D2 nuovo: un solo punto di accensione nella vissuta); rosso `CPM_NO_G347=1` esce rosso (2,39).
- `statistiche-228` verde (4000 partite per braccio). `match-full` verde (3/3 al 90', fischio dal cronometro).
- `partita-vera` verde in tutti i 24 pezzi del runner (12 bande su 12), sia col fattore sia col rosso `__CPM_NO_G844`.
- Non girati: il rosso di `match-full` (`__CPM_NO500`, area non toccata); il trenino del giro sul commit finale lo giudica GitHub.
- Nota: nella seconda corsa il workflow ha aperto un nono pezzo spurio (braccio «base» senza seme, nome «Pv»): non conta.

Nessun bump di GAME_VERSION (lo fa il rilascio del vagone). Nessuna scrittura in docs/governo.

Voce nuova: misurare la vissuta su più partite (es. 200) per stringere l'errore sotto 0,1 gol prima di ritoccare 1,12.
