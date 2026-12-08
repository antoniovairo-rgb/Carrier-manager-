# Rapporto giro 749 — luce della parata del titolo (PO-993)

**Compito:** misurare la luminosità della parata del titolo coi corpi accesi sulla 7.999.270 e confrontarla col «dopo»
del giro 705; il giro 747 aveva misurato 59,7 contro soglia 64. Se la scena è tornata buia, ripararla e rimettere
`parata-legibility` nella MAPPA.

Ramo: `sviluppo/giro749-luce-parata` (da main 2b863b3, 7.999.270). Il rapporto del giro 747 non è sul repo (né su main
né su un ramo pubblicato): il suo 59,7 non l'ho potuto rileggere, l'ho trattato come dato della madre.

## Esito: la scena non è tornata buia. Il guasto era della sonda.

Sonda nuova `tests/visual/misura-749.mjs`: monta `ParataCompleta198` come la Fine Stagione (come `parata-705`),
412x915, un campione al secondo per 26 s (un ciclo intero di regia: tre inquadrature da 7,5 s), luminosità media del
fotogramma e quota di pixel quasi neri (<24), e la posizione della camera per sapere quale inquadratura è a schermo.

| build | corpi | mediana del ciclo | inq. 0 (tre-quarti) | inq. 1 (marciapiede) | inq. 2 (sul tetto) | quasi nero |
|---|---|---|---|---|---|---|
| main prima del 705 (`ec81651^1`) | accesi | 64,1 | — | — | — | 15,8% |
| giro 705 unito (`ec81651`) | accesi | **66,9** | 68,2 | 68,6 | 62,2 | 15,6% |
| **7.999.270** (main di oggi) | accesi | **67,5** | 68,2 | 69,4 | 62,4 | ~16% |
| 7.999.270 | spenti | 69,0 | 69,0 | 74,7 | 62,6 | 14,2% |

(Per la build di prima del 705 le colonne per inquadratura sono vuote: la sonda riconosce le inquadrature della regia
nuova, e quella di prima era diversa.)

- Fra il 705 e oggi `src/16-scene-3d-cerimonie.jsx` non è cambiato (`git diff ec81651 origin/main -- src/16…` vuoto):
  stessa scena, stessa luce (66,9 → 67,5, dentro il rumore fra due giri).
- **Il 76,9 non è il «dopo» del giro 705.** È il «dopo» del fix 7.4xx della parata (commento nella sonda: prima 52,5 ·
  dopo 76,9), misurato a corpi SPENTI, con una foto sola, su una scena diversa (regia, pullman e tifosi di prima del 705).
  Il rapporto del 705 non porta nessuna misura di luce.
- Un valore come 59,7 esce nella mia misura solo sull'inquadratura sul tetto (59,8-63,2) o durante le transizioni
  (56,5-63,4): la luce dipende da quale inquadratura capita nella foto.

Foto: [`giro749-parata-270-corpi-accesi.png`](giro749-parata-270-corpi-accesi.png) (7.999.270, corpi accesi, fine del ciclo).

## Perché `parata-legibility` non diceva la verità (misurato)

1. **La parte (1) moriva subito**: `SyntaxError: Unexpected token 'catch'`. Cercava il disegno della scritta con la
   prima occorrenza di `try{const cv=document.createElement('canvas');cv.width=`, che oggi è un'altra funzione
   (`_img470`, giro 470). Eseguiva quella.
2. **La parte (2) non arrivava alla parata**: portava la carriera a fine stagione e si fermava al GALA' (il tasto ora è
   «Salta il galà», la sonda cercava «gala»). Foto di controllo: lo schermo era il galà.
3. **Una foto sola in un istante qualunque, a corpi spenti**: con tre inquadrature fra 62 e 70 il numero dipende dal
   momento della foto.

## Cosa cambia (solo banco di prova, nessuna riga del gioco)

- `tests/visual/parata-legibility-test.mjs`:
  - (1) l'ancora si cerca all'indietro da `const _txt453=` (il testo della scritta): esegue di nuovo il disegno vero.
  - (2) monta `ParataCompleta198` coi corpi ACCESI (come il telefono), 26 campioni a 1 s, giudica le **mediane del ciclo**.
    Soglia di luce **invariata (64)**. Soglia del quasi nero **da 12% a 25%**, ed è un cambio di soglia, lo dichiaro: il 12
    era tarato su una foto sola, a corpi spenti, della scena di prima del 705; oggi il cielo notturno della parata da solo
    porta il quasi nero al 14-16% su tutte e tre le build misurate (anche prima del 705). La scena buia del collaudo era al
    42%: 25 resta fra le due.
  - Braccio rosso `window.__CPM_NO_G749`: la sonda abbassa al 50% tutte le luci della scena (la scena «troppo buia»). Il
    gioco non ha un comportamento da spegnere: il rosso lo fa la sonda.
- `tests/visual/ci-runner.mjs`: `parata-legibility` torna nella riga `src/16-` della MAPPA.
- `tests/visual/misura-749.mjs`: sonda per inquadratura (`CPM_GLB=1|0`, `CPM_HEX`, `CPM_N`, `CPM_FOTO`), neutra per il treno.

## Cosa NON cambia

Luci, regia, pullman, tifosi e corpi della parata; `parata-705`, `parata-198`, `pullman-204`, `cerimonie-192`.
GAME_VERSION, main, docs/governo.

## Esiti dei controlli

| controllo | esito |
|---|---|
| `npm run parata-legibility` (riparato), giro 1 | ✅ (1) 4/4 scritte intere, contrasto 13,1-18,3:1 · (2) verde 67,5 · quasi nero 16,0% · rosso 48,7 → visto |
| `npm run parata-legibility`, giro 2 | ✅ verde 66,8 · 15,1% · rosso 48,8 → visto |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |
| catena grafica / completa | non girate: non ho toccato `src/` né il file di gioco, solo una sonda e la MAPPA |

**Con la soglia vecchia del quasi nero (12%), richiesta della madre prima dell'unione (decisione registrata come PO-996):**
stessa sonda riparata, sola soglia del quasi nero a 12 (copia temporanea, poi cancellata). Verde **❌ rosso**: luce 67,6 (passa 64)
ma quasi nero mediana 16,0% > 12 → esce 1. Rosso (luci al 50%): 48,9 · 22,7% → visto (cade su entrambe le soglie).
Con il 12 il guardiano boccia la scena così com'è dal giro 705, e anche quella di prima del 705 (15,8% nella mia misura): il
cielo notturno da solo supera il 12. Quindi: soglia 12 = guardiano rosso fisso sulla parata attuale; soglia 25 = verde oggi,
rosso sulla scena buia del collaudo (42%) e con le luci al 50%. La scelta è tua (PO-996); il ramo resta con 25 finché non decidi.

Margine: il verde sta 2,8-3,5 sopra la soglia 64. Se un giorno la regia o la luce scendono di poco, il guardiano diventa
rosso: è il suo lavoro, ma va saputo.

## Cosa resta aperto

- **Gusto, non misura:** l'inquadratura sul tetto (62) è la più scura delle tre e sta sotto 64 da sola. Se tu, Antonio,
  vedi la parata ancora troppo scura sul telefono, la leva è la luce di quell'inquadratura; non l'ho toccata perché la
  scena non è cambiata dal 705 e nessuno l'ha chiesto dopo.
- Non posso confermare come il giro 747 abbia ottenuto 59,7: il suo rapporto non è sul repo.
- Voce nuova: il commento in testa a `parata-legibility` promette anche la misura (3) «scala del trofeo», che la sonda non
  ha mai fatto; oggi la coppa la misurano `parata-705` e `trofeo-376`.
