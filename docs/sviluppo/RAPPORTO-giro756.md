# Rapporto giro 756 (PO-928) — `npd` di nuovo nel confronto dei guardiani

Antonio, ecco com'è andata.

## Cosa ho tolto
L'esclusione di `npd` dal confronto dei libri mastri, messa quando `npd` dava rossi a caso (fonte: `docs/sviluppo/RAPPORTO-giro699.md`):
- `tests/visual/lib/partita-166.mjs` → `seq166` ora toglie solo `ts`/`t` (orologio da polso). Vale per tutti i guardiani che la usano: `solo-highlight-166`, `riproduci-175`, `riproduci-187`, `battito-264`, `passaggio-476` e anche `salienti-229`.
- `audio-161.mjs`: il filtro suo, stesso cambio.
- `ingresso-294.mjs`: `CAMPI_TESTIMONE_694` ora è vuoto (non era nell'elenco del compito, ma è la stessa esclusione e lo stesso rosso a caso).

## Il rosso che è venuto fuori, misurato
`riproduci-175` gioca la stessa partita a **1×, 1,5× e 2×**. Col confronto pieno è diventato rosso su 3 nomi su 5. Ho salvato le sequenze (`CPM_G175_DUMP`) e le ho confrontate campo per campo:
- «Ettore Malvasi»: 268 voci su tutte e tre le velocità, unica differenza `npd` alla voce 40 (14', prima riga dopo un calcio d'inizio): 33,5 · 37,2 · 29,0.
- «Tobia Ferrante»: unica differenza `npd` alla voce 268 (81', prima riga dopo una rimessa): 10,4 contro 9,5.
- Tutto il resto del registro identico (pallone, punteggio, cronaca).

Quindi il giro 699 aveva reso `npd` uguale fra due pagine **alla stessa velocità**, ma non fra velocità diverse. Causa: le posizioni «confermate» (`_mpC699`) sono quelle dell'ultimo disegno; sulla prima riga dopo una ripartenza portano ancora le posizioni lasciate da chi muove i giocatori **a tempo reale** durante la scena (per esempio il pressing della scena, 84). Quante di quelle mosse ci sono dipende dalla velocità.

## Cosa cambia nel gioco
- `src/15-live-match.jsx`: `npd` si legge dalle posizioni **del motore** (`motoreRef.current.stato().gioc`, nuovo `_npdM756`), cioè lo stato del minuto, uguale a ogni velocità. Senza motore resta il percorso del 699. Rosso `__CPM_NO_G756` = le confermate del 699.
- Sotto `__CPM_NPD699` (solo sonde) la riga porta anche `npdM` (valore del motore). Senza bandiera i campi del registro sono gli stessi di prima.
- `cpmEv` è inerte: nessuna posizione, nessun sorteggio, nessun disegno cambia. Cambia solo il numero scritto nel registro.

## Cosa NON cambia
- `matchPlayersRef` e `_mpC699` restano come sono per tutti gli altri lettori.
- `npd-699` continua a giudicare lo strato del 699 (confermate contro specchio): ora accende `__CPM_NO_G756` in entrambi i bracci, così misura esattamente quello che misurava prima. Nessuna soglia toccata.
- Nessuna soglia abbassata, nessuna esclusione riaggiunta.

## Guardiano `npm run npd-756` (~2 min)
- **Statico:** A `seq166` toglie solo ts/t (eseguita davvero su una voce); B nessuno degli 8 guardiani esclude `npd`; C src/15 legge `npd` dal motore. Rosso statico `CPM_NO_G756=1` (testo di prima): cade. Sul testo di main cade anche lui (A e B).
- **Partite:** «Ettore Malvasi» a 1× e 2× in parallelo fino al 20'. VERDE: stessa cronaca, `npd` identico riga per riga fra le due velocità e uguale al motore. ROSSO (`__CPM_NO_G756`): almeno una riga diversa dal motore.
- Esito: **verde** 12 righe, 0 diverse fra velocità, 0 fuori dal motore; **rosso** 24 righe su 24 fuori dal motore. 119 s.
- MAPPA: `npd-756` nella riga `src/15-` e riga sua per `tests/visual/npd-756.mjs`. `npm run mappa-unica` verde.

## Esiti dei guardiani col confronto pieno
| Guardiano | Esito | Note |
|---|---|---|
| `riproduci-187` | verde | prima del cambio in src (stessa velocità) |
| `battito-264` | verde | 0 divergenti su 3 coppie; prima del cambio in src |
| `solo-highlight-166` | verde | libro mastro 266/266 identico; prima del cambio in src |
| `audio-161` | **rosso, non per npd** | il confronto (controllo 9) è verde, 262/262 voci. Rosso il controllo 7: si aspetta niente musica sulla home, ma il giro 430 ha messo apposta il brano della home (`AudioMgr.scene('home')` → `home`). Non l'ho girato su main, ma il controllo non dipende da npd. |
| `passaggio-476` | **rosso, non per npd** | il confronto E è verde («identiche»). Rosso «velo e passo del minuto»: il tratto 3 non ha campioni (`velo - campo -`). Non posso confermare se su main è uguale. |
| `ingresso-294` | verde | sul nuovo build |
| `salienti-229` | verde | sul nuovo build |
| `npd-699` | verde | al primo giro, in parallelo con npd-756, il suo braccio rosso era cieco (specchio mai avanti: dipende dal tempo di pagina, come scritto nel 699); da solo verde, rosso 2 righe dallo specchio avanti |
| `npd-756` | verde | vedi sopra |
| `riproduci-175` | **rosso, già dichiarato** | sul nuovo build 4 nomi su 5 identici con `npd` a tutte le velocità. «Tobia Ferrante» a 1,5× diverge davvero alla voce 105 (scena al 32' contro turno al 30', poi 3-2 invece di 0-3), uguale nelle due passate: non è `npd`. È in `ROSSI-DICHIARATI.json` dal treno della 7.999.200. |

Giro `node ci-runner.mjs giro npd-756` (guardiano + 17 sentinelle) su 7.999.270 col nuovo build: **18/18 verdi** (npd-756 104 s, save-compat, replay, career-critical, battito-264, partita-vera, gk-dive-sync, griglia-mobile, design-system, web-237…).

## Aperto
- Voce nuova: `audio-161` controllo 7 contro il brano della home del giro 430: il controllo va allineato (o la scelta del 430 rivista).
- Voce nuova: `passaggio-476` «velo e passo del minuto»: il tratto 3 resta senza campioni; da misurare se succede anche su main.
- Voce nuova: `riproduci-175` «Tobia Ferrante» a 1,5× diverge al 30-32' (riprodotto due volte uguale): cercare la causa, non è strumentazione.
- Voce nuova (dal 699, ancora valida): gli altri lettori di `matchPlayersRef` nella logica del tick hanno lo stesso difetto d'istante; ora c'è un'alternativa pronta (`_npdM756`, posizioni del motore).
- DURATE-GUARDIANI.json: `npd-756` ~120 s (lo scrive il treno).
