# Rapporto giro 709 — PO-918 «chi chiama l'eroe?»

- **Richiesta (Antonio, 07/12 10:18):** «c'è gente che chiama l'eroe ma non ho idea di chi siano, mai sentiti prima».
- **Ramo:** `sviluppo/giro709-chi-chiama`, da `main` 064481f (7.999.265). `GAME_VERSION`, `main` e `docs/governo` non toccati.
- **Build:** `CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs` → «IDENTICO BYTE PER BYTE».

## Causa (misurata sul codice e sulle funzioni vere della pagina)

Ho censito ogni testo del gioco in cui qualcuno telefona, scrive o manda un vocale all'eroe con un nome proprio.
Tre fonti presentavano **solo il nome**, senza una parola sul ruolo:

| Fonte | Dove | Prima | Chi è davvero |
|---|---|---|---|
| Eventi di vita del procuratore (4: cena, sponsor, «le carriere sono curve», orgoglio) | `src/03` `VITA_EVENTS`, `_vitaAgName` | «📞 Marco Bianchi, di sera: …» in una finestra intitolata «Questa settimana» | il procuratore dell'eroe |
| Telefonata dell'ex compagno | `src/18` `worldTouch` (riquadro «Il mondo fuori», `exMate`) | titolo «Ti chiama Stefano Cattaneo» | un compagno vero della rosa del vecchio club, nella stagione in cui l'eroe c'era (già garantito dal 7.395) |
| Il rivale che parla di te / rompe il silenzio | `src/18` `worldTouch` (`rivalTalk`, `addioRivale`) | «Ivo Kranjcar parla di te» | il rivale di carriera |

Quindi **non sono sconosciuti** (il nome viene sempre da una persona che esiste nella carriera), ma il giocatore
non aveva modo di saperlo: il ruolo non era scritto da nessuna parte. Le altre chiamate già dicevano chi sono
(«Il CT ti chiama», «Il procuratore chiama», «Il presidente ti richiama», «il papà di un bimbo», «il tuo primo
allenatore»); i momenti dello spogliatoio mostrano già «Lo spogliatoio · <ruolo>» sotto il nome, e il commento
del compagno dopo la partita mostra già «(Il mentore)» ecc.

## Cosa cambia

- `chiamante709(nome, ruolo, fine)` in `src/03`: un punto solo che scrive «Nome, ruolo». Il procuratore passa da lì
  in tutti e quattro gli eventi di vita: «🍝 Marco Bianchi, il tuo procuratore, ti porta a cena», «📞 Marco Bianchi,
  il tuo procuratore, di sera: …», «📦 Marco Bianchi, il tuo procuratore: «…»».
- «Il mondo fuori»: «**Ti chiama Stefano Cattaneo, tuo ex compagno**» (il club è già nel testo: «dai tempi del FC …»);
  «**Ivo Kranjcar, il tuo rivale, parla di te**» e «…, il tuo rivale, rompe il silenzio».
- Il registro «🤵 Confronto con Marco Bianchi, il tuo procuratore.»
- Gancio solo-collaudo `__CPM_CAREER.worldTouch709` (il riquadro vero su un eroe qualsiasi).

## Cosa NON cambia

Chi chiama e quando (condizioni, frequenze, nomi): cambiano solo le parole che lo presentano. Nessun campo nuovo nel
salvataggio, nessun bump di `SAVE_VERSION`. Non ho tolto chiamate: tutte vengono da persone che l'eroe ha conosciuto.

## Foto

`docs/sviluppo/foto/giro709/prima-dopo-mondo-fuori.png` (dashboard 412 px, riquadro «Il mondo fuori»; prima = rosso
`__CPM_NO_G709`, dopo = verde). Solo il riquadro: niente nome del giocatore né figurine.

## Guardiano `npm run chiamanti-709` (verde + rosso `__CPM_NO_G709`)

| Braccio | A procuratore | B ex compagno | C rivale |
|---|---|---|---|
| verde | 4 eventi col nome, 0 senza ruolo, 0 punteggiatura rotta | 17 settimane su 32, 0 senza ruolo | 11 settimane, 0 senza ruolo |
| rosso | 4 su 4 senza ruolo | 17 su 17 senza ruolo | 11 su 11 senza ruolo → **cade come deve** |

Copertura obbligatoria (un braccio che non vede i tre casi è rosso). Riga nella MAPPA (`src/03`); `npm run mappa-unica` verde.

## Controlli

- `chiamanti-709`: verde, il rosso cade (sopra).
- `mappa-unica`: verde.
- Giro `node ci-runner.mjs giro chiamanti-709` (guardiano + 17 sentinelle): **18/18 verdi** (chiamanti-709, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97), nessun passo ripetuto

## Cosa resta aperto

- Il «mai sentiti prima» del procuratore dipende anche da quando il procuratore entra in carriera: oggi gli eventi di
  vita escono solo con `p.agent` presente (quindi dopo averlo scelto). Non ho misurato se un giocatore possa averlo
  scelto senza vedere la sua presentazione: **non posso confermarlo**.
- Non ho la foto di Antonio con la chiamata che l'ha colpito: se era un altro chiamante, mandami la schermata.
