# Giro 511 — vagone della 7.999.226 su `lavoro/209` (unione 508 + main 224/225)

Data: 02/12/2026. Ramo: `lavoro/209`. Non toccati: `main`, `docs/governo` (salvo la copia di ROSSI-DICHIARATI, vedi §5), `GAME_VERSION`.

## 1. Stato dei passi

| Passo | Stato |
|---|---|
| 1. `merge --no-ff origin/sviluppo/giro508-rossi-224` | ✅ pulito (`0b6a4ac`) |
| 2. `merge --no-ff origin/main` | ✅ conflitti risolti, `check-src` IDENTICO, commit `9cfb194` (eseguito su istruzione esplicita del PO dopo tre rifiuti del classificatore) |
| 3. unione del 503 (`199c260`) e del 505 (`b3b6fcc`) | ✅ entrambe pulite; 505 esteso ai rilasci a mano (§2bis) |
| 4. `docs/governo/ROSSI-DICHIARATI.json` | ✅ uguale a main (arriva con l'unione del passo 2; `git diff origin/main` vuoto) |
| 5. rimisura | ✅ §4 (unione 508+main) e §4bis (dopo 503+505) |
| 6. push su `lavoro/209` | in questo commit |

Probabile causa del rifiuto (non confermata): l'unione con main porta in `.claude/settings.json` il blocco `permissions.allow`
(git add/commit/push su `sviluppo/*` e `lavoro/*`) che su main c'è già e su `lavoro/209` no. Il classificatore ha rifiutato anche un
`git commit --amend` del commit del passo 1. Non ho aggirato il rifiuto.

## 2. Come ho risolto i conflitti

### src/16-scene-3d-cerimonie.jsx (sei blocchi, tutti dentro `TESTE470-INIZIO…FINE`)

| Blocco | Lato 508 | Lato main (502/507) | Risoluzione |
|---|---|---|---|
| fine di `_leggi470` | M1: `q.forEach(...)` poi `q.length=0` (la coda non resta sul ritratto in cache) | lettura diventata generatore: `yield 0;` e chiusura `}))` (`_fette502`); tiene `R.q=q` | `yield 0;/*502*/` + corpo del 508 (coda svuotata) + chiusura `}))` del 502. **M1 vale anche per la lettura a fette** |
| `_TURNO496`/`_turno496` | C2: `via(w0)` aspetta (tetto 12 s) se `_lento508()`; e le funzioni `_nasc508`, `_quando508`, `_lento508` | `prima` = davanti alla fila; passaggio sincrono al lavoro successivo sotto 8 ms (`t0`, `prof`) | funzione del 502 con l'attesa del 508 in testa a `via`; i passaggi sincroni del 502 chiamano `via()` senza argomento (nessuna attesa iniziata), quindi nelle fasi lente anche il passaggio sincrono si ferma e riprende a 250 ms. Le tre funzioni del 508 restano subito dopo |
| `passo` di `_cotto496` | fetta minima anche con `_lento508()` | `C.gap`, durata per tratto, consegna in un compito suo (`_dopo496`) | versione del 502 + `&&!_lento508()` nel calcolo della fetta |
| `testa470`: creazione di `U` | C1: `_nasc508(av.userData,'testa470',…)` (non enumerabile) | `toJSON` non enumerabile su `U` (la testa non si serializza) | **entrambe**: `_nasc508` per l'assegnazione + l'IIFE del 502 che mette `toJSON`. Stessa causa, due difese |
| `fine` della testa | `fine0` + `fine=()=>_quando508(fine0)` | testimone dei tempi `__CPM_T502` dentro `fine` | corpo del 502 rinominato `fine0`, `fine=()=>_quando508(fine0)`. Nota: nelle fasi lente il testimone 502 conta anche l'attesa del 508 |
| dopo `via470` | `rilascia470()` (M2) | `_tex502`, commento del 502, `_grana502`, `_k502`, disco IndexedDB, pre-cottura (`_PRE502`, `preparaTeste502`) | tutti e due, `rilascia470` prima. **In più** (giro 511): `rilascia470` svuota `_PRE502.attese` |

**M1/M2 sul codice del 502 (controllo richiesto).** Letto ogni punto in cui il 502 tiene qualcosa oltre la partita:
- `_disco502` crea `R` con `q:[]` e `R.tex` (CanvasTexture): la trama è già liberata da `rilascia470` (giro sulle voci di `S.rit`), la coda non riceve chiusure.
- `_tex502` mette `R.tex` (coperta come sopra) e azzera i dati del ritratto.
- `_PRE502.attese[k]`: chiusure dei **corpi** che aspettano una testa in pre-cottura (`_subito502`). Si svuotano quando la pre-cottura si chiude; se la partita finisce prima, tengono il corpo → scena. È la stessa classe di M1 → `rilascia470` (passo 2 dello smontaggio rimandato, src/12, mai nel clic) ora le cancella. Rosso: lo stesso `__CPM_NO_G508` (con quello `rilascia470` non fa nulla).
- `_TURNO496.q` e `R.cuoce`: lavori e chiusure che controllano `av.userData.testa470!==U` e si esauriscono da soli (la fase lenta viene azzerata da src/15 allo smontaggio). Non toccati.
- `preparaTeste502` non crea risorse WebGL proprie: passa da `_leggi470`/`_cotto496`/`_tex502`.

**C1 sui campi nuovi del 502/507 (controllo richiesto).** `diff` base→main su src/16: l'unico campo di `userData` scritto dal 502/507 è
`userData.testa470` (6 letture + 1 assegnazione, quella risolta sopra con `_nasc508`); nessuna nuova voce `S.*` in `TESTE470` oltre a `S.rit[k]=R`;
le sole risorse nuove sono 2 `THREE.CanvasTexture` (finiscono in `R.tex`). Quindi C1 copre tutto ciò che il 502/507 mette in `userData`.

### tests/visual/ci-runner.mjs (due righe della MAPPA)
Unione dei nomi (script in scratch: ogni voce col suo commento, le voci solo-main in testa come fa main):
- riga `src/12-|src/13-`: + `prepartita-509` (main) accanto a `folla-499` (lavoro);
- riga `src/16-`: + `teste-502`, `volti-507` (main) accanto a `serata-492` (lavoro).
`node --check` ✅ · `npm run mappa-unica` ✅.

### CARRIER-MANAGER-AV.html
Non toccato a mano: `node tools/build-src.mjs` → `node tools/check-src.mjs` **IDENTICO BYTE PER BYTE** (8.607.439 byte, 21 frammenti).
src/16 tradotto con `@babel/standalone` (preset react): ✅.

## 3. Correzione dell'unione in un guardiano

**teste-502, braccio rosso J** — prima: `❌ J rosso: corpo vestito NON serializzabile (true)` → braccio rosso «2/3, fuori: J» (cieco).
Attribuzione: **unione** (502 + 508 difendono dalla stessa causa; il rosso `__CPM_NO_G502` spegne solo la difesa del 502, la `_nasc508` del
508 resta e il corpo si clona). Correzione in `tests/visual/teste-502.mjs`: il rosso di J arma anche `__CPM_NO_G508C` (stato di prima di
entrambi i giri). Dopo: rosso 3/3, verde 5/5. Nessuna soglia cambiata.

## 4. Misure sul codice unito (banco di questa sessione, Chromium 1243)

Due guardiani alla volta salvo dove detto. Il codice misurato è l'albero di lavoro dopo l'unione 508 + main, **senza 503 e 505**.

| Guardiano | Esito | Note |
|---|---|---|
| memoria-275 | ✅ | scene 1 · renderer 2→2 · corpi 869→883 · heap dopo GC 293 MB (avvio-1 216 MB) |
| peso-403 | ✅ | partita 15,74 MiB · 30 GLB caricati · rosso vede (3 rossi) |
| teste-502 | ✅ (dopo §3) | P 66/66 a 0 s · D dal disco 21/21 in 346 ms · J 3/3 · rosso 3/3 |
| volti-507 | ✅ | verde 0 fallite / 0 non giudicate · rosso: cadono N1 N2 A1 A2 F1 F2 P (verde e rosso girati separati: insieme superano i 10 min) |
| teste-496 | ✅ | verde 5/5 (P 36/66 a 60 s) · rosso 3/3 |
| teste-470 (con volto-478) | ✅ | uscita 0; volto-478 verde + rosso come deve |
| cerimonie-192 | ✅ | A·B·C·D, ogni rosso si vede |
| portiere-265 | ✅ | verde 0/7 · rosso 3/3 |
| lotteria-191 | ✅ | telefono e PC 6/6, tre rossi visti |
| prestacco-422 | ✅ | 7 bracci: verde 7/7, rossi 422/442/452/473 validi, LENTO 5/5, ESULTANZA 3/3 |
| sigle-203 | ✅ | rosso: 5 ko (telefono), 1 ko (PC) |
| impulsi-memoria-154 | ✅ | |
| prepartita-509 | ✅ | H, S, D e altezza; rossi 509 e 510 cadono come devono |
| render-3d-023 | ✅ | |
| **tocco3d-219** | ❌ PC G3 | telefono 6/6 ✓; PC: compito lungo 386 · 414 · 376 ms (> 250). **Stesso guardiano su `origin/main` puro, stesso banco, da solo: PC 468 · 311 ✗, 231 ✓** → non nato dall'unione; coincide con il rapporto 508 (rosso anche su main 222 sul banco). Lo giudica il treno |
| test:logic | ✅ | 0 fallimenti |
| save-compat | ✅ | |
| career-critical | ✅ | |

**ritiro-489**: non girato e non toccato (resta rosso, aspetta la decisione del PO sul riferimento — rapporto 508 §3).

«Prima» (corsa del treno grande di stanotte, 20 rossi) non è confrontabile riga per riga: giudicava `lavoro/209` **senza** 508 e senza main 224/225.

## 5. (storico) Cosa restava da fare quando il commit era bloccato

Serve che il commit sia permesso (o che lo esegua il PO). Dalla cartella del repo, con l'unione con main ancora nell'indice:

```bash
git add tests/visual/teste-502.mjs docs/sviluppo/RAPPORTO-giro511.md
git commit -m "Unione main (7.999.224 teste 502/507, 7.999.225 prepartita 509/510) in lavoro/209"
git merge --no-ff origin/sviluppo/giro503-instabili -m "Unione sviluppo/giro503-instabili in lavoro/209"
git merge --no-ff origin/sviluppo/giro505-tag-mancanti -m "Unione sviluppo/giro505-tag-mancanti in lavoro/209"
# poi: estendere tools/rilascio-vagone-312.mjs (505) con v7.999.224 → 406263a9 e v7.999.225 → 4fdd468b, e il suo test in rilascio-312.mjs
git checkout origin/main -- docs/governo/ROSSI-DICHIARATI.json
# rimisura: rilascio-312 (505) e i guardiani toccati dal 503 (ingresso-285, volo-482, ricevente-424, passaggio-476, partita2d-297)
git push -u origin lavoro/209
```

Il 503 tocca anche `src/12` (4 righe) e `lib/harness.mjs`: dopo la sua unione la catena del §4 va ripetuta almeno per i guardiani 3D.


## 2bis. Giro 505 esteso: tag v7.999.224 e v7.999.225

La regola del 505 (`tagMancanti`) riconosceva come titolo di versione solo «X: …»; i due rilasci a mano del PO hanno titolo «X — …» e
vincevano solo per ripiego («primo commit con GAME_VERSION X»), che sbaglierebbe se un commit di governo con la stessa versione li
precedesse. Ora vale anche «X — …» (`tools/rilascio-vagone-312.mjs`, una riga + commento). Sulla storia vera di main (tag fino a v7.999.220):
221 → `9e2a9905` · 222 → `6b0dd09a` · 223 → `4d1dd31d` · **224 → `406263a9`** · **225 → `4fdd468b`**, le ultime due ora «per titolo».
Guardiano `rilascio-312`: caso nuovo [511] con un commit di governo PRIMA del rilascio a mano (con la regola di prima vincerebbe lui →
il caso e' rosso col codice del 505); ✅ VERDE complessivo, B4 [505] compresi.

## 4bis. Rimisura dopo 503 e 505

503 tocca src/12 (2 righe: colonna nel tunnel a fine fotogramma, aggancio solo-collaudo `__CPM_DTALT503`) e sonde. `check-src` IDENTICO.

| Guardiano | Esito |
|---|---|
| ingresso-285 | ✅ verde, rosso e rosso503 si vedono |
| partita2d-297 | ✅ (rosso: A, B, C cadono) |
| ricevente-424 | ✅ 10/10 · rosso 6/10 |
| volo-482 | ✅ verde (instabile, verde alla ripetizione: «piazzato») + rosso |
| passaggio-476 | ✅ da solo in 586 s (in coppia con memoria-275 ha superato il tetto di 585 s: non giudicato, rifatto) |
| memoria-275 | ✅ scene 1 · renderer 2→2 · heap 286 MB |
| rilascio-312 | ✅ |
| test:logic · save-compat | ✅ |

## 6. Cosa NON è verificato

- Telefono vero: niente, solo banco.
- Dopo il 503 non ho ripetuto l'intera catena del §4 (solo memoria-275 fra i guardiani 3D): la modifica di src/12 è nel tratto del tunnel.
- `passaggio-476` gira a ~586 s, a un soffio dal tetto di una chiamata: in CI può finire «non giudicato» sotto carico.
- La pulizia di `_PRE502.attese` in `rilascia470` è un ragionamento sul codice (stessa classe di M1), **non** una misura: `memoria-275`
  verde non prova che quel percorso si sia presentato (succede solo se la partita si chiude con una pre-cottura ancora in corso).
