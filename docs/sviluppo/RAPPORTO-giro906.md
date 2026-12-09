# Giro 906 · PO-1114 · sonde con falso blocco dei tornei

Base: `sviluppo/giro897-stagione4-w39` (cdf0e1b). Ramo: `sviluppo/giro906-sonde-w39`.
Gioco (`CARRIER-MANAGER-AV.html`) NON toccato.

## Causa
Il gioco risponde `nat:euroMondiale` / `nat:nationsCup` quando `__CPM_SIM_NAT` simula una gara di torneo.
A W39 la fase finale gioca una gara per passo sulla stessa settimana (7+ passi). Una sonda che conta
«stessa settimana per N passi» senza eccezione dichiara un blocco che non c'è (stessa classe del 897).

## Censimento
Grep su `__CPM_SIM_NAT` in tests/ (circa 50 file) e sui contatori `stuck` / `same` / «blocco».

Corrette (eccezione: un passo `nat:` è avanzamento e azzera il conto):
- `tests/visual/career-sim-test.mjs` (contatore su season/week/lived, soglia 6)
- `tests/visual/misura-669.mjs` (contatore su s|w|lived, soglia 8)
- `tests/codex/career-matrix.mjs` (contatore season|week, soglia 8)
- `tests/visual/sonde-281/patrimonio-281.mjs` (contatore su s/wk/res: `res` = «nat:…» è identico per passi consecutivi, soglia 8)
- `tests/visual/sonde-281/acquisti-281-2stagioni.mjs` (stesso caso del precedente)

NON cambiate, con motivo:
- `tests/visual/misura-888.mjs`: già corretta dal giro 897.
- `tests/visual/difficolta-156.mjs`: contatore su s/w/lived/scr con soglia 25, più alta di una fase finale di 7+ passi; non scatta per quel caso.
- Le altre sonde citate da grep (momento-*, rinnovo-*, salto-660, gioca-188, ecc.): la parola «blocco» è usata per altro (altri controlli, altri contatori) o non hanno un contatore su settimana fermo. Non le ho lette una per una: ammetto che il censimento è per pattern, non per lettura completa.

## Verifiche
- `node --check` sulle 5 sonde modificate: sintassi OK.
- Non ho eseguito le sonde (richiedono browser e partita di carriera): la prova vera va fatta su GitHub Actions, come da mandato.
- Diff: 5 file, una riga ciascuno.

## Dubbi aperti
- Il controllo a sola grep può aver perso un contatore scritto con nomi diversi (es. `fermo`, `same` in altra forma). Da rivedere se una sonda dà ancora «blocco» su una fase finale.
- Il 897 aspetta fino a 6 s con `seasonEnd` prima di dichiarare il blocco; qui ho scelto l'esenzione semplice per i passi `nat:`. Se una stagione reale si fermasse dopo un `nat:`, la sonda non lo segnalerebbe più: il rischio va tenuto presente.

Voce nuova: nessuna.
