# Giro 789 (PO-999) — `passaggio-476` «velo e passo del minuto»: il tratto 3 senza campioni

Solo controlli: nessun file in `src/`, nessuna versione toccata, niente `docs/governo`.

## Causa misurata (banco, seme 7300, telefono 390x844, GLB acceso, a main 7.999.275)
- Il difetto si riproduce **anche su main**: il guardiano era invariato, la sonda non c'entra con `npd`. Non è una regressione del gioco.
- Tocchi misurati: 1 al 10' · 2 in `hl_intro` al 16' · **3 in gioco fluido al 50'** · **4 in `hl_choose` al 51'**. Tra il tocco 3 e il tocco 4 passano ~3 s di parete e **un solo minuto di gioco**: in salienti un minuto dura ~30 ms, quindi quasi nessun campione `playing` → `velo - campo -`, `passo` nullo.
- Perché la scena arriva subito: il calendario `__CPM_HLTIMES` dice [14,33,64,86], ma le scene si aprono con una finestra dinamica (`_finestra879`) e la coda reattiva ne aggiunge altre (al 50' il calendario era [14,33,23,64,86]): la scena al 51' non era prevedibile dal calendario. Un primo tentativo (tocco 3 solo se la scena del calendario è lontana ≥6 minuti) **non ha funzionato**, misurato, e l'ho scartato.
- La sonda ASPETTAVA un tratto lungo invece di provocarlo.

## Cosa cambia (`tests/visual/passaggio-476.mjs`)
- Il tocco 4 aspetta la prima scelta (`hl_choose`) con almeno **6 minuti distinti di gioco fluido** in salienti dopo il tocco 3 (`pl789`); le scene intermedie passano da sole, come già fra i tocchi 1 e 2.
- Nuova modalità di misura `CPM_G476_MISURA=<minuto>`: gioca solo la passata con i quattro tocchi, stampa per ogni tratto campioni `playing`, minuti e passo, più le fasi dopo il tocco 3. Non giudica.
- Soglie **invariate** (salienti ≤ 400·fattore ms/min, 2D ≥ 600), controlli A, C, D, E e braccio rosso `__CPM_NO_G476` invariati.

## Misura dopo la correzione (banco, passata con i tocchi, fermata al 75-77')
| tratto | campioni `playing` | minuti | ms/min |
|---|---|---|---|
| 1 (salienti) | 5 | 11→15 | 46-47 |
| 2 (2D) | 35 | 16→50 | 811 |
| 3 (salienti) | **34** (prima: 0) | 51→84 | **28-37** (due corse) |
Dopo il tocco 3 le fasi sono `hl_intro@51 hl_choose@51 hl_result@51 playing@51 hl_intro@85`: il prossimo `hl_choose` è all'85', dove ora cade il tocco 4.

## Non verificato
- Non ho girato qui il guardiano **intero** (tre partite, ~10 min a partita sul banco) né il tratto 4 e i controlli C/D/E con il tocco 4 spostato all'85': li giudica il trenino su GitHub al push. Se il tocco 4 all'85' lasciasse la partita senza tempo per il fischio, il rosso sarà nel controllo E o C e lo scrivo qui sotto.
- Non so se in altre partite (altro seme/nome) la scena d'apertura cada ancora subito dopo il tocco 3: ora non importa, perché il tocco 4 aspetta i 6 minuti.

## Esito del trenino
(da compilare dopo il push)
