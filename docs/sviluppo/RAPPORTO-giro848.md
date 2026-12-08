# Rapporto giro 848 · PO-914 — annunciare e festeggiare le convocazioni in Nazionale

Richiesta di Antonio (07/12): «le convocazioni in nazionale devono essere annunciate e festeggiate prima della partita, in particolare
la prima o la convocazione per un campionato europeo / mondiale».

## Cosa c'era su main (misurato giocando)
- Prima chiamata (amichevole, 0 presenze): solo un avviso in alto «🌟 Prima convocazione in Nazionale» (giro 707 aveva tolto la schermata).
- Prima gara della fase finale di un Mondiale/Europeo: nessun annuncio, la partita partiva e basta.
- Coppa delle Nazioni e amichevoli normali: nessun annuncio.
(Braccio rosso del guardiano `__CPM_NO_G848`: schermate `dashboard → match` e `nazionale → match`, nessuna festa.)

## Cosa cambia
- **Festa grande** prima della partita, una volta sola: la **prima chiamata** in Nazionale e la **prima gara della fase finale** di ogni
  Europeo/Mondiale (una volta per edizione). È la festa di fine partita (`FestaFine942`, coriandoli + scheda + figurina) con titolo
  «Prima convocazione in Nazionale» / «Convocato per il Mondiale», bandiera e nazione, avversario e competizione, numero di presenza e
  gol in Nazionale. Si chiude da sola in ~3,5 s, o con un tocco (chiusa 131 ms dopo il tocco). Poi si entra in campo.
- **Annuncio normale** (solo avviso in alto, **nessun tocco in più**, rispetta PO-916): inizio di un'amichevole, prima gara della Coppa
  delle Nazioni o delle qualificazioni, e un torneo già festeggiato. Le gare successive dello stesso torneo non si annunciano.
- Punto unico: `_inCampo848` (src/18) è l'ultimo passo prima del campo per le tre porte della Nazionale (amichevole, Coppa delle
  Nazioni, Europeo/Mondiale); le scelte stanno nella funzione pura `convocazione848` (src/17). Mai sulla ripresa dopo il background.
- Salvataggi: un solo campo nuovo, `convocazioni848 = {prima, tornei[]}` (al massimo 12 edizioni). Se manca vale «niente festeggiato»:
  nessuna migrazione, nessun bump SAVE. Un salvataggio vecchio con presenze > 0 non rivede la «prima».

## Scelte prese di notte (le più sobrie)
- Festa solo per prima chiamata ed Europeo/Mondiale (fase finale, non le qualificazioni); tutto il resto solo un avviso, così non si
  aggiungono schermate alla Nazionale (PO-916).
- Festa nella grafica 2D della festa di fine partita, non in 3D: costa niente e si vede subito.
- Se la partita si **simula**, nessuna festa (la richiesta dice «prima della partita»): la festa resta disponibile alla prossima gara giocata.

## Cosa NON cambia
Logica di convocazione, presenze, premi, calendario, partita. La schermata di convocazione del giro 235 resta solo nel rosso del 707.

## Controlli
- `npm run festa-848` (nuovo, riga nella MAPPA accanto a avvio-707): **VERDE PASSA** 6/6 (prima chiamata, saltata col tocco,
  Mondiale, Mondiale già festeggiato, Coppa delle Nazioni, amichevole normale); **ROSSO CADE** 2/2 con `__CPM_NO_G848`.
- `avvio-707`: verde (3 tocchi come il club) e rosso cade.
- `save-compat` 15/15 · `test:logic` verde · `design-system` verde · `career-critical` verde (323 s) · `mappa-unica` verde.
- Non girati qui (al trenino): gate 14/14, `partita-vera`, catena completa. Il gate forza le situazioni e non passa da questa schermata.

## Foto (412 px)
`docs/sviluppo/giro848/848-prima-412.png`, `docs/sviluppo/giro848/848-mondiale-412.png` (nessun nome del giocatore a schermo).

## Resta aperto
- Coppa delle Nazioni: solo avviso. Se Antonio la vuole festeggiata (es. la finale), è una riga in `convocazione848`.
