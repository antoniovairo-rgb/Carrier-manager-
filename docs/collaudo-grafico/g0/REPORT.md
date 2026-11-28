# G0 — Griglia mobile: la misura di partenza

Build **?** · sonda `tests/visual/griglia-mobile.mjs` · seme `4242` · tema chiaro.

**Dichiarato:** e' **Chromium headless** alla taglia del telefono (la 412×915 e' quella del PO), **non un Android vero**.
Restano fuori dalla misura: il rendering dei font di sistema Android, il tocco, la GPU, le prestazioni, la barra di sistema e il ritaglio del notch.
Lo scatto e' la **prima schermata** (viewport), non la pagina intera: i numeri invece coprono **tutto il DOM**, anche sotto la piega.

## Come si leggono i numeri

- **overflow** — `documentElement.scrollWidth − clientWidth`, in px. `0` = la pagina non scorre in orizzontale.
- **fuori** — elementi il cui `getBoundingClientRect().right` supera la larghezza dello schermo, contati solo nella loro versione **piu' esterna** (un figlio che sporge perche' sporge il padre non e' un secondo difetto) e solo se **nessun antenato li ritaglia o li fa scorrere**. Quelli contenuti sono in una colonna a parte.
- **<10px** — nodi di testo **visibili** con `font-size` reso sotto i 10 px, sul totale dei nodi di testo visibili; fra parentesi il minimo trovato.
- **contrasto** — nodi sotto la soglia WCAG (4,5:1; 3:1 se il corpo e' ≥18 px o ≥14 px in grassetto) sul totale dei nodi **misurabili**. I nodi su fondo a gradiente/immagine sono **esclusi** e contati a parte: un rapporto letto su un fondo che cambia sotto la riga sarebbe inventato.

## Lo strumento e' tarato

`CPM_TARATURA=1 node tests/visual/griglia-mobile.mjs` fa girare la stessa misura su due paginette costruite a mano,
di cui si conosce la risposta esatta (un elemento che sporge di 88 px, uno che sporge ma e' contenuto da un antenato che scorre,
un testo a 8 px, una coppia a 4,48:1, una a 3,94:1, una su gradiente da escludere, un nodo nascosto da non contare,
e un velo a tutto schermo che deve far ignorare la pagina sotto): **13 controlli su 13**. Senza questa prova, uno zero qui sotto
potrebbe essere della sonda invece che del gioco.

Due dettagli di metodo che cambiano i numeri, e quindi vanno detti:

- **Impostazioni** e' un velo `position:fixed; inset:0` opaco sopra la Home. La misura riparte da quel velo, altrimenti
  conterebbe anche i nodi della Home che nessuno vede (nella prima stesura erano 60 nodi invece di 32).
- **Creazione** contiene la lista dei 200 club dei sogni dentro un riquadro alto 220 px: quei nodi sono **resi**, quindi contati.
  E' la ragione per cui quella schermata ha 841 nodi di testo contro i 176 del Cruscotto — il numero e' vero, non gonfiato da un errore.

> **Perche' le colonne 2-4 sono identiche fra le cinque larghezze.** Il testo non cambia numero di nodi
> quando va a capo, e nessuna `@media` di queste schermate cambia corpo o colore sotto i 640 px: cambia solo
> l'impaginazione. L'unica grandezza che *puo'* cambiare con la larghezza e' l'overflow (tabella 1-2).
> La tabella 0 serve appunto a provare che le cinque corse sono davvero cinque larghezze diverse.

### 0 · Larghezza del riquadro letta DALLA PAGINA (prova che le cinque corse sono cinque larghezze)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 360 | 375 | 390 | 412 | 430 |
| Impostazioni | 360 | 375 | 390 | 412 | 430 |
| Creazione | 360 | 375 | 390 | 412 | 430 |
| Offerte | 360 | 375 | 390 | 412 | 430 |
| Dashboard | 360 | 375 | 390 | 412 | 430 |
| Stagione · Classifica | 360 | 375 | 390 | 412 | 430 |
| Stagione · Calendario | 360 | 375 | 390 | 412 | 430 |
| Stagione · Coppe | 360 | 375 | 390 | 412 | 430 |
| Club | 360 | 375 | 390 | 412 | 430 |
| Carriera · Profilo | 360 | 375 | 390 | 412 | 430 |
| Carriera · Nazionale | 360 | 375 | 390 | 412 | 430 |
| Agente | 360 | 375 | 390 | 412 | 430 |
| Ufficio | 360 | 375 | 390 | 412 | 430 |
| Prepartita | 360 | 375 | 390 | 412 | 430 |

### 1 · Overflow orizzontale (px di pagina che escono dallo schermo)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 0 | 0 | 0 | 0 | 0 |
| Impostazioni | 0 | 0 | 0 | 0 | 0 |
| Creazione | 0 | 0 | 0 | 0 | 0 |
| Offerte | 0 | 0 | 0 | 0 | 0 |
| Dashboard | 0 | 0 | 0 | 0 | 0 |
| Stagione · Classifica | 0 | 0 | 0 | 0 | 0 |
| Stagione · Calendario | 0 | 0 | 0 | 0 | 0 |
| Stagione · Coppe | 0 | 0 | 0 | 0 | 0 |
| Club | 0 | 0 | 0 | 0 | 0 |
| Carriera · Profilo | 0 | 0 | 0 | 0 | 0 |
| Carriera · Nazionale | 0 | 0 | 0 | 0 | 0 |
| Agente | 0 | 0 | 0 | 0 | 0 |
| Ufficio | 0 | 0 | 0 | 0 | 0 |
| Prepartita | 0 | 0 | 0 | 0 | 0 |
| **TOTALE** | **0** | **0** | **0** | **0** | **0** |

### 2 · Elementi fuori dallo schermo a destra (fra parentesi: contenuti da un antenato che li ritaglia/fa scorrere)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Impostazioni | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Creazione | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Offerte | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Dashboard | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Stagione · Classifica | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Stagione · Calendario | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Stagione · Coppe | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Club | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Carriera · Profilo | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Carriera · Nazionale | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Agente | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Ufficio | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Prepartita | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| **TOTALE** | **0** | **0** | **0** | **0** | **0** |

### 3 · Testo reso sotto i 10 px — sotto/totale (minimo)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 0/27 (12) | 0/27 (12) | 0/27 (12) | 0/27 (12) | 0/27 (12) |
| Impostazioni | 0/33 (12) | 0/33 (12) | 0/33 (12) | 0/33 (12) | 0/33 (12) |
| Creazione | 0/576 (12) | 0/576 (12) | 0/576 (12) | 0/576 (12) | 0/576 (12) |
| Offerte | 0/44 (12) | 0/44 (12) | 0/44 (12) | 0/44 (12) | 0/44 (12) |
| Dashboard | 0/108 (12) | 0/108 (12) | 0/108 (12) | 0/108 (12) | 0/108 (12) |
| Stagione · Classifica | 0/237 (12) | 0/237 (12) | 0/237 (12) | 0/237 (12) | 0/237 (12) |
| Stagione · Calendario | 0/229 (12) | 0/229 (12) | 0/229 (12) | 0/229 (12) | 0/229 (12) |
| Stagione · Coppe | 0/33 (12) | 0/33 (12) | 0/33 (12) | 0/33 (12) | 0/33 (12) |
| Club | 0/108 (12) | 0/108 (12) | 0/108 (12) | 0/108 (12) | 0/108 (12) |
| Carriera · Profilo | 0/109 (12) | 0/109 (12) | 0/109 (12) | 0/109 (12) | 0/109 (12) |
| Carriera · Nazionale | 0/99 (12) | 0/99 (12) | 0/99 (12) | 0/99 (12) | 0/99 (12) |
| Agente | 0/91 (12) | 0/91 (12) | 0/91 (12) | 0/91 (12) | 0/91 (12) |
| Ufficio | 0/141 (12) | 0/141 (12) | 0/141 (12) | 0/141 (12) | 0/141 (12) |
| Prepartita | 0/34 (12) | 0/34 (12) | 0/34 (12) | 0/34 (12) | 0/34 (12) |
| **TOTALE** | **0/1869** | **0/1869** | **0/1869** | **0/1869** | **0/1869** |

### 3-bis · Testo SOTTO IL PAVIMENTO DICHIARATO (11 px = FS.caption) — sotto/totale

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 0/27 | 0/27 | 0/27 | 0/27 | 0/27 |
| Impostazioni | 0/33 | 0/33 | 0/33 | 0/33 | 0/33 |
| Creazione | 0/576 | 0/576 | 0/576 | 0/576 | 0/576 |
| Offerte | 0/44 | 0/44 | 0/44 | 0/44 | 0/44 |
| Dashboard | 0/108 | 0/108 | 0/108 | 0/108 | 0/108 |
| Stagione · Classifica | 0/237 | 0/237 | 0/237 | 0/237 | 0/237 |
| Stagione · Calendario | 0/229 | 0/229 | 0/229 | 0/229 | 0/229 |
| Stagione · Coppe | 0/33 | 0/33 | 0/33 | 0/33 | 0/33 |
| Club | 0/108 | 0/108 | 0/108 | 0/108 | 0/108 |
| Carriera · Profilo | 0/109 | 0/109 | 0/109 | 0/109 | 0/109 |
| Carriera · Nazionale | 0/99 | 0/99 | 0/99 | 0/99 | 0/99 |
| Agente | 0/91 | 0/91 | 0/91 | 0/91 | 0/91 |
| Ufficio | 0/141 | 0/141 | 0/141 | 0/141 | 0/141 |
| Prepartita | 0/34 | 0/34 | 0/34 | 0/34 | 0/34 |
| **TOTALE** | **0/1869** | **0/1869** | **0/1869** | **0/1869** | **0/1869** |

### 4 · Contrasto sotto soglia WCAG — sotto/misurati (fra parentesi: esclusi per gradiente · per glifo emoji)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 0/17 (5 · 5) | 0/17 (5 · 5) | 0/17 (5 · 5) | 0/17 (5 · 5) | 0/17 (5 · 5) |
| Impostazioni | 0/27 (0 · 6) | 0/27 (0 · 6) | 0/27 (0 · 6) | 0/27 (0 · 6) | 0/27 (0 · 6) |
| Creazione | 0/816 (1 · 11) | 0/816 (1 · 11) | 0/816 (1 · 11) | 0/816 (1 · 11) | 0/816 (1 · 11) |
| Offerte | 0/38 (0 · 9) | 0/38 (0 · 9) | 0/38 (0 · 9) | 0/38 (0 · 9) | 0/38 (0 · 9) |
| Dashboard | 0/85 (2 · 22) | 0/85 (2 · 22) | 0/85 (2 · 22) | 0/85 (2 · 22) | 0/85 (2 · 22) |
| Stagione · Classifica | 0/230 (9 · 17) | 0/230 (9 · 17) | 0/230 (9 · 17) | 0/230 (9 · 17) | 0/230 (9 · 17) |
| Stagione · Calendario | 0/207 (0 · 31) | 0/207 (0 · 31) | 0/207 (0 · 31) | 0/207 (0 · 31) | 0/207 (0 · 31) |
| Stagione · Coppe | 0/26 (0 · 8) | 0/26 (0 · 8) | 0/26 (0 · 8) | 0/26 (0 · 8) | 0/26 (0 · 8) |
| Club | 0/87 (0 · 23) | 0/87 (0 · 23) | 0/87 (0 · 23) | 0/87 (0 · 23) | 0/87 (0 · 23) |
| Carriera · Profilo | 0/80 (16 · 14) | 0/80 (16 · 14) | 0/80 (16 · 14) | 0/80 (16 · 14) | 0/80 (16 · 14) |
| Carriera · Nazionale | 0/65 (18 · 17) | 0/65 (18 · 17) | 0/65 (18 · 17) | 0/65 (18 · 17) | 0/65 (18 · 17) |
| Agente | 0/74 (0 · 18) | 0/74 (0 · 18) | 0/74 (0 · 18) | 0/74 (0 · 18) | 0/74 (0 · 18) |
| Ufficio | 0/111 (0 · 31) | 0/111 (0 · 31) | 0/111 (0 · 31) | 0/111 (0 · 31) | 0/111 (0 · 31) |
| Prepartita | 0/32 (0 · 4) | 0/32 (0 · 4) | 0/32 (0 · 4) | 0/32 (0 · 4) | 0/32 (0 · 4) |
| **TOTALE** | **0/1895** | **0/1895** | **0/1895** | **0/1895** | **0/1895** |

### 5 · Bottoni pieni di marca (una sola azione primaria per vista)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 0 | 0 | 0 | 0 | 0 |
| Impostazioni | 0 | 0 | 0 | 0 | 0 |
| Creazione | 0 | 0 | 0 | 0 | 0 |
| Offerte | 0 | 0 | 0 | 0 | 0 |
| Dashboard | 0 | 0 | 0 | 0 | 0 |
| Stagione · Classifica | 0 | 0 | 0 | 0 | 0 |
| Stagione · Calendario | 0 | 0 | 0 | 0 | 0 |
| Stagione · Coppe | 0 | 0 | 0 | 0 | 0 |
| Club | 0 | 0 | 0 | 0 | 0 |
| Carriera · Profilo | 0 | 0 | 0 | 0 | 0 |
| Carriera · Nazionale | 0 | 0 | 0 | 0 | 0 |
| Agente | 0 | 0 | 0 | 0 | 0 |
| Ufficio | 0 | 0 | 0 | 0 | 0 |
| Prepartita | 0 | 0 | 0 | 0 | 0 |
| **TOTALE** | **0** | **0** | **0** | **0** | **0** |

### 5-bis · QUANTO E' LUNGA — altezza dello scorritore in px (fra parentesi: schermate da 915 px del PO)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 800 (0.87) | 667 (0.73) | 844 (0.92) | 915 (1) | 932 (1.02) |
| Impostazioni | 928 (1.01) | 928 (1.01) | 928 (1.01) | 928 (1.01) | 932 (1.02) |
| Creazione | 1223 (1.34) | 1206 (1.32) | 1206 (1.32) | 1206 (1.32) | 1206 (1.32) |
| Offerte | 800 (0.87) | 667 (0.73) | 844 (0.92) | 915 (1) | 932 (1.02) |
| Dashboard | 2031 (2.22) | 2031 (2.22) | 2031 (2.22) | 2002 (2.19) | 2002 (2.19) |
| Stagione · Classifica | 1279 (1.4) | 1279 (1.4) | 1253 (1.37) | 1253 (1.37) | 1253 (1.37) |
| Stagione · Calendario | 1466 (1.6) | 1423 (1.56) | 1348 (1.47) | 1348 (1.47) | 1348 (1.47) |
| Stagione · Coppe | 814 (0.89) | 778 (0.85) | 844 (0.92) | 915 (1) | 932 (1.02) |
| Club | 1496 (1.63) | 1443 (1.58) | 1443 (1.58) | 1443 (1.58) | 1443 (1.58) |
| Carriera · Profilo | 1768 (1.93) | 1745 (1.91) | 1730 (1.89) | 1701 (1.86) | 1683 (1.84) |
| Carriera · Nazionale | 1131 (1.24) | 1113 (1.22) | 1113 (1.22) | 1099 (1.2) | 1099 (1.2) |
| Agente | 1454 (1.59) | 1435 (1.57) | 1418 (1.55) | 1387 (1.52) | 1367 (1.49) |
| Ufficio | 1827 (2) | 1713 (1.87) | 1668 (1.82) | 1604 (1.75) | 1559 (1.7) |
| Prepartita | 800 (0.87) | 759 (0.83) | 844 (0.92) | 915 (1) | 932 (1.02) |

> Lo scorritore misurato a 412 px, schermata per schermata: Home fuori carriera `documento` · Impostazioni `div.cpm-root>div:nth-child(1)>div:nth-child(2)` · Creazione `div#root>div.cpm-root>div.cpm-scroll` · Offerte `documento` · Dashboard `div#root>div.cpm-root>div.cpm-scroll` · Stagione · Classifica `div#root>div.cpm-root>div.cpm-scroll` · Stagione · Calendario `div#root>div.cpm-root>div.cpm-scroll` · Stagione · Coppe `documento` · Club `div#root>div.cpm-root>div.cpm-scroll` · Carriera · Profilo `div#root>div.cpm-root>div.cpm-scroll` · Carriera · Nazionale `div#root>div.cpm-root>div.cpm-scroll` · Agente `div#root>div.cpm-root>div.cpm-scroll` · Ufficio `div#root>div.cpm-root>div.cpm-scroll` · Prepartita `documento`

### 6 · Censimento del reso — TINTE DI TESTO diverse

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 3 | 3 | 3 | 3 | 3 |
| Impostazioni | 5 | 5 | 5 | 5 | 5 |
| Creazione | 7 | 7 | 7 | 7 | 7 |
| Offerte | 4 | 4 | 4 | 4 | 4 |
| Dashboard | 10 | 10 | 10 | 10 | 10 |
| Stagione · Classifica | 8 | 8 | 8 | 8 | 8 |
| Stagione · Calendario | 9 | 9 | 9 | 9 | 9 |
| Stagione · Coppe | 4 | 4 | 4 | 4 | 4 |
| Club | 7 | 7 | 7 | 7 | 7 |
| Carriera · Profilo | 11 | 11 | 11 | 11 | 11 |
| Carriera · Nazionale | 8 | 8 | 8 | 8 | 8 |
| Agente | 8 | 8 | 8 | 8 | 8 |
| Ufficio | 8 | 8 | 8 | 8 | 8 |
| Prepartita | 6 | 6 | 6 | 6 | 6 |

### 7 · Censimento del reso — FONDI diversi

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 4 | 4 | 4 | 4 | 4 |
| Impostazioni | 4 | 4 | 4 | 4 | 4 |
| Creazione | 7 | 7 | 7 | 7 | 7 |
| Offerte | 6 | 6 | 6 | 6 | 6 |
| Dashboard | 6 | 6 | 6 | 6 | 6 |
| Stagione · Classifica | 12 | 12 | 12 | 12 | 12 |
| Stagione · Calendario | 8 | 8 | 8 | 8 | 8 |
| Stagione · Coppe | 4 | 4 | 4 | 4 | 4 |
| Club | 5 | 5 | 5 | 5 | 5 |
| Carriera · Profilo | 5 | 5 | 5 | 5 | 5 |
| Carriera · Nazionale | 6 | 6 | 6 | 6 | 6 |
| Agente | 5 | 5 | 5 | 5 | 5 |
| Ufficio | 4 | 4 | 4 | 4 | 4 |
| Prepartita | 5 | 5 | 5 | 5 | 5 |

### 8 · Censimento del reso — CORPI diversi

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 3 | 3 | 3 | 3 | 3 |
| Impostazioni | 3 | 3 | 3 | 3 | 3 |
| Creazione | 5 | 5 | 5 | 5 | 5 |
| Offerte | 4 | 4 | 4 | 4 | 4 |
| Dashboard | 6 | 6 | 6 | 6 | 6 |
| Stagione · Classifica | 5 | 5 | 5 | 5 | 5 |
| Stagione · Calendario | 3 | 3 | 3 | 3 | 3 |
| Stagione · Coppe | 4 | 4 | 4 | 4 | 4 |
| Club | 5 | 5 | 5 | 5 | 5 |
| Carriera · Profilo | 6 | 6 | 6 | 6 | 6 |
| Carriera · Nazionale | 3 | 3 | 3 | 3 | 3 |
| Agente | 4 | 4 | 4 | 4 | 4 |
| Ufficio | 4 | 4 | 4 | 4 | 4 |
| Prepartita | 4 | 4 | 4 | 4 | 4 |

### 9 · Censimento del reso — RAGGI diversi

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 6 | 6 | 6 | 6 | 6 |
| Impostazioni | 3 | 3 | 3 | 3 | 3 |
| Creazione | 5 | 5 | 5 | 5 | 5 |
| Offerte | 4 | 4 | 4 | 4 | 4 |
| Dashboard | 6 | 6 | 7 | 7 | 7 |
| Stagione · Classifica | 5 | 5 | 6 | 6 | 6 |
| Stagione · Calendario | 5 | 5 | 6 | 6 | 6 |
| Stagione · Coppe | 4 | 4 | 5 | 5 | 5 |
| Club | 5 | 5 | 5 | 5 | 5 |
| Carriera · Profilo | 8 | 8 | 8 | 8 | 8 |
| Carriera · Nazionale | 4 | 4 | 5 | 5 | 5 |
| Agente | 5 | 5 | 6 | 6 | 6 |
| Ufficio | 5 | 5 | 6 | 6 | 6 |
| Prepartita | 5 | 5 | 5 | 5 | 5 |

> **Metro di paragone.** Il provino della direzione (`docs/collaudo-grafico/proposta-schermate/`,
> misurato da `tests/visual/provino-schermate.mjs`) rende, su tutte e tre le schermate:
> **5 tinte di testo · 6 corpi (11 · 12,5 · 14 · 16 · 19 · 26) · 3 raggi (3 · 6 · 50%)**, identici fra loro.
> La coerenza fra schermate chiesta dal PO li' e' un fatto misurato, non una dichiarazione.

## Dettaglio · gli elementi che sporgono (i 5 peggiori per schermata, alla larghezza in cui sporgono di piu')

| schermata | larghezza | selettore | px fuori | testo |
|---|---:|---|---:|---|
| — | — | nessun elemento esce dallo schermo a nessuna delle larghezze misurate | — | — |

## Dettaglio · il contenuto che sporge ma e' CONTENUTO (si legge solo scorrendo in orizzontale dentro il riquadro)

Non e' overflow di pagina — la pagina non si sposta — ma e' contenuto che sullo schermo del telefono **non si vede tutto in una volta**.

| schermata | larghezza | selettore | px oltre il bordo | testo |
|---|---:|---|---:|---|
| — | — | niente | — | — |

### 9-quater · SUPERFICI SCURE in un gioco a tema unico CHIARO (riquadri larghi mezzo schermo, alti >= 40 px, luminanza < 0,25)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 1 | 1 | 1 | 1 | 1 |
| Impostazioni | 2 | 2 | 2 | 2 | 2 |
| Creazione | 1 | 1 | 1 | 1 | 1 |
| Offerte | 1 | 1 | 1 | 1 | 1 |
| Dashboard | 1 | 1 | 1 | 1 | 1 |
| Stagione · Classifica | 1 | 1 | 1 | 1 | 1 |
| Stagione · Calendario | 1 | 1 | 1 | 1 | 1 |
| Stagione · Coppe | 1 | 1 | 1 | 1 | 1 |
| Club | 1 | 1 | 1 | 1 | 1 |
| Carriera · Profilo | 1 | 1 | 1 | 1 | 1 |
| Carriera · Nazionale | 1 | 1 | 1 | 1 | 1 |
| Agente | 1 | 1 | 1 | 1 | 1 |
| Ufficio | 1 | 1 | 1 | 1 | 1 |
| Prepartita | 1 | 1 | 1 | 1 | 1 |
| **TOTALE** | **15** | **15** | **15** | **15** | **15** |

> [22/09] Il PO ha segnalato in pochi minuti sette schermate come «disomogenee» o «fuori standard».
> Non sono sette difetti: sono superfici rimaste SCURE quando il tema scuro e' stato ritirato (7.947).
> Qui si contano e si nominano, cosi' la famiglia si chiude con una misura invece che un rilievo per volta.

| schermata | alt. px | luminanza | fondo | selettore | testo |
|---|---:|---:|---|---|---|
| Home fuori carriera | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | 🔊 *{box-sizing:border-box;} @keyf |
| Impostazioni | 73 | 0.013 | `#1a1e27` | `div.cpm-root>div:nth-child(1)>div:nth-child(1)` | ⚙️ Opzioni✕ |
|  | 842 | 0.005 | `#0d0f14` | `div.cpm-root>div:nth-child(1)>div:nth-child(2)` | 🎧 Audio🔇 Silenzia tutto📣 Pubbli |
| Creazione | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | 🔊 *{box-sizing:border-box;} @keyf |
| Offerte | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | 🔊 *{box-sizing:border-box;} @keyf |
| Dashboard | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Stagione · Classifica | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Stagione · Calendario | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Stagione · Coppe | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Club | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Carriera · Profilo | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Carriera · Nazionale | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Agente | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Ufficio | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |
| Prepartita | 915 | 0.005 | `#0d0f14` | `div#root>div.cpm-root` | *{box-sizing:border-box;} @keyfram |

### 9-ter · ALTEZZA delle strisce di fondo — voce di menu' / sostieni / idee (px)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 52 / 0 / 0 | 52 / 0 / 0 | 52 / 0 / 0 | 52 / 0 / 0 | 52 / 0 / 0 |
| Impostazioni | 52 / 0 / 0 | 52 / 0 / 0 | 52 / 0 / 0 | 52 / 0 / 0 | 52 / 0 / 0 |
| Creazione | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| Offerte | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| Dashboard | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Stagione · Classifica | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Stagione · Calendario | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Stagione · Coppe | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Club | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Carriera · Profilo | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Carriera · Nazionale | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Agente | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Ufficio | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 | 58 / 27 / 27 |
| Prepartita | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |

> La voce di menu' e' un bersaglio per il dito: la soglia consigliata per il tocco e' **44 px**.
> Le due strisce di servizio sono un invito, non un comando, e possono stare piu' basse.

### 9-bis · EMOJI rese (il provino approvato dal PO non ne ha nessuna)

| schermata | 360px | 375px | 390px | 412px | 430px |
|---|---:|---:|---:|---:|---:|
| Home fuori carriera | 3 | 3 | 3 | 3 | 3 |
| Impostazioni | 13 | 13 | 13 | 13 | 13 |
| Creazione | 5 | 5 | 5 | 5 | 5 |
| Offerte | 1 | 1 | 1 | 1 | 1 |
| Dashboard | 12 | 12 | 12 | 12 | 12 |
| Stagione · Classifica | 8 | 8 | 8 | 8 | 8 |
| Stagione · Calendario | 31 | 31 | 31 | 31 | 31 |
| Stagione · Coppe | 10 | 10 | 10 | 10 | 10 |
| Club | 13 | 13 | 13 | 13 | 13 |
| Carriera · Profilo | 8 | 8 | 8 | 8 | 8 |
| Carriera · Nazionale | 13 | 13 | 13 | 13 | 13 |
| Agente | 13 | 13 | 13 | 13 | 13 |
| Ufficio | 17 | 17 | 17 | 17 | 17 |
| Prepartita | 3 | 3 | 3 | 3 | 3 |
| **TOTALE** | **150** | **150** | **150** | **150** | **150** |

> Contati i CARATTERI emoji sul testo reso. Il provino (`docs/collaudo-grafico/proposta-schermate/`)
> non ne usa **nessuna**: i cappelli sono etichetta maiuscoletta + filo + azione, la barra in basso
> e' solo testo. Questo numero e' la distanza fra il gioco e la direzione approvata.

| schermata | primi testi con emoji |
|---|---|
| Home fuori carriera | `Si scende in campo! ⚽` · `🔊` · `⚽` · `ℹ️` |
| Impostazioni | `⚙️ Opzioni` · `🎧 Audio` · `🔇 Silenzia tutto` · `📣 Pubblico` · `⚽ Effetti di partita` · `🎵 Musica` |
| Creazione | `Si scende in campo! ⚽` · `🔊` · `👤 Identità` · `🗺️ Percorso` · `⭐ Club dei sogni (facoltativo)` · `⚡ Modalità Sfida (facoltativa:` |
| Offerte | `Si scende in campo! ⚽` · `🔊` |
| Dashboard | `Si scende in campo! ⚽` · `⚡ Da decidere` · `👟` · `✍️ Firmo l’accordo` · `⚡ Vivi la Settimana` · `🎯` |
| Stagione · Classifica | `Si scende in campo! ⚽` · `📊` · `📅` · `🏆` · `🏆 Campione (promossa)` · `⬆ Promosse (2-3)` |
| Stagione · Calendario | `Si scende in campo! ⚽` · `📊` · `📅` · `🏆` · `⚽` · `V vinta · N pareggio · P persa` |
| Stagione · Coppe | `Si scende in campo! ⚽` · `📊` · `📅` · `🏆` · `📜 Storico delle coppe` · `⭐` |
| Club | `Si scende in campo! ⚽` · `🧭` · `🧣` · `🩺 Dr.` · `(medico sociale) · 📋` · `⬆️` |
| Carriera · Profilo | `Si scende in campo! ⚽` · `👤` · `🌍` · `⚽` · `🎯` · `📊` |
| Carriera · Nazionale | `Si scende in campo! ⚽` · `👤` · `🌍` · `⚽` · `📊` · `🎽` |
| Agente | `Si scende in campo! ⚽` · `🤵 Compito della settimana` · `🔍` · `📋` · `📣` · `🤐` |
| Ufficio | `Si scende in campo! ⚽` · `🏋️` · `🏃` · `🧠` · `🏫` · `🏡` |
| Prepartita | `Si scende in campo! ⚽` · `⚽` · `🔥` · `🌧️ Pioggia` |

## Ridondanze · la stessa grandezza, quante volte e dove (412 px, fisarmoniche come le trova il giocatore)

> [21/09 · richiesta PO] Si contano le ETICHETTE, non i numeri: un «14» si ripete per caso, un
> «Assist» no. Due letture con rimedi opposti: **nella colonna** una grandezza ripetuta dentro la
> stessa schermata (da togliere); **nella riga** la stessa grandezza in molte schermate — che non e'
> per forza un difetto (lo stipendio sta bene in Contratto e dall'Agente), ma sopra le quattro
> schermate o e' un cruscotto voluto o e' rumore. Nessuna soglia: e' un censimento.
>
> **LIMITE DICHIARATO, e cambia la lettura**: le otto schermate di carriera condividono la TESTATA
> dell'eroe (OVR, forma, morale, fatica). Una grandezza che risulta su **8 schermate** e' quasi
> sempre quella — cioe' un cruscotto VOLUTO, non una ridondanza. Finche' lo strumento non separa
> testata e corpo, la riga da 8 non accusa nessuno: si legge la COLONNA.

| etichetta | Home fuori carriera | Impostazioni | Creazione | Offerte | Dashboard | Classifica | Calendario | Coppe | Club | Profilo | Nazionale | Agente | Ufficio | Prepartita | schermate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Stagione |  |  |  |  | 4 | 2 | 3 | 4 | 2 | 9 | 7 | 7 | 3 |  | **9** |
| Gol | 1 |  |  | 3 | 2 | 2 | 1 |  | 2 | 6 | 3 |  |  |  | **8** |
| Settimana |  |  |  |  | 4 |  | 1 | 2 | 1 |  | 5 | 3 | 8 |  | **7** |
| Fiducia |  |  |  |  | 1 |  |  |  | 2 | 1 | 1 |  | 4 |  | **5** |
| Assist | 1 |  |  | 1 | 2 |  |  |  |  | 4 |  |  |  |  | **4** |
| Partite |  |  |  |  | 2 |  | 3 |  |  |  | 1 |  | 1 |  | **4** |
| Presenze |  |  |  |  |  |  |  | 1 |  | 3 | 6 |  |  |  | **3** |
| Morale |  |  |  |  | 1 |  |  |  | 3 |  |  |  | 4 |  | **3** |
| Contratto |  |  |  |  | 1 |  |  |  |  | 2 |  | 3 |  |  | **3** |
| Forma |  |  |  |  | 1 |  |  |  | 3 |  |  |  | 1 |  | **3** |
| Obiettivi |  |  | 1 |  | 2 |  |  |  | 1 |  |  |  |  |  | **3** |
| Punti |  |  |  | 1 |  | 1 |  |  |  |  |  |  | 1 |  | **3** |
| Valore |  |  |  |  |  |  |  |  |  | 1 |  | 1 | 1 |  | **3** |
| Fatica |  |  |  |  | 1 |  |  |  |  |  |  |  | 3 |  | **2** |
| Media voto |  |  |  |  | 1 |  |  |  | 1 |  |  |  |  |  | **2** |
| OVR |  |  |  |  |  |  |  |  |  | 2 |  |  |  |  | **1** |
| Trofei |  |  |  |  |  |  |  |  |  | 2 |  |  |  |  | **1** |
| Stipendio |  |  |  |  |  |  |  |  |  |  |  | 2 |  |  | **1** |

## Dettaglio · DOVE STANNO I PIXEL nelle schermate lunghe (a 412 px)

> [21/09 · rilievo PO «il tab carriera e' lunghissimo»] Sapere che una schermata e' lunga non dice
> quale pezzo la allunga. Qui i blocchi di primo livello dello scorritore, dal piu' alto, con la
> quota sul totale e il testo che portano. Solo sopra le due schermate: sotto non c'e' niente da accorciare.

| schermata | blocco | px | quota | testo |
|---|---:|---:|---:|---|
| Dashboard (2002 px) | 1 | 224 | 11.2 % | ⚡ Da decidere1Offerta di sponsor · Kappa R |
|  | 2 | 199 | 10 % | 86ATTGrafica ProbeItalia · Attaccante · 28 |
|  | 3 | 185 | 9.2 % | Stagione 12 · Settimana 11 di 3810Partite1 |
|  | 4 | 178 | 8.9 % | Lo spogliatoio🎁Claudio Milani ti deve una |
|  | 5 | 145 | 7.3 % | Obiettivi personali›✅ Batti il tuo record: |
|  | 6 | 118 | 5.9 % | 0AvanzaEscIndietroSpcConferma☕ Sostieni il |
|  | 7 | 101 | 5 % | SLRFC Salernum 1919Lega B · St. 12 · Sett. |
|  | 8 | 79 | 3.9 % | Fiducia del misterFiducioso78/100Popolarit |
|  | 9 | 75 | 3.8 % | 🎯Vai al prossimo momentosalta 1 partita d |
|  | 10 | 72 | 3.6 % | ⚡ Vivi la Settimanaallenamento, eventi e c |
|  | 11 | 71 | 3.6 % | Adesso guardano te› |
|  | 12 | 71 | 3.6 % | Il mondo fuori› |

## 9-quinquies · I CARATTERI RESI (a 412 px, la taglia del PO)

> [G9 · 22/09, collaudo PO «la schermata iniziale e' rimasta completamente fuori standard»] Il provino
> approvato ha UN carattere vero, **Barlow** (+ **Barlow Condensed** per i numerali incolonnati). Una
> schermata che ne rende altri e' fuori standard per costruzione — e finora nessun numero lo diceva:
> si guardava il contrasto, il corpo, il raggio, mai la FAMIGLIA. Qui c'e' la prima famiglia della
> `font-family` calcolata, cioe' quella che il browser usa davvero, con quanti nodi la portano.

| schermata | famiglie | dettaglio (famiglia x nodi) |
|---|---:|---|
| Home fuori carriera | 2 | Barlow x12 · Barlow Condensed x5 |
| Impostazioni | 1 | Barlow x27 |
| Creazione | 2 | Barlow x814 · Barlow Condensed x2 |
| Offerte | 2 | Barlow x37 · Barlow Condensed x1 |
| Dashboard | 2 | Barlow x67 · Barlow Condensed x18 |
| Stagione · Classifica | 2 | Barlow x216 · Barlow Condensed x14 |
| Stagione · Calendario | 2 | Barlow x199 · Barlow Condensed x8 |
| Stagione · Coppe | 2 | Barlow x18 · Barlow Condensed x8 |
| Club | 2 | Barlow x77 · Barlow Condensed x10 |
| Carriera · Profilo | 2 | Barlow x62 · Barlow Condensed x18 |
| Carriera · Nazionale | 2 | Barlow x57 · Barlow Condensed x8 |
| Agente | 2 | Barlow x66 · Barlow Condensed x8 |
| Ufficio | 2 | Barlow x102 · Barlow Condensed x9 |
| Prepartita | 2 | Barlow x30 · Barlow Condensed x2 |

## 9-octies · I CORPI, UNO PER UNO, COL NODO CHE LI PORTA (a 412 px)

> [G13 · 22/09] Stessa lezione delle tinte e del pavimento (G8.8): un elenco di numeri non fa
> trovare il nodo. Qui ogni corpo reso, con quanti nodi lo portano e un esempio — cosi' un corpo
> fuori scala si va a prendere invece di cercarlo a mano nel sorgente.

| schermata | corpi | dettaglio (px x nodi · esempio) |
|---|---:|---|
| Home fuori carriera | 3 | **12** x14 (Come si iniz) · **13** x2 (ℹ️) · **15** x1 (Nuova carrie) |
| Impostazioni | 3 | **12** x25 (🎧 Audio) · **13** x1 (Informativa ) · **15** x1 (⚙️ Opzioni) |
| Creazione | 5 | **12** x560 (Nuova carrie) · **13** x1 (← Home) · **15** x1 (Inizia i pro) · **17** x1 (NOME) · **32** x1 (Crea il tuo ) |
| Offerte | 4 | **12** x28 (Passo) · **13** x5 (FC Rossoneri) · **15** x1 (Scegli →) · **17** x1 (Offerte rice) |
| Dashboard | 6 | **12** x56 (Lega B · St.) · **13** x16 (Offerta di s) · **15** x5 (FC Salernum ) · **17** x1 (Grafica Prob) · **20** x1 (⚡ Vivi la Se) · **32** x5 (Home) |
| Stagione · Classifica | 5 | **12** x196 (Lega B · St.) · **13** x11 (20) · **15** x2 (FC Salernum ) · **20** x1 (−2 dalla zon) · **32** x1 (Stagione: cl) |
| Stagione · Calendario | 3 | **12** x195 (Lega B · St.) · **15** x2 (FC Salernum ) · **32** x1 (Stagione: ca) |
| Stagione · Coppe | 4 | **12** x21 (Lega B · St.) · **13** x1 (Nessuna copp) · **15** x2 (FC Salernum ) · **32** x1 (Stagione: co) |
| Club | 5 | **12** x77 (Lega B · St.) · **13** x3 (Salire di ca) · **15** x2 (FC Salernum ) · **24** x1 (FC Salernum ) · **32** x2 (Club) |
| Carriera · Profilo | 6 | **12** x54 (Lega B · St.) · **13** x6 (28 anni · FC) · **15** x2 (FC Salernum ) · **17** x11 (Numeri) · **24** x1 (Grafica Prob) · **32** x5 (Carriera: pr) |
| Carriera · Nazionale | 3 | **12** x61 (Lega B · St.) · **15** x2 (FC Salernum ) · **32** x1 (Carriera: na) |
| Agente | 4 | **12** x60 (Lega B · St.) · **13** x9 (🤵 Compito d) · **15** x3 (FC Salernum ) · **32** x1 (Agente) |
| Ufficio | 4 | **12** x106 (Lega B · St.) · **15** x2 (FC Salernum ) · **32** x1 (Ufficio) · **44** x1 (€4,56 mln) |
| Prepartita | 4 | **12** x22 (Lega B) · **13** x5 (FC Salernum ) · **15** x2 (VS) · **17** x1 (Gioca la par) |

## 9-septies · LE TINTE DEL TESTO, UNA PER UNA (a 412 px, la taglia del PO)

> [G14 · 22/09] Il conteggio dice che la Dashboard rende quattordici tinte contro le cinque del
> provino, ma non dice QUALI — e la differenza e' tutta li': una tinta **semantica** (vittoria,
> sconfitta, allarme) e' un'informazione e deve restare; un grigio nato per sbaglio e' debito.
> Qui ogni tinta col numero di nodi e un esempio, in ordine di diffusione.

| schermata | tinte | dettaglio (tinta x nodi · esempio) |
|---|---:|---|
| Home fuori carriera | 3 | `#9aa3b2` x7 (Come si inizia) · `#0d0f14` x5 (Nuova carriera) · `#f4f1ea` x5 (ℹ️) |
| Impostazioni | 5 | `#f4f1ea` x12 (⚙️ Opzioni) · `#8f98a8` x10 (85) · `#9aa3b2` x3 (🎧 Audio) · `#0d0f14` x1 (Normale) · `#e8b44a` x1 (Informativa su) |
| Creazione | 7 | `#f4f1ea` x260 (Crea il tuo ca) · `#ffffff` x260 (CFM) · `#8f98a8` x255 (← Home) · `#9aa3b2` x25 (Nuova carriera) · `#e8b44a` x9 (Destro) · `#fcd34d` x4 (Passo) · `#0d0f14` x3 (Inizia i provi) |
| Offerte | 4 | `#9aa3b2` x21 (Crea il calcia) · `#f4f1ea` x11 (RSN) · `#fcd34d` x4 (Passo) · `#0d0f14` x2 (Scegli →) |
| Dashboard | 10 | `#9aa3b2` x33 (Lega B · St. 1) · `#f4f1ea` x30 (Home) · `#e8b44a` x6 (7,4) · `#8f98a8` x6 (Non ora) · `#0d0f14` x2 (1) · `#ffffff` x2 (⚡ Vivi la Sett) · `#86efac` x2 (Batti il tuo r) · `#4ade80` x2 (FATTO) · `#93c5fd` x1 (Sponsor — nuov) · `#d97706` x1 (Nel pieno dell) |
| Stagione · Classifica | 8 | `#9aa3b2` x102 (Lega B · St. 1) · `#f4f1ea` x54 (Stagione: clas) · `#f87171` x26 (0) · `#4ade80` x25 (5) · `#8f98a8` x9 (Club) · `#0d0f14` x8 (P) · `#e8b44a` x4 (SLR) · `#ffffff` x2 (3) |
| Stagione · Calendario | 9 | `#8f98a8` x75 (12) · `#9aa3b2` x38 (Lega B · St. 1) · `#f4f1ea` x34 (Stagione: cale) · `#fcd34d` x25 (2) · `#86efac` x20 (1) · `#e8b44a` x5 (Calendario) · `#fca5a5` x5 (6) · `#4ade80` x4 (Casa) · `#0d0f14` x1 (Stagione) |
| Stagione · Coppe | 4 | `#9aa3b2` x13 (Lega B · St. 1) · `#f4f1ea` x10 (Stagione: copp) · `#e8b44a` x2 (Coppe) · `#0d0f14` x1 (Stagione) |
| Club | 7 | `#f4f1ea` x31 (Club) · `#9aa3b2` x27 (Lega B · St. 1) · `#ffffff` x15 (45) · `#8f98a8` x8 (24) · `#4ade80` x4 (4° · in linea) · `#e8b44a` x1 (☕ Sostieni il ) · `#0d0f14` x1 (Club) |
| Carriera · Profilo | 11 | `#9aa3b2` x36 (28 anni · FC S) · `#f4f1ea` x19 (Carriera: prof) · `#8f98a8` x9 (6) · `#e8b44a` x5 (3) · `#fcd34d` x3 (19) · `#fbbf24` x2 (14) · `#b7707d` x2 (6) · `#16a34a` x1 (Titolare) · `#60a5fa` x1 (10) · `#4ade80` x1 (€45 mln) · `#0d0f14` x1 (Carriera) |
| Carriera · Nazionale | 8 | `#9aa3b2` x26 (Lega B · St. 1) · `#8f98a8` x16 (Ordine del CT:) · `#f4f1ea` x15 (Carriera: nazi) · `#e8b44a` x2 (Nazionale) · `#fcd34d` x2 (1) · `#7d97ca` x2 (Grafica Probe) · `#ffffff` x1 (Questa stagion) · `#0d0f14` x1 (Carriera) |
| Agente | 8 | `#9aa3b2` x37 (Lega B · St. 1) · `#f4f1ea` x24 (Agente) · `#fca5a5` x4 (Fine stagione) · `#8f98a8` x3 (Assegna «) · `#e8b44a` x2 (€45 mln) · `#86efac` x2 (€6 mln) · `#fbbf24` x1 (1 stagione) · `#0d0f14` x1 (Agente) |
| Ufficio | 8 | `#f4f1ea` x46 (€4,56 mln) · `#9aa3b2` x44 (Lega B · St. 1) · `#e8b44a` x9 (FONDA →) · `#0d0f14` x4 (generale) · `#4ade80` x3 (★ consigliato) · `#86efac` x2 (sobrio) · `#fcd34d` x2 (vistoso) · `#8f98a8` x1 (· morale e fid) |
| Prepartita | 6 | `#f4f1ea` x14 (SLR) · `#9aa3b2` x9 (Ospite) · `#8f98a8` x5 (VS) · `#ffffff` x2 (Gioca la parti) · `#e8b44a` x1 (La tua squadra) · `#b48d94` x1 (Gioca solo i m) |

## 9-sexies · LO SPAZIO DELLE FIGURINE (a 412 px, la taglia del PO)

> [G12 · 22/09, direttiva PO «predisponi lo spazio dei volti rettangolari in verticale, stile
> panini»] Il riquadro del volto ha un contratto: **rapporto 5:7 verticale**. Qui, schermata per
> schermata, quante figurine ci sono e qual e' lo **scarto peggiore** dal rapporto dichiarato.
> Finche' l'arte non arriva il riquadro mostra il ripiego, ma lo SPAZIO e' gia' quello giusto.

| schermata | figurine | scarto dal 5:7 | tipi |
|---|---:|---:|---|
| Home fuori carriera | 0 | — | — |
| Impostazioni | 0 | — | — |
| Creazione | 11 | 0.9 % | giocatore x11 |
| Offerte | 0 | — | — |
| Dashboard | 0 | — | — |
| Stagione · Classifica | 0 | — | — |
| Stagione · Calendario | 0 | — | — |
| Stagione · Coppe | 0 | — | — |
| Club | 3 | 0.8 % | giocatore x3 |
| Carriera · Profilo | 0 | — | — |
| Carriera · Nazionale | 0 | — | — |
| Agente | 1 | 0.8 % | procuratore x1 |
| Ufficio | 0 | — | — |
| Prepartita | 0 | — | — |

## Dettaglio · i nodi SOTTO IL PAVIMENTO di 11 px (a 412 px, la taglia del PO)

> [G8.8] Stessa lezione della colonna selettore del contrasto: un conteggio non basta a trovare i nodi.
> Qui ogni nodo reso sotto gli 11 px porta corpo, peso, selettore e il testo che mostra.

| schermata | px / peso | occorrenze | selettore | esempio |
|---|---|---:|---|---|
| — | — | 0 | nessuno | — |

## Dettaglio · le 5 coppie testo/fondo peggiori per schermata (a 412 px, la taglia del PO)

> [G8.7] La colonna **selettore** c'era gia' nel dato e non veniva stampata. Senza, un nodo che riceve
> il colore come DATO da un componente condiviso non si trova cercando nel sorgente — e infatti un passo
> si e' chiuso con «non li ho trovati». Un metro che sa dove sta il difetto deve dirlo.

| schermata | rapporto | soglia | testo su fondo | px / peso | occorrenze | selettore | esempio |
|---|---:|---:|---|---|---:|---|---|
| Home fuori carriera | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 3 | `li:nth-child(1)>span:nth-child(2)>span:nth-child(2)` | nome, aspetto e piede: ti  |
| Home fuori carriera | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 3 | `div.cpm-nav-tabs>button:nth-child(2)>div:nth-child(1)` | Rivedi intro |
| Home fuori carriera | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 700 | 1 | `div.cpm-piena.cpm-home284>div:nth-child(3)>div:nth-child(1)` | Come si inizia |
| Home fuori carriera | 11.48:1 | 4.5:1 | `#0d0f14` su `#fbbf24` | 12 / 800 | 3 | `ol:nth-child(2)>li:nth-child(1)>span:nth-child(1)` | 1 |
| Home fuori carriera | 12.55:1 | 4.5:1 | `#f4f1ea` su `#262b37` | 13 / 400 | 2 | `div:nth-child(4)>button.cpm-press.cpm-focus>span:nth-child(1)` | ℹ️ |
| Impostazioni | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 400 | 7 | `div:nth-child(1)>div:nth-child(2)>span.cpm-num` | 85 |
| Impostazioni | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 700 | 3 | `div:nth-child(1)>div:nth-child(1)>div:nth-child(1)` | 🎧 Audio |
| Impostazioni | 6.59:1 | 4.5:1 | `#8f98a8` su `#0d0f14` | 12 / 400 | 3 | `div:nth-child(1)>div:nth-child(2)>div:nth-child(4)` | Le impostazioni si salvano |
| Impostazioni | 8.78:1 | 4.5:1 | `#e8b44a` su `#1a1e27` | 13 / 700 | 1 | `div:nth-child(2)>div:nth-child(3)>button.cpm-press.cpm-focus` | Informativa sulla privacy |
| Impostazioni | 12.55:1 | 4.5:1 | `#f4f1ea` su `#262b37` | 12 / 700 | 2 | `div:nth-child(2)>div:nth-child(2)>button.cpm-press.cpm-t40` | +15% |
| Creazione | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 700 | 2 | `div.cpm-create>div:nth-child(1)>div:nth-child(1)` | 👤 Identità |
| Creazione | 6.34:1 | 4.5:1 | `#8f98a8` su `#11141b` | 12 / 400 | 252 | `div:nth-child(2)>button:nth-child(1)>span:nth-child(3)` | Liga Ibérica |
| Creazione | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 9 | `div:nth-child(1)>div:nth-child(2)>label:nth-child(1)` | Come ti chiami? (obbligato |
| Creazione | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 1 | `div:nth-child(1)>div:nth-child(4)>div.cpm-num` | 170 cm · 63 kg |
| Creazione | 6.59:1 | 4.5:1 | `#8f98a8` su `#0d0f14` | 13 / 400 | 1 | `div:nth-child(1)>div:nth-child(1)>button.cpm-press.cpm-focus` | ← Home |
| Offerte | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 8 | `div:nth-child(1)>div:nth-child(2)>div:nth-child(2)` | Primavera 1 |
| Offerte | 6.69:1 | 4.5:1 | `#9aa3b2` su `#2a1620` | 12 / 400 | 4 | `div:nth-child(1)>div:nth-child(2)>div:nth-child(2)` | Primavera 1 |
| Offerte | 7.54:1 | 4.5:1 | `#9aa3b2` su `#0d0f14` | 12 / 400 | 7 | `div.cpm-piena.cpm-pc289>div:nth-child(2)>p:nth-child(2)` | 3 |
| Offerte | 7.54:1 | 4.5:1 | `#9aa3b2` su `#0d0f14` | 12 / 600 | 2 | `ol:nth-child(2)>li:nth-child(1)>span:nth-child(2)` | Crea il calciatore |
| Offerte | 11.48:1 | 4.5:1 | `#0d0f14` su `#fbbf24` | 12 / 800 | 1 | `ol:nth-child(2)>li:nth-child(3)>span:nth-child(1)` | 3 |
| Dashboard | 5.24:1 | 4.5:1 | `#d97706` su `#1a1e27` | 12 / 700 | 1 | `div:nth-child(16)>div:nth-child(1)>span:nth-child(2)` | Nel pieno della carriera |
| Dashboard | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 700 | 3 | `div:nth-child(6)>div:nth-child(1)>div:nth-child(1)` | Stagione |
| Dashboard | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 400 | 2 | `div:nth-child(16)>div:nth-child(1)>span.cpm-num` | 28 |
| Dashboard | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 13 / 400 | 1 | `div:nth-child(1)>div:nth-child(4)>button.cpm-press.cpm-focus` | Non ora |
| Dashboard | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 18 | `div:nth-child(2)>div:nth-child(1)>div:nth-child(2)` | Partite |
| Stagione · Classifica | 5.02:1 | 4.5:1 | `#ffffff` su `#b45309` | 12 / 800 | 1 | `tr:nth-child(3)>td:nth-child(2)>span.cpm-num` | 3 |
| Stagione · Classifica | 5.62:1 | 4.5:1 | `#f87171` su `#311e29` | 12 / 400 | 1 | `tbody:nth-child(2)>tr:nth-child(4)>td:nth-child(7)` | 1 |
| Stagione · Classifica | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 700 | 9 | `thead:nth-child(1)>tr:nth-child(1)>th:nth-child(3)` | Club |
| Stagione · Classifica | 6.03:1 | 4.5:1 | `#f87171` su `#1a1e27` | 12 / 400 | 13 | `tbody:nth-child(2)>tr:nth-child(1)>td:nth-child(7)` | 0 |
| Stagione · Classifica | 6.11:1 | 4.5:1 | `#9aa3b2` su `#311e29` | 12 / 400 | 4 | `tbody:nth-child(2)>tr:nth-child(4)>td:nth-child(4)` | 10 |
| Stagione · Calendario | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 600 | 48 | `div:nth-child(1)>div:nth-child(12)>div:nth-child(1)` | LAR |
| Stagione · Calendario | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 400 | 27 | `div:nth-child(1)>div:nth-child(1)>div:nth-child(12)` | 12 |
| Stagione · Calendario | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 25 | `div:nth-child(2)>div:nth-child(2)>span:nth-child(2)` | 11ª giornata |
| Stagione · Calendario | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 5 | `div.cpm-nav-tabs>button:nth-child(1)>div:nth-child(1)` | Home |
| Stagione · Calendario | 7.24:1 | 4.5:1 | `#9aa3b2` su `#11141b` | 12 / 700 | 6 | `div.cpm-career>div.cpm-tabs40>button.cpm-focus` | Classifica |
| Stagione · Coppe | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 5 | `div.cpm-nav-tabs>button:nth-child(1)>div:nth-child(1)` | Home |
| Stagione · Coppe | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 1 | `div:nth-child(1)>div:nth-child(2)>div.cpm-leggi289` | Le competizioni si aprono  |
| Stagione · Coppe | 7.24:1 | 4.5:1 | `#9aa3b2` su `#11141b` | 12 / 400 | 3 | `div:nth-child(1)>div:nth-child(2)>div.cpm-leggi289` | Quest'anno non sei in gara |
| Stagione · Coppe | 7.24:1 | 4.5:1 | `#9aa3b2` su `#11141b` | 12 / 700 | 2 | `div.cpm-career>div.cpm-tabs40>button.cpm-focus` | Classifica |
| Stagione · Coppe | 7.54:1 | 4.5:1 | `#9aa3b2` su `#0d0f14` | 12 / 400 | 2 | `div.cpm-career>header:nth-child(1)>span.cpm-num` | Lega B · St. 12 · Sett. 11 |
| Club | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 400 | 6 | `div:nth-child(1)>div:nth-child(1)>div:nth-child(2)` | ✨ Forma e morale |
| Club | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 700 | 2 | `div:nth-child(9)>button.cpm-press.cpm-t40>span.cpm-num` | 24 |
| Club | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 18 | `div:nth-child(2)>div:nth-child(1)>span:nth-child(1)` | Fiducia del mister |
| Club | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 6 | `section:nth-child(3)>div:nth-child(2)>span:nth-child(1)` | Ambizione del club |
| Club | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 500 | 1 | `div:nth-child(1)>div:nth-child(1)>span:nth-child(1)` | Chimica di squadra |
| Carriera · Profilo | 4.94:1 | 3:1 | `#b7707d` su `#11141b` | 17 / 800 | 2 | `div:nth-child(1)>div:nth-child(2)>div.cpm-num` | 6 |
| Carriera · Profilo | 5.01:1 | 4.5:1 | `#16a34a` su `#0e231b` | 12 / 700 | 1 | `div:nth-child(2)>div:nth-child(1)>span:nth-child(2)` | Titolare |
| Carriera · Profilo | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 700 | 2 | `div:nth-child(1)>button.cpm-press.cpm-t40>span.cpm-num` | 6 |
| Carriera · Profilo | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 400 | 1 | `div:nth-child(1)>div:nth-child(4)>span:nth-child(4)` | gol a fine stagione |
| Carriera · Profilo | 6.34:1 | 4.5:1 | `#8f98a8` su `#11141b` | 12 / 400 | 6 | `div:nth-child(1)>div:nth-child(1)>div:nth-child(1)` | Gol stagione |
| Carriera · Nazionale | 5.55:1 | 4.5:1 | `#7d97ca` su `#182032` | 12 / 900 | 2 | `div:nth-child(2)>div:nth-child(1)>span:nth-child(2)` | Grafica Probe |
| Carriera · Nazionale | 5.60:1 | 4.5:1 | `#8f98a8` su `#182032` | 12 / 400 | 2 | `div:nth-child(2)>div:nth-child(1)>span.cpm-num` | 14 |
| Carriera · Nazionale | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 400 | 2 | `div:nth-child(2)>div:nth-child(1)>div:nth-child(1)` | Ordine del CT: livello, go |
| Carriera · Nazionale | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 16 | `div:nth-child(2)>div:nth-child(1)>div:nth-child(3)` | Oggi il posto da centravan |
| Carriera · Nazionale | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 5 | `div.cpm-nav-tabs>button:nth-child(1)>div:nth-child(1)` | Home |
| Agente | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 400 | 3 | `div:nth-child(2)>div:nth-child(1)>button.cpm-press.cpm-focus` | Assegna « |
| Agente | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 13 | `div:nth-child(1)>div:nth-child(2)>div:nth-child(2)` | Ancora da assegnare per qu |
| Agente | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 5 | `div.cpm-nav-tabs>button:nth-child(1)>div:nth-child(1)` | Home |
| Agente | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 700 | 4 | `div:nth-child(3)>div:nth-child(1)>div:nth-child(1)` | Da fare ora |
| Agente | 7.24:1 | 4.5:1 | `#9aa3b2` su `#11141b` | 12 / 400 | 12 | `div:nth-child(1)>div:nth-child(6)>div:nth-child(1)` | 🤵 Obiettivo della stagion |
| Ufficio | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 400 | 1 | `div:nth-child(2)>div:nth-child(1)>span:nth-child(1)` | · morale e fiducia del mis |
| Ufficio | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 28 | `div:nth-child(1)>div:nth-child(1)>div:nth-child(1)` | Patrimonio: |
| Ufficio | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 600 | 14 | `div:nth-child(1)>span:nth-child(1)>span.cpm-num` | Livello |
| Ufficio | 7.54:1 | 4.5:1 | `#9aa3b2` su `#0d0f14` | 12 / 400 | 2 | `div.cpm-career>header:nth-child(1)>span.cpm-num` | Lega B · St. 12 · Sett. 11 |
| Ufficio | 8.78:1 | 4.5:1 | `#e8b44a` su `#1a1e27` | 12 / 800 | 8 | `div:nth-child(1)>div:nth-child(1)>button.cpm-t40` | FONDA → |
| Prepartita | 4.84:1 | 3:1 | `#b48d94` su `#262b37` | 15 / 800 | 1 | `div.cpm-piena-az>button.cpm-press.cpm-focus>span:nth-child(1)` | Gioca solo i momenti salie |
| Prepartita | 5.57:1 | 4.5:1 | `#9aa3b2` su `#262b37` | 12 / 400 | 1 | `div.cpm-piena-az>button.cpm-press.cpm-focus>span:nth-child(2)` | Giochi solo le tue azioni, |
| Prepartita | 5.74:1 | 3:1 | `#8f98a8` su `#1a1e27` | 15 / 800 | 1 | `div:nth-child(1)>div:nth-child(2)>div:nth-child(2)` | VS |
| Prepartita | 5.74:1 | 4.5:1 | `#8f98a8` su `#1a1e27` | 12 / 700 | 1 | `div:nth-child(2)>div:nth-child(1)>div:nth-child(1)` | Il mister · come vincerla |
| Prepartita | 6.56:1 | 4.5:1 | `#9aa3b2` su `#1a1e27` | 12 / 400 | 6 | `div:nth-child(2)>div:nth-child(3)>div:nth-child(3)` | Ospite |

## Fuori portata di questa sonda (dichiarato, non misurato)

- Il **telefono vero** del PO: font di sistema, sub-pixel, tocco, GPU, fps, barra di sistema, notch.
- Il **tema scuro**: questa corsa misura il tema chiaro (`cpm-dark=0`); si misura a parte con `CPM_TEMA=scuro`.
- Tutto cio' che si vede **giocando**: HUD di partita, telecronaca, highlight, scena 3D, fine partita, cerimonie.
- Gli **stati** (premuto, attivo, disabilitato, focus) e le transizioni: le animazioni sono portate al termine prima di misurare.
- I **fondi a gradiente/immagine**: il contrasto su quei nodi e' escluso, non stimato.
- L'**altezza**: niente e' misurato sull'overflow verticale o sulla lunghezza della pagina.

