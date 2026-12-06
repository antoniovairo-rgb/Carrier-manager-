# Rapporto giro 694 — PO-894 · ingresso-294 rosso su main

Ramo `sviluppo/giro694-ingresso-294`, da main 5b8061b8. Toccati solo la sonda `tests/visual/ingresso-294.mjs` e la MAPPA di `tests/visual/ci-runner.mjs`. **Il gioco non cambia** (nessun file di `src/`, nessun GAME_VERSION).

## Causa misurata: tutti e due i rossi erano della sonda

### Braccio B (icona «muto»)
- Su main: `B verde: l'icona nell'ingresso non dice «muto» (null)` e `in partita lo stato non e' lo stesso {"icona":null}`.
- Misura: il pannello funziona (AudioMgr `mute` false→true, `cpm-audio` true). Il tasto della barra (giro 475, `_tAudio475` in src/15) da allora è un **disegno svg**: il testo del tasto è vuoto e lo stato lo dicono `aria-pressed` e `aria-label` («Audio della partita spento…»). La sonda cercava ancora l'emoji `🔇` nel testo.
- Dopo il «Silenzia tutto» il tasto dice `aria-pressed="true"` sia nell'ingresso sia in partita: lo stato audio è lo stesso. Nessun difetto del gioco.

### Braccio C (partita dopo il rientro)
- Su main: 1-2 rossi su 3. L'unica differenza fra le due partite, su 39 eventi, era un campo: evento 14 (cronaca, 6', «fallo») `npd: 1.8 ≠ 0.8`. Testo, minuto, decisione, pallone, punteggio e numero di highlight identici.
- `npd` è **strumentazione** (7.624): distanza del giocatore più vicino al pallone letta da `matchPlayersRef`, che si aggiorna con un effetto React DOPO il disegno → dipende dal tempo della pagina. È la stessa divergenza delle posizioni già annotata il 22/09 (`__CPM_WHO959`: «le posizioni divergono mentre sorteggi e cronaca restano uguali»).
- Prova che non c'entra il rientro: due partite aperte **senza** Indietro, 4 giri → 1 su 4 con la stessa differenza (`npd 1.8≠0.8` al 6'), 3 su 4 identiche.

## Cosa cambia (solo sonda)
- B: «muto» = emoji `🔇` **oppure** `aria-pressed="true"`; nuovo controllo: PRIMA di silenziare l'icona deve dire «acceso» (la lettura ha il suo rosso nello stesso giro).
- C: il confronto della cronaca esclude i campi testimone dichiarati (`CAMPI_TESTIMONE_694 = ['npd']`) e li conta a parte (`testimoniDiversi`, informativo). Il messaggio di differenza ora dice evento, minuto e campi diversi (prima tagliava a 160 caratteri e la differenza non si vedeva).
- Nuovo braccio rosso C (`__CPM_NO_G694`): la pagina del rientro gioca col nome dell'eroe cambiato (il seme di partita nasce anche dal nome) → il confronto DEVE vedere un'altra partita. Misurato: 65 eventi contro 39, `identica:false` → rosso visto. Prima prova scartata: `__CPM_NO489` oggi non cambia la cronaca fino al primo highlight (partita rimasta identica).
- MAPPA: `ingresso-294` nella riga `src/15-` (era senza riga). `npm run mappa-unica` verde.

## Cosa NON cambia
- Nessun file del gioco. `npd` resta com'è (strumento di altri guardiani).
- Bracci A (pallone) invariati.

## Esiti
- `CPM_SOLO=B`: verde (iconaPrima «acceso», icona «muto» in ingresso e partita, cerimonia col tasto), rosso visto.
- `CPM_SOLO=C`: verde, rosso294 e rosso694 visti.
- Guardiano intero (`npm run ingresso-294`, A+B+C con tutti i rossi) **3 verdi su 3** di fila, ~370 s l'uno. `npd` diverso in 2 giri su 3 (2 e 1 eventi): con la sonda vecchia sarebbero stati 2 rossi su 3, come su main.
- `npm run mappa-unica`: verde.
- Catena: tocca solo una sonda e la MAPPA (nessun src/), quindi niente gate/catena del gioco.

## Aperto
- Voce nuova: `npd` (e in generale i campi della cronaca letti da `matchPlayersRef`) non è riproducibile fra due pagine: se un guardiano lo usa come numero esatto avrà rossi a caso. Si potrebbe leggere le posizioni dallo stato aggiornato nel tick invece che dall'effetto dopo il disegno. Non posso confermare se altri guardiani lo confrontano esattamente.
- DURATE-GUARDIANI.json (docs/governo) non ha la durata di ingresso-294: misurata qui ~370 s, la scrive il treno.
