# Giro 774 (PO-1028) — riparare il controllo `agent-lifecycle`

Modello: Sonnet 5.5 (giro sui controlli, scelta di Antonio per risparmiare crediti). Partenza: punta di `sviluppo/giro772-procuratore-scadenza` (40f21a0d).

## Causa misurata: il difetto è nella SONDA, non nel gioco
Sulla base il guardiano dava 6 problemi (ingaggio non trovato, né confronto né iniziativa in due stagioni). Dump dello schermo dopo il clic:
1. **Il clic andava sul bottone sbagliato.** `/Ingaggia/i` agganciava il primo bottone con quel testo («🥗 Lo assumo… ingaggia…», offerta del nutrizionista), non «Ingaggia · 4000€» del procuratore.
2. **La scena del procuratore sta dietro la fila delle finestre** (`_fila23`): finché c'è un «Impulso della settimana» aperto (a volte due di fila) o la «Verifica trimestrale», la scena d'ingaggio e il confronto non compaiono. Comportamento voluto del gioco; la sonda non congedava mai le altre finestre.
3. **Attese a tempo fisso** (500/400 ms) dove la scena arriva dopo ~1 s: la sonda guardava prima.
4. Congedare «tutte» le finestre chiudeva anche il confronto del procuratore (rispondeva da solo con l'ultimo bottone): le scene del procuratore sono ora escluse dal congedo.

Nel gioco: ingaggio, confronto (S2W22) e iniziativa (S2W4, «contratto», dal giro 772) funzionano. Nessuna modifica a src/.

## Cosa cambia
- `tests/visual/agent-lifecycle-test.mjs`: tasto «Ingaggia ·» esatto; `congedaImpulsi` (strato fisso a tutto schermo con bottoni, escluse le scene del procuratore, risposta «rimanda» se c'è); si attende l'evento («Il primo incontro», «Firma», «Dimmi sinceramente»), non un tempo; ritentativo dell'ingaggio.
- Braccio rosso `CPM_NO_G774=1` (sonda di prima, 40 giri): esce 1 con gli stessi 6 problemi di partenza.
- `tests/visual/ci-runner.mjs`: `agent-lifecycle` nella riga src/0[0-8]- (procuratore) e riga per il suo file. Non è più fuori dalla MAPPA.

## Esiti
- `npm run agent-lifecycle`: verde 5 giri su 5 (reminder S2W3 · ingaggio S2W3 · iniziativa S2W4 · confronto S2W22, 0 pageerror).
- `CPM_NO_G774=1`: rosso, 6 problemi.
- `npm run mappa-unica`: verde (e rosso atteso con la mappa vecchia).
- NON girati qui: catena completa e `test:logic` (nessun file di gioco toccato); la mappa intera/trenino la gira GitHub Actions al push.

## Cosa NON cambia
Gioco, GAME_VERSION, docs/governo, altri guardiani, soglie.

## Resta aperto
- Voce nuova: la finestra «Verifica trimestrale» e gli impulsi si impilano davanti alle scene del procuratore (l'ingaggio può aspettare diverse settimane di gioco se il giocatore non le chiude): non è un difetto misurato come tale, ma il PO può valutare se il reminder dovrebbe passare avanti. Non posso confermare che sia un problema per il giocatore.
