# Rapporto giro 537 — PO-521: la festa a fine partita giudicata su partite GIOCATE, riportata su main

Ramo `sviluppo/giro537-festa-giocata`, partito da main (`0056f90`, 7.999.235). `GAME_VERSION`, main e `docs/governo` non toccati.
Tutte le misure sono del banco (sessione cloud, Chromium headless, GLB spento, velocità 2×), nessuna è del telefono.

## Da dove parte

Il giro 385 (ramo `sviluppo/giro385-festa`, commit `c886133` + rapporto `fc46c20`) aveva scritto il controllo chiesto dal PO il 18/11 16:40
(giro 266, dubbio 1: «Sì, controllo a parte», partite vinte **giocando**, «persa → nessuna festa» esito valido). Quel ramo non è mai salito
su main ed è ~330 commit indietro: **non l'ho unito**. Ho confrontato il punto del gioco che il controllo legge e l'ho riportato a mano.

## Serve ancora? (misura su main)

- Su main la regola del fischio (`_goEndOrCeremony`, src/15) è la **stessa** del giro 385: premiazione (`titleStakes`) → big win (finale KO o
  mw ≥ 9) → festa del 23/09 (vinta E partita importante, oppure prestazione super: voto ≥ 8, ≥ 2 gol, gol+assist ≥ 3) → nessuna scena.
  Le quattro righe toccate dal giro 385 esistono identiche su main (solo spostate di ~45 righe).
- Su main **nessun guardiano** giudica la festa su partite giocate: `festa` (942), `festa-3d`, `festa-57`, `festa-79`, `festa-oro-251`
  provocano la vittoria o le statistiche. Quindi il controllo serve ancora.
- Il comportamento del gioco è quello atteso (tabella sotto): **nessun difetto trovato**, nessuna correzione al gioco.

## Cosa cambia

1. **`tests/visual/festa-537.mjs`** (`npm run festa-537`): il guardiano del giro 385, con i nomi del giro 537. Ogni partita si gioca intera col
   pilota automatico seedato (nessun risultato forzato), dal salvataggio `fixtures/save-c177-s5w20.json` (c:N) o dal provino (p:N); legge
   tabellone (`__CPM_SCORE`), fase `ceremony`, punteggio a schermo nella fascia `[data-cpm="box-fischio"]`, ingressi della regola
   (`__CPM_FESTA942`) e ramo del fischio (`__CPM_FESTA537`). Verde: vinta con merito → festa col punteggio del tabellone; vinta senza merito,
   pari, persa → nessuna festa; copertura minima (una vinta con festa + una non vinta), altrimenti «non giudicato» = rosso.
2. **src/15** (`_goEndOrCeremony`), attive **solo con `?cpmtest=1`** (`_CPM_TEST`): testimone inerte `__CPM_FESTA537` e difetto provocato
   `__CPM_NO_G537` (festa su ogni partita + punteggio della fascia rovesciato). Per i giocatori nessun ramo nuovo. HTML ricomposto
   (`build-src`), `check-src` allineato.
3. **MAPPA**: `festa-537` in testa alla riga `[/src\/15-/ …]` di `ci-runner.mjs`; script in `package.json`. `mappa-unica` verde.

## Cosa NON cambia

La regola della festa, le soglie del merito, le cerimonie, il punteggio mostrato ai giocatori. Nessun altro guardiano toccato.

## Partite giocate (main + patch inerte)

| Seme | Tabellone | Eroe (gol · assist · voto) | Ramo | Festa a schermo | Giudizio |
|---|---|---|---|---|---|
| c:1 | 0-1 persa | 0 · 0 · 5,9 | nessuna | no | verde |
| c:2 | 4-0 vinta | 2 · 0 · 8,0 | festa | «4 – 0» | verde |
| c:3 | 1-1 pari | 1 · 0 · 7,3 | nessuna | no | verde |
| p:3 | 1-1 pari | 0 · 1 · 6,7 | nessuna | no | verde |
| p:2 | 1-1 pari | 0 · 1 · 6,8 | nessuna | no | verde |

c:1, c:2, c:3 hanno dato lo stesso tabellone e le stesse statistiche del giro 385 (main di oggi, dieci giorni dopo). **p:3 e p:2 no**: nel 385
p:3 era 2-0 vinta con festa e p:2 0-0; oggi sono 1-1. Il provino è cambiato in mezzo, ed è il motivo per cui il guardiano gioca una lista
lunga fino alla copertura invece di fidarsi di un seme.

## Controlli

| Controllo | Esito | Durata |
|---|---|---|
| `festa-537` verde | 5 partite · 1 vinta con festa · 4 non vinte senza festa · 0 difetti · 0 non giudicate | ~13 min |
| `festa-537` rosso (`__CPM_NO_G537`) | 3 partite · 3 difetti visti: festa su persa 0-1 · «0 – 4» contro 4-0 · festa su pari 1-1 | ~6,5 min |
| `mappa-unica` | verde col verde, rosso con la mappa vecchia | <1 min |
| `test:logic` | 51/51 | ~4 s |
| `save-compat` | 12 pass · 0 fail | — |
| `node ci-runner.mjs giro festa-537` (17 sentinelle; festa-537 dichiarato già verde con `CPM_CI_FATTI`) | vedi sotto | — |

**18/18 verdi** sulla build 7.999.235 + patch: festa-537 (già verde, sopra) · mappa-unica · test:logic · save-compat · replay ·
migrazione-194 · design-system · tema-unico · griglia-mobile 185 s · render-3d-023 39 s · tunnel-285 185 s · home-298 120 s · web-237 52 s ·
career-critical 351 s · battito-264 399 s · partita-vera 697 s · gk-dive-sync 222 s · schermate-97 115 s. Nessun passo instabile.

Foto rigenerate e `docs/governo/STABILITA.json` scritti dal runner: rimessi com'erano, non sono nel commit.

**Non girati da me** (li giudica il treno): gli altri guardiani della riga `src/15-` e la catena completa.

## Cosa resta aperto (dubbi del giro 385, ancora validi)

1. **«Vinta» da sola non basta**: la festa vuole merito (regola del 23/09). Oggi su 5 partite giocate una sola vittoria, con merito. Il guardiano
   giudica la regola com'è; se il PO vuole la festa su ogni vittoria è una decisione di gioco, non del controllo.
2. **mw = 1 in tutte le partite di campionato dal salvataggio**: il ramo «partita importante» (mw ≥ 7) e la big win (mw ≥ 9) **non sono esercitati
   giocando**. Non posso confermare che 1 sia il valore giusto di `calcMatchWeight` per quell'avversario: va misurato in un giro a parte.
3. **Durata**: verde + rosso ~20 min sul banco (3 partite in parallelo). Sta nella riga `src/15-`, quindi gira nel trenino solo quando si tocca src/15.
