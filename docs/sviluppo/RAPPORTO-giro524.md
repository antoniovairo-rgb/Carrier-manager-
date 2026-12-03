# Rapporto giro 524 — PO-671 «il fallo cercato: in area rigore, fuori area punizione»

Ramo `sviluppo/giro524-fallo-cercato`, creato da `origin/main` (c97fbde). GAME_VERSION, main, `docs/governo` e
`ROSSI-DICHIARATI` non toccati.

## Prima di tutto: il difetto c'è ancora su main? Sì.
- Il BACKLOG dice «CONSEGNATO giro 389 · attende treno». Misurato: il commit del giro 389 (`a3555f4`, ramo
  `sviluppo/giro389-fallo-cercato`) **non è antenato di main** (`git merge-base --is-ancestor` → falso). La correzione non è
  mai salita su un vagone.
- Il codice di main, `src/14-motore-possesso.jsx` (`risolviEroe.eventi`, ramo `fouled|win_freekick`), è ancora quello di prima:
  `E('fallo',{per:H.team===HOME?AWAY:HOME, x:H.x, y:H.y})` — la punizione va a **chi difende**, nel punto dell'eroe **del motore**,
  e nessun `fermoSet` (né rigore né punizione).
- Misura (guardiano `fallo-389` col rosso `CPM_RED=1` → `__CPM_NO_G389`: con l'interruttore acceso il ramo nuovo non esiste e si
  esegue esattamente la riga di main):
  - scena 150 forzata riuscita a 88/50, 83/50 (in area) e 75/50 (fuori): ogni volta **un «fallo» per gli avversari a 69,2-69,3 /
    34,4-34,5** (il punto dell'eroe del motore, non quello della caduta), **nessun rigore, nessuna punizione**;
  - partita vera (seme «Dbg389»): 1 fallo cercato riuscito al 1' con l'eroe del motore a 84,4/22,6 → **punizione agli avversari**,
    nessun rigore.
  - esito: **FALLITO (12)**.

⚠️ Non ho fatto girare una copia separata del build di main: la prova del «prima» è il braccio rosso sul build del ramo, che
per costruzione percorre la stessa riga di main (`_p389` nullo → `E('fallo',{per:altri})`, `_fischia389` esce subito).

## Causa (misurata dal giro 389, confermata qui)
`risolviEroe.eventi` (src/14): (1) `per` = squadra di chi difende; (2) il punto è `g[HERO]` del motore, che la scena non aggiorna;
(3) l'evento è solo racconto: nessun `fermoSet`, e `chiedi.riprendi` riparte su azione.

## Cosa cambia (porto del giro 389 sulla main attuale, `git cherry-pick -n a3555f4`)
I tre file di `src/` si sono applicati **senza conflitti**; conflitto solo in `tests/visual/ci-runner.mjs` (riga della MAPPA),
risolto tenendo la MAPPA di main e aggiungendo `fallo-389` in testa alla riga `src/14-`. HTML ricomposto da zero
(`CPM_FORZA_BUILD=1 node tools/build-src.mjs`, `check-src`: IDENTICO BYTE PER BYTE).
- **src/14** `falloCercato389(adv,y)` (pura): dentro l'**area disegnata** (`AREA343`, linea compresa) → rigore; fuori →
  punizione dal punto (già fuori dall'area disegnata, quindi coerente con `fuoriArea343` del giro 343).
- **src/14** `risolviEroe.eventi`: col punto della scena (`d.punto389`, solo `win_freekick`) niente «fallo» per gli avversari; il
  fallo diventa `S.pend389`, fischiato da `_fischia389()` alla ripresa (`fermoSet('pen'|'foul', lato dell'eroe, …)`). Rigore sul
  dischetto, battitore secondo il patto dei giri 249/257.
- **src/15** `handleAction`: passa `punto389 = pPos` solo sul fallo cercato riuscito.
- **src/04** gancio solo-collaudo `__CPM_OFFRI389` (attivo solo con `?cpmtest=1`).
- **tests/visual**: `fallo-389-test.mjs`, `misura-389.mjs`, `partite-389.mjs`, script `fallo-389`, riga MAPPA `src/14-`.
- Il rapporto originale del giro 389 (`docs/sviluppo/RAPPORTO-giro389.md`) entra col porto: contiene i dubbi per il PO, ancora
  validi (area disegnata vs regola del motore; rigore sempre fischiato; chi batte).

Nome del guardiano e interruttore restano quelli del giro 389 (`fallo-389`, `__CPM_NO_G389`): il codice è quello, rinominarlo
avrebbe solo moltiplicato i nomi.

## Cosa NON cambia
- La regola dei falli decisi dal motore (≥ 84 · ≤ 20, un contatto su quattro, PO-190).
- Gli altri falli subiti in scena (`fouled`, esiti falliti di altre scene): restano la riga «fallo» di prima (dubbio 4 del 389).
- La simulazione fallita (giro 98 D3-bis): nessun fermo.
- GAME_VERSION (lo bumpa il rilascio automatico).

## Misura DOPO (braccio verde, stesso guardiano)
- A regola pura su 8 punti (fascia grigia compresa): 8/8.
- B scena forzata 88/50 e 83/50 → **rigore per noi sul dischetto (89/50)**, nessun «fallo» agli avversari.
- C 75/50 → **punizione per noi a 75/50**.
- D fallita → nessun fermo (eventi: conduzione, contrasto, rammarico).
- E partita vera «Dbg389»: **3 falli cercati riusciti → 1 rigore (1', 82,4/20,1, scena del rigore aperta) + 2 punizioni per noi
  (19' a 80,3/53,6 · 45' a 80,1/43,0), 0 agli avversari**.
- esito: **PASS**.

## Controlli
- `npm run fallo-389`: verde PASS · rosso FALLITO (12) — sopra.
- `npm run mappa-unica`: ✅ verde col verde, rosso con la mappa vecchia.
- `node ci-runner.mjs giro fallo-389` (guardiano + 17 sentinelle): **18/18 verdi** su 7.999.228 (fallo-389 307 s · mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico · griglia-mobile · render-3d-023 · tunnel-285 · home-298 · web-237 · career-critical · battito-264 · partita-vera 705 s · gk-dive-sync · schermate-97), nessun passo instabile. Il registro `docs/governo/STABILITA.json` e le foto `docs/collaudo-grafico/` scritte dal runner sono state ripristinate, non committate.

## Cosa resta aperto
- I guardiani della zona che il giro 389 aveva lasciato al treno (`fallo-cercato`, `rigore-191`, `piazzato-204`,
  `rigorista-249/257`, `rigore-79`, `difesa-343`, `esiti-241/218`, `tabellino-228`, `scene-190`, `tetto-202`) e la catena
  completa li giudica il trenino della riga `src/14-` (toccata) su `lavoro/**`. Non li ho girati in questo giro: non posso confermarne l'esito.
- I quattro dubbi per il PO del rapporto 389 restano da confermare (le scelte consigliate sono già applicate).
- Nel BACKLOG la voce dice «CONSEGNATO giro 389 · attende treno» ma quel ramo non è mai entrato: la madre aggiorni la voce
  (non l'ho toccata: `docs/governo` è fuori ambito per i giri).
