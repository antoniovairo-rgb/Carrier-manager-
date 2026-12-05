# Giro 657 — PO-797 (con PO-772): corpi compenetrati nel fallo da dietro e nel velo

Ramo `sviluppo/giro657-compenetrazione`, da main 883983d2 (7.999.260, gia' con il giro 650). GAME_VERSION non toccata.

## Misura prima (main, banco `misura-dribbling-226.mjs`, GLB acceso, pagina nuova per azione)

| scena | esito | prima |
|---|---|---|
| gi120 k2 «fallo da dietro» | fallito (trip→fallen) | centri eroe-avversario **0,05 u per 0,38 s** (rosso pretesa 2) |
| gi110 k0 velo | riuscito | **duello non giudicato**: 8 dei 9 fotogrammi della finta sotto lo stacco nero |
| gi110 k0 velo | fallito (tiro murato) | il difensore del muro arriva a **0,42 u** (0,04 s, sotto la soglia di tempo) |

Cause misurate dal testimone `__CPM_G226W` (grezzo):
- **Fallo**: il difensore (indice 20) va da 6,01/10,85 a 6,47/10,18, cioe' sulla linea dell'eroe, e si pianta; l'eroe, cadendo in
  avanti (clip trip), scivola da x 6,0 a 7,9 e gli passa DENTRO. La separazione del giro 226 vive solo nella regia del duello
  RIUSCITO (`_du226`): nel dribbling fallito non gira affatto.
- **Velo**: l'azione riuscita apre l'esito con lo stacco nero (src/15, `setCutFx` 360 ms, 560 sul gol). La finta d'apertura partiva a
  tempo zero, quindi dentro il nero: chi gioca non vede il velo, e il guardiano non trova i 3 fotogrammi per giudicare il duello. Sul
  fallito lo stacco non c'e' e il velo si vede (per questo il rosso era solo sul riuscito). PO-772 era questo.

## Cosa cambia (solo src/12, due blocchi marcati «giro 657», rosso `__CPM_NO_G657`)
1. **Pavimento dei corpi**: in ogni highlight, dopo ogni altra guida, il corpo dell'eroe e' una capsula di raggio 0,6 u (un punto in
   piedi; lunga 1,0 u in avanti mentre cade, letta dall'orologio della caduta `_cad8T`, quindi uguale col corpo GLB e col procedurale).
   Un avversario di movimento dentro la capsula viene messo sul bordo, di lato all'asse dell'eroe, al massimo 0,25 + 12·dt per
   fotogramma. L'eroe non si sposta (e' il bersaglio della firma golden).
2. **Il velo aspetta la fine del nero**: all'inizio di un tratto «feint» il copione resta fermo finche' lo stacco nero e' vivo, al
   massimo 0,8 s di scena (stesso meccanismo dell'«attesa dell'uomo» del giro 226; il gesto della finta aspetta con lui).

## Cosa NON cambia
Portiere (giro 295: una guida sola) e difensore del tunnel mentre il tunnel e' vivo (giro 585) sono esclusi dal pavimento. Esiti,
motore, carriera, salvataggi, testi: invariati. Nessuna soglia di altri guardiani toccata.

## Misura dopo
| scena | dopo |
|---|---|
| gi120 k2 fallito | centri a **0,59-0,63 u**, 0 s sotto 0,5 |
| gi110 k0 riuscito | finta **9/9** fotogrammi fuori dal nero, duello 2,35-2,51 u |
| gi110 k0 fallito | minimo 0,60 u |
| tutti i velo gi110 k0-k2, entrambi gli esiti | duello giudicato 6/6 (prima 4/6) |

Foto: `docs/sviluppo/giro657/657-fallo-prima-dopo.jpg` (prima: i due corpi uno dentro l'altro nella caduta) e
`657-velo-prima-dopo.jpg`. ⚠️ Le foto sono a intervalli di tempo reale e non allineate fra i due bracci: per il velo l'immagine
dice poco, il numero (fotogrammi della finta sotto il nero) e' la prova. Nella foto «dopo» del fallo il difensore non si vede nel
quadro: non posso confermare dalla foto dove stia, la distanza 0,60 u viene dal testimone.

## Guardiano nuovo: `npm run corpi-657` (riga src/12-13 della MAPPA, `mappa-unica` verde)
A = gi120 k2 fallito, B = gi110 k0 riuscito, C = gi110 k0 fallito. Pretende: nessun fotogramma coi centri sotto 0,5 u (piu' severo
della pretesa 2 di dribbling-226, perche' la durata dipende dai fotogrammi al secondo del banco: lo stesso rosso ha dato 0,15 s e
0,38 s); su B duello giudicato ed entro 3,5 u. Una ripetizione dichiarata per il verde.
- verde: **3/3** (A 0,60 u · B 1,17 u, finta 9/9, duello 2,51 · C 0,60 u), 0 instabili
- rosso `__CPM_NO_G657`: A **0,04 u**, B **velo non giudicato, 7/9 al buio** → rosso come atteso. ~150 s.

## Altri controlli (sul build di questo ramo)
- `validate-situations` **14/14 PASS**, fingerprint **00001505**, 0 failure
- `test:logic` 51/51 · `test:vision` 43/43 · `typing-shortcuts` PASS · `save-compat` 15/0 · `replay` PASS · `career-critical` PASS
- `dribbling-226` intero: **verde 33/34**, rosso 12/22 (minimo 3). **Rosso residuo: gi30 k0 fallito, «finta nel vuoto»
  (avversario a 4,95-5,13 u), 2 su 2.** Gia' segnalato dal giro 612 sul banco (4,7 u) prima di questo giro; non dipende dalle due
  correzioni (sul fallito non c'e' stacco nero e il pavimento agisce solo sotto 0,6 u). Quindi il guardiano resta rosso per gi30.
- giro del runner (`node ci-runner.mjs giro corpi-657`, guardiano + 17 sentinelle): **18/18 verdi**, compresa `partita-vera`
  (405 s) e `gk-dive-sync`. ⚠️ `corpi-657` vi e' risultato **instabile**: alla prima prova il braccio rosso B aveva 3/9 fotogrammi
  della finta fuori dal nero, abbastanza per «giudicare» il duello. Riparato (regola PO 13/10: un instabile si ripara, non si
  ripete): il velo ora si giudica sulla QUOTA al buio (oltre 25% = difetto; verde misurato 0/9). Dopo la riparazione braccio rosso
  rifatto 3 volte: A 0,10 · 0,05 · 0,33 u, B 7/9 · 7/9 · 8/9 al buio → rosso 3/3. Il verde non cambia (0/9 al buio in tutte le
  passate); non ho rifatto il giro del runner intero dopo la riparazione.

## Resta aperto
- Voce nuova: dribbling-226 rosso su gi30 k0 «Dribbling centrale» FALLITO: finta nel vuoto, avversario a ~5 u (2 su 2). Il difensore
  del duello viene messo davanti solo sul riuscito (`_du226` puro); sul fallito nessuno va a chiudere.
- Il pavimento guarda solo i CENTRI (capsula sull'eroe): due arti possono ancora toccarsi, ed e' giusto in un contrasto. Non ho
  misurato la compenetrazione arto-per-arto.
