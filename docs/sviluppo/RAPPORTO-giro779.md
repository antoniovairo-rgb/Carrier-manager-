# Rapporto giro 779 — PO-985: ridare la vista al braccio rosso di `tuffo-719`

Ramo `sviluppo/giro779-tuffo719-rosso`. Nessun file in `src/`, nessun cambio di GAME_VERSION, nessuna soglia toccata. Solo `tests/visual/tuffo-719.mjs`.

## Misura
- Main a macchina scarica: verde 0 fotogrammi opposti su 261, rosso 40 su 356. Il rosso qui cade.
- Con 8 processi che bruciano CPU su 4 core (guardiano vecchio): verde 0/257, rosso 40/257. Il rosso cadeva ancora.
  **Non ho riprodotto la cecità del rosso su questa macchina**: non posso confermare la causa sul runner. Resta l'ipotesi del rapporto 715 (il doppio tuffo dipende dal tempo della partita).
- Provato e scartato: due scene forzate di fila (63:2 poi 63:2/72:2/173:2). Il cambio scena smonta la clip e il difetto non nasce (rosso 0 fotogrammi opposti). Scena «Cross sul primo palo» forzata (gi91): nessun tuffo.
- Funziona: pilota `assist` + `CPM_ESITO=saved` (ogni passaggio arrivato diventa un tiro del compagno parato, come `parata-710`): seme 7, verde 0/220, rosso 40/221, caso presente.

## Cosa cambia (tests/visual/tuffo-719.mjs)
1. Le due partite girano con pilota `assist` e `CPM_ESITO=saved` (uguale nei due bracci): il secondo tuffo c'è a ogni passaggio arrivato, non per caso. `CPM_NO_E779=1` lo toglie.
2. Un braccio senza il caso (rosso senza clip opposta, verde senza rimontaggio) rigioca con un altro seme (`CPM_SEMI779`, default 7,1234,99, `CPM_TENT` tentativi, default 3). Dopo l'ultimo resta rosso, come prima.

## Esiti
- Verde+rosso a macchina carica (8 burner/4 core): ✅ verde 0/220, rosso 40/221.
- Ripiego provato: seme 1234 senza caso, poi seme 7 → rosso ✅ (40/221).
- Non girato: catena completa, mappa-unica (nessun file nuovo, riga MAPPA invariata), prova sul runner di GitHub Actions (al trenino).

## Aperto
Il rosso del runner potrebbe restare cieco per un motivo che qui non si riproduce: alla prima corsa del trenino si controlla il riepilogo (semi provati stampati).
