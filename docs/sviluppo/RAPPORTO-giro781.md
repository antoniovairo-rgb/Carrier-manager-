# Giro 781 (PO-988) — il braccio verde607 di piede-598 sia sempre giudicato

Modello: Sonnet 5.5 (scelta di Antonio, solo controlli). Non ho toccato il gioco (src/, GAME_VERSION, docs/governo).

## Misura
- Sonda nuova `tests/visual/misura-781.mjs`: gi158 con `mx-soccer-tackle-3` imposta, due esiti falliti, tempo di scena, stampa gli interventi (src, fotogrammi a peso >= 0,5, minimo) e i testimoni.
- 19 corse del verde607: 16 a carico normale (fps 4,3-5,5) + 3 con 8 processi a vuoto su 4 CPU (fps 3,5-3,8). **Sempre 2 intercetti su 2**, 19-32 fotogrammi ciascuno (soglia 5), piede-pallone 0,05-0,29 u, nessun tetto di scena superato.
- Il «1 su 2» del giro 736 **non l'ho riprodotto**: non posso confermare la causa. Ipotesi coerente con le note dei giri 736/757 (non verificata): il bersaglio dell'arco del passaggio fallito e' sorteggiato (Math.random pre-esistente), quindi su una pagina sfortunata il difensore non e' «sul taglio» e l'intercetto non nasce.

## Cosa cambia (solo `tests/visual/piede-598.mjs`)
- verde607 e rosso607: se la pagina da' meno di 2 intercetti giudicabili (o, nel rosso, meno di 2 archi del taglio), la sonda rifa' la pagina, fino a 3 tentativi in tutto; i tentativi sono stampati. Soglie invariate (verde <= 0,5 u; rosso >= 0,7 u). Se dopo 3 pagine ne mancano ancora, resta NON GIUDICATO (= rosso) col conto.
- `CPM_NO_G781=1` = un solo tentativo (comportamento di prima).
- Cosa NON cambia: gioco, altri bracci, MAPPA (piede-598 ha gia' la sua riga), soglie.

## Controlli
- verde607 dopo la patch: verde (0,18/0,24 u, tentativo unico). Non ho potuto provare il percorso di ripetizione perche' il caso non capita: la logica e' un ciclo semplice, ma **non e' provata dal vivo**.
- Non girati: catena completa e `mappa-unica` (patch solo di sonda, lasciati al trenino su GitHub Actions).

## Trovato a margine (Voce nuova)
**Voce nuova: il braccio rosso607 di piede-598 non riproduce piu' su main.** Misurato 4 volte con la patch (arrivo peggiore 0,69 · 0,64 · 0,65 · 0,26 u) e 2 volte senza (0,40 · 0,64) contro la soglia >= 0,7; al giro 663 era 2,44/1,13. Quindi e' preesistente e non dipende da questo giro. Probabile effetto dei giri successivi (698 fine scena, 736) sul testimone `__CPM_P598` o sul passo tappato `__CPM_NO_G607`: da misurare, senza abbassare la soglia.
