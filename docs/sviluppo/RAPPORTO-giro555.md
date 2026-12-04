# Rapporto giro 555 · PO-750 — il banco gira senza service worker

Ramo `sviluppo/giro555-banco-sw` da main `a067ee9` (7.999.242). GAME_VERSION non toccata.

## Causa misurata
Il gioco registra `sw.js` al «load» (src/00-head.html, giro 120). Nello stesso contesto di Playwright, dalla seconda apertura in poi
il service worker serve le richieste ai CDN fuori dalle rotte di `installCdnRoutes`: in sessione cloud la pagina resta senza React/Three.
Misura su main, sessione cloud del 04/12, con il blocco spento (`CPM_NO_G555=1`):
- `prossima-456`: `TimeoutError` al secondo caricamento (riga 121), 1 min 49 s;
- `collaudo-471`: `page.waitForFunction: Timeout 60000ms exceeded`;
- `home-colori-106`: `page.waitForFunction: Timeout 90000ms exceeded`.

## Cosa cambia
- `tests/visual/lib/harness.mjs`, **un punto solo**: `launchBrowser` avvolge `br.newContext` e fa nascere ogni contesto con
  `serviceWorkers:'block'`, salvo chi passa `serviceWorkers` da sé. Copre anche `br.newPage` (in Playwright 1.65 chiama `this.newContext`,
  verificato nel sorgente). Il blocco sta prima dell'avvolgimento di `CPM_CPU_LENTO` (giro 503) e dopo le opzioni di `privacy-542`
  (giro 542, lancio invariato): nessun conflitto. Rosso: `CPM_NO_G555=1` (o `__CPM_NO_G555=1`).
- Controlli che giudicano proprio il service worker, dichiarati e lasciati con `serviceWorkers:'allow'`: `sw-cache-120.mjs` (guardiano),
  `misura-430.mjs` (sonda).
- Guardiano nuovo `npm run banco-sw-555` (riga propria nella MAPPA di `ci-runner.mjs`): A statico (blocco nel corpo di launchBrowser,
  `allow` nei due controlli del service worker) · B dinamico (contesto senza opzione: 0 registrazioni dopo il «load» e ricarica;
  contesto con `allow`: il gioco registra `sw.js`).

## Cosa NON cambia
Il gioco, `sw.js`, la registrazione, il sito. I 143 file che già dichiaravano `serviceWorkers:'block'` restano come sono (ora ridondanti, innocui).
Non coperti dal blocco (non passano da `launchBrowser`, lanciano `chromium.launch` da sé): `clip-180-foto`, `memoria-275`, `proposte-242-foto`,
`prova-area-213`, `provino-schermate`, `run-3d-validation`, `run-force-all`, `run-golden`. Lasciati fuori ambito.

## Censimento (main a067ee9)
Guardiani/sonde che usano il browser, NON dichiaravano `serviceWorkers` e caricano la pagina più di una volta: 44; di questi 14 fanno `page.reload`
(audio-avvio-427, grafica-v2, home-colori-106, lineetta-181, nomi-182, nomi-salvati-190, pc-289, primo-avvio-401, prossima-456, provini-201,
salto-323, scelte-201, sonda-cal-258, spogliatoio-182). Tutti ora ricevono il blocco da `launchBrowser`.

## Esiti (sessione cloud, 04/12)
| Controllo | Esito |
|---|---|
| `banco-sw-555` verde | VERDE 5/5 · registrazioni 0 · ricarica 295 ms |
| `banco-sw-555` rosso (`CPM_NO_G555=1`) | ROSSO riprodotto: A1 e B1 rossi (registrazioni 1) |
| `prossima-456` (verde + rosso) | VERDE 298 squadre, 7 card · rosso atteso ok (A 270 squadre, B 7/7) |
| `collaudo-471` | 10/10 giudizi verdi (senza blocco: Timeout 60 s) |
| `sw-cache-120` (verde + rosso, con `allow`) | verde ✅ · rosso ✅ |
| `primo-avvio-401` | verde |
| `home-colori-106` | verde e rosso D ok, **rosso B NON riprodotto** («cade su nessuno», uscita 1). Senza blocco il controllo non arrivava nemmeno a giudicare (Timeout 90 s): il difetto del braccio rosso B esisteva già ed era nascosto. Non riparato in questo giro. |
| `mappa-unica` | verde col verde, rosso con la mappa vecchia |

Nota onesta: nel braccio rosso di `banco-sw-555` la ricarica singola NON va in Timeout (314 ms): il rosso si vede dalle registrazioni del
service worker, non dal tempo. Il Timeout compare nei guardiani che ricaricano dopo che il service worker controlla la pagina (misurati sopra).

## Resta aperto
- `home-colori-106` braccio rosso B cieco (nuova voce da mettere nel backlog).
- Tocca `lib/`: il trenino diventa treno completo. La catena completa non è stata girata in questo giro.
