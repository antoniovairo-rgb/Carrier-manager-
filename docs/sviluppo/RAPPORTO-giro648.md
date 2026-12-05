# Giro 648 (PO-805) — allargati-423, parte B giudicata sulla media di piu' partite

Base: main 7.999.259 (3ec03a5). Ramo `sviluppo/giro648-allargati-media`. Seguito del giro 625 (voce «allargati-423 parte B giudica
una partita sola»). Banco cloud, Chromium `/opt/pw-browsers/chromium`, corpi accesi come prima.

## Causa (rimisurata su main 259, sonda `misura-625-allargati.mjs`, nomi 3-8)
Stessa partita B (scheda forzata al 25', «Seguo le indicazioni») su sei nomi: prima → dopo 14,9 → 17,1 · 2,2 → 17,5 · 13,0 → 24,7 ·
9,1 → 27,9 · 4,6 → 24,5; nome 7 senza scheda. Sopra 20 in 3 su 5, media prima 8,8, media dopo 22,3, richiesta «fascia» 5/5.
Identico al giro 625: l'eroe si allarga sempre, ma il vecchio verde guardava solo il nome 3 (17,1) contro la soglia 20 → rosso a caso.

## Cosa cambia (solo `tests/visual/allargati-423.mjs`, parte B)
- Verde B: vivaio di nomi in ordine fisso 3, 4, 5, ... (tetto `CPM_B_MAX`, 10), 3 browser in parallelo (`CPM_B_PAR`). Una partita senza
  scheda e' «non giudicata» e si passa alla successiva; ci si ferma quando le partite con la scheda sono almeno `CPM_B_N` (5).
- Giudizio: almeno 5 partite giudicate, **media** dell'eroe dal centro nei 10' dopo la scelta >= 20 (**soglia invariata**), richiesta
  dopo «fascia» in OGNI partita giudicata, nessun errore di pagina. Quante partite stanno sopra 20 da sole e' stampato, informativo.
- Rosso B invariato (nome 3 col `__CPM_NO_G423`: la scheda non esce, partita oltre il 30'), giocato in parallelo al verde.
- `CPM_B_UNA=1` rifa' il vecchio giudizio su una partita (solo misura). Parte A non toccata.

## Esiti
- `node allargati-423.mjs` → **VERDE**, 11 min 14 s. Parte A 20,8 / 8,6 / 9,7 / 8,5, tutte e sei verdi (42 s). Parte B: 8 partite
  giocate, 7 giudicate (nome 7 senza scheda, come nella sonda): 17,1 · 17,4 · 24,7 · 27,8 · 24,5 · 22,7 · 25,4 → **media 22,8**
  (prima 7,8), sopra 20 da sola 5/7, «fascia» 7/7, 0 errori. Rosso B: scheda non uscita fino al 45'.
  Le partite giocate sono 8 e non 6 perche' i tre browser partono insieme: la prossima partita si avvia finche' le giudicate sono < 5.
- `CPM_ROSSO=1 node allargati-423.mjs` → **ROSSO** (esce 1), 14 min 35 s. Parte A: A1 e A2 rossi (8,5 contro 8,6, «fascia» 27,8 %). Parte B verde: 10 nomi
  giocati, nessuna scheda → 0 partite giudicate → rosso; il rosso B resta verde come deve. Il rosso dura di piu' perche' gioca tutto il vivaio.
- `npm run mappa-unica` → verde (il file del guardiano ha gia' la sua riga, nessuna riga nuova).

## Cosa NON cambia
Nessun file `src/`, HTML, soglia (20, 95 %, 3, 10 restano), interruttore, GAME_VERSION, docs/governo, ROSSI-DICHIARATI. Catena non
girata: tocca solo uno strumento di prova, il gioco e' identico.

## Resta aperto
- Durata: la parte B passa da 2 partite a 6-8 (circa 11 min sul banco contro ~4). Sul treno, piu' lento, va rivista la durata in
  `docs/governo/DURATE-GUARDIANI.json` (non scritta: e' governo).
- Il nome 7 non fa uscire la scheda forzata al 25' (anche nel giro 625): non ho cercato la causa. Non posso dire se e' un difetto.
