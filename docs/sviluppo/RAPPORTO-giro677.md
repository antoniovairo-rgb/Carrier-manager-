# Rapporto giro 677 — PO-873: battito-264 cieco sul runner GitHub

Ramo `sviluppo/giro677-battito-264-runner`, nato da `sviluppo/giro671-trenino-al-push` (c7440f69). Il gioco non è toccato.

## Sintomo (dal trenino del giro 671, corsa 47590158295, job 145894762946)
Sul runner: verde PASSA, rosso `__CPM_NO_G264` «NON CADE»: 2 coppie provocate, 301 battute doppie l'una, libro mastro e scene identici.
Sul banco, stesso codice: il rosso cade, ma una volta sola e tardi (prima voce diversa al 28' su 30).

## Causa misurata (sonda `tests/visual/sonda-677.mjs`, estrazioni e passi del motore per minuto, intera provocata contro solo)
- Col rosso il passo in più che il guardiano provoca arriva **a ogni scena**: passi intera/solo `10' 1/0 · 16' 1/0 · 24' 1/0`.
- Ma ai minuti 10 e 16 il motore è già in una scena dichiarata (`S.scena`, src/14 r.1542): il passo torna `[]` **senza estrarre**
  (rnd `0/0`). Libro mastro e scene restano identici.
- Diverge solo la scena del 24' (cross aperto da `brain-origine`, senza dichiarazione prima): lì il passo estrae 45 numeri e da
  quel punto la partita si separa. Se quella scena nasce dichiarata o oltre il 30' dipende da tempi e carico: sul banco sì, sul runner no.
- Col verde: passi ed estrazioni uguali a ogni minuto (0 differenze su 31 minuti).

Quindi il difetto (l'ordine fra battito e apertura della scena) c'è sempre nel rosso; il guardiano guardava solo la sua conseguenza
sulle estrazioni, che il motore quasi sempre assorbe.

## Correzione (solo `tests/visual/battito-264.mjs`)
Terzo confronto **c.**: i passi ricevuti dal motore minuto per minuto (`__CPM_PASSI959`, testimone già nel gioco) sui minuti
giocati per intero da entrambe le partite. Una coppia senza passi registrati è non giudicata (= rosso). a. e b. restano.

## Misure sul banco
| corsa | verde | rosso |
|---|---|---|
| prima (codice di partenza) | 3/3 coppie identiche | cade alla 1ª coppia, voce 83 al 28' |
| dopo | 3/3 coppie identiche, passi uguali | cade alla 1ª coppia: passi diversi a 9', 10', 16', 17', 22', 24' (e libro mastro all'11') |
Durata: 5 min 57 s.

## Runner (verificato con un push vero)
Commit 51e669d, corsa del trenino 47850577648. Stato `giro/battito-264`: **success «verde · 347 s»** (`gh api .../commits/51e669d.../statuses`).
Dal log della parte che l'ha girato:
- verde: 3 coppie (2 provocate con 297 battute doppie + 1 a tempo reale), libro mastro, scene e passi per minuto uguali;
- rosso: cade alla 1ª coppia. Passi diversi a 10' 1/0, 16' 1/0, 19' 23/22, 24' 1/0, 26' 23/22; anche il libro mastro, ma solo al 28'.
Prima di questo giro, sullo stesso runner, il rosso non cadeva (0 divergenze su 2 coppie). È una corsa sola: in questa anche il
libro mastro e' diviso al 28', quindi non posso dire da una corsa sola quante volte sul runner cadrebbe col vecchio confronto; il
conto dei passi diverge gia' dal 10'.

## Voci nuove
- Voce nuova: il motore assorbe in silenzio i passi arrivati durante una scena dichiarata (S.scena); un passo fuori ordine su una
  scena non dichiarata (cross da `brain-origine`) sposta ancora le estrazioni. Da valutare se anche quelle scene vanno dichiarate prima.
