# Giro 541 — controlli lunghi a 2× (PO-528, ripresa del giro 392)

Base `main` @ `35dda76` (7.999.237). Ramo `sviluppo/giro541-controlli-lunghi`. Giro di CONTROLLI: il gioco non cambia
(nessun file in `src/`, nessun `GAME_VERSION`, nessun file in `docs/governo`).

Parole del PO (BACKLOG PO-528, 18/11 17:15): «Controlli lunghi (30–95 minuti): leve scelte tutte e quattro → riuso di
una pagina per più scenari, velocità 2× nel banco, meno partite/semi per controllo, niente CPU lenta emulata nelle
cerimonie (con PO-517)».

## 1. Misura su main (prima di toccare)

**Durate vere, treno grande di stanotte** (corsa 47240862075, 04/12, runner GitHub; letto dal log del job «Riepilogo»).
`DURATE-GUARDIANI.json` è del 21/11 e non è più la fonte migliore.

| # | controllo | treno 04/12 (s) | `s` in DURATE (21/11) | velocità scritta su main |
|---|---|---|---|---|
| 1 | highlight-95 | 5.274 | 6.600 | '2' (già 2×) |
| 2 | assist-nome-98 | 3.068 (rosso noto) | 2.964 | **'4' → gioca a 1×** |
| 3 | gol-eroe-154 | 2.961 | 3.600 | **'4' → 1×** |
| 4 | coreografie-244 | 2.956 | 2.295 | — (cerimonia) |
| 5 | tabellone-521 | 2.851 | — | — |
| 6 | parata-100 | 2.619 | 2.040 | '2' |
| 7 | nomi-219 | 2.491 (rosso noto) | 2.910 | **'4' → 1×** |
| 8 | difesa-220 | 2.097 | 2.330 | **'4' → 1×** |
| 9 | ingresso-206 | 2.002 | 3.067 | — (cerimonia) |
| 10 | assist-298 | 1.858 | 1.826 | **'4' → 1×** |

**La premessa del giro 392 vale ancora su main.** `src/15-live-match.jsx:544` `MATCH_SPEEDS=[1,1.5,2]`; `readMatchSpeed`
riscrive a `"1"` ogni valore fuori lista. Misurato sul gioco vero (sonda `misura-541.mjs`, partita vera S12, autoplay
seedato come nomi-219): con `'4'` la preferenza letta in `playing` è **`"1"`**, con `'2'` resta **`"2"`**. Su main **63
script** di `tests/visual` scrivono `'4'` e giocano a 1×. In più oggi il tick è 1.700 ms (era 900 al giro 392): a 1× una
partita costa più di allora, quindi il guadagno del 2× conta di più.

⚠️ Non ho fatto girare per intero i tre più lenti (highlight-95 + gol-eroe-154 + assist-nome-98 ≈ 3 ore di runner): le
durate sopra sono quelle del treno di stanotte, che è la misura vera. Gli artifact del treno non si scaricano da questa
sessione (host dei blob negato dalla rete), il log del riepilogo sì.

## 2. Cosa ho riportato del giro 392 (non unito alla cieca)

Il ramo `sviluppo/giro392-controlli-lunghi` (`3305eb0b5`) è su una base di novembre (`29d758c8`, lavoro/201). Ho preso
solo:

- `tests/visual/assist-nome-98.mjs`, `nomi-219.mjs`, `difesa-220.mjs`, `assist-298.mjs` — una riga ciascuno:
  `localStorage.setItem('cpm-match-speed', '4')` → `'2'` (con commento). Patch con `assert count==1`.
- `tests/visual/controlli-lunghi-541.mjs` — il guardiano del 392 rinominato, base del rosso = `35dda76` (main prima del giro),
  interruttore `CPM_NO_G541` (anche `__CPM_NO_G541`).
- `tests/visual/package.json` — script `controlli-lunghi-541`.
- `tests/visual/ci-runner.mjs` — `controlli-lunghi-541` nella riga della MAPPA di `src/15-` (dove vivono `MATCH_SPEEDS`/`readMatchSpeed`).
- `tests/visual/misura-541.mjs` — sonda A/B (non guardiano).

**Non** riportato: le modifiche a `docs/governo/DURATE-GUARDIANI.json` (il mandato vieta docs/governo; la terza condizione
del guardiano 392, «durata scritta in DURATE», è tolta e le durate stanno qui). gol-eroe-154 resta a `'4'` come decise
il 392 (D2: k7 non valido sul banco anche a 1×, non rimisurato in questo giro).

## 3. A/B sulla stessa partita (sonda `misura-541.mjs`, banco, 2 partite alla volta)

| seme | '4' (= 1×) | '2' (= 2×) | risparmio | stessa partita? |
|---|---|---|---|---|
| 101 | 246 s | 208 s | −15% | 0-0 in entrambi |
| 102 | 328 s | 280 s | −15% | 3-0 in entrambi |
| 101 (ripetuta) | 249 s | 189 s | −24% | 0-0, highlight 7/7 risolti in entrambi |

Il primo conteggio delle scene (6 contro 5, 8 contro 7) era la sonda: campionava la fase ogni 250 ms e a 2× perdeva
una scelta breve. Contando dalla timeline del gioco (`ActionResolved`) gli highlight sono **7 = 7**.

Stima (dichiarata come stima): −15/−24% sui quattro controlli = 0,15-0,24 × (3.068 + 2.491 + 2.097 + 1.858) s ≈
**24-38 minuti di macchina** a ogni treno grande.

## 4. Guardiano `npm run controlli-lunghi-541` (statico, ~1 s)

- **Verde:** premessa sul `readMatchSpeed` vero (estratto da src/15, eseguito in node: `'4'`→1, `'2'`→2); i quattro
  controlli scrivono solo velocità che il gioco tiene e almeno una volta `'2'`. Esito: ✅.
- **Rosso** (`CPM_NO_G541=1`, controlli letti da `35dda76`): esce 1 con «scrive cpm-match-speed = 4, che il gioco
  riscrive a 1» per 4/4. Il guardiano fa la prova del rosso da sé a ogni esecuzione. Esito: ✅ visto.
- Censimento informativo: altri **59** script scrivono ancora `'4'` (fra cui chiusura-99, esiti-218, carriera3-94).
- `npm run mappa-unica`: ✅ verde col verde, rosso con la mappa vecchia.

## 5. Corsa vera di un controllo passato a 2×

**assist-298** (`npm run assist-298`, banco, 04/12, ramo del giro, velocità `'2'`): **✅ verde e il rosso si vede**.
- Verde: 27 scene giudicate su 27, passaggi riusciti 100%, **difetti 0** (stesse 27 scene del giro 392).
- Rosso: 9 scene, passaggi riusciti 77,8%, visti «fallito» 66,7%, **18 difetti** (come al giro 392).
- Durata: 2.557 s sul banco, sette partite una dopo l'altra (non confrontabile col runner, 1.858 s: macchine diverse; il
  risparmio vero è l'A/B del §3).

Non rigiocati per intero in questo giro: nomi-219, difesa-220, assist-nome-98 (al giro 392 verdi/rossi invariati a 2×;
nomi-219 e assist-nome-98 sono rossi noti su main già a 1×). Li giudica il treno: dichiarato.

**Rituale** `node ci-runner.mjs giro controlli-lunghi-541` sul banco (04/12, 7.999.237 + ramo): **18/18 verdi** —
controlli-lunghi-541, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico,
griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera (703 s),
gk-dive-sync, schermate-97. Le foto di `docs/collaudo-grafico` e `STABILITA.json` scritte dal runner sono state
ripristinate (fuori ambito del giro).

## 6. Cosa resta aperto (per il PO)

- **Le altre tre leve non sono applicate** (riuso di una pagina, meno semi, niente CPU lenta nelle cerimonie): il giro 392
  le aveva giudicate a rischio alto/medio (una pagina stanca non è il gioco, 7.483; pavimenti di copertura già sul filo;
  la CPU ×2 è l'unica cosa che rende «da telefono» gli fps di ingresso-206/coreografie-244). Restano dubbi D1-D4 del
  rapporto 392, che riporto invariati: consigliata (1) per ognuno.
- **59 script ancora a `'4'`**: vanno passati a lotti, ognuno con la sua prova verde+rosso a 2×.
- **nomi-219 e assist-nome-98 sono rossi noti su main** (ROSSI-DICHIARATI): questo giro non li cura; il 2× non cambia il
  motivo del rosso (vedi §5 per quanto misurato).
- `DURATE-GUARDIANI.json` (21/11) andrebbe riletto dal treno: lo fa la madre o la prossima taratura, non un giro.
