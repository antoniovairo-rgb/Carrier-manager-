# Giro 920 — PO-893: il tempo di lettura cambia l'esito?

Ramo `sviluppo/giro920-tetto-venti` da main (6bc514d). Giro di **sola misura**: GAME_VERSION, src/, docs/governo non toccati. Sul ramo: la sonda
`tests/visual/misura-920.mjs` e questo rapporto. Domanda di Antonio (07/12): «Prima misuriamo se cambia l'esito».

## Risposta in una riga
**No: a parita' di seme l'esito non cambia con il tempo di lettura.** I venti giocatori senza tetto si spostano davvero (mediana 16-29 u fra lettura
breve e lunga), ma l'esito resta identico: 0 differenze su 10 coppie su pagine nuove e 0 su 7 scene di partite vere. L'unica differenza vista
(8 su 24 su una pagina condivisa) e' un artefatto della sonda e si spiega sotto.

## Cosa ho letto nel codice (prima di misurare)
Il calcolo dell'esito in `handleAction` (src/15, ~righe 10590-10900) non legge nessuna posizione dei ventidue: ne' `matchPlayers`, ne' le mesh, ne' `__CPM_MP`
(grep sul tratto: zero occorrenze). Usa: statistiche, forma/fatica/morale, tattica della scena (`nearby_def`), pressione dell'avversario,
posizione dell'eroe `pPos`, `defDistRef` (il marcatore che si avvicina in `hl_move`, meccanica voluta del gioco) e due dadi seedati
(`seededRng` da testo+azione+indice+punteggio+minuto; in partita il dado del motore, `risolviEroe.dado`). In `handleAction` non c'e' `Math.random`.
Quindi, **per costruzione**, i venti senza tetto non possono decidere l'esito; la misura serve a confermarlo.

## Come ho misurato (`misura-920.mjs`)
Tre bracci per parte: **corta** (3 giri del ciclo del pressing, ~2 s) · **lunga** (16 giri, ~11 s; oltre ~24 giri la scena difensiva si chiude da sola in `hl_result`)
· **controllo** (la corta ripetuta: dice quanto rumore ha lo strumento da solo). Si confronta la firma dell'esito: `ok · outKey · outKind · woodwork · overlay · testo · defTraj`.
Si registra anche `defDist` (uguale nei due bracci: 0 differenze su 24 e su 7) e la posizione dei 20 non-portieri alla scelta, per provare che il braccio muove davvero.

| Parte | Cosa | Lunga vs corta | Controllo vs corta | Spostamento dei 20 (mediana · max) |
|---|---|---|---|---|
| A scene forzate, pagina condivisa | 12 scene × 2 azioni = 24 | **8 diverse** | 1 diversa | 29,3 u · 73,3 u |
| C scene forzate, **pagina nuova per ogni misura** | 10 coppie (le 8 diverse di A + 2 uguali) | **0 diverse** | 0 diverse | — |
| B partite vere (stesso nome = stessa partita), azione 0 | 7 scene (6 + 1 della seconda partita) | **0 diverse** | 0 diverse | 16,3 u · 26,1 u |

Le 8 differenze di A (gi31 k1, 36 k0, 40 k1, 42 k0, 86 k0/k1, 62 k0/k1) tornano **uguali** in C: sulla pagina condivisa la scena N eredita dalla N-1 lo stato
del motore (flusso dei dadi, punteggio, minuto), e la lunga ne consuma una quantita' diversa dalla corta (il controllo, 1 su 24, mostra che anche la
sola ripetizione non e' perfetta). Il dato che conta e' C: una scena sola, stessa partenza, due tempi di lettura → stesso esito.

## Cosa NON posso confermare
- Copertura piccola: 12 scene forzate (le prime di ogni tipo, piu' gi86 e gi62), solo le azioni 0 e 1; partite vere: **7 scene** (la seconda partita si e' chiusa dopo una sola scena in tutti e tre i bracci). 0 su 17 non e' «mai», e' «non trovato in 17 prove».
- Tempi: lettura lunga ≈ 11 s in scena forzata e 9 s in partita; oltre ~24 giri (~16 s) la scena difensiva si chiude da sola: quell'auto-chiusura (che azione sceglie e se dipende dal tempo) **non e' stata misurata**.
- Ho usato `__CPM_RESOLVE` (scelta da hook, con `__CPM_RESEED` del banco), non il tocco su un bottone; nel tratto dell'esito non c'e' `Math.random`, quindi il reseed non dovrebbe contare, ma non l'ho provato col click vero.
- Sul banco i corpi sono spenti (GLB off) e le scene forzate non hanno il motore: nelle scene d'attacco in partita i venti li muove B3, che ha gia' il tetto di 8 passi (giro 688).
- La posizione alla scelta dipende comunque dal tempo (il controllo mostra spostamenti anche fra due letture brevi: mediana 11,9 u su pagina condivisa, 1,7 u in partita): se conta come difetto **visivo** (la scena «parte» diversa) e' un altro discorso dall'esito, non misurato qui.

## Esiti dei controlli
Sonda di sola misura: nessun guardiano, nessuna catena (il gioco non e' toccato). Girata in locale in sessione (3 processi in parallelo, ~25 minuti in tutto), non su GitHub Actions.
Risultati grezzi: `/mnt/project-files/giri/giro920/*.json`.
Riproduzione: `cd tests/visual && for a in corta lunga controllo; do CPM_LAPS_LUNGA=16 node misura-920.mjs scene $a; node misura-920.mjs partite $a; CPM_LAPS_LUNGA=16 node misura-920.mjs isola $a; done; node misura-920.mjs confronta`.

## Opzioni per Antonio (consigliata prima)
1. **Chiudere PO-893 senza toccare il gioco** (consigliata): l'esito non dipende dal tempo di lettura, ne' per codice ne' per misura. Nessun tetto ai venti: resta il «movimento di vita» voluto del 5.47.12.
2. **Chiudere, ma allargare prima la misura**: 30+ scene di partite vere (piu' nomi, anche azioni 1-2) per un numero meno scarso; costo: un giro Sonnet, nessun rischio per il gioco.
3. **Mettere il tetto ai venti solo per l'aspetto**: se ti disturba che la scena «parta» con i compagni in punti diversi secondo quanto leggi, un tetto di passi come quello dei portieri (giro 688); e' una scelta di resa, non di esito, e tocca src/15 con la catena completa.

Voce nuova: la chiusura automatica delle scene difensive dopo ~24 giri del ciclo (~16 s di lettura) e' una scelta del gioco al posto del giocatore: non misurata (che azione prende, se dipende dal tempo).
