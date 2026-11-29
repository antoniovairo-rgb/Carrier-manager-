# Giro 475 — PO-705 «migliora i pulsanti in testata»

Base: `sviluppo/giro471-via-collaudo` (main 7.999.220 + giro 471). Ramo: `sviluppo/giro475-pulsanti-testata`.
GAME_VERSION e `docs/governo` non toccati. Nessun tema del giro 474 (teste 3D) toccato.

## Misura PRIMA (sonda `tests/visual/misura-475.mjs`)

Area di tocco = punti attorno al centro in cui `elementFromPoint` restituisce proprio quel pulsante (conta `::after` e i vicini
che rubano il dito). Contrasto WCAG icona/fondo (un'emoji ha colori suoi: dichiarata «emoji»).

**Testata della partita** (identica in gioco fluido, pausa e highlight):

| Pulsante | Disegno | Tocco 390×844 (dito) | Tocco 1280×800 (mouse) | Icona | Note |
|---|---|---|---|---|---|
| Pausa «II» | 14×34 senza riquadro | 44×44 | **11×28** | emoji | il riquadro trasparente sale sul punteggio |
| Altoparlante | 23×34 senza riquadro | 44×44 | **23×28** | emoji | idem; nessuno stato «spento» per i lettori di schermo |
| Velocità «1×» | 22×20, fondo `TINTE.tasto` | 44×44 | **22×20** | testo | unico con riquadro |

Due stili diversi, tre misure diverse; l'area da 44 del giro 96b valeva solo col dito (sul PC i bersagli erano da 11 a 23 px);
la pausa non aveva `aria-label` né `aria-pressed`. Allineamento: tutti in riga col minuto.

**Testata della carriera** (Home e Stagione, stessa testata dal giro 235): Salva e Opzioni 49×49 (44 px scalati dal testo),
tocco 50×50, SVG, contrasto 14,8:1, una sola forma. **Già conforme: invariata.**

## Cosa cambia (soluzione consigliata, applicata) — `src/15` + `src/00`

- Pausa · velocità · audio (· taccuino ⚠️ solo in collaudo) sono **quadrati uguali da 28 px**, raggio `RAD.xs` (lo stesso del
  punteggio), fondo `TINTE.tasto`, icona `TINTE.testo`, **alti quanto il punteggio e ai suoi lati**: pausa e velocità a sinistra,
  audio (e il posto del taccuino) a destra, così il punteggio resta al centro. La riga sotto torna solo minuto e meteo.
- Icone **SVG** col colore del tema (pausa/riproduci, altoparlante/altoparlante barrato), mai emoji.
- **Area di tocco con ogni puntatore** (classe `cpm-t475` in `src/00`): larga 46 (col `tocco213` il tasto premuto scala a .96 e
  resta ≥ 44), alta 52 spostata in basso perché la barra tocca il bordo alto del contenitore della partita, che taglia
  (misurato: 46 centrati davano 35 px utili). Centri a 44 px l'uno dall'altro: nessuno ruba il dito al vicino.
- **Stato attivo in oro** (`TINTE.oro`, icona `TINTE.bg`): pausa attiva (mostra ▶), audio spento (altoparlante barrato),
  velocità diversa da 1×. `aria-label` che dice lo stato («Partita in pausa. Riprendi», «Audio della partita spento…»,
  «Velocità della partita: 2×. Tocca per passare a 1×.»), `aria-pressed` su pausa e audio, contorno oro al fuoco da tastiera.
- La colonna centrale stava 64 px in una barra da 60 (il punteggio toccava il bordo): righe sotto il punteggio strette di 3 px.
- `data-pausa417ok` su pausa, audio e taccuino (vedi «Giro 417» sotto).
- Rosso: `window.__CPM_NO_G475` = testata di prima.

## Misura DOPO

| | Disegno | Tocco 390×844 | Tocco 1280×800 | Contrasto | Riga del punteggio |
|---|---|---|---|---|---|
| Pausa | 28×28 | 44×47 | 44×47 | 12,6:1 (riposo) · 10,1:1 (attiva) | dy 0 |
| Velocità | 28×28 | 46×47 | 46×47 | idem | dy 0 |
| Audio | 28×28 | 46×47 | 46×47 | idem | dy 0 |

Una sola forma e misura in tutti e tre gli stati; nessun disegno sopra punteggio, minuto o nomi; nomi delle squadre interi
(390: sigle «GRA»/«POL» come prima, regola del giro 108 sotto i 400 px; 1280: nomi interi).

## Guardiano `npm run testata-475` (righe MAPPA esistenti di `src/15` e `src/0[0-8]`)

Verde (390×844 e 1280×800; partita in gioco fluido, pausa con audio spento e 2×, highlight; Home e Stagione):
A area ≥ 44×44 · B icona del tema, contrasto ≥ 4,5 · C una forma, |dy| ≤ 1 · D niente sovrapposizioni, centri non rubati,
nomi interi · E stato attivo (aria-pressed, «2×», fondo diverso da riposo). «Non giudicato» = rosso.
Rosso `__CPM_NO_G475` sul PC: deve riprodurre A, B e C.
Esito: **verde**; **rosso riproduce** area < 44 (11×28, 23×28, 22×20), icone emoji, tre forme diverse (più D ed E).

## Foto (`docs/collaudo-po/`, 390×844, deviceScaleFactor 2) — guardate

- PRIMA (braccio rosso = base): `475-prima-partita.png`, `475-prima-pausa.png` (▶ e altoparlante barrato grigi, «2×»
  nel quadratino), `475-prima-highlight.png`, `475-prima-home.png`.
- DOPO: `475-dopo-partita.png`, `475-dopo-pausa.png` (tre quadrati oro: ▶, 2×, altoparlante barrato),
  `475-dopo-highlight.png`, `475-dopo-home.png` (uguale a prima).

## Giro 417 (pausa) — compatibilità

`pausa-417` **non esiste sulla base**: il giro 417 vive su `sviluppo/giro417-pausa`/`lavoro/205`, non ancora in main. Ho
provato l'unione in una cartella a parte (mio ramo + `sviluppo/giro417-pausa`): conflitti solo di testo (`src/00`, `src/15`,
`package.json`, `ci-runner.mjs`), risolti tenendo entrambe le parti. Esito sull'unione:
- `pausa-417`: la sostanza regge al primo colpo (0 scelte eseguite su 17 tentativi in pausa, PC e telefono; velocità ferma in
  pausa; ripresa che esegue la scelta), ma il braccio E era **non giudicato**: `misura-417.mjs` cerca il tasto di pausa dal
  TESTO «▶», che ora è un'icona SVG. Con la ricerca allargata al `title` («Riprendi…») — una riga, solo nell'unione di prova,
  non su questo ramo perché il file vive sul ramo del 417 — **VERDE** (verde + rosso).
- `testata-475`: col 417 la velocità in pausa è spenta apposta (`aria-disabled`, `pointer-events:none`) e il primo giudizio la
  contava come «area 1×1». Il guardiano ora non giudica area e centro di un tasto dichiarato spento → **VERDE** sull'unione e
  sul ramo.

**Chi unirà i due giri:** in `src/15` vince la versione del 475 (i tasti nuovi hanno già `data-pausa417ok`); in `src/00`,
`package.json` e MAPPA si tengono entrambe le righe; in `tests/visual/misura-417.mjs` la ricerca del tasto ▶ va allargata così:
`(x.textContent || '').trim() === '▶' || /^Riprendi/.test(x.getAttribute('title') || '')`.

## Esito della catena

`node ci-runner.mjs giro testata-475 griglia-mobile design-system career-critical test:logic save-compat tocco-213`
(+ le 17 sentinelle, 19 passi senza doppioni) sul build del ramo: **19/19 verdi** — testata-475 · griglia-mobile ·
design-system · test:logic · save-compat · mappa-unica · replay · migrazione-194 · tema-unico · render-3d-023 · tunnel-285 ·
home-298 · web-237 · career-critical · tocco-213 · battito-264 · partita-vera · gk-dive-sync · schermate-97.
Dopo la catena ho cambiato solo il guardiano (tasti spenti non giudicati, vedi sopra) e l'ho rieseguito: verde + rosso.
`docs/governo/STABILITA.json` scritto dal runner e le foto riscritte in `docs/collaudo-grafico` NON sono stati committati.

## Dubbi per il PO

1. **(consigliata, applicata)** Tre quadrati uguali ai lati del punteggio (pausa e velocità a sinistra, audio a destra), stato
   attivo in oro. Il punteggio resta al centro; le strisce degli stemmi si stringono (a 390 px sigla dentro, come prima).
2. Tutti e tre i tasti a destra del punteggio, in fila: più vicini fra loro, ma il punteggio esce dal centro della barra
   di circa 50 px e la striscia di destra si stringe molto.
3. Tasti più grandi (36 px) nella riga del minuto, con la barra alta 72 px invece di 60: più comodi, ma il campo perde 12 px
   in altezza su ogni schermo.
4. Stato attivo con colori diversi per tasto (pausa oro, audio spento rosso, velocità blu): più «parlante», ma tre colori in
   più in una barra che ha già i colori delle due squadre.

Altri punti: la velocità a 1,5× mostra «1,5×» in corpo 12 per stare nel quadrato; con la pausa del giro 417 unita, in pausa
la velocità appare spenta (opaca) mentre pausa e audio restano vivi — è il comportamento voluto da quel giro.
