# Giro 688 — PO-887: il portiere non si sposta mentre leggi

Ramo `sviluppo/giro688-portiere-lettura`, creato da `sviluppo/giro680-tiri-367-carico` (a4f12359). GAME_VERSION e docs/governo non toccati.

## Il difetto (dal giro 680)
Nelle scene il ciclo del pressing (src/15, «Continuous AI pressing during all HL phases») gira a orologio da polso (550-700 ms) senza tetto
di giri e a ogni giro porta il portiere avversario logico verso la y dell'eroe: il lato libero del tiro fuori (blocco del giro 367) dipende
da quanto il giocatore legge prima di scegliere. gi86 dopo ~8 giri: testa fuori a 5-8 m dal palo.

## Misura prima di correggere
1. **Banco, scena forzata (corpi spenti), y del portiere ospite giro per giro** (sonda usa e getta): gi86 51 → 54,3 al 4° giro → 61,5
   all'8° → **72 (il limite del clamp) dal 18°**; gi62 51 → 58,1 all'8° → 65,4 al 25° e ancora in moto. Riprodotto.
2. **Partita vera** (sonda nuova `sonda-688.mjs`: provino, nessuna forzatura, nessuna scelta per 7-9 s di parete, `__CPM_REC` conta chi
   scrive): in 2 partite **tutte le scene d'attacco le muove il brain (B3, `scenaMuovi`)**, che ha gia' il tetto di 8 passi: portiere
   51,4-51,5 in 15 giri · 49,1 → 50,6 e fermo dal 6° giro in 13. Il vecchio ciclo in partita vera gira solo nei **piazzati** (portiere che
   scivola verso 50: 51,9 → 50,8 in 15 giri) e nelle **scene difensive** (il portiere ospite e' dall'altra parte del campo).
   Quindi sul telefono, in partita, **il difetto come descritto (tiro di testa fuori a 5-8 m) non si riproduce**: dove il giocatore tira
   nelle scene d'attacco il portiere lo muove gia' una funzione pura della scena. Il ciclo senza tetto vive dove il motore non c'e':
   **scene forzate** — il banco **e la revisione delle scene del PO** («Rivedi», `ReviewWizard` in src/19, che passa da `__CPM_FORCE_SIT`) —
   e dove la sua regola resta attiva anche in partita (piazzati, difensive).
3. Misurato anche: in una pagina che forza piu' scene di fila il portiere **eredita** la posizione della scena prima (nessuno lo rimette in
   porta senza il motore): due forzature di gi86 sulla stessa pagina, al 12° giro 63,8 e poi 68,4.

## Cosa cambia (src/15, ricomposto)
Nel vecchio ciclo i **portieri** (ospite e di casa, nel gioco aperto e nei piazzati) non fanno piu' un passo a ogni giro: partono dalla y
**fotografata** alla prima scrittura della scena (dentro l'updater, dalle posizioni gia' in scena) e fanno **al piu' 4 passi** della loro
regola di prima. y = funzione pura di (base, passi, eroe), come gli 8 passi di B3. Perche' 4: e' il giro a cui `tiri-367` giudica dal giro
680 (gi86 a 0,7-2 m dal palo); 8 lasciava gi86 a ~61-62 di y, dove la testa fuori era gia' oltre il tetto. La chiave di scena porta anche
il progressivo delle forzature: **una scena aperta da una forzatura parte dal centro della porta (y 50)**, lo stesso punto dello
schieramento dei piazzati senza motore; in partita vera (nessuna forzatura) la base resta la posizione corrente. Testimone
`__CPM_GK688` (con `__CPM_REC` o sul banco). Rosso `__CPM_NO_G688` = ciclo di prima.

## Cosa NON cambia
Gli altri venti giocatori del vecchio ciclo (si muovono come prima). B3 e il motore. Le x dei portieri. I bound dei portieri del gate.
Il blocco del giro 367 e le sue soglie. Le soglie di ogni guardiano.

## Guardiano `npm run portiere-688` (verde poi rosso `CPM_NO_G688=1`)
- **A** quattro scene forzate (gi86 testa, gi62 di prima, gi13 piazzato, gi31 difensiva): y dei due portieri al 5° e al 12° giro.
  Verde: uguali (|Δ| ≤ 0,05). Misurato: 0,00 su tutte (gi86 57,9 · gi62 55,1 · gi13 50 · gi31 50,3). Rosso: gi86 si sposta di **7,6**
  (62,1 → 69,1) → rosso riprodotto.
- **B** «Rivedi»: gi86 forzata due volte sulla stessa pagina, al 12° giro stessa y (57,9 e 57,9). Prima della base al centro: 63,8 e 68,4.
- **C** il tiro: gi86 testa naturale, fuori, scelta al **10° giro** (corpi accesi). Verde 2 su 2 sotto il tetto (0,72 · 0,71 m, tetto
  3,09). Nel rosso solo informativa: 0,72 e **6,45 m** (la spinta dipende anche dal tuffo, come nel giro 680).
- Sonda `sonda-680` col tetto: gi86 al 4° giro 0,71-0,76 m e al 10° giro 0,71-0,74 m (stesso lato, stesso bersaglio): il tempo di lettura
  non decide piu'.
- Riga nella MAPPA (src/15). `npm run mappa-unica` verde. Le durate (`docs/governo/DURATE-GUARDIANI.json`) non le scrivo: governo.

## Esiti dei controlli
Catena del giro: `node ci-runner.mjs giro portiere-688 tiri-367 portiere-295` (= i tre + le 17 sentinelle).

**20/20 verdi al primo giro, nessun passo riprovato**: portiere-688 (verde + rosso, 208 s) · tiri-367 (468 s) · portiere-295 · mappa-unica ·
test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico · griglia-mobile · render-3d-023 · tunnel-285 · home-298 ·
web-237 · career-critical · battito-264 · partita-vera · gk-dive-sync · schermate-97.
`docs/governo/STABILITA.json` scritto dal runner: rimesso com'era (governo).
validate-situations (il gate delle 191 scene forzate, che il cambio tocca): **14/14 PASS**, fingerprint 00001505, 0 failure, golden invariato (783 s).

## Cosa resta aperto
- Voce nuova (strumenti): sul banco le scene forzate **non hanno il motore**, quindi i ventidue (e fino a oggi il portiere) li muove il
  vecchio ciclo, mentre in partita vera nelle scene d'attacco li muove B3. Ogni sonda che misura posizioni in scena forzata misura un
  posizionamento che il telefono nelle scene d'attacco non ha (gi86: portiere a y 72 sul banco contro ~51 in partita).
- Voce nuova (gioco, da decidere): gli altri venti giocatori del vecchio ciclo restano senza tetto (oscillazioni a `_T`): e' movimento di
  vita voluto (5.47.12, «always move»), ma nelle scene difensive e nella revisione la loro posizione alla scelta dipende ancora dal tempo
  di lettura. Non toccato: nessuna misura dice che decida un esito.
- Il rosso 393 di `tiri-367` instabile (voce del giro 680) resta com'era.
