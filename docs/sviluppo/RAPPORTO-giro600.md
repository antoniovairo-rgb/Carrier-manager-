# Rapporto del giro 600 — event-ledger arriva al fischio in tempo (PO-627)

Base: `main` @ 05caafd (7.999.250). Ramo: `sviluppo/giro600-event-ledger`.
Non toccati: il gioco (`src/`, il file ricomposto), `GAME_VERSION`, `docs/governo/**`, `BACKLOG`.
Toccati solo gli strumenti di controllo in `tests/visual`.

## 0. Il lavoro c'era già: giro 436, mai unito

La voce PO-627 era già stata consegnata dal **giro 436** (27/11, ramo `sviluppo/giro436-ledger-veloce`, 19/19 verdi sulla
7.999.218), ma quel ramo **non è mai arrivato su main** (`git merge-base --is-ancestor 6814c62 05caafd` → no). Il BACKLOG lo
segna «CONSEGNATO SUL RAMO — giro 436, attende treno». Questo giro **riprende quel commit** (cherry-pick di `cff0b544b`) sul
main di oggi invece di riscriverlo, e lo rimisura sulla 7.999.250. L'unico conflitto era la riga della MAPPA di `src/15-` in
`ci-runner.mjs` (main è andato avanti): ho tenuto la riga di main e ci ho aggiunto `event-ledger` accanto a `marcatore-325`.
Il rapporto del giro 436 (`RAPPORTO-giro436.md`, misure e profilo CPU) e la sua sonda `misura-436.mjs` entrano con lui.

## 1. Misura prima (main, sonda di prima: 900×900, velocità 1×)

| partita | fischio |
|---|---|
| Ledger1000 | 179 s |
| Ledger1037 | 192 s |
| Ledger1074 | 189 s |

Tre partite valide, uscita 0, 573 s in tutto. **Oggi, su questa macchina, il sintomo «non arriva al fischio in 240 s» non si
riproduce**: il margine però è solo del 20-25 % (179-192 s contro 240). Il giro 436 l'aveva misurato rosso sulla 7.999.218
(44'-46' in 240 s, profilo: 98 % disegno nativo della pagina senza GPU). Non posso confermare quale delle due cose sia cambiata
(gioco più leggero o macchina più veloce); CLAUDE.md ricorda che i runner della CI sono più lenti di una sessione cloud, quindi un
margine del 20 % lì può diventare rosso.

## 2. Cosa cambia (dal giro 436)

`event-ledger-test.mjs`
- partita a **360×360** e a **2×** (`cpm-match-speed`='2', la stessa preferenza del comando in partita e dei controlli del giro
  557); `CPM_VW/CPM_VH/CPM_VEL` riportano al banco di prima;
- **tetto invariato: 240 s** (`CPM_TETTO`);
- **non giudicato = rosso**: tutte le partite devono arrivare al fischio (prima ne bastava una su tre);
- `npm run event-ledger` gira **verde (3 partite) e rosso** (`__CPM_NOEV`, 1 partita) nella stessa esecuzione; stampa il
  secondo del fischio per partita.

`marcatore-325.mjs`: la partita intera si gioca di default (una su quattro) a 360×360 e 2×, tetto invariato 300 s (seconda metà
della voce PO-627).

`ci-runner.mjs`: `event-ledger` entra nella riga della MAPPA di `src/15-` (prima non aveva riga).

**Non cambia:** nessuna soglia, nessun tetto, nessun numero di partite o semi; il gioco.

## 3. Esiti (banco, 7.999.250)

| controllo | esito |
|---|---|
| `npm run event-ledger` verde | ✅ fischio in **107 · 119 · 120 s** (tetto 240), **853 eventi, gol 1·2·4 = tabellone**: gli stessi numeri del banco di prima, quindi è la stessa partita, più veloce del 35-40 % |
| `npm run event-ledger` rosso (`__CPM_NOEV`) | ✅ arriva al fischio in 107 s, 0 eventi, sonda cieca → rosso riconosciuto |
| esecuzione intera verde + rosso | ✅ 471 s |
| prova «non giudicato» (`CPM_TETTO=40000`, 1 partita) | ✅ esce 2: «1 partite su 1 non sono arrivate al fischio entro 40 s» |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |
| `npm run marcatore-325` | ✅ 1167 s · verde 0 discordanze su 8 gol, al fischio 8/8 (intere 2/2) · rosso `__CPM_NO_G325` 8 discordanze su 8, come atteso |

Catena: giro di soli controlli, nessun file di gioco toccato; ho girato i due guardiani interessati e `mappa-unica`, non la catena
completa né le 17 sentinelle (il giro 436 le aveva girate 19/19 sulla 7.999.218).

## 4. Cosa resta aperto

- Il BACKLOG (riga PO-627) va aggiornato dalla madre: il ramo da unire adesso è `sviluppo/giro600-event-ledger`; il ramo del giro
  436 si può cancellare dopo l'unione.
- Restano validi i tre dubbi D1-D3 del giro 436 (schermo piccolo, corpi spenti, rosso con una partita), applicate le consigliate.

Voce nuova: nessuna.
