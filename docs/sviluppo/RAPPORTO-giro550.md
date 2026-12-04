# Rapporto giro 550 — PO-673 «C'è il rischio che si perda la presentazione alla nuova squadra. Troppo nascosta»

**Base:** `main` a 7.999.241 (00627c1). **Ramo:** `sviluppo/giro550-presentazione-home`. GAME_VERSION, `src/`, `docs/governo` non toccati.

## Esito in una riga

**Su main il difetto non si riproduce più**: la card della presentazione è già la prima cosa della Home sotto la testata, dal
giro 484 (PO-711, rilasciato in 7.999.221). Non ho riportato il codice del giro 407 e non ho cambiato il gioco: lascio solo
un guardiano che copre i casi che `home-484` non vedeva.

## Misura su main (prima di toccare)

Sonda `tests/visual/misura-550.mjs` (la `misura-407` del giro 407 riportata), salvataggio di prova `fixtures/save-190-s12-ovr93.json`
con `presentedClub` azzerato (appena firmato con FC Merseyside, non in prestito). Posizioni in px dall'alto, scorrimento a zero.

| Vista | Settimana | Card | Tasto «Vai in sala stampa» | «Da decidere» | Tasto principale | Scheda giocatore | Nella vista? |
|---|---|---|---|---|---|---|---|
| 412×915 | W3 (senza partita) | 122–297 | 243–288 | — | 305–375 | 994 | **sì** |
| 412×915 | W38 (con partita) | 122–297 | 243–288 | 305–492 | 1091–1163 | 1486 | **sì** |
| 1280×900 | W3 | 129–295 | 241–286 | — | 302–372 | 927 | **sì** |
| 1280×900 | W38 | 129–295 | 241–286 | 302–469 | 1018–1076 | 1379 | **sì** |

Unica cosa sopra la card: la testata (`testata-v2`, `testata-nome106`). Al giro 407, sulla base di allora, la stessa card stava a
1097–1595 px (mai nella vista). Foto del telefono: `docs/collaudo-po/550-main-412x915-w38.png` e `-w3.png` (nome sulla maglia coperto).

## Cosa del giro 407 NON è su main, e perché non l'ho riportato

Il giro 407 (ramo `sviluppo/giro407-presentazione`, 85d0145) faceva due cose:

1. **card in cima** → già su main con il giro 484 (`_pres484`, `data-cpm="presentazione484"`, sopra «Da decidere»). Riportarla
   avrebbe creato una seconda card / una seconda funzione: non serve.
2. **tasto principale «🎙️ Vai in sala stampa»** che apre la sala stampa prima di «Vivi la settimana». Questo NON è su main. Non
   l'ho riportato perché:
   - la presentazione già non si può perdere: la card resta in cima finché non è fatta, «Gioca» apre prima la sala stampa
     (PO-214, 7.999.135) e anche «Simula» (giro 522, `simula522`);
   - cambierebbe il flusso della carriera (tasto principale), cioè una scelta di prodotto che il PO non ha preso: il rapporto 407
     la proponeva come opzione 1 di 4, senza decisione.

Se il PO vuole anche il tasto principale «Vai in sala stampa», il codice è pronto nel commit 6f52cd3 (funzioni `_pres407` e
l'etichetta in `getContinuaState`): va adattato a `_pres484` e alla catena completa (tocca carriera).

## Guardiano

`npm run presentazione-550` (riga `src/18-` della MAPPA, accanto a `home-484`). Casi: 412×915 W3 e W38, 1280×900 W38, contratto
firmato (non prestito: quello lo giudica `home-484`, a 412×915 e 1366×768).

- **Verde:** card e suo tasto dentro la vista senza scorrere; «Da decidere», tasto principale, prossima partita e scheda giocatore
  tutti sotto la card; al telefono il tocco sul tasto della card apre la sala stampa della presentazione (3 risposte, «Sono qui per
  vincere qualcosa»); zero errori di pagina. «Non giudicato» = rosso.
- **Rosso:** `window.__CPM_NO_G484` (l'interruttore che esiste già: il giro 550 non aggiunge codice di gioco, quindi non ha un
  `__CPM_NO_G550` proprio). Deve essere bocciato: card fuori vista e sotto la scheda giocatore.
- Esito: **verde, e il rosso si vede** — rosso misurato: card a 1097 (W3) e 1597 (W38) px al telefono, 1414 al PC.

## Controlli eseguiti (catena grafica + career-critical)

| Controllo | Esito |
|---|---|
| presentazione-550 | ✅ verde + rosso bocciato |
| mappa-unica | ✅ verde col verde, rosso con la mappa vecchia |
| test:logic | ✅ |
| save-compat | ✅ 12 pass · 0 fail |
| design-system | ✅ |
| griglia-mobile | ✅ 14 schermate × 5 larghezze |
| career-critical | ✅ |

Non girati: il resto della riga `src/18-` della MAPPA (lo gira il trenino; il gioco non cambia, quindi non ne aspetto effetti).

## File toccati

- `tests/visual/presentazione-550.mjs` (guardiano), `tests/visual/misura-550.mjs` (sonda), `tests/visual/package.json` (script),
  `tests/visual/ci-runner.mjs` (riga della MAPPA `src/18-`).
- `docs/collaudo-po/550-main-412x915-w3.png`, `550-main-412x915-w38.png`, questo rapporto.

## Resta aperto per il PO

- Il backlog dice di PO-673 «CONSEGNATO giro 407 · attende treno»: va chiuso come **fatto dal giro 484 (7.999.221)**; il ramo 407
  non va unito (la card sarebbe doppia).
- Decisione facoltativa: volere anche il tasto principale «Vai in sala stampa» (opzione 1 del giro 407). Non posso confermare che
  serva: con la misura di oggi la presentazione è già il primo passo visibile.
