# Rapporto giro 456 — PO-667 «Evitiamo colori così brutti»

Base: `main` 7.999.219 · ramo `sviluppo/giro456-colori-prossima` · GAME_VERSION e `docs/governo` non toccati.
Foto del PO: `docs/collaudo-po/215-prossima-colori.jpg` (telefono, 7.999.215, Home, card «Prossima · Primavera 2 · 17ª giornata»).

## 1. Misura — da dove nasceva lo sfondo

- **Fonte:** la card `data-cpm="prossima-v2"` (src/18, V2Home) prendeva il fondo da `fondoClub106(me.c)` (src/01, giro 106):
  il **colore sociale del club del giocatore** mescolato verso `TINTE.bg` finché luminanza ≤ 0,070 e canale massimo ≤ 148.
  Sopra c'erano tre decorazioni: **strisce bianche al 5%** (`repeating-linear-gradient(115deg …)`), una linea di metà campo e il
  cerchio di centrocampo, che passavano sotto i testi.
- **Perché marrone:** con un rosso il risultato è un granata; con un **oro/arancio** (`#f59e0b`) è `rgb(97,66,17)`, cioè marrone.
  Nella foto la forma V/P sta sotto **PAR**: il club del giocatore è il **Parmense Primavera** (oro `#f59e0b`), in trasferta dal
  Bruzio. I pixel della foto (≈ 85-99 · 60-72 · 17-29) coincidono con quel fondo più le strisce. Non è un effetto «Primavera»:
  le squadre Primavera ereditano `c/c2` dal club maggiore (src/02, `U18_CLUBS`/`U18_CLUBS_P2`).
- **Chi usava lo stesso sfondo (`fondoClub106` / `veloClub168`):**
  1. card «Prossima» della Home (src/18) — **corretta**;
  2. riga dell'eroe in `Pagella918` (pagelle della partita, src/15) — **corretta** (fondo `TINTE.tasto`, resta il filo d'oro);
  3. riga «mia» della Classifica (`veloClub168` al 28%, src/18) — **non toccata**, vedi dubbio 2;
  4. cartelloni LED dello stadio 3D (src/15) — non è un riquadro di testo, non toccati.
  Il tasto pieno «Vai al prossimo momento» del giro 194 usava il colore pieno, ma col giro 335 è diventato secondario (tema).
- **Contrasto prima** (funzione vera del gioco su **298 squadre**: 252 club + 36 Primavera + nazionali, fondo più chiaro sotto il
  testo = fondo + striscia al 5%): **270 squadre su 298 con almeno un testo sotto 4,5:1**, minimo **3,80:1** (FC Capitale
  `#b91c1c`). Il tono peggiore è il «VS» (velo 0,6); nei 7 campioni misurati nel DOM era l'unico testo sotto soglia. Tenuto a
  4,5:1 anche lui, come chiesto («contrasto dei testi almeno 4,5:1»), senza la deroga WCAG per il testo grande.

## 2. Correzione alla fonte

- Nuova `coloriProssima456(c,c2)` in src/01: **fondo `TINTE.sup`, inchiostro `TINTE.testo`, veli = `TINTE.testo` trasparente**;
  il club è l'**accento**: filetto di 4 px in testa, metà `c` e metà `c2`, più gli stemmi. Niente strisce, niente linea né cerchio
  sotto i testi; bordo 1 px `TINTE.bordo` come le altre card.
- La card (src/18) legge solo da lì. Rosso `window.__CPM_NO_G456` = i colori del giro 106 (fondo smorzato, inchiostro del kit, strisce).
- **Dopo:** 298/298 squadre ≥ 4,5:1, minimo **6,12:1** (il «VS»), un solo fondo per tutti.

## 3. Foto (390×844, deviceScaleFactor 2) — `docs/collaudo-po/456-*-{prima,dopo}.png`

| file | squadra | colore |
|---|---|---|
| `456-par-primavera-*` | FC Parmense Primavera | oro — **il caso della foto del PO** (prima: marrone) |
| `456-cos-primavera-*` | FC Bruzio Primavera | rosso/blu (Primavera) |
| `456-juve-*` | FC Zebre | chiaro `#f5f5f5` |
| `456-new-*` | FC Tyneside | scuro `#0f0f0f` |
| `456-liv-*` | FC Merseyside | rosso `#dc2626` |
| `456-wol-*` | FC Wolverhampton | giallo/oro `#f59e0b` |
| `456-mcy-*` | FC Manchester | azzurro `#93c5fd` |

Guardate tutte: testi leggibili, fondo uniforme, filetto del club visibile in testa. Su FC Tyneside la metà nera del filetto quasi
non si vede sul fondo scuro (resta la metà bianca): vedi dubbio 3. ⚠️ La sonda imposta la squadra su un salvataggio di banco, quindi
la giornata non è la 17ª della foto: la card è la stessa.

## 4. Guardiano

`npm run prossima-456` (tests/visual/prossima-456.mjs), riga MAPPA `src/01|11|17|18` (ci-runner.mjs):
A) 298 squadre ≥ 4,5:1 dalla funzione vera, nessuna con strisce, tutte con accento; meno di 280 squadre = non giudicato = rosso;
B) 7 card nel DOM a 390×844: ogni testo ≥ 4,5:1, niente strisce, filetto presente, fondo = `TINTE.sup`.
Verde: 298 squadre, minimo 6,12:1, 7/7 card. Rosso (`CPM_ROSSO=1` → `__CPM_NO_G456`): A cade su 270 squadre, B su 7/7.
Giro: `node ci-runner.mjs giro prossima-456` + 17 sentinelle su 7.999.219 → **18/18 verdi** (prossima-456 79 s, griglia-mobile,
design-system, tema-unico, career-critical, test:logic, save-compat, replay, partita-vera, home-298, schermate-97, web-237 compresi).
In più `home-colori-106` (stessa card, giro 106, fuori dal giro): **verde**, 8 club a 360×800, contrasto minimo 6,12:1.
Non eseguito: `collaudo-108` (tocca anche la riga dell'eroe in Pagella918; il fondo nuovo non è granata V1, che è ciò che misura).

## 5. Dubbi per il PO

**Dubbio 1 — quanto club resta nella card?**
1. **(consigliata, applicata)** fondo del tema + filetto in testa coi due colori sociali + stemmi. Leggibile ovunque, identità del club c'è.
2. Fondo del tema + bordo sinistro spesso (6 px) nel colore principale: più «sportivo», ma un colore solo.
3. Fondo del tema + un alone del colore del club SOLO nell'angolo dello stemma (lontano dai testi): più caldo, ma da rimisurare.
4. Tornare al colore del club ma solo per i colori «belli» (rossi, blu): due regole da mantenere, sconsigliata.

**Dubbio 2 — la riga «mia» della Classifica** (velo del club al 28%, voluto dal giro 168 / PO-363) ha lo stesso difetto in piccolo
(oro → riga marroncina).
1. **(consigliata, NON applicata per non disfare una richiesta PO precedente)** riga sul tasto del tema + filo sinistro nel colore del club.
2. Lasciarla com'è (oggi supera i controlli di contrasto del giro 168).
3. Velo del club ridotto dal 28% al 15%.

**Dubbio 3 — club col colore principale quasi nero** (FC Tyneside, FC Frankfurt…): metà filetto non si vede sul fondo scuro.
1. **(consigliata, applicata)** lasciarlo: l'altra metà (`c2`) si vede e lo stemma porta l'identità.
2. Se `c` ha contrasto < 1,5:1 col fondo, usare solo `c2` per tutto il filetto.
3. Aggiungere un filo chiaro sottile fra filetto e card.

**Dubbio 4 — il «VS»**: tenuto a 4,5:1 come gli altri testi (ora 6,12:1). Se lo si vuole più discreto, la regola WCAG del testo
grande (3:1) lo permetterebbe, ma vorrebbe dire una soglia più bassa: non l'ho fatto.

## 6. Fuori ambito

Nomi dei club (giro 453), barba/capelli 3D (giro 454), piedi dei corpi fermi (giro 455), GAME_VERSION, docs/governo.
