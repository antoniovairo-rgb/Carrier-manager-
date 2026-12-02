# Giro 510 — PO-724 (seguito): il tasto «Gioca solo i momenti salienti» più deciso

Ramo `sviluppo/giro510-salienti-deciso`, dalla punta di `sviluppo/giro509-prepartita-salienti`. GAME_VERSION, `main` e
`docs/governo` non toccati. La compattazione del 509 e «Torna alla home» nello schermo restano come sono.

## La richiesta

PO, 01/12 sera, dopo le foto prima/dopo del 509: la compattazione va bene. Il tasto dei salienti invece «si nota appena una
sfumatura rossa leggera». Lo vuole più deciso («più figo»), ma sempre SECONDARIO rispetto a «GIOCA LA PARTITA».

## Un dato che ha deciso la forma

Il primario «Gioca la partita» non è chiaro: in questa schermata è **pieno nel colore del club** (misurato: `rgb(220,38,38)` sul
club rosso della carriera di prova, `rgb(242,210,46)` sul club giallo). Quindi «fondo quasi pieno ma diverso dal primario pieno»
vuol dire: più scuro del primario e a sfumatura, con un bordo diverso. La prima stesura (tinta fino a 0,86) dava un capo a
`rgb(195,39,40)`, troppo vicino al primario. Il tetto è sceso a 0,72.

## Cosa cambia (src/01, src/13, src/19)

- `src/01`: interruttore `_g510()`. Il rosso `__CPM_NO_G510` riporta lo stile del 509.
- `src/13`, tasto dei salienti (stesso nome, gestore, nota e posto, stessa imbottitura 10/14 del 509):
  - **fondo quasi pieno nel colore del club**: sfumatura dal club mescolato al fondo dei tasti (quota fino a 0,72) al club
    scurito sul fondo della pagina. Tutto con `_misto509` sui token, nessun colore scritto a mano.
  - **testo scelto per il contrasto**: chiaro (`TINTE.testo`) oppure scuro (`TINTE.bg`). La quota scende finché titolo e nota
    stanno ≥ 4,5:1 su entrambi i capi. Un club chiaro prende il testo scuro e tiene la tinta, invece di perderla. Col testo scuro
    anche il capo basso resta chiaro.
  - **bordo** di 2 px col riflesso (club schiarito verso `TINTE.testo`) e un filo di luce interno in alto.
  - **fulmine** a 1,4 volte il titolo, con alone `TINTE.oro`. Ha `lineHeight 0`, quindi la riga non si alza.
  - **lampo**: una striscia di luce attraversa il tasto ogni 4,8 s. Si muove solo con `transform` su un figlio (lo calcola il
    compositore, senza ridisegnare). È spento con `prefers-reduced-motion` e con «Riduci animazioni» (`cpm-riduci234`). Non ci
    sono `::before`/`::after` sul tasto (sono del tocco213) né `:active{transform}`.
- `src/19`: le regole CSS del lampo (`.lampo510-s`, `@keyframes cpmLampo510`), dentro il blocco `_g300()` accanto all'icona.

## Misure (banco, `prepartita-509` aggiornato)

| | club scuro (rosso) | club chiaro (giallo `#f2d22e`) |
|---|---|---|
| sfumatura 509 | `rgb(107,41,49)` → `rgb(38,43,55)` | tinta quasi assente |
| sfumatura 510 | `rgb(169,39,43)` → `rgb(105,25,28)` | `rgb(185,163,49)` → `rgb(156,139,50)` |
| testo | chiaro, 6,18:1 sul capo peggiore | scuro, 5,62:1 sul capo peggiore |
| distanza dal primario pieno | 51 (RGB) | 74 (RGB) |
| altezza tasto 510 / 509 | 77 / 78 px in tutte e 5 le misure | 77 / 78 px |

Margini di «Torna alla home» uguali al 509, ±1 px: 412x915 248 · 412x838 171 · 375x762 68 · 360x780 86. A 375x667 lo
scorrimento di 27 px è dichiarato come nel 509.

## Foto (`docs/collaudo-po/510-*`)

- `510-prima-{scuro,chiaro}-{412x915,375x762}.webp`: lo stile del 509.
- `510-dopo-{scuro,chiaro}-{412x915,375x762}-{a,b}.webp`: lo stile del 510 con il lampo fermato in due punti della corsa
  (a 4.244 e 4.644 ms dell'animazione).

Club e giocatore sono quelli inventati della carriera di prova. Il club «chiaro» è lo stesso club con il colore cambiato dalla
sonda (`#f2d22e`). Nessun nome di persona reale.

## Guardiani

**`prepartita-509` (stessa riga della MAPPA, nessuno script nuovo), nuova prova D:**
- sfumatura su entrambi i capi nel colore del club: nessun capo uguale al fondo dei tasti, croma ≥ 90 sul capo acceso e ≥ 30
  su quello scuro;
- ogni capo ad almeno 40 (distanza RGB) dal fondo pieno del primario;
- fulmine ≥ 1,3 volte il titolo, con alone;
- filo di luce interno;
- lampo vivo, e fermo con il moto ridotto (braccio `reducedMotion: reduce`);
- titolo e nota ≥ 4,5:1 su entrambi i capi.

Due club: quello della carriera e uno chiaro (`CPM_CLUBC2`). L'altezza viene confrontata nella stessa corsa con il braccio
`__CPM_NO_G510`, e il 510 non deve essere più alto.

Esiti (5 misure, in due gruppi):
- verde ✅;
- **rosso `__CPM_NO_G510`** ✅: H e S verdi, D bocciato in tutte le misure e su entrambi i club;
- rosso `__CPM_NO_G509` ✅: ancora bocciato su H e S;
- altezza ✅.

**`prepartita-pc-300`, prova A aggiornata alla regola nuova.** Quando il tasto ha `data-g510`:
- il fondo deve essere a sfumatura;
- il titolo deve stare ≥ 4,5:1 su ogni capo, invece di «colore del titolo = colore del bordo» e «fondo = Salta e gioca».

Senza `data-g510` resta la regola del giro 300. L'«altro secondario» di confronto è «Salta e gioca» o, se manca, «Torna alla
home». ⚠️ Sul percorso del provino non c'è nessuno dei due (`fondoAltro` nullo), quindi quel confronto lì non giudica.

Ho riparato anche la lettura di B. Dal giro 427 il primo figlio di `provino-pre` è il tasto `audio-avvio427`, e B lo prendeva
per il blocco del contenuto: la corsa si fermava con un TypeError prima di arrivare ad A.

Esito: **verde ✓** su 375x667, 412x915 e 1366x768. Il rosso `__CPM_NO_G300` cade su A (telefono e PC), C e D. **Non cade su
B da PC**: il vuoto misurato è 17 px, la soglia è 24. Vuol dire che `__CPM_NO_G300` non riproduce più il vuoto di ~250 px della
7.999.198, perché la schermata del provino è cambiata nei giri successivi. Il guasto è nel braccio rosso di B, non nel gioco, e
sta fuori dall'ambito di questo giro. **Per questo `prepartita-pc-300` non l'ho rimesso in catena**: il suo braccio B va ritarato
in un giro dedicato.

## Catena grafica (dentro il turno, build ricomposta con `tools/build-src.mjs`, `check-src` IDENTICO)

| Passo | Esito |
|---|---|
| `prepartita-509` (con la prova D del 510) | ✅ verde + ✅ rosso 510 + ✅ rosso 509 + ✅ altezza |
| `griglia-mobile` | ✅ uscita 0 (14 schermate x 5 larghezze, 3 min 11 s); scatti rigenerati non committati |
| `design-system` | ✅ SISTEMA GRAFICO OK |
| `career-critical` | ✅ uscita 0 (6 min 28 s) |
| `test:logic` | ✅ 51 pass · 0 fail |
| `save-compat` | ✅ 12 pass · 0 fail |
| `prepartita-287` | ✅ verde + rosso bocciato |
| `partita-336` | ✅ verde 4/4 + rosso bocciato; scatti di `docs/sviluppo/giro336` rigenerati, non committati |
| `prepartita-pc-300` | ✅ verde (A sulla regola nuova) · ⚠️ rosso non cade su B da PC (vedi sopra), fuori catena |

## Cosa non ho verificato

- **La resa sul telefono vero.** Il lampo è stato misurato sul banco (animazione viva, ferma col moto ridotto) e fotografato da
  fermo. Non posso confermare quanto sia gradevole il ritmo di 4,8 s sul dispositivo: è da giudicare dal vivo.
