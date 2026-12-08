# Rapporto giro 788 — PO-998: audio-161 allineato al brano della home

Ramo: `sviluppo/giro788-audio161-brano` (base main 724bf265). Solo controlli: `tests/visual/audio-161.mjs`. Gioco, brano, GAME_VERSION e `docs/governo` non toccati.

## Causa (letta nel codice, non rimisurata)
Il controllo 7 pretendeva `AudioMgr.scene('home')` → nessuna musica. Il giro 430 (PO-692, scelta di Antonio del 27/11: brano A) ha messo apposta il brano in home: `scene('home')` → `_mus23('home')` → `musicStart('home')`, quindi `musScene === 'home'` (src/09 r.586-587, r.687). Il rosso era del controllo, non del gioco (già annotato nel rapporto del giro 756).

## Correzione
- Controllo 7: home = `'home'` (il brano A), carriera = niente, cerimonie e uscite invariate.
- Il brano della home si decodifica dopo il primo gesto e il controllo 4 non lo aspetta: dopo `scene('home')` il controllo attende fino a 6 s che `musica` valga qualcosa, altrimenti avrebbe un falso rosso sul caricamento.
- Intestazione e nome del passo aggiornati.

## Cosa NON ho verificato
Sul banco locale `audio-161.mjs` si ferma con un TypeError nella riga che compone `seqInfo` (r.136, `verdeP.seq[div]` indefinito) prima di stampare i passi, quindi non ho visto l'esito del controllo 7 con questa modifica. Il TypeError c'è anche senza la mia modifica e riguarda il confronto del controllo 9, non il 7. Il giudizio spetta al trenino su GitHub Actions: `audio-161` va rigirato lì.

## Voci nuove
- Voce nuova: `audio-161` r.136 si rompe con TypeError quando `seq[div]` è indefinito (divergenza oltre la fine di una delle due sequenze): va protetto con `?.`/`String()`, così un rosso del controllo 9 resta leggibile invece di abbattere la sonda.
