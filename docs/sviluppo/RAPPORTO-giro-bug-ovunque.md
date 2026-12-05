# Rapporto — giro esplorativo «bug ovunque» (5/12/2026)

Numero di giro e PO da assegnare dal treno. Ramo `claude/project-thread-wwkxci`, base main 7.999.255. GAME_VERSION non toccata.

## Come ho giocato
Gioco vero a 412x915 (telefono, `?cpmtest=1`), tre percorsi, con testo e foto di ogni scheda (Home, Stagione: classifica/calendario/coppe, Club, Carriera: profilo/nazionale, Agente, Ufficio):
1. salvataggio di prova `save-c177-s5w20` (pro, St. 5, sett. 20, in prestito a FC Frankfurt);
2. carriera nuova (pro a FC Werkstadt, St. 2 sett. 1) portata avanti di 30 settimane con gli handler veri (`__CPM_CAREER.step`);
3. come il 2, poi ho aperto e accettato l'offerta della saga di mercato.
Sonda riusabile: `tests/visual/esplora-bug.mjs` (solo misura; `CPM_MINI=1 CPM_STEPS=60 CPM_SAGA=1`). Zero errori di pagina in tutti e tre.
Controllo incrociato numerico: risultati del calendario contro la classifica (V/N/P, gol fatti) sulla carriera nuova: tornano esatti (11-4-11, GF 36).

## Corretti in questo giro (piccoli e sicuri)
| # | Difetto | Riproduzione | Correzione |
|---|---|---|---|
| 1 | Carriera > Piazzamenti e titoli: «Miglior livello 72» con OVR attuale 74 e «OVR massimo raggiunto 74» nella stessa pagina | salvataggio 1, scheda Carriera | il massimo comprende l'OVR di oggi (src/18). Foto: `giro-bug-ovunque/miglior-livello-prima-dopo.png` |
| 2 | Home > Prossima e «partita chiave»: «🏆 Sfida alla capolista» contro la 3ª (e la 2ª) in classifica | carriera 2, sett. 30: FC Frankfurt 3ª | «capolista» solo contro la 1ª, altrimenti «Sfida a una delle prime tre» (src/18 due punti, src/08 `partitaChiave163`) |
| 3 | Profilo: «voto medio ≥6,8 (ora 7,1)» mentre gli obiettivi dicono 6,62: il 7,1 è la media delle ultime 5 ma non lo diceva | salvataggio 1 | testo «nelle ultime 5» (la regola `calcSquadRole` usa le ultime 5) |
| 4 | Importi settimanali «8000€ a settimana» accanto a «€1,6 mila» | sponsor in Home, offerte in Agente | stesso formato del resto del gioco (`_eur49`) |

Il test di logica `indice-primavera-163` (riga «partita chiave») chiedeva proprio «capolista» contro la 3ª: l'ho aggiornato alla regola giusta e aggiunto il caso della 1ª. Non è una soglia abbassata.

Guardiano `npm run bug-ovunque` (riga della MAPPA `src/18|src/10`): VERDE ok (miglior livello 74 su OVR 74 · 3ª «prime tre», 1ª «capolista» · «nelle ultime 5» · formato importi); ROSSO `__CPM_NO_GBUG1`+`__CPM_NO_GBUG2` bocciato (72 su 74 · 3ª «capolista»).

## Controlli eseguiti (catena grafica: ho toccato solo testi e numeri mostrati)
- `test:logic` 51/51 (prima della modifica al test: 50/51, il rosso descritto sopra)
- `save-compat` 15/15 · `design-system` OK · `griglia-mobile` uscita 0 (14 schermate × 5 larghezze) · `career-critical` PASS
- `mappa-unica` verde · build-src + check-src ok
- Non girati: gate 14/14 e catena completa (motore e partita non toccati).

## Voci nuove (per gravità, da avviare come giri separati)
1. **Voce nuova (alta): trasferimento accettato a mercato chiuso.** La saga di mercato parte in finestra, ma l'episodio 3 «L'offerta ufficiale» resta aperto dopo la chiusura: alla sett. 30 l'ho accettata (prestito con obbligo a FC Gent) e il giocatore ha cambiato club subito, mentre Agente dice «🔴 Mercato chiuso · riapre a inizio stagione». L'offerta stessa scrive «Ci penso · resta in Agente fino alla sett. 31». Foto: `mercato-chiuso-offerta-sett30.png`. Scelta di prodotto: far scadere l'offerta alla chiusura (consigliata), oppure trasferimento firmato ma effettivo a inizio stagione.
2. **Voce nuova (media): obiettivo personale ridotto dopo il trasferimento.** Prima del prestito «La prima stagione da pro: 12+ gol (7/12)»; subito dopo «✅ La prima stagione da pro: 4+ gol — FATTO», contando anche i gol del club precedente. Foto: `obiettivo-ridotto-dopo-prestito.png`.
3. **Voce nuova (media): calendario a griglia mescola le coppe col campionato.** Le gare di coppa compaiono come gare di lega senza segno (salvataggio 1: FC Mainz alla sett. 16 e di nuovo alla 19, «MUC · c» due volte in casa alla 26 e alla 28), la legenda non le nomina, e la gara europea della sett. 23 non si vede perché la casella mostra una gara sola. Foto: `calendario-coppa-mescolata.png`.
4. **Voce nuova (media): «Il Predestinato» (momento leggendario) senza merito.** Scatta con OVR ≥72 e fase «astro», senza guardare rendimento né popolarità: «Prime pagine: È LUI il predestinato» con popolarità 29/100 «Conosciuto», 9° posto, in rotazione. Foto: `predestinato-popolarita29.png`. Scelta di prodotto sulle soglie.
5. **Voce nuova (bassa): obiettivo del club e «zona Europa» misurano cose diverse.** Club: «Obiettivo: primi 6» accanto a «+16 sulla zona Europa» / «−3 dalla zona Europa», calcolato sul 7° posto (Conference). Rispetto all'obiettivo era +13 / −4.
6. **Voce nuova (bassa): «Investi un quarto del patrimonio» non è un quarto.** Arrotonda per difetto alle decine di migliaia: €140 mila su €600 mila, €30 mila su €157 mila (19%).
7. **Voce nuova (bassa): Spogliatoio.** Home racconta «con Kai Sperling è nato un asse … a memoria», Club mostra Kai Sperling «😐 Conoscente · Legame 40%». Inoltre Club dice «Curva: Uno di passaggio» con popolarità «Idolo 99/100».
8. **Voce nuova (bassa): nome della fase europea.** Calendario «KEC · Fase Eliminatoria», Coppe «Ottavi di Finale»; il «✅ Ottavi» sembra una fase già superata.
9. **Voce nuova (bassa): scheda «Prossima»**: la striscia di forma compare solo sotto la squadra del giocatore, e le due righe «Xª in classifica» finiscono ad altezze diverse (foto `capolista-prima.png`).
10. **Voce nuova (bassa, solo salvataggi senza piano): obiettivo del procuratore sempre a +€0.** Se `agentPlan` manca, la scheda lo ricalcola dal valore di oggi a ogni apertura («da €13,9 mln … +€0 su +€4,9 mln» alla sett. 30). Visto sulla carriera nuova creata a metà stagione dal banco: non posso confermare che capiti in una carriera giocata dall'inizio.

Da non trattare come difetti: i risultati «V 0-2» del salvataggio 1 alle sett. 1-8 vengono da un salvataggio creato prima del giro 310 (oggi il percorso è corretto); i legami tutti al 40% dipendono dal fatto che la sonda non sceglie gli eventi.

## Cosa resta aperto
Partita dal vivo non giocata in questo giro (ci sono già decine di guardiani dedicati); un secondo passaggio potrebbe coprire dopo-partita, coppa nazionale fino alla finale e transizione Primavera → pro.
