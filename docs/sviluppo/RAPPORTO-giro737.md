# RAPPORTO giro 737 · PO-885 — il clic su «Inizia il provino» nei controlli

Ramo `sviluppo/giro737-clic-provino`, da main 7.999.268. Toccati solo file dei controlli (`tests/visual`): il gioco non cambia.

## Cosa ho misurato (sonda `misura-737.mjs`, 7-8 processi insieme sulla stessa macchina, 4 CPU, 16 GB)

| corsa | aperture | cadute | note |
|---|---|---|---|
| copia tracciata di openMatch, pagine chiuse dopo il montaggio | 21 | 0 | il clic dura 37-114 s |
| idem, pagine tenute aperte (partite che girano) | 21 | 1 | la caduta e' al caricamento (`page.goto` 90 s), non al clic |
| openMatch vero, codice nuovo, pagine aperte | 21 | 3 | 1 «elementHandle.click: Timeout 3000ms», 2 «Target page… closed» |
| openMatch vero, codice nuovo, pagine aperte (ripetuta) | 21 | 0 | memoria al massimo 14,1 GB su 16 |
| openMatch vero, codice nuovo, 8 processi (carico in piu') | 24 | 9 | 4 al clic: «ridispaccio fallito (Target page… closed)»; le altre al montaggio o al caricamento |

Tre fatti, misurati:

1. **Il clic di Playwright scade SEMPRE a 3 s** sotto carico (20 aperture tracciate su 20): il gestore di «Inizia il provino» monta
   la partita dentro il clic e tiene la pagina occupata 45-250 s. L'harness allora ridispaccia `b.click()`, che aspetta la fine del
   montaggio e clicca una seconda volta: 17 volte su 20 su un tasto gia' staccato (senza effetto), 3 volte il primo clic non era
   arrivato e il secondo era quello buono. Nessun gestore eseguito due volte nelle corse misurate, ma il secondo clic partiva alla cieca.
2. **Il tasto puo' arrivare tardi**: una volta 13,5 s fra il clic su «Inizia i provini» e il tasto presente, un'altra volta il tasto
   trovato dall'harness a 8,4 s, a 0,6 s dal limite di 9 s. Con l'harness di prima la prima sarebbe uscita «"Inizia il provino" non trovato».
3. **Il «Timeout 3000ms» del giro 683 era una pagina sparita.** Il messaggio usciva solo quando il ridispaccio falliva, e fallisce
   quando la pagina non c'e' piu': col nuovo messaggio le 4 cadute al clic della corsa a 8 processi dicono tutte
   «Target page, context or browser has been closed». Succede col carico piu' pesante (memoria a 14,1 su 16 GB), insieme a cadute
   identiche in altri punti (montaggio, caricamento). L'evento `crash` di Playwright non e' scattato: che sia la memoria (renderer
   ucciso) **non posso confermarlo**, non ho accesso ai log del sistema; e' la spiegazione piu' probabile, non misurata.

## Cosa cambia (`tests/visual/lib/harness.mjs`)

- `clickByText`: prima del clic il tasto riceve un contatore dei clic; se il clic di Playwright scade, il ridispaccio parte solo
  se il primo clic non e' arrivato. Vale per tutti i 20 file che usano `clickByText`.
- `clickByText`: se il ridispaccio fallisce dopo la scadenza, l'errore dice «clic su «X»: ridispaccio fallito (<causa vera>); il clic
  di Playwright era scaduto: …» invece del solo «Timeout 3000ms».
- `openMatch`: il tasto «Inizia il provino» si cerca per 30 s invece di 9 (`tempoProvino737()`). Non e' una soglia di qualita': se il
  tasto non arriva l'apertura fallisce come prima. Gli altri tempi di openMatch erano gia' 40-120 s.
- Rosso: `CPM_NO_G737=1` = tutto come prima.

## Cosa NON cambia

- Il gioco (`src/`, HTML ricomposto, GAME_VERSION): nessun byte.
- Le pagine che spariscono sotto carico: non le cura questo giro (sono la macchina, non il clic). Ora pero' si vedono per quello che sono.
- Nessuna soglia di altri guardiani.

## Controlli

| controllo | esito |
|---|---|
| `npm run clic-737` (nuovo, ~1 min) | ✅ PASS. Verde: tasto a 12 s trovato, 1 clic; gestore che blocca 6 s eseguito 1 volta; openMatch vero 191 situations, 1 clic. Rosso (`CPM_NO_G737=1`): tasto «non trovato» a 9,1 s, gestore eseguito 2 volte. Due corse verdi |
| `npm run banco-683` | ✅ verde (verde + normale + rosso) |
| `npm run mappa-unica` | ✅ verde (riga nuova per `guardia-737`/`misura-737` → `clic-737`) |
| validate-situations | ✅ 14/14, fingerprint 00001505, 0 failure |

Non girati: la catena completa e la mappa intera. `lib/harness.mjs` non ha una riga nella MAPPA, quindi il trenino fara' il treno completo.

## Cosa resta aperto

- Voce nuova: sotto carico pesante (7-8 processi con tre partite aperte ciascuno) le pagine del banco spariscono («Target page… closed»,
  4-9 aperture su 24) in punti diversi dell'apertura. Da misurare se capita coi carichi veri del treno (18 macchine, una pagina alla volta)
  e, se si', guardare la memoria per pagina.
- Il clic su «Inizia il provino» monta la partita dentro il gestore (pagina occupata fino a 250 s sotto carico, ~1 s da sola): non e' un
  difetto visto dal giocatore su un telefono scarico, ma e' il motivo per cui il clic dei controlli scade sempre. Non tocco il gioco.
