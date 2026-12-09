# Rapporto giro 881 · PO-1007 «Il mister a bordo campo» — pezzo 2 di 2 (verifica in partita)

Ramo `sviluppo/giro881-mister-bordocampo-2`, creato da `sviluppo/giro876-mister-bordocampo-1` (d69ff77): **va unito dopo il 876**
(che a sua volta va dopo 862 e 869).

## Cosa c'era prima (misurato)

- Il compito del 876 veniva assegnato e salvato, ma **nessuno lo giudicava**: nessun effetto sulla fiducia.
- **La riga del compito nella pre-partita non si vedeva mai.** Il 876 l'aveva messa nel ramo della pre-partita di prima
  (`__CPM_NO_PREMATCH23`), ma la pre-partita di oggi esce prima con un suo `return`: misurato aprendo la gara del salvataggio S12
  (big match, compito «Voto almeno 6,5»), `[data-cpm=compito876-prepartita]` assente in 10 controlli su 10 secondi. Il 876 lo aveva
  dichiarato «non misurato»: ora è misurato e corretto.

## Cosa cambia

1. **Verifica del compito** (`verifica881`, src/16; effetto in CareerApp, src/18): appena la gara del compito (stessa stagione, settimana
   e avversario) entra nello storico, il compito si giudica sui **numeri registrati di quella partita**: gol, assist e voto della voce di
   `matchHistory`. Vale per ogni percorso (giocata, «Simula», simulata da Avanza) perché guarda lo storico, non un solo percorso.
   Mai il testo della cronaca.
2. **Libro mastro**: ogni gol e assist dell'eroe che entra nel risultato ha ora la sua riga `eroe881` in `__CPM_EV` (scena giocata,
   gol/assist del motore attribuiti all'eroe, gol su piazzato, minuti simulati con «simula il resto»). Il gioco non legge il registro
   (resta inerte); serve al guardiano per provare che i numeri giudicati sono quelli degli eventi veri.
3. **Fiducia**: compito rispettato **+4**, mancato **−1** («se lo manchi cala poco»), partita non giocata (infortunio, squalifica, nessun
   voto) nessun giudizio. Una volta sola: l'esito resta in `player.compito876.esito` (campo additivo, **nessun SAVE bump**) con fiducia
   prima/dopo. Riga nel registro («🎯 Compito rispettato contro … (0 gol · 2 assist · voto 7,4) — la fiducia del mister sale (+4).») e
   notifica.
4. **Pre-partita**: la riga «Il compito del mister · 🎯 …» ora sta nella testata della pre-partita di oggi, sotto «Big match», con la nota
   «Lo verifica a fine partita: se lo rispetti sale la fiducia.». Entra nel telefono senza spingere fuori i tasti (foto
   `docs/sviluppo/giro881/prepartita.png`).
5. **Scheda del mister** (scena e finestra): sotto il compito «Se lo rispetti, la sua fiducia in te sale.» (il 876 non lo prometteva
   perché la verifica non c'era).

## Cosa NON cambia

- Assegnazione, scelta e scena del compito (876). Partita, motore, voto, cronaca: invariati (le righe `eroe881` sono solo registro).
- GAME_VERSION, main, docs/governo non toccati.

## Scelte notturne (prudenti, da confermare se vuoi)

- **+4 / −1**: in linea con gli altri momenti col mister (ritiro +2/+3, colloqui +5). Se li vuoi diversi è una costante (`FIDUCIA881`).
- **Panchina senza voto o infortunio = nessun giudizio**, né premio né calo.
- **Gol e assist si contano dai numeri registrati della partita** (gli stessi di tabellino e storico), non da una ricostruzione separata
  dal registro: così partita giocata e simulata si giudicano con la stessa regola. Il registro è la prova nel guardiano.

## Controlli

| Controllo | Esito |
|---|---|
| `npm run compito-881` (nuovo, telefono 412×915) | **VERDE 15/15** (girato due volte): P riga a schermo (y 152, alta 57, dentro lo schermo) · partita giocata con autoplay: gol/assist dell'esito 0/0 = righe del libro mastro 0/0, voto 5 = pagella del motore 5, «mancato», fiducia 100→99, una riga · simulata: esito = voce dello storico (voto 6,3, mancato, −1) · 0 errori di pagina |
| rosso `__CPM_NO_G881` | gara nello storico ma nessun esito e nessuna riga → visto |
| rosso `__CPM_NO_G881P` (riga solo nella pre-partita di prima, com'era col 876) | riga assente → visto |
| misura `MISURA=3,7 node compito-881.mjs` (fiducia 70, compito «Segna o fai un assist») | seme 3: **2 assist** nel libro mastro (fonte scena) = 2 nell'esito, voto 7,4 = pagella, **rispettato, fiducia 70→74** · seme 7: 0/0, voto 6,3, mancato, 70→69 |
| `node tools/check-src.mjs` | IDENTICO |
| `npm run mappa-unica` | verde (riga su src/16) |
| `npm run test:logic` | verde |
| `npm run design-system` | SISTEMA GRAFICO OK |
| `npm run save-compat` | 15 pass · 0 fail |
| `npm run career-critical` | verde (catena intera fino a `coppa-intera`, PASS, uscita 0) |

Non girati qui (prove pesanti, al trenino su GitHub Actions): gate 14/14, `partita-vera`, `griglia-mobile`, `bordocampo-876`.
Limite dichiarato: nel guardiano la partita giocata col salvataggio S12 finisce con 0 gol e 0 assist dell'eroe e fiducia già a 100,
quindi il confronto col registro lì è 0 = 0; il ramo «rispettato» e il registro non vuoto sono provati dalla misura (seme 3), non dal
guardiano. Le partite dal vivo non sono riproducibili al tick: un altro seme o un'altra macchina può dare un altro esito, il guardiano
giudica la coerenza, non il risultato.

## Voci nuove

- Voce nuova: decidere i valori della fiducia del compito (oggi +4 rispettato, −1 mancato, scelta notturna).
- Voce nuova: la stessa riga del compito anche nella schermata di fine partita (oggi l'esito esce come notifica e nel registro).
