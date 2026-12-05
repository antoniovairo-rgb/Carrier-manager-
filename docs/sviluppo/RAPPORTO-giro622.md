# Rapporto giro 622 · PO-796 — «il mister in giacca e' alto 192 cm invece dei 172 della figurina»

Ramo `sviluppo/giro622-altezza-mister`, da main 1a1f47a (7.999.254). GAME_VERSION e docs/governo non toccati.

## Causa misurata
Il corpo del mister **non e' sbagliato**: e' gia' alla sua statura dichiarata. Sbagliato era il numero contro cui lo misurava la sonda.

- La statura dello staff della panchina viene da `staff553` (giro 553, src/16): `1,70 + hashStr('statura553/'+slug) % 17` cm. La
  figurina «mister» **non stampa cm** (`datiFigurina23('mister', …)` → `cm: null`, misurato nel gioco).
- `misura-412.mjs` chiamava `datiFigurina23('giocatore', nome)` anche per lo staff: il seme «giocatore» del nome «Mister Tarantola»
  da' 172 cm, un numero che nessuna figurina mostra.
- Sul main (prima), ingresso in campo, notte, corpi accesi:

| corpo | statura553 | 3D suola-cima | riferimento vecchio («giocatore») |
|---|---|---|---|
| Mister Tarantola | 1,81 | 1,92 | 172 |
| vice/Mister Tarantola | 1,79 | 1,90 | 176 |
| mister/new | 1,72 | 1,82 | 179 |
| vice/mister/new | 1,81 | 1,92 | 185 |

  Rapporto 3D/dichiarata dello staff = **0,991-0,995 della mediana dei giocatori** (1,067 su 21 giocatori, letture multiple): dentro
  il ±3% di aspetto-412 con ampio margine. Lo stesso calcolo di scala dei giocatori (`_scalaCorpo21 × statura/altezza scheletro`).
- **Non l'ha portato l'abito** (giri 573/581): `_vesti573` cambia solo i materiali. I 4 corpi sono entrati nella misura col giro 553
  (35dda76, verde, non aveva `chi240` sullo staff: per quello il 612 contava 21 corpi su 35dda76 e 25 dopo).

## Cosa cambia
- `src/12` (corpi della panchina, una riga): lo staff porta il testimone `userData.g412 = {cm, kg:null, h, fonte:'statura553'}`.
  Rosso `__CPM_NO_G622`.
- `misura-412.mjs`: per i corpi `chi240.tipo === 'mister'` la statura dichiarata e' statura553, ricalcolata dalla sonda (non letta dal
  corpo); la foto affiancata usa la figurina «mister». `__CPM_RIF612` = riferimento di prima (solo per il braccio rosso).
- Guardiano nuovo `npm run mister-622` (riga nella MAPPA su src/12-13).

## Cosa NON cambia
Statura, scala, posa e piedi dello staff; abito, camicia e cravatta (verificati dal guardiano: `giacca`, camicia #eef0f2, cravatta del
club, maniche 2, gambe 2 su tutti e 4); giocatori; eroe; GAME_VERSION; docs/governo; soglie di altri guardiani.

## Controlli
- `mister-622`: **verde** — 4 corpi di staff, testimone = statura553 su 4/4, rapporto/mediana 0,991-0,995, abito intatto. **Rosso**
  (`__CPM_NO_G622` + `__CPM_RIF612`): testimone su 0/4 e col riferimento vecchio Mister Tarantola 1,045 e mister/new 0,953 (fuori ±3%).
- `aspetto-412`: **verde** (25 corpi, testimone 25/25, Spearman 0,989, fuori ±3% 0, suola invariata, compenetrazioni 0); rosso si vede
  (Spearman 0,28, 14 fuori). Era il rosso del treno grande del giro 612.
- `test:logic` verde · `save-compat` 15/15 · `career-critical` verde · `design-system` verde · `mappa-unica` verde.
- Non girati: gate 14/14, partita-vera, catena completa (la modifica e' un campo `userData` letto solo dai guardiani). Li giudica il treno.

## Foto
`docs/collaudo-po/622-mister-calciatore.jpg`: mister (fermo) e calciatore di 1,80 dichiarato (in cammino nella fila), stessa camera.
Il corpo e' identico prima e dopo: nessuna foto «prima» diversa da mostrare. A occhio il mister sembra piu' alto perche' il calciatore
e' a meta' passo: la misura vale quella del guardiano.

## Aperto
- Il mister in premiazione (src/12, corpo della cerimonia) non ha `chi240`/testimone: nessun guardiano lo misura; non toccato.

## Voci nuove
- Voce nuova: la figurina del mister non mostra statura e peso (`datiFigurina23('mister')` → cm null); se il PO li vuole, la fonte da
  stampare e' statura553, la stessa del corpo 3D.
