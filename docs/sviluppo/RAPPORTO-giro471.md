# Giro 471 — PO-701 «Togli gli strumenti di collaudo in produzione»

Base: `main` 7.999.220. Ramo: `sviluppo/giro471-via-collaudo`. GAME_VERSION e `docs/governo` non toccati.

## Cosa mostrava la foto del PO (`docs/collaudo-po/220-strumenti-collaudo.jpg`)

- **⚠️ arancione accanto allo stemma dell'avversario** = tasto del **taccuino di collaudo** (7.338): ferma la
  partita e apre il campo appunti con la nota automatica («codice 007»…). Era acceso per **tutti** quelli che
  aprivano il sito: `DEVTOOLS_DEFAULT=true` e nessun'altra condizione (`src/08-panchina-derby-meteo-cori.jsx`).
- **✨ accanto ai minuti** = **NON è uno strumento di collaudo.** È l'icona del meteo «Ora d'oro»
  (`src/08-panchina-derby-meteo-cori.jsx:627`, `e:"✨"`, solo a `dusk`/`dawn`), disegnata da
  `weatherNightDisp` nella testata (`src/15-live-match.jsx`, riga dopo `data-cpm="minuto-v2"`). Il cielo
  arancione della foto conferma il tramonto. Lasciata com'è.

## Censimento (versione pubblica = sito senza `?cpmtest=1`, misurato col braccio rosso del guardiano)

| # | Strumento | Dove (file:riga) | Come si attivava in pubblico | A schermo prima | Dopo il giro 471 |
|---|---|---|---|---|---|
| 1 | Tasto ⚠️ del taccuino (pausa + appunti + nota automatica) | `src/15-live-match.jsx` ~11804 e ~11883 (due testate) | sempre (`devToolsOn()` = vero di default) | **sì**, in ogni partita | solo dopo il gesto del PO |
| 2 | Registro delle scene (alimenta il selettore «quale azione») | `src/15-live-match.jsx:3191` | sempre | no (memoria) | solo dopo il gesto |
| 3 | Testimone/anello per la bozza automatica (`_DEVT344`) | `src/12-three-match-view.jsx:4435` | sempre | no (lavoro in ogni fotogramma) | solo dopo il gesto |
| 4 | Card «🐞 Strumenti di collaudo» (interruttore del ⚠️) | `src/18-career-app.jsx` ~7133 | sempre, in Opzioni → Strumenti | **sì** | solo dopo il gesto |
| 5 | Card «🐞 Appunti di collaudo» + registro errori (copia/esporta/svuota) | `src/18-career-app.jsx` ~7162 | appena c'era un appunto o un errore | sì (se non vuota) | solo dopo il gesto |
| 6 | «Tempo della partita simulata» | `src/18-career-app.jsx` ~7149 | già spenta dal giro 298 (`_g298`) | no | invariata (spenta) |
| 7 | Banco delle situazioni `?sit=N` (SitTest) | `src/19-app-root.jsx` ~1286 | scrivendo `?sit=1` nell'indirizzo | sì, sostituiva il gioco | solo sul banco o dopo il gesto |
| 8 | Wizard «Revisione azioni» `?review=gi.ai.ok` | `src/19-app-root.jsx` ~1006 | con il link | sì | solo sul banco o dopo il gesto |
| 9 | Tasto «🎬 Revisione azioni (sviluppo)» e diagnosi audio `?dev=1` | `src/19-app-root.jsx` 720, 881, 1300 | scrivendo `?dev=1` | sì | solo sul banco o dopo il gesto |
| 10 | Riquadro fps | `src/15-live-match.jsx` ~11914 | già spento dal PO-249 (solo col rosso `__CPM_NO_FPS`) | no | invariato |
| 11 | Badge «KE x.y.z / PROD-TEST» | `src/19-app-root.jsx` ~1126 | solo col rosso `__CPM_NO_BADGE255` | no | invariato |
| 12 | Numero di versione «v x.y.z» in testata e «Versione x.y.z» in Opzioni | `src/17` `VersioneTestata269`, `src/19` `versione234` | sempre | sì | **resta** (decisione PO-255/PO-459: serve a chi segnala); in Opzioni diventa anche il punto del gesto |
| 13 | Ganci `window.__CPM_*` (sonde, forzature, `__CPM_CAREER`, `__CPM_FORCE_SIT`…) | sparsi, legati a `_CPM_TEST`/`?cpmtest=1` | non raggiungibili senza `?cpmtest=1` (alcuni globali di sola lettura, invisibili) | no | invariati |

Non sono strumenti di collaudo e restano: «Copia Riepilogo Carriera», «Rivedi l'intro», «Esporta salvataggio JSON».

## Cosa cambia (soluzione consigliata, applicata)

- `src/08`: nuovo cancello `collaudoAperto471()` = banco (`?cpmtest=1`) **oppure** sblocco del PO
  (`localStorage cpm-collaudo471 = "1"`). `devToolsOn()` risponde falso se il cancello è chiuso: con un solo
  punto si spengono tasto ⚠️, registro delle scene, testimone 3D e card degli appunti.
- `src/19` Opzioni: **7 tocchi in 4 s su «Versione x.y.z»** → finestra «Attivare gli strumenti di collaudo?»
  (Annulla / Attiva). Da sbloccati compare in fondo la riga «🐞 Strumenti di collaudo sbloccati su questo
  dispositivo · **Nascondi**», che li richiude. La preferenza sta nel browser, non nel salvataggio (nessun SAVE bump);
  gli appunti già presi restano in `cpm-bugnotes`.
- `src/19`: `?sit=`, `?review=` e `?dev=1` passano dallo stesso cancello.
- `src/18`: la card 🐞 compare solo a cancello aperto; CareerApp si ridisegna all'evento `cpm-strumenti471`.
- **Sul banco nulla cambia**: con `?cpmtest=1` `devToolsOn()` si comporta come prima (le sonde del taccuino e
  della bozza automatica, che già scrivono `cpm-devtools=1`, non sono toccate).
- Rosso: `window.__CPM_NO_G471` = tutto visibile come prima.

## Guardiano `npm run collaudo-471` (riga MAPPA esistente di `src/19`)

Telefono 390×844, **senza** `?cpmtest=1`.

| Giudizio | Verde (dopo) | Rosso `__CPM_NO_G471` |
|---|---|---|
| A1 Home della carriera | nessuno strumento | nessuno strumento (la Home non ne aveva) |
| A2 Opzioni | nessuno strumento | ✗ card «Strumenti di collaudo» |
| B testata della partita | nessuno strumento | ✗ tasto ⚠️ del taccuino |
| C1 `?sit=1` | banco non montato, menu | ✗ banco montato |
| C2 `?dev=1` | nessuno strumento | ✗ «Revisione azioni (sviluppo)» |
| D1 gesto | 6 tocchi → niente · 7 → conferma | — |
| D2 card 🐞 tornata dopo «Attiva» | sì | — |
| D3 preferenza | `cpm-collaudo471=1` | — |
| D4 ⚠️ in partita dopo il gesto | sì | — |
| D5 «Nascondi» | li richiude, preferenza `0` | — |

Esito misurato: **verde 10/10**; **rosso 1/5 verdi, riproduce Opzioni, testata, `?sit`, `?dev`** (il rosso
deve *vedere* gli strumenti: un rosso «non giudicato» non conta come riprodotto).

## Foto (`docs/collaudo-po/`, deviceScaleFactor 2)

- PRIMA (braccio rosso = comportamento della base 7.999.220): `471-prima-home.png`, `471-prima-impostazioni.png`,
  `471-prima-partita.png` (⚠️ in testata).
- DOPO: `471-dopo-home.png`, `471-dopo-impostazioni.png` (nessuna card 🐞), `471-dopo-partita.png` (testata
  senza ⚠️), `471-dopo-gesto-conferma.png`, `471-dopo-gesto-sbloccati.png` (card 🐞 + «Nascondi»),
  `471-dopo-gesto-partita.png` (⚠️ tornato).
- Guardate: in testata al posto del ⚠️ resta solo lo spazio; il resto della testata (minuto, meteo, pausa, audio,
  velocità) è invariato.

## Catena

Vedi la sezione «Esito della catena» in fondo.

## Dubbi per il PO

1. **(consigliata, applicata)** Strumenti spenti in pubblico, riaccesi col gesto nascosto (7 tocchi su
   «Versione» in Opzioni + conferma), richiudibili con «Nascondi». **Dopo l'aggiornamento il tuo telefono li avrà
   SPENTI**: per riaverli fai una volta il gesto. Gli appunti già salvati non si perdono.
2. Gesto diverso o più nascosto (per esempio pressione lunga di 3 s sulla versione, oppure un codice), se 7 tocchi
   ti sembrano troppo facili da fare per sbaglio.
3. Sblocco con un indirizzo segreto (`?po=…`) invece del gesto: niente da toccare sul telefono, ma il link va
   tenuto riservato e se lo si perde si perde l'accesso.
4. Togliere del tutto taccuino e modalità da indirizzo dalla versione pubblica, tenendoli solo nella pagina del
   banco: più pulito, ma perdi la segnalazione dal telefono.

Altri punti da decidere:
- I link `?review=…` che ti mando per rivedere un'azione ora funzionano solo **dopo** lo sblocco sul dispositivo
  che li apre (altrimenti si apre il gioco normale). Se preferisci che restino sempre attivi, è una riga.
- Il numero di versione in testata resta (PO-255): non l'ho considerato uno strumento di collaudo.

## Esito della catena

`node ci-runner.mjs giro collaudo-471 griglia-mobile design-system career-critical test:logic save-compat`
(+ le 17 sentinelle, 18 passi senza doppioni) su 7.999.220 col ramo del giro: **18/18 verdi** —
collaudo-471 · griglia-mobile · design-system · test:logic · save-compat · mappa-unica · replay ·
migrazione-194 · tema-unico · render-3d-023 · tunnel-285 · home-298 · web-237 · career-critical ·
battito-264 · partita-vera · gk-dive-sync · schermate-97. Il registro `docs/governo/STABILITA.json` scritto dal
runner NON è stato committato (regola del giro: `docs/governo` non si tocca).
