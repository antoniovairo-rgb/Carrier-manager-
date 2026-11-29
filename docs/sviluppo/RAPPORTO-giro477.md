# Giro 477 (477b) — PO-706 «nella partita 2D metti un pulsante per passare ai momenti salienti e viceversa!»

Ramo: `sviluppo/giro477-2d-salienti`, partito da `sviluppo/giro476-2d-salienti` (lavoro del giro 476) con unito
`sviluppo/giro475-pulsanti-testata` (PO-705, pulsanti della testata). `main`, `lavoro/**`, GAME_VERSION e `docs/governo` non toccati
(il rilascio automatico del vagone fa il bump).

Il giro 477 originale si era fermato per il limite d'uso senza spingere: questo giro (477b) ha rifatto il lavoro da capo.
Non posso confermare cosa avesse già fatto il giro 477 originale oltre a quanto scritto nel compito.

## 1. Unione del giro 475

Un solo conflitto: la riga della MAPPA di `src/15` in `tests/visual/ci-runner.mjs` (476 aggiungeva `passaggio-476`, 475 `testata-475`).
Risolto tenendo entrambi i guardiani nella stessa riga. `src/15-live-match.jsx` e `CARRIER-MANAGER-AV.html` si sono uniti da soli
(le due modifiche stanno in punti diversi); build ricomposto da `tools/build-src.mjs`, identico a `check-src`.

## 2. Stato del pulsante trovato (misurato con la sonda nuova `tests/visual/misura-477.mjs`)

Il pulsante del giro 476 (`data-cpm="salienti476"`) era già nella famiglia del 475 per raggio (6 px = `RAD.xs`), carattere
(`FONT_TV`), fondo a riposo (`TINTE.tasto`, uguale a «pausa») e stato acceso in oro; area di tocco 82×44 (2D) e 109×44 (scene) al
telefono e al PC; contrasto 12,6:1 a riposo, 10,1:1 acceso; passaggio e ritorno funzionanti con dito e mouse. Mancavano due cose:

| Rilievo | Misura prima |
|---|---|
| Contorno di fuoco da tastiera | `solid 2px rgb(142, 31, 51)` (bordeaux della regola globale), non l'oro della testata |
| Tasto da PC | nessuno: col PC si poteva solo cliccare |

Scoperta collaterale: anche i tasti della testata del 475 (`cpm-t475`) avevano dichiarato un contorno oro che **non si applicava
mai**: la regola globale `button:focus-visible{outline:… !important}` di `src/19-app-root.jsx` (righe 1239-1240) lo batteva.

## 3. Cosa cambia

- `src/15-live-match.jsx`
  - pulsante: classe `cpm-t477`, `aria-keyshortcuts="H"`, titolo con «(H)»;
  - gestore della tastiera della partita: **H** (senza Ctrl/Alt/Meta, senza ripetizione) clicca il pulsante stesso, così tastiera e
    dito fanno la stessa strada (stesse fasi in cui il pulsante esiste, stesso «dopo la scena»). Sta prima del blocco della pausa
    perché il pulsante resta vivo in pausa (`data-pausa417ok`). Nessuna lettera di movimento (WASD) né di scelta (0-3) toccata;
    «H» non era usata da nessun'altra parte (`grep`). Il gestore ignora già i tasti mentre si scrive in una casella (`_scrive386`).
- `src/00-head.html`: `.cpm-t477:focus-visible` oro, e `!important` su `.cpm-t475:focus-visible` e `.cpm-t477:focus-visible`
  (più specifiche della regola globale, quindi vincono). Misurato dopo: `solid 2px rgb(232, 180, 74)`.
- Rosso `window.__CPM_NO_G477`: niente classe, niente scorciatoia, niente «(H)».
- Invariati: posizione (2D in basso a destra, scene in alto a destra, decisione del 476), logica del passaggio (`salienti476` →
  `_solo166`), libro mastro.

## 4. Guardiano `npm run pulsante-477` (nella riga MAPPA di `src/15`)

Partita vera del provino, telefono 390×844 (tocco vero, `touchscreen.tap`) e PC 1280×800 (`mouse.click` al centro), corpi spenti.
Verde, per ogni vista:
A pulsante presente in gioco fluido e nelle scene, area di tocco ≥ 44×44, contrasto ≥ 4,5, icona SVG ·
B raggio, carattere e fondo a riposo uguali a «pausa» della testata, acceso in oro, contorno oro al fuoco da tastiera ·
C il tocco passa (modo «salienti», `aria-pressed`, velo in gioco fluido o scena raggiunta a lotti) e il secondo torna (campo 2D
senza velo al gioco fluido); minuto e punteggio mai all'indietro fra un passo e l'altro ·
D il disegno non copre testata, voci, linguette, tasti della giocata · E (PC) H cambia il modo e lo riporta.
«Non giudicato» = rosso. Rosso `__CPM_NO_G477` sul PC: devono cadere E e il fuoco.

Esito (due bracci, circa 3-4 minuti):
- verde: **passa** — tel 2D 82×44 c12,55 · scena 109×44 · dopo il tocco velo in gioco fluido 5 campioni e scena raggiunta; PC
  tastiera `2d → salienti → 2d`; fuoco `solid 2px rgb(232, 180, 74)` su entrambe le viste;
- rosso: **cade come deve** — tasto H `2d → 2d → 2d`, fuoco `rgb(142, 31, 51)`.

Il guardiano del 476 `passaggio-476` (tre partite intere con corpi accesi: libro mastro identico, quattro passaggi anche a scena in
corso) resta nella MAPPA e non è stato rigiocato in questo giro: non posso confermarne l'esito sul build del 477.

## 5. Catena di chiusura

`node ci-runner.mjs giro pulsante-477 testata-475 partita2d-297 salienti-243` + 17 sentinelle (21 passi).

ESITO: **21/21 verdi** sul build del ramo (GAME_VERSION ancora 7.999.220, il bump lo fa il rilascio), nessun passo instabile:

```
✅ pulsante-477 (168s)
✅ testata-475 (127s)
✅ mappa-unica (0s)
✅ test:logic (3s)
✅ save-compat (1s)
✅ replay (50s)
✅ migrazione-194 (27s)
✅ design-system (1s)
✅ tema-unico (15s)
✅ griglia-mobile (193s)
✅ render-3d-023 (37s)
✅ tunnel-285 (191s)
✅ home-298 (121s)
✅ web-237 (60s)
✅ partita2d-297 (144s)
✅ salienti-243 (217s)
✅ career-critical (326s)
✅ battito-264 (404s)
✅ partita-vera (693s)
✅ gk-dive-sync (164s)
✅ schermate-97 (119s)
✅ catena giro su 7.999.220: 21/21 verdi
```

`docs/governo/STABILITA.json` scritto dal runner NON è stato committato (docs/governo non si tocca dal ramo di sviluppo).

## 6. Foto (`docs/collaudo-po/477-*.png`, deviceScaleFactor 2) — guardate

| Foto | Cosa si vede |
|---|---|
| `477-tel-2d.png` | telefono, gioco fluido 2D: «⏩ Salienti» in basso a destra, sopra la linea di fondo; cronaca e linguette libere |
| `477-tel-salienti.png`, `477-tel-salienti-scena.png` | dopo il tocco i salienti arrivano a lotti alla scena del 8': il pulsante in oro dice «Dopo la scena · Salienti» |
| `477-tel-ritorno.png` | secondo tocco dentro la scelta: «Dopo la scena · Campo 2D», il pannello «La tua giocata» non è coperto |
| `477-tel-ritorno-dopo-scena.png` | finita la scena si torna al campo 2D al 9', punteggio 0-0 invariato |
| `477-tel-scena.png` | scena forzata col modo 2D: pulsante in alto a destra |
| `477-pc-*.png` | stessi momenti al PC 1280×800: pulsante sul campo, colonna destra (giocata, statistiche, pagelle) libera |

## 7. Residui e dubbi

1. **Scorciatoia H** — (a, *applicata*) H al PC; (b) nessuna scorciatoia; (c) un'altra lettera. Va detto nel tutorial/aiuto
   comandi? Oggi la scorciatoia è dichiarata solo nel `title` e in `aria-keyshortcuts`.
2. **Fuoco della testata 475** corretto di passaggio (`!important`): `testata-475` non misura il fuoco, quindi non c'è un guardiano
   suo per quella parte; lo copre `pulsante-477` solo per il pulsante dei salienti.
3. Restano aperti i dubbi del giro 476 (posizione del pulsante, preferenza fra partite, scritta sul velo): vedi `RAPPORTO-giro476.md`.
4. La sonda gira a corpi spenti (GLB off): giudica geometria e passaggio, non la resa 3D delle scene (che è di `passaggio-476`).

## Ramo e ultimo commit

`sviluppo/giro477-2d-salienti` — ultimo commit: questo stesso rapporto («Giro 477: rapporto con la catena 21/21»); il commit del codice è `a846e11` + il fuoco in `src/00` nel commit successivo.
