# Giro 570 — PO-525: la sterzata «fatta da noi», come il doppio passo

Ramo `sviluppo/giro570-sterzata` da main (7.999.246). Decisione PO 18/11 16:40 (DECISIONI.md): sterzata «fatta da noi», niente clip
CMU (licenza con divieto di rivendita, clip di basket — giro 242 dubbi 2-3).

## Cosa ho misurato prima (su main)

- **Il doppio passo «fatto da noi» non esiste.** Il PO l'ha deciso il 18/11 07:10 (PO-505, «clip costruita a fotogrammi chiave sul
  corpo del gioco»), ma nessun giro l'ha costruito: PO-505 è ancora «in coda» e in git non c'è nessun commit dopo il 242
  (`git log --all --grep "PO-505\|doppio passo"`). Quindi non c'era uno schema da copiare: **lo schema lo fisso qui**, in una forma
  che il giro di PO-505 riusa cambiando solo la tabella delle chiavi.
- **La sterzata montava `change-direction`**, la stessa clip di rientro e doppio passo (tabella GESTI in src/12:
  `dribble_inside`, `dribble_outside`, `double_step` → `change`), e nel doppio gesto (`_fnt39.c`) tutte le preparazioni tranne la
  roulette montavano `change`. Misurato sul corpo (foto `giro570/prima-change-direction.jpg`, vista da dietro): `change-direction`
  è un **giro su se stessi di 179°** che finisce col corpo rivolto all'indietro; il piede non va di lato (21,6 cm). Non è una sterzata.
- In partita, braccio rosso del guardiano (= comportamento di main): 5 scene di sterzata su 5 montano `change-direction`.

## Cosa cambia

Tutto in `src/12-three-match-view.jsx`:

1. **`CHIAVI570` + `_sterzata570(base, root, lato, nome)`** (fra i marcatori `STERZATA570-INIZIO/FINE`): costruisce la clip AL
   CARICAMENTO, in memoria, nessun file nuovo negli asset. Base = la conduzione del pacchetto (`dribble`, corsa col pallone), sopra
   cinque pose chiave scritte come rotazioni attorno agli assi del CORPO (avanti/su/destra, misurati sulle ossa al primo fotogramma):
   0,18 carica (finta di corpo verso l'interno, gamba indietro) · 0,38 **tocco d'esterno** (gamba che va fuori di lato, punta ruotata
   verso l'interno, busto che si apre, braccio opposto in fuori per l'equilibrio) · 0,56 **spinta** (bacino girato verso il nuovo
   lato, gamba d'appoggio che spinge) · 0,76 uscita · 1,00 ritorno alla conduzione. Conversione esatta nello spazio del padre di ogni
   osso con la cinematica diretta della base (L' = W(padre)⁻¹·R·W(padre)·L); le ossa senza chiave restano quelle della base.
   Lato −1 = specchio (ossa _l↔_r, angoli laterali col segno opposto). 9 ossa toccate, 42 fotogrammi, 1,375 s (durata della base;
   il gioco la adatta alla finestra del gesto come le altre clip).
2. **`_mkGestures`**: ogni corpo con `change` e `dribble` riceve il gesto `sterzata` (clip destra) e `_gSterzL570` (specchiata);
   la clip si costruisce una volta per pacchetto (cache sulla clip base). Senza base, o col rosso, `sterzata` = la vecchia `change`.
3. **GESTI**: `dribble_outside` → `sterzata`. **`_scegliGesto23`**: l'eroe mancino (`_PIEDE31==='L'`) sterza col sinistro; il
   testimone `__CPM_VAR23.sterzata` porta il nome vero della clip. **Doppio gesto** (`_fnt39.c`): la preparazione «sterzata» monta
   `sterzata` invece di `change`.

**Rosso `__CPM_NO_G570`**: la clip non si costruisce, il gesto `sterzata` torna `change-direction` (comportamento di main).

## Cosa NON cambia

- Rientro (`dribble_inside`) e doppio passo (`double_step`) montano ancora `change` (PO-505 resta aperta: è il prossimo uso dello schema).
- Posizioni, pallone, esiti, camera: nessuna riga del motore o della regia; solo quale clip suona sull'eroe.
- Non toccate le zone di src/12 dei giri 567 (rigori) e 569 (pallone sulla testa). GAME_VERSION, docs/governo, main: non toccati.
- Nessun asset nuovo, nessuna licenza nuova: la clip nasce dalla conduzione già nel pacchetto (stessa origine e licenza).

## Misure (provini sul corpo CGTrader LOD1, `provini-570.mjs`, sorgente = src/12)

| clip | piede di lato oltre il bacino | bacino girato verso il lato | sotto il prato |
|---|---|---|---|
| dribble (base) | 14,0 cm | 9,3° | 0 |
| change-direction (prima) | 21,6 cm | 179,2° (giro completo) | 0 |
| **sterzata570** (destro) | **35,4 cm** | **33,5°** | 0 |
| **sterzata570~m** (sinistro) | **56,4 cm** | **20,2°** | 0 |

Destro e sinistro non sono simmetrici perché la conduzione di base non lo è (il passo cade diverso sui due piedi).
Foto: `giro570/dopo-sterzata-destro.jpg`, `giro570/dopo-sterzata-sinistro.jpg` (vista da dietro: la gamba va fuori a 0,39-0,59 s,
il corpo si apre verso il nuovo lato), `giro570/prima-change-direction.jpg`. Nessun nome di giocatore nelle foto.

## Guardiano `npm run sterzata-570` (corpi accesi, ~3,5 min)

- A. tabella `dribble_outside → sterzata`; B. provini (clip destra e specchiata, piede di lato ≥ 25 cm, bacino ≥ 15°, ≤ 2 cm sotto
  il prato); C. partita: 5 scene «Sterzata …» del catalogo (gi18, gi176, gi177 col destro; gi176, gi177 col mancino forzato) devono
  montare `sterzata570` / `sterzata570~m`, mai `change-direction`.
- **Verde**: A ✓ · B ✓ · C 5/5. **Rosso** (`__CPM_NO_G570` + `CPM_ROSSO570`): B senza clip, C 0/5 con `change-direction` su tutte.
  Esito: `✅ PASS sterzata-570` (212 s). Riga nella MAPPA esistente di src/12-13 (ci-runner.mjs); `mappa-unica` verde.

## Catena

`node ci-runner.mjs giro sterzata-570` (guardiano + 17 sentinelle): **18/18 verdi** su 7.999.246 + ramo, nessun passo ripetuto: sterzata-570, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97. Non girati qui (li gira il treno con la mappa intera, decisione PO 20/11): il gate `validate-situations` e gli altri guardiani della riga di src/12 (fra cui dribbling-226).

## Cosa resta aperto

- **Giudizio a occhio del PO**: le pose chiave sono mie, misurate ma non confrontate con un calciatore vero. I numeri dicono che il
  gesto è distinto dalla conduzione e dal vecchio giro; se il tocco è «abbastanza sterzata» lo dice il telefono.
- In headless il tempo-scena scorre lento (CLAUDE.md): il guardiano giudica QUALE clip monta, non il tempismo a schermo.
- La sterzata pura del motore (variante `dribble_outside` sorteggiata in `decideExecution`) usa la stessa tabella GESTI; il catalogo
  scritto non ha scene di sterzata pura, quindi la parte C copre il doppio gesto. Non posso confermarlo con una scena del motore.
- **PO-505 (doppio passo)**: stessa funzione con un'altra tabella `CHIAVI` (due giri della gamba sopra il pallone, senza toccarlo).
- Il piede che pattina un poco durante la spinta (il bacino gira sopra il piede d'appoggio): non misurato a schermo in partita.
