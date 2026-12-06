# Rapporto giro 669 · PO-836 · gara europea della settimana 23 «passata e non giocata»

Ramo `sviluppo/giro669-gara-europea-23`, base main 5d4368bd (7.999.261). GAME_VERSION, src/ e docs/governo non toccati.

## Esito: NON si riproduce in una carriera giocata. Nessuna correzione.

## Da dove viene la voce nel salvataggio di prova
Il salvataggio `tests/visual/fixtures/save-190-s12-ovr93.json` è il salvataggio S.12 del PO già analizzato nel 7.999.103 (PO-182/183).
Letto campo per campo:
- le giornate di campionato delle settimane 21-27 sono `played:true`, `result:null`, `healed418:true`; in `natHistory` la qualificazione
  dell'Europeo sta alla W.21 e tutte le altre gare della Nazionale alla W.28; in `matchHistory` dopo la W.20 si salta alla W.28.
  È il **salto 21→28** descritto nel 7.999.103 (il risultato recuperato al fischio agganciato alla gara sbagliata). Gli ottavi
  europei della W.23 (vs FC Paris) sono rimasti in mezzo al salto;
- la causa del salto è chiusa dal 7.999.103 (filtro di competizione sul recupero, con guardiano);
- la rete di sicurezza 7.999.107 rinvia alla settimana corrente una gara di coppa/europea rimasta indietro, **solo fino alla W.37**
  (decisione PO 02/10 su PO-186). Il salvataggio è alla **W.38**: la rete per scelta non interviene, e la voce resta «non giocata»
  (`euro.phase` resta `r16`). La griglia del giro 647 la mostra fedelmente come «E ⚽».

## Misure in carriera vera (sonda nuova `tests/visual/misura-669.mjs`, handler veri `__CPM_CAREER.step`)
Dal salvataggio S.12 W.38 si passa alla S.13 e si gioca settimana per settimana (vivi la settimana → simula la gara → avanza;
Nazionale simulata con `__CPM_SIM_NAT=1`), contando dopo ogni passo le voci europee con settimana passata e `played:false`.
- **5 stagioni (S.13-S.17): 0 gare europee saltate.** Europee giocate/in calendario: S.13 8/8, S.14 10/10 (campioni),
  S.15 9/9, S.16 8/8, S.17 8/8. Ottavi della W.23 giocati ogni volta in W.23. 0 errori di pagina.
  Una prima corsa di 4 stagioni (esiti diversi, stessa conclusione): 0 buchi.
- **Salto provocato** (`CPM_SALTO=1`: in S.13 alla W.23 la settimana passa a 25 senza giocare gli ottavi, la classe del 21→28):
  la rete 7.999.107 rinvia gli ottavi alla W.25, si giocano lì, la Coppa passa ai quarti. «Gara della W.23 giocata entro fine stagione».
- L'unico buco contato è sempre e solo quello ereditato dal salvataggio S.12.

## Cosa NON ho misurato (non posso confermarlo)
- La sonda percorre la strada «Simula»; la partita giocata dal vivo (LiveMatch) non è stata percorsa qui.
- S.16 è una stagione da torneo per regola (ogni 4 stagioni), ma la sonda non registra se l'eroe è stato convocato: non posso
  confermare che il torneo della Nazionale sia stato attraversato in quella corsa.
- Il salto 21→28 originale non l'ho rigenerato (la sua causa ha già il suo guardiano dal 7.999.103).

## Cosa cambia
Solo la sonda `tests/visual/misura-669.mjs` (non è uno script npm né è importata: per la regola del giro 328 è neutra per il trenino).
Nessun guardiano nuovo: non c'è un difetto da proteggere sul gioco attuale; la classe «gara di coppa rimasta indietro» è già
coperta dal rosso `__CPM_NO107`.

## Controlli
Nessuna modifica al gioco → catena carriera non girata (nulla da far regredire).

## Aperto
- Voce nuova: in un salvataggio oltre la W.37 una gara di coppa/europea di una settimana passata e mai giocata resta per sempre
  «E ⚽ / in programma» nella griglia e la Coppa Europea resta ferma a quel turno fino a fine stagione. È l'effetto voluto della
  decisione PO-186 (nessun rinvio dopo la W.37), ma il giocatore la legge come «da giocare». Proposta: mostrarla «non giocata»
  (o chiudere il turno a tavolino) — è una decisione di prodotto, va chiesta ad Antonio.
- Voce nuova: il salvataggio di prova S.12 resta con quel residuo; se serve una fixture pulita per le coppe, ritirarla o
  rigenerarla.
