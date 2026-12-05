# Rapporto giro 665 — PO-857 «gi30 Dribbling centrale fallito: nessun difensore va a chiudere»

Ramo `sviluppo/giro665-gi30-chiusura`, partito da `sviluppo/giro657-compenetrazione` (33ddec80, il 657 non e' ancora su main).
`GAME_VERSION` non toccata (resta 7.999.260), `docs/governo` non toccato. Rosso del giro: `window.__CPM_NO_G665`.
Guardiano nuovo: `npm run chiusura-665` (riga della MAPPA `src/12-|src/13-`).

## 1. Il difetto c'e' ancora? Si'

Banco `misura-dribbling-226.mjs` (GLB acceso, 412×915), gi30 k0 «Dribbling centrale e conduci», esito fallito, sulla base 657:
duello (avversario piu' vicino mentre il gesto e' vivo) **4,72 u** e **5,08 u** in due corse, mai nessuno sotto 4,46 u in tutta la
scena. Il giro 612 aveva segnalato 4,7 u: stesso difetto.

## 2. Causa misurata (testimone grezzo `__CPM_G226W`, `CPM_GREZZO=1`)

Nel ramo della conduzione persa (src/12, `fireConclusion`, dribbling puro fallito):
- chi contrasta era «il piu' vicino ovunque sia»: **12,3 u alle spalle** dell'eroe (x −1,1 contro eroe x 8); un altro avversario
  stava **davanti**, a 12,9 u, e non veniva scelto;
- la scivolata (clip e moto) partiva subito, da 12 u: l'eroe corre in avanti di 3,7 u nel gesto e si allontana da lui;
- il pallone restava fermo dove l'eroe l'aveva lasciato (x 8) mentre l'eroe correva, poi veniva «pokato» 9 u all'indietro;
- il gesto del dribbling vive 0,55 s: in quel tempo nessuno arriva entro 3,5 u.

## 3. Cosa cambia (tutto dietro `__CPM_NO_G665`, e spento anche da `__CPM_NO_G226`; solo `src/12-three-match-view.jsx`)

Solo sul **dribbling puro perso** (`t==="dribble"`, esito fallito, non difensivo):
1. l'uomo del contrasto e' il piu' vicino fra quelli **davanti** all'eroe (entro 16 u); se non c'e' nessuno, il piu' vicino come prima;
2. se e' oltre 2,7 u non scivola subito: **esce a chiudere di corsa** (accelera da 4 a 12 u/s, rivolto all'eroe) — regia `_c665`;
   intanto il pallone resta al piede dell'eroe (0,75 u avanti, scrittore firmato `_ws524=33` «chiusura665»), il gesto del dribbling
   resta vivo (attesa di `actT` a 0,40, `_hold665`) e il tiro del pallone aspetta;
3. a 2,7 u (tetto 1,3 s) parte il contrasto: scivolata verso il pallone 0,9 u davanti all'eroe (non dentro di lui), clip `tackle`,
   raccolta (`_pkCol415`), e il pallone se ne va 0,20 s dopo verso chi contrasta (stessa attesa del giro 226 da 1,5-2,5 u);
4. testimone solo-banco `window.__CPM_C665` (eventi `corsa` con distanza iniziale e `contrasto` con tempo e distanza).

## 4. Cosa NON cambia

Dribbling riuscito, finte prima di tiro/cross/assist (copione `_du226`), fallo cercato riuscito, interventi difensivi, bersaglio
logico dell'eroe (firma golden invariata: gate 14/14 con fingerprint 00001505), camera, clip. Se l'uomo del contrasto e' gia' entro
2,7 u il ramo resta quello di prima (es. gi120 «fallo da dietro», regia vuota nel guardiano).

## 5. Misure prima / dopo

| Misura (gi30 fallito, banco) | PRIMA (`__CPM_NO_G665`) | DOPO |
|---|---|---|
| duello: avversario piu' vicino a gesto vivo | 4,72 · 5,08 · 4,93 · 5,01 u | 1,60 · 1,72 · 1,72 u |
| distanza minima in tutta la scena | 4,46-4,83 u | 0,59-0,66 u (mai sotto 0,5: compenetrazione 0 s) |
| chi contrasta parte da | 12,3 u, alle spalle | 11,9 u, davanti, e arriva in ~0,75 s |

Foto: `docs/sviluppo/giro665/665-prima-dopo.jpg` (un fotogramma ogni 0,35 s di scena; sopra prima, sotto dopo: nella seconda e
terza colonna il difensore 4 arriva e scivola sul pallone). Le colonne dalla quarta in poi sono gia' la ripresa dopo la scena.

## 6. Controlli (tutti eseguiti in questa sessione sul build del ramo)

| Controllo | Esito |
|---|---|
| `dribbling-226` | ✅ VERDE: verde **34/34** senza violazioni, 0 instabili (era 33/34 col rosso su gi30); rosso finta nel vuoto 12/22 (min 3) · 1145 s |
| `chiusura-665` (nuovo) | ✅ VERDE: 5/5 dribbling puri falliti (gi30 1,72 · gi120 0,60 · gi150 0,88 e 0,79 · gi174 1,98 u), rosso su gi30 5,01 u · 183 s |
| `validate-situations` (gate) | ✅ PASS 14/14, fingerprint 00001505, 0 failure |
| `corpi-657` | ✅ VERDE (verde + rosso) · 137 s |
| `piede-598` | ✅ VERDE (verde + rossi 607/626/640); gi30 persa piede-pallone 0,30 u (rosso 0,73), mediana 0,21 u (una prima corsa e' stata tagliata dal tetto di 10 min della chiamata, rifatta intera) |
| `mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |
| `build-src` + `check-src` | ricomposto, coerente |

Non eseguiti: la catena completa (ore di banco) e le 17 sentinelle: li giudica il treno. Non posso confermare l'effetto sugli altri
guardiani della riga `src/12` oltre a quelli in tabella.

## 7. Cosa resta aperto

- gi30 fallito: punteggio di confusione del banco 1,3-1,8 (era 2,7-3,6) — il resto viene da eroe/pallone fuori quadro nella parte
  dopo il contrasto, che non ho toccato.
- Con l'uomo che arriva in corsa l'eroe aspetta il contrasto quasi fermo nell'ultimo tratto (il suo avanzamento e' quello del gesto,
  4 u): sul telefono va guardato se si legge come «protegge palla» o come «si ferma». Non posso giudicarlo in headless.
- Voce nuova: la lista dei nomi degli scrittori del pallone `_WS524` (src/10, taccuino) si ferma a 14; i codici 17-19, 31-33 non
  hanno nome nella bozza.
