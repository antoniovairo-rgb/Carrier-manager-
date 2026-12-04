# Giro 578 — PO-759: velo e tacco «fatti da noi»

Domanda del PO (04/12 17:17): «ci sono anche nuovi gesti da migliorare? ad esempio esultanze, finte, cross, passaggi, interventi
difensivi?». Voce del censimento PO-754 → PO-759: «Velo, tacco, rabona, elastico, tunnel, sombrero, hocus pocus, stop di petto: nessuna
clip, scene/azioni che li nominano sospese o nascoste».

Ramo `sviluppo/giro578-velo-tacco`, creato da `sviluppo/giro576-passaggi-cross` (porta con sé 570, 572, 575, 576: serve la funzione
`_sterzata570` e la clip del tacco `tacco576`). Fuori dalle zone del giro 577 (esultanze) e del giro sul mister.

## Causa misurata (prima del giro, sulla base 576)

Censimento sul gioco caricato (`richiede` di ogni scheda e azione, `sitSospesa`, `deriveHL`):

- **velo**: la scheda gi110 «🏃 Fai il velo per il compagno!» era **sospesa dalla pesca** (il titolo promette il velo); le sue tre azioni
  («Faccio il velo e attacco», «Ricevo dopo il velo», «Scatto oltre il velo e tiro») erano tiro/passaggio senza nessun gesto di velo
  (`pre` nullo).
- **tacco**: nessuna scheda né azione lo nominava piu' (7.999.95 aveva rinominato i tacchi in attesa della clip). La clip `tacco576`
  esisteva dal giro 576 ma nessuna scena la raggiungeva: la tabella `GESTI` risolveva `heel`/`backheel` sul passaggio base.
- **rabona, elastico, tunnel, sombrero, hocus pocus**: nessuna scheda e nessuna azione li nomina oggi (rinominate in 7.999.95, guardiano
  `etichette-95`). **Petto**: un'azione nascosta (gi124 «Stop di petto e conserva»). **Comando**: scheda gi138 + 5 azioni nascoste.

## Cosa cambia

1. **src/12 — velo**: tabella `CHIAVI578V` per la funzione della sterzata (`_velo578`, base = conduzione `dribble`), fra i marcatori
   `VELO578-INIZIO/FINE`: il corpo si apre come per ricevere, la gamba si alza davanti e passa sopra il pallone da fuori a dentro, il
   bacino segue la finta, poi il piede si appoggia oltre e il corpo si rigira per lasciarlo scorrere. Montata in `_mkGestures` come
   `velo` (destro) e `_gVeloL578` (specchio, per il mancino), scelta in `_scegliGesto23`. Arriva sull'eroe come gesto di preparazione:
   `hlPreDribble` (src/11) restituisce `'velo'` se l'etichetta dice «velo», la sequenza dell'azione inserisce il tratto «feint» e il 3D
   ci monta `velo` (`_fnt39.c`).
2. **src/12 — tacco**: `GESTI.pass.heel = {clip:'heel'}` (alias `backheel` → `heel`; tolto `heel → base`). Durante la clip `tacco576`
   il corpo **da' le spalle** al bersaglio del pallone (`_mira20`, `_tacco578`: come la rovesciata), perche' il tacco manda il pallone
   dietro. Testimone `__CPM_G578T` (angolo fra l'avanti del corpo e il bersaglio attorno al contatto, u 0,9-1,0).
3. **src/11**: `hlPreDribble` riconosce «velo»; `deriveHL` dà la variante `heel` a un passaggio che dice «tacco»/«tacchetto».
4. **src/04**: `GESTI_COLLEGATI = {velo:'velo578', tacco:'tacco576'}` → gi110 torna nella pesca da sola (riattivazione automatica del
   7.999.97). Torna il tacco dove il 7.680 l'aveva lasciato («il tacco resta dov'e' vero — lo SCARICO per il compagno libero»): gi115
   «🦶 Appoggio di prima al limite! Colpo di classe.», terza azione «↩️ Appoggio di prima per il compagno libero» → **«🦶 Colpo di tacco
   per il compagno libero»** (stesse statistiche, stesso premio). Titolo della scena non toccato (il 7.680 avvisa: cambia l'intento).
5. **tests/visual/etichette-95.mjs**: la parola di un gesto scritto in `GESTI_COLLEGATI` torna ammessa (oggi «tacco»). Provato: col
   tacco tolto da `GESTI_COLLEGATI` il guardiano trova l'etichetta nuova (ROSSO OK).
6. **tests/visual/backbone-baseline.json**: rigenerata, una sola riga cambia: gi110 da 3/5/3 a 4/6/4 tratti (il tratto del velo).
7. Rossi: `__CPM_NO_G578` (nessuna clip, velo e tacco scollegati, scena di nuovo sospesa, niente variante `heel`, niente mira di spalle)
   e `__CPM_NO_G578M` (solo la mira di spalle spenta).

## Cosa NON cambia

- Clip e tabelle dei giri 570/572/575/576, tiro, cross, passaggi, colpi di testa, portieri, esiti, pallone, camera: nessuna riga.
- La traiettoria del pallone del tacco: va al ricevente scelto come prima (il corpo si gira, il pallone no).
- Nel tratto del velo il pallone sta ai piedi dell'eroe (tratto «feint» del 7.999.145): non scorre fra le gambe verso il compagno.
- `GAME_VERSION`, main, docs/governo: non toccati.
- Rabona, elastico, tunnel, sombrero, hocus pocus, petto: **non fatti** (vedi «Cosa resta aperto»).

## Misure

Provini (`provini-578.mjs`, corpo lod1, sorgente = src/12), contro la conduzione dello stesso lato:

| clip | piede su (cm) | sopra la linea del pallone (cm) | piede oltre il bacino verso dentro (cm) | imbardata | sotto il prato |
|---|---|---|---|---|---|
| `dribble` (destro) | 33,2 | 24,1 | −1,7 | 10,2° | 0 |
| **`velo578`** | **53,1** | **38,1** | **31,9** | 14,2° | 0 |
| `dribble` (lato sinistro) | 28,3 | 15,6 | 0,9 | 10,2° | 0 |
| **`velo578~m`** | **62,6** | **57,3** | **27,2** | 20,6° | 0 |

Partita (corpi accesi, scene provocate, guardiano `velo-578`):

| scena | verde | rosso `__CPM_NO_G578` | rosso `__CPM_NO_G578M` |
|---|---|---|---|
| gi110 «Faccio il velo e attacco» destro / mancino | `velo578` / `velo578~m` | nessun velo | — |
| gi110 «Ricevo dopo il velo», «Scatto oltre il velo e tiro» | `velo578` | nessun velo | — |
| gi115 «Colpo di tacco per il compagno libero» destro / mancino | `tacco576~m` / `tacco576`, **spalle 169°** | nessun tacco | tacco, spalle **11°** |

Foto: `docs/sviluppo/giro578/` e cartella del progetto `giro578/`: `prima-conduzione.jpg` (la base), `dopo-velo-destro.jpg`,
`dopo-velo-sinistro.jpg` (12 fotogrammi, vista da davanti; nessun nome di giocatore), `tacco-destro-giro576.jpg` (la clip del tacco,
gia' consegnata col giro 576). Nella cartella del progetto `giro578/` ci sono anche `dopo-1.png`, `prima-1.png`, `prima-dopo-412.jpg`
che **non** sono di questo giro (scritti da un'altra sessione alle 19:31).

## Guardiano `npm run velo-578` (corpi accesi)

- A. tabella: velo e tacco collegati, gi110 non sospesa, azione del tacco disegnabile, `pre` = velo sulle tre azioni di gi110, variante
  `heel` sul tacco, `GESTI pass/heel → heel`.
- B. provini: velo destro e specchiato contro la conduzione: piede +15 cm, verso dentro +20 cm, sopra la linea del pallone ≥ 30 cm,
  imbardata ≤ 60°, sotto il prato ≤ 2 cm. **Soglie fissate dopo la prima misura** (dichiarato).
- C. partita: 4 scene di velo (3 azioni destro + mancino) e 2 di tacco (destro e mancino, spalle ≥ 120° al contatto).
- Bracci rossi: `__CPM_NO_G578` (A, B, C rosse) e `__CPM_NO_G578M` (tacco suonato ma spalle < 120°). Una scena rossa nel verde si ripete
  una volta su pagina nuova.

## Controlli

| controllo | esito |
|---|---|
| `velo-578` | **PASS**: verde 6/6 · rosso 0/6 e A/B rosse · mira 0/2 (spalle 11°) · 308 s |
| `validate-situations` (gate) | **14/14 PASS**, fingerprint 00001505, 0 failure (warn non bloccanti: initial-state 3, visual 1, movements 23, motion 1, bg-coherence 1, live-smoke 1) |
| `scene-disegnabili` | verde (schede sospese da 2 a 1: resta gi138 «comando»; azioni nascoste 6) e rosso come atteso |
| `etichette-95` | verde; rosso provato col tacco tolto da `GESTI_COLLEGATI` |
| `test:logic` | 51/51 dopo la baseline del backbone (prima 50/51: la sola deriva era gi110, voluta) |
| `mappa-unica` | verde (riga di src/12, accanto a 576) |
| build-src + check-src | ricomposto |
| `passaggi-576`, `rientro-575` (solo verde) | verde (passaggi-576 181 s · rientro-575 113 s) |

Non girati qui (dichiarato): il resto della catena completa (`save-compat`, `replay`, `career-critical`, `partita-vera`,
`design-system`, `typing-shortcuts`, `test:vision`) e gli altri guardiani di src/12/src/04/src/11. Il treno li gira sul vagone.

## Cosa resta aperto

- **Giudizio a occhio del PO**: le pose del velo sono mie, misurate ma non confrontate con un calciatore vero.
- Il velo vero lascia passare il pallone fra le gambe verso il compagno: qui il pallone resta ai piedi nel tratto di preparazione e poi
  parte la giocata. Farlo scorrere vuol dire toccare la sequenza dell'azione (buildHLTimeline): non posso confermare che serva finche'
  il PO non lo vede.
- Il tacco: il corpo si gira di spalle (169°) ma col tempo di scena lento del banco non posso confermare la resa a schermo sul telefono.
- **Rabona, elastico, tunnel, sombrero, hocus pocus**: oggi nessuna scena li nomina (rinominate il 01/10 su decisione PO, 7.999.95).
  Fare la clip senza riportare una scena la lascerebbe irraggiungibile; riportare le scene e' una scelta del PO (una per giro, come il
  tacco: clip + riga in `GESTI_COLLEGATI` + etichetta). Stop di petto: serve un gesto di controllo col busto, altra famiglia.
- Il ramo porta con sé 570, 572, 575 e 576: va unito dopo di loro (o al loro posto).
