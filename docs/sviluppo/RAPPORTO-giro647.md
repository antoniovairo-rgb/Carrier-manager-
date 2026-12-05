# Rapporto giro 647 · PO-812 · coppe nel calendario a griglia

Ramo `sviluppo/giro647-calendario-coppe`, base main 3ec03a5 (7.999.259). GAME_VERSION non toccata.

## Difetto, misurato
Griglia «Stagione N — calendario» (Stagione → Calendario), salvataggio di prova `save-190-s12-ovr93` (34 gare di lega, 3 di coppa,
7 europee, 7 settimane con due gare), telefono 412x915:
- la casella prendeva la **prima** voce di calendario della settimana e non diceva di che gara fosse: le 10 gare non di campionato
  avevano **0 segni**; le gare di coppa sembravano di lega (es. sett. 9 «GDS · c» dopo «GDS · c» della sett. 7, sett. 19 e 28);
- nelle 7 settimane con due gare la seconda **non si vedeva** (0/7): sono le europee delle sett. 5, 7, 10, 12, 14, 16, 23;
- la legenda non nominava le coppe.

## Cosa cambia (solo src/18, solo lettura)
- Le voci della settimana si ordinano campionato → coppa → europea → nazionale (le voci morte non giocate, `_isStaleMd`, restano fuori);
  la prima fa la casella come prima.
- Una gara non di campionato porta la sua lettera nell'angolo della casella: **C** coppa nazionale, **E** coppa europea, **N** nazionale.
- Se la settimana ha due gare, sotto un tratteggio c'è la seconda: sigla, c/t, e la riga «E V 2-0» (lettera + esito, o ⚽ se da giocare).
- Nelle settimane doppie l'esito della casella si legge dalla gara giusta (voce di matchHistory con la stessa avversaria, altrimenti la
  voce di calendario giocata), non dalla prima gara di quella settimana.
- Legenda: «C coppa nazionale, E coppa europea, N nazionale (senza lettera = campionato) · sotto il tratteggio la seconda gara della settimana».
- Rosso `__CPM_NO_G647` = griglia di prima.

## Cosa NON cambia
Calendario, salvataggio, esiti, «Prossime partite», scheda Coppe. Nessun SAVE bump. Le altre caselle sono identiche (stesso testo).

## Controlli
- `npm run calendario-647` (nuovo): verde 10/10 segni giusti su 37 settimane, 7/7 seconde gare, 0 segni falsi, 0 caselle che strabordano,
  legenda con le coppe, 0 errori di pagina · rosso 0 segni, 0/7 seconde gare, legenda muta. Riga nella MAPPA (`src/18-|src/10-`), `mappa-unica` verde.
- Vicini: `calendario-247` verde + rosso (la prima stesura li rompeva nel rosso: la lettura dal calendario ignorava `__CPM_NO_CAL247`,
  corretto), `calendario-offerte-195` verde + rosso.
- Catena grafica: `griglia-mobile` uscita 0 (14 schermate x 5 larghezze), `design-system` OK, `career-critical` PASS,
  `test:logic` 51/0, `save-compat` 15/0. Le foto rigenerate da griglia-mobile in docs/collaudo-grafico non sono committate.
- Catena completa non girata (modifica di sola lettura nella UI della carriera).

## Foto
`docs/collaudo-po/giro647/647-prima-dopo-griglia.png` (sinistra prima, destra dopo, con legenda) e `647-dopo-412x915.png`.
Nessun nome del giocatore nelle foto.

## Aperto
- Voce nuova: nel salvataggio di prova la gara europea della sett. 23 (KO) è passata e mai giocata (sett. 38): ora si vede come «E ⚽»
  «in programma». Non posso confermare se nel gioco vero una gara europea passata resti così o sia un artefatto del salvataggio di prova;
  andrebbe misurato su una carriera giocata (rinvio delle coppe, `_rinv`).
- Non ho rifatto il salvataggio 1 del giro 634 (Mainz/München): la misura è sul salvataggio di prova del repo, che ha lo stesso difetto.
