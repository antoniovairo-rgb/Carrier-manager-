# Giro 768 (PO-967): la Nazionale giocata dal vivo, in estate e nelle soste

**Esito:** nessun difetto trovato. Il percorso giocato regge. Ho lasciato un guardiano, `npm run nazionale-giocata-768` (rosso: `npm run nazionale-giocata-768:rosso`).

## Lacuna
I bracci del giro 723 (`estate-723`) usano `__CPM_SIM_NAT=1`, cioè `simulateEuroMondialeMatch`. La partita vera (`LiveMatch`, contesto `euroMondiale_*`) non era mai stata percorsa su quel calendario.

## Cosa fa la prova
Carriera sintetica del 723 (Mondiale alla stagione 4, da W.8). La carriera avanza con le gare di torneo simulate finché non arriva la gara scelta. A quel punto la gara si entra davvero (`apriNaz55`), si gioca in autoplay fino al fischio (`ended`), si esce dalla rassegna cliccando i pulsanti come il giocatore, poi si controlla lo stato. Alla fine la stagione si chiude con la simulazione.
- **G, girone alla W.39 (estate):** passo del banco `blocked:euroMondiale`; 90' giocati; la Home torna; `groupMatchIdx` 0→1; la gara registrata ha avversario atteso e punteggio uguale al tabellone (`__CPM_SCORE`, misurato 2-0); la settimana resta 39; nessuna gara di club né giocata né presente in W.39; stagione chiusa, torneo chiuso.
- **Q, qualificazione nella sosta W.9:** `qualMatchIdx` 0→1; punti coerenti con il tabellone (4-0 → 3 punti); settimana 9 invariata; nessuna gara di club in sosta; stagione chiusa.
- Nota di misura: il girone nasce già alla W.35 (dopo l'ultima qualificazione) ma si gioca dalla W.39. La prima stesura del braccio G lo prendeva alla W.35: era un errore della sonda, non del gioco.

## Esiti
- Verde: G e Q ok, 0 errori di pagina (1 giro completo, ~4 min).
- Rosso (`__CPM_NO_G723`, calendario di prima): G e Q cadono. La gara capita alla W.21, con una gara di club nella stessa settimana (`clubW`=1), e il guardiano esce 0 perché vede la caduta.
- `npm run mappa-unica`: verde. Riga aggiunta alla MAPPA del gruppo `src/18-|src/16-|src/10-`, accanto a `estate-723`.
- Catena: la prova tocca solo `tests/visual` (nessun codice di gioco). Non ho girato la catena completa; la lascio al trenino su GitHub Actions, come da mandato.

## Cosa NON cambia
Codice di gioco, `GAME_VERSION`, `docs/governo`. Non ho modificato soglie di altri guardiani.

## Cosa resta aperto
- Giocati dal vivo: girone e qualificazione. Mancano la fase a eliminazione diretta (K.O.) e la Coppa delle Nazioni giocata: stessa strada, non provata. Non posso confermare che reggano.
- Il banco gioca in autoplay: non esercita le scelte manuali del giocatore dentro la gara.

Voce nuova: prova della Nazionale giocata dal vivo nei K.O. dell'Europeo/Mondiale e nella Coppa delle Nazioni (stessa traccia del giro 768).
