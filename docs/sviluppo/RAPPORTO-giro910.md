# RAPPORTO giro 910 — «Resto in Primavera fino a giugno» (PO-625)

**Ramo** `sviluppo/giro910-resto-primavera` · **base** `origin/main` 6bc514d · `GAME_VERSION` non toccata · `SAVE_VERSION`
invariato, **nessun campo salvato nuovo**.

Fonti: riga PO-625 del BACKLOG (decisione PO 22/11 18:55 «Va bene così», dubbio 4 del giro 323) · progetto
`docs/progetto/PRIMAVERA-153.md` §6.2 (ramo `progetto/giro153-primavera`): «Se resta: morale −2 (dispiacere breve), fiducia del
mister della Primavera +4, la corsa continua (le chiamate restano possibili), e a giugno l'offerta del club madre è garantita se
IP resta ≥ 75».

## 1. Misura PRIMA (main 6bc514d)

Guardiano `resto-910` col rosso `__CPM_NO_G910` (= codice di main), stagione di Primavera alla W19 con un esordio, Indice 96:

- Il no alla **promozione nel proprio club madre** passava dalla reazione di sempre (`refuseEcho`) e apriva la scena
  **«Attestato di fedeltà — Hai detto no al FC Rossoneri … Hai scelto FC Rossoneri Primavera»**: morale +4, fiducia +8,
  popolarità +7 (foto a sinistra in `giro910-prima-dopo.jpg`). Dire no alla prima squadra del tuo stesso club veniva premiato come
  fedeltà al club.
- Il no all'ultima offerta (l'esterna) non dava nessun effetto proprio: il tasto diceva «Rifiuta».
- A giugno nessuna garanzia: un OVR 62 con Indice 88 rimasto a gennaio riceveva «Aggregato alla rosa (prestito interno)»
  (la soglia di sempre è OVR ≥ 64 e rendimento ≥ 3,5).

## 2. Cosa cambia

| Dove | Cosa |
|---|---|
| `src/08` (accanto a `saltoGennaio323`) | `RESTO910` {morale −2, fiducia +4, Indice 75}; `restoPrimavera910(p)`: «è rimasto» si **legge** da `salto323` (stagione corrente, non accettato, almeno un rifiuto, nessuna offerta aperta né in coda). `giugnoGarantito910(p)` = rimasto **e** Indice Primavera ≥ 75. Rosso `window.__CPM_NO_G910`. |
| `src/18` `declineTransferOffer` | su un'offerta di gennaio **niente più `refuseEcho`**. Se è l'ultima (nessuna in coda): morale −2, fiducia +4, riga di diario e di registro «Resto in Primavera fino a giugno», avviso breve. Se in coda c'è l'esterna, il no alla promozione apre l'esterna senza effetti. |
| `src/18` modale dell'offerta | sull'ultima offerta di gennaio il tasto dice **«Resto in Primavera fino a giugno»** (le parole del progetto §6.2); altrove resta «Rifiuta». |
| `src/06` `generateProContracts` | con `giugnoGarantito910` il primo contratto del club madre (`same_pro`, `isMain`) esce anche sotto OVR 64; l'offerta porta `promessa910:true`. Numeri del contratto (stipendio, durata, ruolo) quelli di sempre. |
| `src/16` `ProTransitionScreen` | sotto il tipo di contratto, la riga «🤝 Promessa di gennaio mantenuta» sull'offerta garantita. |
| `src/18` banco | ganci `declineOffer` (il «Rifiuta» vero) e `proContracts` (la funzione della schermata di giugno). |
| `tests/visual` | guardiano `resto-910.mjs` + script npm, nelle righe MAPPA di `src/18-`, `src/16-` e `src/0[0-8]-` (come `salto-323`). |

**Sull'indicazione «passa da generateTransferOffer»:** a giugno, a fine Primavera, le offerte le genera `generateProContracts`
(è quella che `ProTransitionScreen` chiama); `generateTransferOffer` è il mercato in stagione. Ho messo la garanzia lì, dove nasce
l'offerta del club madre che il progetto nomina.

## 3. Misura DOPO

| Controllo | Esito |
|---|---|
| `npm run resto-910` (verde) | ✅ 17/17 — promozione: tasto «Rifiuta», il no apre l'esterna senza effetti (morale 71→71, fiducia 85→85) · esterna: tasto «Resto in Primavera fino a giugno», il no dà morale 71→69, fiducia 85→89, una riga di diario · ricarico: nulla si riapre, nulla si ripete · giugno (Indice 96) contratto del club madre con promessa · OVR 62 Indice 88 rimasto: garantito; lo stesso senza il no: «Aggregato alla rosa»; rimasto con Indice 43: niente; un no di un'altra stagione o un'offerta accettata: niente |
| `CPM_ROSSO910=1 npm run resto-910` (rosso `__CPM_NO_G910`) | ❌ atteso, esce 1 (7 ko: fedeltà +4/+8 sul no alla promozione, tasto «Rifiuta», nessun effetto «resto», nessuna garanzia a giugno) |
| `salto-323` | ✅ 23/23 |
| `tripath-chokepoint-test` · `career-invariants` · `career-sim-test` · `stab-nat-trigger-test` | ✅ tutti verdi |
| `save-compat` | ✅ |
| `test:logic` | ✅ 51/0 |
| `build-src` + `check-src` | ✅ IDENTICO |
| `mappa-unica` | ✅ |
| Trenino su GitHub Actions | avviato a mano sul ramo dopo il push (vedi messaggio del giro per l'esito) |

Foto: `docs/sviluppo/giro910-prima-dopo.jpg` (412×915, a sinistra main dopo il no alla promozione, a destra il modale dell'esterna
col tasto nuovo). Nome del giocatore inventato dal banco.

## 4. Cosa NON cambia

- La regola del salto (`saltoGennaio323`, curva del giro 327), la finestra W19/W22, la scadenza alla W23, «Ci penso».
- Il rifiuto di qualunque offerta fuori dal salto di gennaio (reazione di sempre, `refuseEcho`, giro 769).
- Le altre offerte di giugno (esterna, club minore, resta in Primavera) e il percorso di chi accetta.

## 5. Scelte prudenti fatte di notte (da confermare)

1. **Il no alla promozione nel club madre non è più «fedeltà».** Prima apriva l'attestato di fedeltà con premi (+4 morale,
   +8 fiducia, +7 popolarità). Ora nessun effetto se dopo c'è l'esterna; gli effetti «resto» arrivano solo con l'ultimo no, cioè
   quando davvero resti in Primavera. Se rifiuti la promozione e poi accetti l'esterna, nessun premio né malus.
2. **«Ci penso» lasciato scadere non è «Resto in Primavera»**: niente effetti e niente garanzia (non hai scelto di restare).
3. **La garanzia vale solo per la stagione del no** (`salto323.s` = stagione corrente) e si giudica col valore dell'Indice alla
   chiusura della stagione, cioè quando si apre la schermata di giugno.
4. Il giocatore non vede il numero dell'Indice (5 tacche): il diario dice «se a giugno il tuo rendimento è ancora fra i migliori,
   il primo contratto della prima squadra è tuo», senza la cifra 75.
5. Il tasto lungo va su tre righe su un telefono 412 (foto): leggibile, ma più alto dell'«Accetta».

## 6. Aperto

- La schermata di giugno con la riga «Promessa di gennaio mantenuta» non è fotografata dal vero (il guardiano la prova sulla
  funzione che la schermata usa, `generateProContracts`, non sullo schermo): **non posso confermarlo a occhio**.
- Voce nuova: tasto «Resto in Primavera fino a giugno» su tre righe nel modale a 412 px — valutare una dicitura più corta
  («Resto fino a giugno») o il tasto a tutta larghezza.
