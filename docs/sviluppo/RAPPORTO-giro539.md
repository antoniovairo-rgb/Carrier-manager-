# Giro 539 — dopo-partita: salto nei giri, partita intera nel treno (PO-523, riporto del giro 391)

Base: `main` 0056f90 (7.999.235). Ramo `sviluppo/giro539-dopo-partita`. Giro di **controlli**: il gioco (`src/`, HTML ricomposto,
`GAME_VERSION`) non è toccato, `docs/governo` nemmeno.

Decisione PO 18/11 16:40 (dubbio 2 del giro 270): «Entrambi» — salto all'85' nei controlli dei giri, partita intera nella verifica del treno.
La voce era «CONSEGNATA giro 391», ma il ramo `sviluppo/giro391-dopo-partita` (f77c4a7, base `lavoro/201` 29d758c8) non è mai salito su main.
Non l'ho unito: ho riportato a mano solo le sue cinque modifiche, adattate a main di oggi.

## 1. Misura su main: il difetto c'è ancora

Su main 0056f90 nessun file conosce la partita intera (`grep PARTITA_INTERA` su `tests/visual`, `.github`, `tools`: 0 risultati).
`lib/fischio-270.mjs` salta **sempre** all'85', anche nel treno: braccio rosso del guardiano (che legge workflow, ci-runner e piano di
main) **6/10**, con C2 «treno: nessun salto» fallito (`salti:[{da:10,a:85}]`, 15 minuti visti su 90).

## 2. Cosa cambia (uguale al giro 391, nomi col numero 539)

- `tests/visual/lib/fischio-270.mjs`: `partitaIntera539()` e `TETTO_INTERA539_MS` (2.400 s). Con `CPM_PARTITA_INTERA=1` niente salto e tetto
  di parete alzato; con `punteggio` (spazio-270, pari provocato dopo il 75') il salto resta. Il ritorno porta `intera`. `CPM_NO_G539=1` = prima.
- `.github/workflows/verifica-guardiani.yml`: `CPM_PARTITA_INTERA: '1'` nell'env del job `guardiani` (trenino, mappa, treno grande di notte).
- `tests/visual/ci-runner.mjs`: blocco `giro` toglie la variabile; `dopo-partita-539` nella riga della MAPPA della macchina del treno (e il suo file nel regex).
- `tests/visual/ci-treno-308.mjs` (`piano`): tabella `INTERA_539` = { partita-rigiocata-194: 1600, spazio-296: 900 }; rosso `CPM_NO_G539=1`.
- `tests/visual/dopo-partita-539.mjs` + script npm: guardiano (copia del 391 con base del rosso = main 0056f90).

Adattamenti a main: ancora del regex della MAPPA (su main c'è anche `notte-519`), obiettivo per parte ora **2.100 s** (OBIETTIVO_514, era 4.200)
e tetto **18** macchine (era 15): ricalcolato il piano qui sotto.

## 3. Misure a partita intera su main (banco di questa sessione, Chromium headless, senza contesa)

| controllo | col salto | a partita intera | attesa del fischio | esito |
|---|---|---|---|---|
| `spazio-296` (solo telefono) | **129 s** | **456 s** | 55 s → 389 s | verde in entrambi |
| `partita-rigiocata-194` (verde + rosso) | 243 s sul runner (DURATE) | **2.112 s** | 952 s + 1.029 s | verde, e il rosso si vede |

- Le due attese a partita intera di `partita-rigiocata-194` (952 e 1.029 s) superano il vecchio tetto di 900 s: senza `TETTO_INTERA539_MS`
  il controllo sarebbe uscito «niente fischio» (rosso falso). Il giro 391 aveva misurato 971/985 s con contesa: stesso ordine.
- Stima sul runner = banco × 0,74 (rapporto del giro 391): 2.112 × 0,74 ≈ 1.563 s → resta **1.600** in tabella. spazio-296: (456 − 129) × 2 formati
  × 0,74 ≈ +484 s su 468 → ~950 s, sopra i 900 della tabella del 391 di un 5%. Lascio 900 (stima, non misura del runner): il bilanciamento
  si ritara con le corse vere (dubbio 3).
- **Cosa vede in più la partita intera:** su `spazio-296` telefono il post partita a partita intera ha **4 riquadri** e il riepilogo della scelta
  «presente»; col salto all'85' **2 riquadri** e riepilogo «assente». È esattamente il motivo della decisione del PO: il salto nascondeva un pezzo
  del dopo-partita.
- Nel braccio rosso di `partita-rigiocata-194` la riapertura dopo il fischio (riga informativa) è «no», come nel 391; il verdetto si giudica su
  `confPrima` e non cambia.

## 4. Effetto sul piano del treno (mappa intera, `node ci-treno-308.mjs piano`, `CPM_TRENO_TIPO=mappa`)

| | parti | parte più lunga | somma |
|---|---|---|---|
| prima (`CPM_NO_G539=1`) | 74 | 3.600 s | 154.173 s |
| dopo | **75** | **3.600 s** | 155.962 s (+1.789 s, +1,2%) |

Con 18 macchine: 5 ondate prima e dopo (74/18 e 75/18). La parte più lunga non cambia (è `gol-eroe-154`). Il trenino paga la partita intera
solo quando tocca una riga con uno dei due controlli.

## 5. Guardiano `npm run dopo-partita-539` (statico + pagina finta in node, ~1 s)

A env del job del treno · B `ci-runner giro` toglie la variabile · C1 giro: salto all'85' · C2 treno: nessun salto, 90 minuti · C4 `punteggio`: il
salto resta · C3 tetto alzato solo a partita intera · E piano con le durate a partita intera · D i tre controlli usano `aspettaFischio270`.
**Verde 10/10 · rosso `CPM_NO_G539=1` 6/10 (esce 1)**; senza variabili gioca entrambi i bracci ed esce 0.

## 6. Rituali

- `dopo-partita-539` verde + rosso ✅ · `mappa-unica` ✅ · `deploy-326` ✅ · `treno-tempo-358` ✅ · `trenino-317` ✅ · `treno-330` ✅.
- ⚠️ `rilascio-312` **rosso 6 controlli, identico su main 0056f90 senza le mie modifiche** (stash): «nessuna unione Unione sviluppo/… in lavoro/…
  dal rilascio precedente» e «tag v7.999.236 sconosciuto» — dipende dallo stato dei rilasci manuali, non da questo giro. Non indagato.
- `node ci-runner.mjs giro dopo-partita-539`: **18/18 verdi** su 7.999.235 (guardiano + 17 sentinelle, fra cui `partita-vera` 695 s e `career-critical` 390 s), nessun rosso ripetuto.
- I file scritti dai rituali (`docs/governo/STABILITA.json`, foto e dati di `docs/collaudo-grafico/g0`) sono stati rimessi come erano.

## 7. Cosa NON cambia

Gioco, soglie di giudizio di ogni controllo, `DURATE-GUARDIANI.json`, `spazio-270` (salto di provocazione), i salti a 88' di
`lib/partita-v2.mjs`/`c184-provini`/`flussi-115` (dubbio 2 del 391, fuori ambito).

## 8. Aperto per il PO (dubbi del giro 391, ancora validi; applicata la prima)

1. `spazio-270`: il salto che provoca il pari resta anche nel treno.
2. Salti a 88' di `partita-v2`/`c184-provini`/`flussi-115`: fuori ambito per ora.
3. Durate: tabella nel piano finché `DURATE-GUARDIANI.json` (governo) non si ritara sulle corse vere — oggi stimo spazio-296 ~950 s contro 900.
4. Tetto di parete a partita intera 2.400 s (misurato fino a 1.029 s).
