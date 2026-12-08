# Giro 736 — PO-883: il controllo piede-598 (giudizio del giro 626) diventa stabile

Ramo `sviluppo/giro736-piede-598-stabile`, creato da main (d898a09, 7.999.268). GAME_VERSION, src/ e docs/governo non toccati:
il gioco non cambia, cambia solo la sonda.

## La domanda
Dal rapporto 682: nel braccio verde di `piede-598` il giudizio del giro 626 a volte vedeva solo 2 archi del taglio su 3 (non giudicato
= rosso) e lo scarto massimo era arrivato a 0,30 su soglia 0,3. Sonda o gioco?

## Misura (sonda nuova `misura-736.mjs`, stessa chiamata del braccio verde, corpi accesi, tempo di scena)
| corsa | scene | archi del taglio contati (`__CPM_FIN626`) |
|---|---|---|
| 1-3 | le 7 del verde (18,47,111,158,30,150,53), ok + fallito | 3 · 4 · 2 |
| 4-5 | solo 111 e 158 | 1 · 0 |

Perché il numero cambia (testimone `__CPM_P598` stampato fotogramma per fotogramma su gi111 e gi158):
- **bersaglio a caso**: il bersaglio dell'arco del passaggio fallito è sorteggiato (Math.random già presente, dichiarato nel 7.514).
  Su gi111, a pari partenza del pallone (42 · 4,08), il bersaglio è stato 49,2 in una corsa e 43,4 in un'altra: col bersaglio corto il
  difensore non risulta «sul taglio» e l'arco non conta;
- **tocco prima della fine**: su gi158 il piede ha toccato il pallone a 1,46 s di un arco da 1,6 s; dopo il tocco l'arco non arriva alla
  fine e il testimone non scrive niente. Il pallone era già sul piede.

Lo «0,30 su soglia 0,3» non è margine: la riparazione 626 aggiunge il fotogramma solo quando mancano più di 0,3 u, quindi un arco senza
tocco finisce a 0,3 u o meno per costruzione. Sopra 0,3 ci vanno solo gli archi **già toccati**, su cui la riparazione per scelta non
agisce: sulla sequenza del rosso626 col codice verde (2 corse) due archi toccati sono finiti a 0,43 e 0,46 u dal bersaglio. Era un falso
rosso del braccio verde che aspettava solo di capitare.

**Verdetto: è la sonda, non il gioco.** Nessuna voce nuova sul gioco.

## Cosa cambia (solo `tests/visual/piede-598.mjs` + la sonda `misura-736.mjs`)
- Il giudizio 626 esce dal braccio verde (le sue 7 scene ne producono 0-4) ed entra in un braccio suo, **verde626**, sullo STESSO
  campione del rosso626: 18,47,111,158,47,47,47 due volte, solo esito fallito (8-10 archi a corsa).
- Un arco è «chiuso sul piede» se il piede ha toccato il pallone (tocco del giro 598: piede a meno di 0,3 u dal pallone basso, cioè la
  misura diretta) **oppure** se finisce a 0,3 u o meno dal bersaglio dove aspetta il piede. **Soglia invariata (0,3 u).**
  VERDE626: almeno 3 archi, tutti chiusi sul piede.
- **rosso626**: il massimo (soglia invariata, >= 0,4 u) si giudica solo sugli archi SENZA tocco, almeno 3: così non può passare grazie a
  un arco toccato.
- Il braccio verde stampa ancora gli scarti 626 come informazione, senza giudicarli.
- `CPM_NO_G736=1` rimette il comportamento di prima (giudizio 626 dentro il braccio verde, su tutti gli archi).
- Prima stesura bocciata dalla misura: scartare del tutto gli archi toccati lasciava 2 archi su 8 in una corsa (i tocchi vanno da 2 a 6
  su 10 secondo la corsa). Per questo gli archi toccati contano come chiusi.

## Cosa NON cambia
Il gioco (src/, ricomposto HTML), tutte le soglie, i bracci verde/rosso (tranne il giudizio 626 tolto dal verde), verde607/rosso607,
verde640/rosso640, la riga della MAPPA (piede-598 ce l'ha già, src/12). `misura-736.mjs` non la nomina nessuno script: neutra per il
trenino (regola 328).

## Esiti
| controllo | esito |
|---|---|
| verde626, 4 corse (due a due in parallelo) | ✓ 4/4 — archi 9 · 10 · 9 · 9; toccati 2-5; senza tocco massimo 0,29 · 0,23 · 0,16 · 0,16 u |
| rosso626, 2 corse | ✓ 2/2 cade — senza tocco 10 e 9 archi, massimo 1,06 e 1,14 u (mediane 0,09 e 0,42) |
| guardiano intero `npm run piede-598` (una corsa, otto bracci) | 7/8 ✓ — verde (8 giudicate, mediana 0,29 u; scarti 626 stampati 0,00 0,04 0,12) · rosso (intercetto 3,74 u) · verde626 (10 archi: 3 toccati, 7 senza tocco, massimo 0,21 u) · rosso626 (massimo 1,09 u) · rosso607 · verde640 · rosso640. **✗ verde607 «non giudicato: 1 intercetti con tackle-3 (servono 2)»** — braccio che non ho toccato |
| verde607 ripetuto (regola: un rosso si rifà una volta), 2 corse | ✓ 2/2 — 0,16/0,10 u e 0,17/0,10 u, all'arrivo 0,47 e 0,23 u |
| `npm run mappa-unica` | ✓ verde col verde, rosso con la mappa vecchia |

Catena: ho toccato solo una sonda (nessun file di gioco), quindi niente gate né catena del motore. Non girati: catena `notte`, mappa
intera (le fa il treno).

Durata: il braccio verde626 aggiunge circa 5 minuti al guardiano (14 scene). Non ho aggiornato `DURATE-GUARDIANI.json` (sta in
docs/governo, non lo tocca il giro): da fare al rilascio se serve.

## Resta aperto
- **Voce nuova:** piede-598, braccio verde607 — in una corsa del guardiano intero ha visto 1 intercetto con mx-soccer-tackle-3 su 2
  (mancava gi158/fail), poi verde in 2 corse ripetute da solo. Stessa famiglia di questo giro (campione di 2 scene), non misurata qui:
  non posso dire se è il bersaglio sorteggiato o il tocco anticipato.
- Il bersaglio sorteggiato dell'arco del passaggio fallito (Math.random pre-esistente) rende la scena non riproducibile anche col seme:
  non è un difetto visibile, ma è il motivo per cui questa famiglia di sonde ha bisogno di campioni larghi. Non l'ho toccato.
