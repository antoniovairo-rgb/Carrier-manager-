# Giro 868 — PO-1011 «Lo scambio di maglia» (pezzo 1 di 2)

Ramo `sviluppo/giro868-scambio-maglia-1`, base `origin/main` (bd7f6fd). GAME_VERSION e docs/governo non toccati.

## Cosa c'è adesso

1. **La scena 3D dello scambio** (src/12, cerimonia nuova `kind:"maglia"` dentro la vista 3D della partita, nessun caricamento in più).
   Durata 6,4 s: incontro a centrocampo (0-1,3 s) · stretta di mano (1,3-2,7) · scambio, con le divise che passano davvero da un corpo all'altro a 3,2 s (2,7-3,9) · abbraccio (3,9-5,6) · congedo.
   Fascia in basso «SCAMBIO DI MAGLIA · nome · club · la sua maglia va nella tua parete» e tasto **«Salta →»** (lo stesso posto e lo stesso gestore dei festeggiamenti).
2. **Quando scatta** (src/15, `_decidi868` al fischio): gare di coppa, Europa e Nazionale (tutti i loro contesti), oppure contro un club con almeno 12 punti di prestigio in più. Mai se a fine partita non sei in campo (panchina, sostituito, espulso), mai dopo una partita finita simulata, mai nella riserva 2D.
3. **Con chi**: il miglior voto della pagella del motore fra i loro giocatori di movimento (se la pagella manca, la loro punta). Il nome è quello della rosa inventata della partita (`generateTeamRoster`): nessun nome nuovo. La pelle è quella del corpo in campo, che già viene dalla figurina (giro 240).
4. **La parete delle maglie** (src/18, Profilo › Premi e traguardi › «Parete delle maglie»): maglia disegnata coi colori del club, cognome sulla maglia, nome, club, in casa/fuori + risultato + competizione, stagione e settimana. La più recente prima, massimo 60.
5. **Salvataggio**: campo facoltativo `player.maglie868` (nessun bump di SAVE_VERSION, come `ultimoVoto12`); la maglia viaggia nel risultato della partita (`maglia868` in `_buildEndResult`), quindi anche nel sidecar del fischio; il ripasso dal sidecar non la doppia (chiave stagione|settimana|club|nome).

## Scelte notturne (le più sobrie, da confermare)

- **Dopo una festa o una premiazione** lo scambio viene DOPO (prima si festeggia coi tuoi, poi si va dall'avversario); «Salta» sulla festa porta allo scambio, «Salta →» sullo scambio porta alla card di fine gara, che ritrova la cerimonia di prima.
- **Anche dopo una sconfitta** lo scambio c'è (nel calcio vero succede soprattutto lì, contro i più forti). La curva non canta durante lo scambio.
- **«Salta» non toglie la maglia**: finisce comunque in parete.
- **Data** = «Stagione N · sett. W»: il gioco non ha un calendario con giorni e mesi.
- **La parete compare solo quando hai almeno una maglia** (come la bacheca dei trofei). Non ho aggiunto un sesto gruppo al Profilo: `coerenza-235` vuole 4-5 gruppi.
- **Sul banco** (`?cpmtest=1`) la scena esiste solo con `window.__CPM_SI868`: decine di guardiani giocano partite di coppa e misurano le loro cerimonie, e non devono trovarsene una nuova di 6,4 s. Per i giocatori vale sempre.

## Misure (banco, corpi 3D accesi, 412x915)

Guardiano `npm run maglia-868` (riga di src/15 nella MAPPA):
- verde: maglia decisa al fischio «Emanuele Marchetti (Polisportiva Centro) 2-1»; fascia e «Salta →» visibili; alla stretta di mano i due a x ±0,46 (distanza 0,92 u), `stretta868` montata su entrambi; scambio: firme delle maglie DD9D…/E3C1… → E3C1…/DD9D… (6 pezzi scambiati); abbraccio a 0,66 u con `abbraccio577` su entrambi; «Salta →» porta a `ended`; parete con 2 maglie, niente scroll orizzontale a 412. **VERDE**.
- rosso (`__CPM_NO_G868`): nessuna maglia, nessuna scena (fischio → `ended`), nessuna parete. **Il guardiano lo vede.**

Foto in `docs/sviluppo/foto-giro868/` (sequenza-412, mano, scambio, abbraccio, parete; nessun nome del tuo giocatore a schermo).

Altri controlli: `save-compat` 15/15 verde · `test:logic` verde · `audit-copyright` 0 riferimenti · `design-system` verde · `mappa-unica` verde · `check-src` identico · `career-critical` verde.
**Non girati qui** (al trenino, per la regola dei crediti): gate 14/14, `partita-vera`, le cerimonie (`festa-537`, `rigori-296`, `premiazione-*`), `pelle-240`, `esultanze-577`/`637` (le tabelle 577 hanno due voci in più e `_esu577` riconosce anche i nomi «868»: dovrebbero restare uguali, non posso confermarlo senza girarli).

## Cosa resta aperto

- **La stretta di mano non ha la presa**: è una posa fatta a chiavi (come le esultanze del 577), le mani si avvicinano ma non si toccano esattamente (niente IK). Nella foto si legge come stretta, ma da vicino si vede.
- I gesti sono fatti da noi, non clip vere: se ne arriva una dal pacchetto (stretta di mano/abbraccio) andrebbe montata al posto delle chiavi.
- Gli altri 20 restano fermi dove erano al fischio (chi stava nel cerchio esce a 5,2 u): nessuna coreografia di squadra intorno.
- Sul telefono la scena si fa a tempo vero (6,6 s di timer): da collaudare dal vivo.
- **Pezzo 2 (voce nuova)**: «da campione sono i giovani a chiederti la tua maglia».
