# Rapporto giro 578 · PO-764 — la scheda della scelta del mister in partita (numerato giro 580 / PO-765 all'unione: 578 e PO-764 erano già presi)

**Richiesta (Antonio, 04/12 19:45, con foto al 77'):** «Migliora la grafica delle interazioni con il mister in partita».
Antonio non ha detto cosa non gli piace: la direzione è una proposta, da confermare sul telefono.

## Cosa ho misurato prima (main 9fc518b, 7.999.247)

Banco a 412×915, salvataggio Primavera w38, partita vera con autoplay (`foto-578.mjs`): foto `docs/sviluppo/foto/giro580/prima-1.png`.

- **Frase doppia: riprodotta.** La frase del mister sta nella scheda e anche nella cronaca dietro il velo
  (`[data-cpm=com661]`), che a velo 0,74 resta leggibile in giallo sotto la scheda. Il guardiano la trova nel braccio rosso:
  le prime 30 lettere della frase compaiono anche nel testo della cronaca.
- **La scheda copre il campo:** finestra centrata, cima a 225 px e fondo a 225 px dal bordo basso (412×915): risultato visibile,
  ma il campo resta sotto il velo sopra e sotto la scheda, e le scelte stanno a metà schermo, lontane dal pollice.
- **Gerarchia:** il minuto compare due volte (testata e scheda), «Premio:»/«Rischio:» sono attaccati al testo e le righe non sono
  allineate, il numero della scelta è un carattere colorato.

## Decisione del PO (04/12 20:45, scheda di decisione)

Antonio ha scelto **«Al centro, solo ripulita»** fra tre opzioni (la prima stesura metteva la scheda in basso, ed era la consigliata).
La scheda torna al centro col velo di prima (0,74); restano la grafica nuova e la frase non doppia. Il punto 1 qui sotto e' superato.

## Cosa cambia (solo `src/15-live-match.jsx`, `PopScelta919` + una condizione sul banner della cronaca)

Interruttore `_g578()`; rosso `__CPM_NO_G578` = la finestra di prima, identica.

1. **Scheda in basso** (galleggiante, margine 12 px + area sicura): il velo è leggero in alto (0,30) e pieno in basso (0,90),
   così risultato, minuto e metà campo restano leggibili; il velo copre comunque tutto lo schermo (resta la difesa dal tocco
   involontario del 7.919) e i bottoni nascono disarmati per 250 ms come prima.
2. **Il tempo che resta** è un filo colorato sul bordo alto della scheda (stessa durata, stessa animazione).
3. **Chi parla:** figurina invariata (stesso componente e misura: il vestito lo sta cambiando il giro 573), etichetta della famiglia,
   nome più grande, minuto in una pillola colorata.
4. **Cosa dice:** la frase in un fumetto col filo del colore della famiglia.
5. **Scelte:** numero in un cerchio, titolo a 15 px, «▲ Premio» e «▼ Rischio» in colonna con i testi allineati.
6. **Niente testo doppio:** mentre la scheda è aperta, la frase non compare nella cronaca dietro il velo.

Vale per tutte le schede della scelta (mister, compagno, avversario, arbitro, tu): è lo stesso componente.

## Cosa NON cambia

Figurina del mister, testi delle frasi e delle scelte, tempi (35 s, armo 250 ms), logica delle scelte, `data-cpm` usati dalle
altre sonde (`pop919`, `finestra230`, `rp259`). GAME_VERSION non toccata.

## Esiti

| Controllo | Esito |
|---|---|
| `npm run mister-578` dopo la decisione (al centro) | **verde**: 412×915 scheda nuova, centrata (cima e fondo 201 px), frase non doppia, 0 fuori; 360×780 centrata (107/107), 0 fuori. **Rosso** vede frase doppia e niente fumetto. Rigirati dopo la decisione: `design-system` verde, `test:logic` 51/51, `mappa-unica` verde; la catena lunga qui sotto e' della prima stesura (stesso file, cambia solo la posizione) |
| `npm run mister-578` prima stesura (in basso) | **verde** due volte: 412×915 fondo 12 px, cima 391 px, frase non doppia, 0 elementi fuori; 360×780 fondo 12, cima 219, 0 fuori. **Rosso** (`__CPM_NO_G578`) vede il difetto: frase doppia, scheda a 225 px dal fondo |
| `mappa-unica` | verde (riga src/15 con `mister-578`) |
| `design-system` | verde |
| `test:logic` | 51/51 |
| `save-compat` | 15/15 |
| `griglia-mobile` | uscita 0, 14 schermate × 5 larghezze |
| `career-critical` | verde |
| `schede-260` | interrotto dal mio tetto di 580 s dopo due partite verdi su tre (schede a schermo solo in gioco); **non giudicato per intero** |
| `armo-scelte` | rosso in entrambi i bracci: «nessuna scelta armata», la sonda non arriva a una scheda (non è in nessuna riga della MAPPA). **Identico su main 9fc518b** (stesso messaggio, uscita 1): rosso preesistente, non di questo giro |

Catena scelta: grafica (CLAUDE.md, direttiva 22/09): il motore non è toccato.

## Aperto

- **Nome del mister «Allegri»** (foto del banco): è in `COACH_NAMES` (src/08) ed è il cognome di un allenatore reale; non è nella
  lista di `_CR_PLAYERS`. Fuori dall'ambito di questo giro: da valutare per il controllo copyright.
- Foto sul telefono vero non fatte: solo banco.
