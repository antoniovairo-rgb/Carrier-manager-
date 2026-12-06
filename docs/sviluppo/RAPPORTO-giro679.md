# RAPPORTO giro 679 — PO-794: «ok» invece di «success» in misura-381-scene e pass-forward

## Causa (misurata nel codice)
- Il gioco legge l'esito forzato solo così: `ok=(window.__CPM_FORCE_OUTCOME==='success')` (src/15-live-match.jsx, riga ~10552).
  Qualunque altro valore, compreso `'ok'`, vale FALLITO (stesso difetto del giro 619 su misura-598).
- `misura-381-scene.mjs` (usata da `scivolate-381`) forzava `esiti = ['ok','fail']` → ogni scena «ok» era un secondo esito fallito.
- `pass-forward-test.mjs` (`npm run pass-forward`) faceva lo stesso con `['ok','fail']` → i passaggi «riusciti» non erano mai misurati.

## Cosa cambia
- `tests/visual/misura-381-scene.mjs`: esiti di default `['success','fail']` (anche `CPM_ESITO`); un `'ok'` passato a mano viene tradotto in `'success'` (come misura-598).
- `tests/visual/pass-forward-test.mjs`: `['success','fail']` e colonna della stampa allargata.

## Cosa NON cambia
Nessun file di gioco (src/, HTML), nessuna soglia, nessun guardiano nuovo (sono riparazioni di due sonde esistenti: i loro bracci rosso restano quelli di prima). GAME_VERSION e docs/governo non toccati.

## La correzione spiega il rosso di scivolate-381 nel treno grande? NO.
Log del treno grande del 05/12 (corsa 47459424024, parte 28, 865 s):
- `✗ braccio verde: F: 29 corpi con locomozione da fermo oltre 1,5 s` — il rosso è la parte **F (la fila dell'ingresso)**, non le scivolate.
- La parte S nel treno era giudicata e verde (14 righe da 4 scivolate, p90 −0,043 u), anche con l'esito sbagliato.
- In locale la stessa parte F è verde (0 corpi oltre 1,5 s, striscia più lunga 0,05 s): il rosso del treno è della macchina lenta, cioè PO-801 (già in backlog), non di PO-794.

## Misure in locale (sessione cloud, CPM_CHROME=/opt/pw-browsers/chromium)
| controllo | prima (main) | dopo |
|---|---|---|
| scivolate-381 verde | ✗ «S non giudicato: 17 righe da 1 scivolata (servono 12 · 2)» | ✓ 32 righe da 2 scivolate, p90 −0,087 u; F 0 corpi |
| scivolate-381 rosso | — | ✓ mediana 0,766 u; F 22 corpi oltre 1,5 s (10 oltre 3 s) |
| pass-forward | ✓ 0/28 indietro (solo esiti falliti) | 1ª corsa ✗ gi147 success −1,41; 2ª e 3ª ✓ 0/28 |

Note sulle misure:
- Con `success` le scene gi31 e gi168 producono 49 righe contro 10-29 prima; gi18 e gi19 con `success` danno **0 righe** di scivolata e nelle due corse «eroe 0»: l'eroe che riesce l'intervento non suona `tackle`/`slide-tackle` in queste scene (o il testimone non lo vede). Non posso confermare quale dei due.
- Il conteggio delle scivolate resta al limite (2 contro le 2 richieste): il guardiano è verde ma con margine zero.
- pass-forward: gi147 riuscito è andato all'indietro (origine x 23 → bersaglio 21,59) una volta su tre corse lunghe; da sola (`CPM_SIT=147`) e nelle altre due corse va in avanti (+4,5 / +9). Prima della correzione il ramo riuscito non era mai misurato, quindi questo è un rosso **intermittente nuovo da guardare**, non una regressione del giro.

## Voci nuove
- Voce nuova: pass-forward — gi147 con esito riuscito parte all'indietro in 1 corsa su 3 (−1,41, origine x 23); da capire se è il passaggio vero o la pagina stanca (origine letta da una scena precedente).
- Voce nuova: scivolate-381 — con esito riuscito gi18 e gi19 non producono nessuna scivolata dell'eroe (0 righe, «eroe 0»): le scene difensive non misurano mai il corpo dell'eroe in scivolata; il guardiano resta verde col minimo (2 scivolate, tutte avversarie).

## Resta aperto
- Il rosso di scivolate-381 nel treno grande resta (parte F sulla macchina lenta): PO-801.
