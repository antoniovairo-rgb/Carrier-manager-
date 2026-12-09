# Rapporto giro 903 · PO-454 — meno finestre prima del calcio d'inizio

Decisione tua (questionario del giro 195, G195-14): «dalla seconda partita ricorda il modo scelto, un tasto solo con ‹cambia›
(da 5-6 a 3-4 tocchi); premio/rischio (PO-259) e pre-partita (PO-217) restano raggiungibili».
Ramo `sviluppo/giro903-meno-finestre` da `origin/main` (6bc514d). GAME_VERSION non toccata.

## Misura prima (main, sonda `modo-903`, telefono 412x915)

Tocchi dalla Home («⚽ Gioca») al calcio d'inizio (fase `playing`), carriera da professionista, titolare, giornata di campionato.
Conto pessimo: si preme anche «Salta ingresso» (chi aspetta l'ingresso, ~17 s sul banco, ne fa uno in meno).

| Strada | Tocchi | Passi |
|---|---|---|
| Partita intera | **5** | Gioca (Home) → «Gioca la partita» (finestra) → «Gioca la partita» (pre-partita) → «Ingresso in campo» → «Salta ingresso» |
| Solo salienti | **5** | Gioca → «Gioca la partita» → «Gioca solo i momenti salienti» → «Ingresso in campo» → «Salta ingresso» |
| Salta formazioni e ingresso | **3** | Gioca → «Gioca la partita» → «Salta formazioni e ingresso» |

Il difetto c'era: ogni partita ripassava dalla pre-partita anche se sceglievi sempre la stessa strada.

## Cosa cambia

- **Salvataggio:** campo nuovo `player.modoPartita903` (`"intera"` · `"salta"` · `"solo"` · `null`). Migrazione additiva e
  idempotente in `migratePlayer` (src/17): campo assente o non valido → `null`. Nessun bump di SAVE_VERSION (save-compat 15/15 verde).
- **Pre-partita (src/15, `LiveMatch`):** ogni scelta dei suoi tre tasti si ricorda (`onModo903`). La condizione e l'azione di «solo
  salienti» stanno ora in un punto solo (`_solo903`/`_soloVia903`), usate dal tasto e dal modo ricordato.
- **Finestra della settimana (src/18):** se c'è un modo ricordato, al posto di «Gioca la partita» c'è **un tasto solo** col modo
  («Gioca la partita intera» / «Gioca senza formazioni e ingresso» / «Gioca solo i momenti salienti», sotto «Come l'ultima volta»)
  e accanto **«Cambia»**, che apre la pre-partita di sempre (modi, «Analisi dell'avversario» = PO-217, formazioni). Quello che scegli
  lì diventa il nuovo modo ricordato. «Simula» e «Non ora» restano.
- Col tasto ricordato la pre-partita non si mostra: `LiveMatch` applica il modo con gli **stessi gestori** dei tasti della
  pre-partita (formazioni · salta · solo). Se il modo non vale per quella gara (salienti non ammessi) la pre-partita resta come prima.

## Misura dopo

| Strada | Prima | Dopo (dalla 2ª partita) |
|---|---|---|
| Partita intera | 5 | **4** (3 se aspetti l'ingresso) |
| Solo salienti | 5 | **4** (3 se aspetti l'ingresso) |
| Senza formazioni e ingresso | 3 | **2** |

Formazioni e ingresso restano nelle strade intera e salienti (decisione 17/11 «Vedere sempre l'ingresso», giro 246).
Foto prima/dopo della finestra a 412x915: `docs/sviluppo/giro903/prima-dopo-finestra.jpg`; pre-partita aperta da «Cambia»:
`docs/sviluppo/giro903/dopo-cambia-prepartita.png`.

## Guardiano `npm run modo-903` (rosso `__CPM_NO_G903`)

Verde (due carriere, pagina ricaricata fra una partita e l'altra, così il modo si legge dal salvataggio):
M migrazione `null` · A1 prima partita 5 tocchi, salvato «intera» · A2 seconda: tasto ricordato + Cambia, niente pre-partita,
**4 tocchi**, partita intera vera · A3 «Cambia» apre la pre-partita con Analisi e le due strade, scelgo «salta» → salvato ·
A4 terza: **2 tocchi** · B1/B2 salienti: 5 → **4 tocchi**, la partita è davvero a soli salienti (ciclo veloce attivo) · 0 errori di pagina.
Rosso: nessun tasto ricordato, 5 → 5 tocchi → **bocciato come atteso**. Riga nella MAPPA (src/15 e src/1[178]); `mappa-unica` verde.

## Controlli

- `check-src` IDENTICO dopo `build-src` · `test:logic` 51/51 · `save-compat` 15/15 · `typing-shortcuts` verde · `modo-903` verde+rosso.
- Catena completa (validate-situations con live-smoke, partita-vera, replay, career-critical, sentinelle): al trenino su GitHub
  Actions sul ramo — esito nella risposta del giro (non lo dichiaro qui prima di averlo letto).

## Cosa NON cambia

- La prima partita (e ogni carriera senza memoria) passa dalla pre-partita come oggi.
- La Nazionale (amichevole, Coppa delle Nazioni, Europeo/Mondiale) non usa il modo ricordato: ha il suo percorso corto (giro 707).
- Premio/rischio (PO-259) sono schede DENTRO la partita: il percorso dopo il calcio d'inizio è identico (stessi gestori). Non ho
  misurato una scheda PO-259 in una partita ricordata: non posso confermarlo con un numero, solo per costruzione.
- Tastiera da PC (Spazio/Invio sulla finestra) apre la pre-partita come prima, non il tasto ricordato.

## Aperto

- Voce nuova: Spazio/Invio da PC sulla finestra della settimana potrebbe premere il tasto ricordato invece di aprire la pre-partita.
- Voce nuova: la Nazionale potrebbe ricordare anche lei il modo (oggi esclusa per prudenza).
