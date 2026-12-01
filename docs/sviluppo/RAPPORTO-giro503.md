# Giro 503 — cinque guardiani instabili, riparati alla causa

Ramo: `sviluppo/giro503-instabili`, partito da `main` (3d1c6e2). `main`, `lavoro/**`, `docs/governo` e `GAME_VERSION` non toccati.
Decisione PO 01/12 («Sì, adesso»), regola PO 13/10: un guardiano instabile due volte si ripara.

Fonti dei «prima»: log dei trenini 46418540040, 46511616657, 46576533230 (`gh api …/actions/jobs/<id>/logs`, parti che contengono i
cinque guardiani). Banco di questa sessione: 4 core, 16 GB, swiftshader. «Sotto carico» = tre pagine insieme e CPU della pagina
rallentata 4 volte (nuovo aggancio `CPM_CPU_LENTO=4` di `lib/harness.mjs`, vedi §6).

Esito per guardiano in una riga — dettagli nelle sezioni:

| guardiano | sul runner, prima | causa | dove si ripara |
|---|---|---|---|
| `partita2d-297` | rosso 3/3 corse, entrambi i formati | attesa a tempo fisso (2,2 s di parete) su un effetto che dura 1,6 s + un fotogramma | sonda |
| `ingresso-285` | rosso 1/3 (2,32 u/s, tetto 2,3) | **difetto del gioco**: nel tunnel la posizione stava un fotogramma indietro rispetto al tempo di scena | gioco (src/12) + sonda |
| `ricevente-424` | rosso 1/2 (quota 0,56, minimo 0,6) | lettura misurata in tempo di parete (2,5 s) invece che di scena | sonda |
| `volo-482` | rosso 3/3 corse | campioni non ancora disegnati giudicati come scena; corpi non pronti → scena giocata alla cieca; tetti fissi | sonda + harness |
| `passaggio-476` | rosso 3/3 corse (B, C, D, E) | quattro difetti della sonda (uno nato dal giro 490) + 25 s di parete per minuto sul banco | sonda + lib |

COMPLETARE-CAMPAGNE
