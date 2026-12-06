# Giro 668 — PO-833: sul gol subito l'eroe sta addosso al tiratore

Ramo `sviluppo/giro668-gol-subito-addosso`, creato da main (7.999.261). GAME_VERSION e docs/governo non toccati.

## Misura (prima)
Il residuo dichiarato dal giro 644: sul gol subito senza consegna in volo (`inbound` null), con l'eroe a meno dell'8% della corda dal
tiratore (f <= 0,08), la pancia laterale del 644 (sin(u·π), massimo a meta' volo) era spenta.

Nuova sonda `misura-668.mjs` (corpi GLB accesi, teatro acceso, esito forzato `fail`, gi33 e gi133) con testimone nel gioco
`__CPM_G668` (solo banco: f, d0, corda, pancia, distanza minima in pianta pallone-radice dell'eroe durante il volo, passo massimo del
pallone fra due fotogrammi).
- **Naturale:** gi133 ci cade gia' (f 0,017) ma con l'eroe 1,42 u di lato: il tiro passa a 1,51-1,55 u, buono. gi33 cambia
  posizione fra una corsa e l'altra (f 0,12 o 0,71): mai sotto 0,08. Quindi oggi nessuna scena del gioco attraversa l'eroe.
- **Provocato** (`window.__CPM_ADDOSSO668={f,d}`, solo banco: sposta la PARTENZA dell'arco in modo che l'eroe, fermo dov'e', cada alla
  frazione f della corda): con la riparazione spenta il tiro passa **dentro** l'eroe in tutte le prove:

| prova | gi33 | gi133 |
|---|---|---|
| f 0,03 | 0,04 u | 0,14 u |
| f 0,05 | 0,18 u | 0,37-0,42 u |
| f 0,07 | 0,01 u | 0,02-0,09 u |

## Cosa cambia (solo src/12 + strumenti)
- Blocco «giro 644» esteso: per 0 < f <= 0,08 (e eroe ad almeno 0,5 u dal pallone lungo la corda) la pancia ha il **massimo proprio
  sull'eroe**: sale come sin(π/2·u/f) fino a f, scende come cos(π/2·(u−f)/(1−f)) fino alla porta. Ampiezza 1,5 − |d|, dal lato opposto
  all'eroe. Vale 0 a inizio e fine volo: partenza, bersaglio in porta, ingresso in rete e gol non cambiano.
- Funzione `_pancia668` (profilo unico), usata anche dal blocco del giro 629 per puntare la gamba sul punto di passaggio curvato.
- Rosso `__CPM_NO_G668` (= comportamento del 644). Gancio di provocazione `__CPM_ADDOSSO668` letto solo con `?cpmtest=1`.

## Cosa NON cambia
Scene con f > 0,08 (pancia del 644 identica); esiti con consegna; esiti riusciti; l'eroe non viene spostato e il pallone non lo tocca
(decisione 7.248); gate (`_cineTest`).

## Misure (dopo)
Guardiano nuovo `npm run addosso-668`: gi33 e gi133, naturali + provocati a f 0,05 e 0,07. Verde: ogni prova pallone-radice >= 1,0 u e
passo massimo delle provocate <= 1,3× quello naturale della scena. Rosso: almeno una provocata sotto 1,0 u.

| prova | verde | rosso `__CPM_NO_G668` |
|---|---|---|
| gi33 f 0,05 | 1,32-1,40 u · passo 0,80-0,83 | 0,18 u (DENTRO) |
| gi33 f 0,07 | 1,15-1,25 u · passo 0,82-0,87 | 0,01 u (DENTRO) |
| gi133 f 0,05 | 1,37 u · passo 1,82 | 0,37 u (DENTRO) |
| gi133 f 0,07 | 1,41 u · passo 1,91 | 0,02 u (DENTRO) |
| naturali | gi33 1,23-1,95 · gi133 1,51-1,55 | uguali |

Con l'eroe 0,8 u di lato (f 0,05): 1,44-1,48 u. Il passo massimo del pallone resta quello del tiro naturale (0,78 → 0,83 su gi33):
nessuno strappo.

Foto: `docs/sviluppo/giro668/668-gi133-prima-dopo.jpg` (sonda `foto-668.mjs`, gi133 provocato a f 0,05, fotogramma subito dopo il
passaggio): prima il pallone esce dal corpo dell'eroe (0,32 u), dopo gli passa di fianco (1,43 u). Camera di gioco quasi dall'alto;
non posso confermare come si legge in movimento sul telefono.

## Controlli girati
`node ci-runner.mjs giro addosso-668 tiro-eroe-644 allungo-629 allungo-605 validate-situations goal-postarc` sul codice finale:
**23/23 verdi, nessun passo ripetuto**: i sei sopra (validate-situations compreso) + le 17 sentinelle (mappa-unica, test:logic,
save-compat, replay, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97, web-237, griglia-mobile, design-system e le
altre). `check-src` allineato. Riga nella MAPPA: aggiunto a quella di tiro-eroe-644 (`src/12-|src/13-`); `mappa-unica` verde.
Non girati: piede-598, catena `notte` e mappa intera (le fa il treno). STABILITA.json e foto del collaudo riscritte dalla catena non
committate.

## Cosa resta aperto
- Con l'eroe a meno di 0,5 u dal pallone lungo la corda (provocato: gi33 f 0,03, 0,33 u) la riparazione non si applica: l'eroe e' gia'
  dentro il tiratore. E' un caso di corpi separati (giro 657), non di traiettoria; oggi nessuna scena del gioco ci cade.
- La foto e' su una situazione provocata: il gioco oggi non produce l'eroe a ridosso del tiratore senza scarto laterale.
