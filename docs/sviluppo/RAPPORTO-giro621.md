# Rapporto giro 621 · PO-795 — il mercato invernale in cima alla Home

Voce nuova: «Mercato invernale aperto — Vai dal procuratore» deve stare in primo piano, in cima alla Home, quando compare (Antonio, 5/12 08:23, foto dal telefono: «Deve essere in primo piano quando compare»).

## Causa misurata (main 7.999.253, banco 412x915)
Il riquadro (src/18, blocco «[7.12.0] DEADLINE DAY», settimane 19 e 23, giocatore pro sotto contratto) era disegnato dopo il tasto principale, il riepilogo di stagione, la scheda giocatore e i riquadri Fiducia/Popolarità: a W19 iniziava a y 709 (scheda a 415), a W23 a y 1032, sotto la piega (915). Al PC 1366x768: 615 e 919.

## Cosa cambia
- Il riquadro è ora una funzione (`_merc621`) disegnata in cima alla Home, dopo la presentazione al club nuovo (giro 484) e il blocco «Svincolato / Da decidere» (giro 335), sopra il tasto «Vivi la settimana».
- Misurato dopo: telefono W19 e W23 a y 122; PC a y 129. Sopra tasto principale, scheda giocatore, Fiducia/Popolarità.
- Il tasto principale perde il margine in alto quando il mercato gli sta sopra (stessa regola di `_cimaN335`).
- Rosso `__CPM_NO_G621`: il riquadro torna dov'era.

## Cosa NON cambia
Testo, colori, condizione di comparsa (W19/W23, pro, non svincolato) e tasto «Vai dal procuratore» (va ancora alla scheda Agente). Non toccato il riquadro «Finestra Mercato» (Sprint 106, settimane 1-5 e 19-23, piccolo, più in basso): il mercato estivo non ha il riquadro della foto, quindi non c'era niente da spostare con lo stesso criterio. Se Antonio vuole anche quello in cima, è una voce a parte. Nessun GAME_VERSION, nessun docs/governo.

## Controlli (catena grafica)
- `npm run mercato-621` (nuovo, riga nella MAPPA src/18): verde 6/6 (telefono e PC, W19 e W23, fuori finestra W30 assente), rosso `__CPM_NO_G621` bocciato 4/4. Zero errori di pagina.
- `home-484` verde (la presentazione resta prima). `mappa-unica` verde.
- `griglia-mobile` uscita 0 (14 schermate x 5 larghezze) · `design-system` OK · `career-critical` PASS · `test:logic` fail 0 · `save-compat` 15/15.
- `check-src` ok dopo `build-src`.

## Foto
`docs/collaudo-po/621-prima-dopo-telefono-w19.jpg` (412 px, prima a sinistra) e le singole `621-{prima,dopo}-{telefono,pc}-w{19,23}.png`. Giocatore del banco inventato.

## Aperto
Non verificato sul telefono vero di Antonio: solo banco.
