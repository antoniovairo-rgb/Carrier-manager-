# Giro 472 — scheda 1 della rassegna entro 1,3 schermi a 360×640

Base: `lavoro/205` (`a0dd5b9`, il treno 221 rifatto). Ramo: `sviluppo/giro472-rassegna-scheda1`.
GAME_VERSION e `docs/governo` non toccati (regola del giro).

## 1. Il problema, rimisurato

Il rapporto 468 dichiarava rossi `rassegna-202` e `rassegna-224`: a 360×640 la scheda 1 era alta 1,32 schermi (tetto 1,3), con la
partita di prova 3-1 che mette nel riquadro del risultato sia «⏱ Sostituito al 92'» sia «🏆 Fuochi d'artificio…».

**Scoperta di questo giro, misurata:** su `lavoro/205` quella partita **non c'era più**. Il giro 464 ha riportato il club `kol` da
«FC Rheinbogen» a «FC Koln». Il seme della partita contiene il nome dell'avversario, quindi la partita del seme 7304 è tornata
**1-1, senza righe in più, 1,25 schermi**: i due guardiani sarebbero tornati verdi senza che nessuno avesse corretto niente.
È lo stesso difetto del punto 3, visto dall'altra parte: con il 453 il caso peggiore era comparso, con il 464 era sparito.

## 2. Misura (sonda `tests/visual/misura-472.mjs`)

Partita di prova vera (seme 7304, avversario fissato, 3-1, «Sostituito al 92'», festa forzata). Le varianti si fanno sul DOM già
disegnato, riga per riga. Valori in schermi; **tetto 1,3**.

| Combinazione nel riquadro (scheda 1) | 360×640 prima | 360×640 dopo | 390×844 prima | 390×844 dopo |
|---|---|---|---|---|
| banda trofeo + «Sostituito» + «Fuochi» (**caso peggiore reale**, la partita di prova) | **1,317** ✗ | **1,284** ✓ | 1,000 | 1,000 |
| banda trofeo + «Fuochi», senza minuti | 1,281 | 1,284 | 1,000 | 1,000 |
| «Sostituito» + «Che notte!» (livello 2, senza banda) | 1,200 | 1,167 | 1,000 | 1,000 |
| «Sostituito» + «La squadra festeggia» (livello 1) | 1,200 | 1,167 | 1,000 | 1,000 |
| solo «Sostituito» | 1,170 | 1,136 | 1,000 | 1,000 |
| nessuna riga in più | 1,134 | 1,136 | 1,000 | 1,000 |
| caso peggiore + riquadro «Si decide ai rigori» (**sintetico**) | 1,433 ✗ | 1,400 ✗ | 1,086 | 1,062 |

Cosa allunga la scheda 1, letto nel codice (`src/15`, fase `ended`):
- nel riquadro del risultato ci sono **solo tre righe**: esito, minuti («Sostituito/Entrato/Non entrato»), festa (tre livelli);
- fuori dal riquadro: la banda del trofeo (solo col livello 3 della festa), il riquadro dei rigori (solo nei turni a eliminazione) e
  il tabellino della gara;
- **espulsione, infortunio e doppietta non aggiungono righe alla scheda 1.** L'espulsione cambia una voce del tabellino, la doppietta
  il titolo della scheda 3. Non li ho simulati perché non c'è niente da misurare: lo dichiaro e basta.

Il tabellino della partita di prova ha già 17 voci. Non ho verificato che 17 sia il massimo possibile.

Lezione dello strumento: la prima versione della sonda dava 1,37 sul caso «reale». Era falso: per ripristinare la banda del trofeo
scriveva `display=''`, ma quella banda ha `display:flex` nello stile. Senza flex il trofeo finiva sopra il titolo (+34 px). Ora la
sonda salva lo stile scritto dal gioco e lo rimette.

## 3. Correzione (in `src/15`, rosso `window.__CPM_NO_G472`)

Esito e minuti diventano **due chip sulla stessa fila**, e vanno a capo solo se non ci stanno. La riga della festa resta **testo
semplice** sotto, a tutta larghezza. Le parole sono le stesse, nessuna informazione è stata tolta. Ho usato i token del tema (`RAD.xl`,
`FS.caption`, `SP.xs`) e il tetto 1,3 non è cambiato.

La prima stesura (anche la festa come chip) è stata **scartata con la misura**: a 360 la chip della festa andava su due righe e la
cornice costava più di quanto si risparmiava (1,327 contro 1,317 di prima).

Foto nel caso peggiore, deviceScaleFactor 2 (cima della scheda e scheda scorsa fino in fondo):
- `docs/collaudo-po/472-prima-360x640-cima.png` · `472-prima-360x640-fondo.png` · `472-prima-390x844-*.png`
- `docs/collaudo-po/472-dopo-360x640-cima.png` · `472-dopo-360x640-fondo.png` · `472-dopo-390x844-*.png`

Guardate: a 360 la chip «⏱ Sostituito al 92' · 92' giocati» sta accanto a «VITTORIA», e «🏆 Fuochi d'artificio…» sta su una riga
sola. A 390 la scheda resta in uno schermo.

## 4. Partita di prova che non dipende più dai nomi (`tests/visual/scenario-472.mjs`)

- `fissaAvversario472`: prima del fischio d'inizio l'avversario che il calendario serve questa settimana prende un nome e una sigla
  **scritti nel file** («FC Rheinbogen», «RHB», di fantasia). Una rinomina in `src/02` non cambia più la partita. Misurato: l'id è
  `kol` e il nome del gioco oggi è «FC Koln»; con il nome fissato esce di nuovo il 3-1.
- `leggiScenario472` e `scenarioOk472`: dopo il fischio i guardiani controllano lo scenario (3-1, «Sostituito al 92'», «Fuochi
  d'artificio»). Se la partita non lo produce più, il guardiano dice «scenario cambiato» e **boccia**: non giudicato = rosso. Mai più
  un caso diverso misurato in silenzio.
- `rassegna-202` e `rassegna-224` lo usano in tutti i bracci. `rassegna-202` ha un secondo rosso, `__CPM_NO_G472`: a 360×640 deve
  superare il tetto, ed è bocciato.
- Il file sta in `tests/visual/` e non in `lib/`, come `misura-202.mjs`: per la regola del giro 328 lo nominano solo i due guardiani,
  quindi il trenino gioca quei due e non la mappa intera.

## 5. Rituali

Comando: `node ci-runner.mjs giro rassegna-202 rassegna-224 griglia-mobile design-system career-critical test:logic save-compat`
(i due guardiani + catena grafica + 17 sentinelle, senza doppioni).

**Catena: 19/19 verdi** su 7.999.220 (nessun passo instabile):
griglia-mobile 199 s · design-system · test:logic · save-compat · mappa-unica · replay · migrazione-194 · tema-unico · render-3d-023 ·
tunnel-285 · home-298 · web-237 · **rassegna-202 343 s** · **rassegna-224 258 s** · career-critical 323 s · battito-264 ·
partita-vera 657 s · gk-dive-sync · schermate-97.

`rassegna-202` rilanciato da solo per leggere i bracci (verde 11/11, rossi bocciati):

| Braccio | 360×640 scheda 1 | Esito |
|---|---|---|
| verde (scenario fisso 3-1, «Sostituito al 92'», «Fuochi») | **1,28** | ✓ entro il tetto |
| rosso `__CPM_NO_G472` (riquadro a tre righe) | **1,32** | ✓ bocciato |
| rosso `__CPM_NO_G202` (rassegna del giro 200) | 1,34 | ✓ bocciato |

Nota: `docs/governo/STABILITA.json` e le foto di `docs/collaudo-grafico/` riscritte dalla corsa **non** sono committate (regola del
giro: `docs/governo` non si tocca).

## 6. Dubbi per il PO

**D1 — Finale vinta ai rigori: la scheda 1 sfora già oggi (caso misurato con un riquadro sintetico).**
Banda del trofeo + «Sostituito» + «Fuochi» + riquadro «Si decide ai rigori» fa 1,433 schermi prima e **1,400 dopo**. Questo giro non
lo copre. Il riquadro dei rigori ripete in parte la pillola («VITTORIA AI RIGORI») e la banda («CAMPIONI!»). Opzioni:
1. *(consigliata)* il riquadro dei rigori diventa una **terza chip** nella fila dell'esito («🎲 Campione ai rigori» / «Passi il turno»
   / «2° posto» / «Eliminato»), e la pillola dice «VITTORIA AI RIGORI». Stesse informazioni, una riga sola. Serve un modo per provocare
   una finale ai rigori dal banco: oggi non c'è, ed è per questo che non l'ho fatto qui.
2. Nei turni decisi ai rigori la banda del trofeo e il riquadro dei rigori si fondono in un solo riquadro.
3. Si accetta che la finale ai rigori superi il tetto, con un'eccezione dichiarata nel guardiano.

**D2 — La riga della festa: testo o chip?** Ho applicato la prima opzione.
1. *(consigliata, applicata)* testo semplice a tutta larghezza sotto le chip: a 360 sta su una riga sola. Misurato: 1,284.
2. Anche la festa come chip (più uniforme, ma a 360 va su due righe). Misurato: 1,327, oltre il tetto.
3. Testo della festa più corto (es. «🏆 Trofeo sotto la curva!»): fa risparmiare ancora, ma cambia le parole.

**D3 — Quale scenario fisso per i guardiani.** Ho applicato la prima opzione.
1. *(consigliata, applicata)* avversario con nome fissato dalla sonda (lo stesso id `kol`) e controllo esplicito dello scenario.
   Una rinomina non cambia più niente. Una modifica del motore che cambia il risultato fa bocciare il guardiano con «scenario
   cambiato», e allora si sceglie un altro seme.
2. Un gancio di collaudo nel gioco che imposta direttamente punteggio, minuti e festa alla fine. Più robusto anche contro le modifiche
   del motore, ma è codice di prova dentro il gioco e non misura una partita vera.
3. Tornare al seme di prima senza fissare niente. Sconsigliato: il caso peggiore sparisce a ogni rinomina (è successo due volte, 453
   e 464).

**D4 — Il caso dei 12 momenti chiave** resta stampato da `rassegna-202` come informativo (a 375×667). È nella scheda 2 dal giro 224,
quindi non tocca la scheda 1.

## 7. File toccati

- `src/15-live-match.jsx` (riquadro del risultato, `_g472`) → `CARRIER-MANAGER-AV.html` ricomposto (`build-src`, `check-src`)
- `tests/visual/scenario-472.mjs` (nuovo) · `tests/visual/misura-472.mjs` (nuovo, sonda) · `tests/visual/foto-472.mjs` (nuovo, foto)
- `tests/visual/rassegna-202.mjs` · `tests/visual/rassegna-224.mjs`
- `docs/collaudo-po/472-*.png` (8 foto) · foto rigenerate dai guardiani in `docs/sviluppo/giro202/` e `docs/sviluppo/giro224/`
