# Rapporto giro 878 · PO-1004 «Lo spogliatoio diviso», pezzo 2 di 2

Ramo `sviluppo/giro878-spogliatoio-diviso-2`, base `sviluppo/giro871-spogliatoio-diviso-1` (edc4e25). GAME_VERSION e docs/governo non toccati.

## Cosa vede il giocatore
Dopo la storia «⚔️ Lo spogliatoio» (pezzo 1), quando si apre il **mercato di gennaio** (settimane 19-23, la stessa finestra del
mercato che esiste già) compare un nuovo riquadro sulla Home: **🧳 La cessione · «Daniel Hunt chiede la cessione»**.
Il senatore che ha perso lo scontro (`perdente871`) non si sente più a casa, la società lo accontenta e firma per un altro club.
Due scelte: **🤝 Lo saluti davanti a tutti** · **🚪 Lo lasci andare senza una parola**. Una pagina di diario
(«Mercato di gennaio: Daniel Hunt ceduto, firma per FC Gironí. …»). Da quel momento **non è più nella rosa** del club.

Foto a 412 px: `docs/sviluppo/giro878/card-412-cessione.png` (solo nomi inventati della rosa).

## Effetto sull'intesa (somme misurate dal guardiano)
| Da che parte stavi | Partenza | Saluto davanti a tutti | In silenzio |
|---|---|---|---|
| col vincitore | intesa +3 | intesa +2, morale +1 | intesa −1, fiducia +1 |
| mediatore | intesa +2 | come sopra | come sopra |
| col perdente | intesa −3, morale −2 | come sopra | come sopra |

Misurati: col vincitore + saluto = intesa +5, morale +1; col perdente + silenzio = intesa −4, morale −2, fiducia +1.

## Come funziona
- **Regola** (`senatore878`, src/09): finestra W19-23 della stessa stagione dello scontro, storia chiusa, da professionista non in
  prestito, ancora nel club dello scontro (nuovo campo `cl` nei dati della saga del 871) e il perdente ancora titolare in rosa.
  Club di destinazione seminato su club+nome+stagione fra i club di prestigio vicino (±12).
- **Salvataggio**: solo `p.sagas.senatore878 = {s,st,w,ch,d,done}` come le altre saghe (campo pigro, nessun bump di SAVE_VERSION).
- **La rosa senza di lui**: `generateTeamRoster` resta una funzione dei dati. CareerApp, a ogni disegno, passa al registro
  `_PART878` la cessione letta dal salvataggio (`partenze878`). Per quel club, dalla stagione della cessione, lo slot passa in
  anticipo al titolare della generazione dopo (che conta i suoi anni da quella stagione e resta fino al cambio naturale
  successivo), e il nome del ceduto non può rientrare da un altro slot.
- **Rosso** `window.__CPM_NO_G878`: niente riquadro, niente cessione, rosa di prima.

## Scelte notturne (la strada più prudente, da confermare se vuoi)
- **Se ne va sempre.** Il backlog dice «può chiedere la cessione»: ho letto che il perdente la chiede sempre (il pezzo 1 lo annuncia
  già: «lo si vedrà a gennaio»). Non c'è una scelta «convincilo a restare».
- **La cessione parte dal riquadro.** Se il giocatore non lo apre entro la W23, il senatore resta. Ho evitato di toccare il passaggio
  di settimana (tre percorsi, area delicata).
- **Una storia alla volta.** Se nella finestra un'altra saga ha un episodio maturo (fascia, ragazzo, contratto), quella viene prima e
  la cessione può slittare o saltare. Non misurato quanto spesso succede.
- **Il nuovo compagno non ha una presentazione**: compare in rosa e basta. I tre compagni di spogliatoio con legame (`teammates`) si
  riallineano alla rosa al prossimo caricamento, non subito.
- La destinazione è solo un nome nel testo: il club che lo prende non cambia la sua rosa.

## Controlli
| Controllo | Esito |
|---|---|
| `npm run cessione-878` (nuovo) | ✅ verde passa · rosso `__CPM_NO_G878` bocciato — verde 3 volte di fila sulla sonda finale |
| — rosa, 60 club × stagioni 2-10 | 540 cessioni provate: ceduto fuori rosa 540/540 (4 stagioni), slot con nome nuovo 540, anni del nuovo = striscia in rosa 2160/2160, rose prima della cessione identiche; altri slot cambiati 458/47520 (0,96%: il nome tolto fa scalare chi lo avrebbe ripreso) |
| — due carriere giocate | effetti esatti (tabella), nessun riquadro a W18, riquadro a W19, diario, fuori rosa nelle stagioni 3-5 e dopo il ricarico del salvataggio, 0 errori di pagina |
| — cambio di club prima di gennaio | nessuna cessione |
| `npm run spogliatoio-871` | ✅ verde 2/2 dopo la riparazione della sonda (sotto) |
| `npm run mappa-unica` | ✅ (riga accanto a spogliatoio-871 in src/05-09 e src/18) |
| `save-compat` | ✅ 15 pass · 0 fail |
| `career-critical` · `test:logic` | ✅ |
| `career-invariants` · `stab-nat-trigger-test` · `career-sim-test` · `tripath-chokepoint-test` | ✅ tutti |
| Catena completa (gate 14/14, partita-vera, …) | **non girata qui**: la lascio al trenino su GitHub, come da mandato |

### Sonda spogliatoio-871 instabile (riparata)
Sul mio ramo la sonda del 871 è uscita rossa 4 volte su 4 («card dell'episodio N non trovata»), **anche col mio pezzo spento**
(`__CPM_NO_G878`); sulla base è passata 2 volte su 2. Non ho trovato una causa nel gioco: a schermo c'era il riquadro chiuso e il
tocco non lo apriva, mentre il cambio di settimana apriva finestre sopra la Home. Riparazione della sola sonda (stesso giudice,
stessi effetti attesi): si aspetta il disegno prima di toccare, si tocca l'elemento più interno col titolo, e l'episodio successivo
matura spostando indietro di una settimana la data dell'ultimo episodio invece di far avanzare il calendario. Dopo: verde 2/2.
**Non posso confermare** perché sulla base passasse e qui no.

## Cosa NON cambia
Motore di partita, passaggio di settimana, mercato del giocatore, altre saghe, pezzo 1 (effetti e testi uguali), salvataggio.

## Aperto
- Voce nuova: presentazione del nuovo arrivato al posto del senatore ceduto (oggi compare in rosa senza una riga).
- Voce nuova: la cessione può saltare se in finestra c'è un'altra saga matura o se il giocatore non apre il riquadro: da misurare
  su carriere simulate e decidere se farla passare dal passaggio di settimana.
