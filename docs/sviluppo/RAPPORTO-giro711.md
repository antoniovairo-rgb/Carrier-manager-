# Rapporto giro 711 (PO-930) — i «salti» da 2,3 u a fine arco di `vincitore` ed `esito:deflect`

Ramo `sviluppo/giro711-fine-arco`, partito dal ramo del giro 700 (`sviluppo/giro700-sorgente-arco`, 2158111, non ancora su main).
Tocca `src/12-three-match-view.jsx` solo con due ganci di banco (ricomposto in `CARRIER-MANAGER-AV.html`), una sonda, un
guardiano, uno script npm, una riga della MAPPA e una patch per la sonda del giro 691. GAME_VERSION e docs/governo non toccati.

## 1. La domanda
Il giro 700 ha lasciato la voce: «nel censimento a tempo reale restano salti veri scoperti da 2,3 u a fine arco, scrittori
`vincitore` ed `esito:deflect` (post-arco, primo fotogramma dopo l'arrivo): un passo intero sotto i 24 fps».

## 2. Causa misurata: non sono salti, e' la sonda che li giudica male
**Riprodotto, ma il pallone non salta: si muove alla sua velocita'. Il censimento del giro 691 li chiama «salti veri» perche' non
conosce questi due scrittori come scrittori continui.**

- **Censimento del giro 691** (la sonda del suo ramo, come l'ha usata il giro 700: `CPM_DT691=1`, CPU 3x, soglia 2 u, 12 scene,
  corpi accesi, 2 partite, 588 s) sul ramo del giro 700: 3 coppie «vero-scoperto» su 107, tutte e tre in `hl_result` fuori dallo stacco:

  | coppia | tempo di scena | velocita' | fotogramma prima |
  |---|---|---|---|
  | 2,4 u `vincitore` (scritto insieme ad `arco`) | 114 ms | 21 u/s | `arco` 2,26 u in 118 ms = 19 u/s |
  | 2,0 u `esito:in_net` | 103 ms | 19 u/s | `arco` 3,21 u in 112 ms = 29 u/s |
  | 2,3 u `esito:assist_shot` | 135 ms | 17 u/s | `ricevente-cross` 0,41 u (il compagno calcia) |

  Il pallone tiene il passo del fotogramma prima: e' velocita' × intervallo. La sonda le chiama salti perche' l'elenco degli scrittori
  continui (`CONTINUI691`) non contiene `vincitore` ne' `esito:*`, e perche' giudica il fotogramma solo col suo ULTIMO scrittore
  (`vincitore`), anche quando l'arco ha scritto nello stesso fotogramma.
- **Sonda mirata `misura-711`** (12 scene forzate: 4 difensive con esito riuscito e fallito, 4 tiri falliti; pagina nuova per
  scena, CPU 3x, tempo di scena reale `__CPM_DTREAL`, soglia 1 u): 44 fotogrammi di `vincitore`/`esito:deflect` sopra 1 u, distanza
  massima 1,8 u, **velocita' massima 13 u/s** (conduzione 6-13 u/s, respinta 10 u/s).
- **Col tempo di scena che il gioco usa davvero** (tetto 0,05 s per fotogramma, anche sul telefono: `_rdt=Math.min(_raw708,0.05)` in
  src/12; il tempo reale fino a 0,3 s esiste solo col gancio di banco `__CPM_DTREAL`), CPU 3x, soglia 0,15 u, 7 scene: 501
  fotogrammi (469 `vincitore`, 32 `esito:deflect`), **passo massimo 0,7 u, velocita' massima 14 u/s**. Un salto da 2,3 u in un
  fotogramma sarebbe 46 u/s o piu'.
- Perche' non e' la stessa famiglia del giro 700: la' il guadagno `min(aDt*24,1)` arrivava a 1 (un passo intero) gia' a 0,042 s,
  dentro il tetto vero. Qui i guadagni sono piu' bassi (deflect: 1,6 · 3,2 · 5 · 6; il vincitore non ha guadagno, segue il corpo):
  a 0,05 s nessuno arriva a 1. Arrivano a 1 solo col tempo di banco fino a 0,3 s, che il gioco non usa.

## 3. Cosa cambia
- **Il gioco no.** Nessuna correzione al motore: non c'e' un salto da correggere (vedi sopra). Non ho inventato un rimedio.
- `src/12`, solo sotto `?cpmtest=1` e solo con `__CPM_NO_G711`: due ganci che PROVOCANO il salto della voce (2,3 u di lato) nel
  primo fotogramma del vincitore col pallone al piede e nel primo fotogramma del deflect. Servono al braccio rosso del guardiano.
- Sonda `tests/visual/misura-711.mjs` (casi `CPM_CASI=gi:azione:esito`, `CPM_CPU`, `CPM_DTREAL`, `CPM_BJMIN`, `CPM_JSON`).
- Guardiano `npm run fine-arco-711` (`tests/visual/fine-arco-711.mjs`, ~7 min a braccio): 7 scene (gi31 s, gi139 f, gi45 s, gi9 f,
  gi26 f, gi1 f, gi69 f), CPU 3x, tempo di scena del gioco. Verde: ogni fotogramma di `vincitore`/`esito:deflect` fuori dallo stacco
  <= 30 u/s, con almeno 5 fotogrammi di vincitore e 1 di deflect (sotto = cieco = rosso). Rosso `CPM_NO_G711=1` deve uscire 1.
  Riga nella MAPPA su `src/12-|src/13-` accanto a `piede-700`.
- `docs/sviluppo/giro711-censimento691.patch`: la correzione della sonda del giro 691 (che non e' su main, quindi non la applico qui):
  `vincitore` ed `esito:*` diventano scrittori continui, e un fotogramma in cui ha scritto anche l'arco si giudica col passo dell'arco.
  Riclassificate le 107 coppie del censimento qui sopra: **prima 3 «vero-scoperto», dopo 0** (le 3 passano a «velocita'»), il resto identico.

## 4. Cosa NON cambia
Il comportamento del pallone in gioco (ganci spenti fuori dal banco e senza `__CPM_NO_G711`), il vincitore del giro 31, il post-arco,
il giro 700. Le soglie di altri guardiani. La soglia di 6 u del censimento.

## 5. Esiti (sessione cloud)
| Controllo | Esito |
|---|---|
| censimento 691 a tempo reale, 12 scene (ramo 700) | 3 coppie «vero-scoperto» da 2,0-2,4 u, 17-21 u/s (vedi tabella) |
| stesse 107 coppie con la patch | 0 «vero-scoperto» |
| `misura-711` tempo reale, 12 scene | 44 fotogrammi >= 1 u, max 1,8 u · 13 u/s |
| `fine-arco-711` verde | ✅ 501 fotogrammi (469 vincitore, 32 deflect), max 0,7 u · 14 u/s |
| `fine-arco-711` rosso `CPM_NO_G711=1` | ❌ atteso: 10 fotogrammi oltre 30 u/s (48,9-90,6 u/s) |
| `mappa-unica` | ✅ verde |
| `ci-runner giro fine-arco-711` (+17 sentinelle) | ✅ 18/18 verdi |

### 5b. Giro con le sentinelle
`node ci-runner.mjs giro fine-arco-711` sulla 7.999.265 ricomposta: **18/18 verdi** (fine-arco-711, mappa-unica, test:logic, save-compat,
replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical,
battito-264, partita-vera, gk-dive-sync, schermate-97). `docs/governo/STABILITA.json` scritto dal runner NON e' committato.

## 6. Limiti
- Una corsa del censimento: le scene giocate cambiano fra corse. Non posso confermare che sul telefono non esista un salto di questi due
  scrittori in una scena che non ho giocato; nelle 31 scene misurate (12 + 12 + 7) non c'e'.
- Catena completa del motore: non girata (il gioco non cambia fuori dal banco); il resto lo fa il treno.

## 7. Aperto
- Voce nuova: applicare `docs/sviluppo/giro711-censimento691.patch` alla sonda del giro 691 (`ball-jump-census.mjs`) quando il giro 691
  entra in main: senza, il censimento a tempo reale continua a chiamare «salti» la conduzione del vincitore e i post-arco d'esito.
- Voce nuova: la tolleranza del censimento per gli scrittori continui (34 u/s per tutti) e' larga: a 0,05 s lascia passare fino a 3 u
  (1,5 × 1,7 + 0,5) come velocita'. Un tetto per scrittore (vincitore ~15 u/s, misurato 14) lo renderebbe piu' severo.
