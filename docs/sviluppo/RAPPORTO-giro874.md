# Giro 874 — PO-1011 «Lo scambio di maglia» (pezzo 2 di 2)

Ramo `sviluppo/giro874-scambio-maglia-2`, base `sviluppo/giro868-scambio-maglia-1` (35ee5e4). GAME_VERSION e docs/governo non toccati.

## Cosa ho misurato prima

- **La stretta di mano del giro 868 non aveva la presa**: sulle ossa (centro del palmo = metà fra `hand_r` e `middle_01_r`) i due palmi stavano a **0,79-0,80 u** (unità di scena, circa metri). Non era solo «da vicino»: le mani non arrivavano.
- Tre cause:
  1. **la distanza**: a 0,92 u fra i due, con braccia di 0,42-0,45 u di portata (spalla → polso, misurata), le mani non arrivano neanche a braccio teso;
  2. **l'eroe non guardava l'avversario**: il corpo 3D dell'eroe stava di tre quarti verso la camera (la rotazione del corpo procedurale non arriva alla radice del corpo 3D dell'eroe; le altre cerimonie la scrivono a mano). Si vede anche nella foto `mano-412` del giro 868;
  3. **la posa a chiavi `stretta868`**: sull'eroe porta la mano di lato e indietro (z +0,33 u), non avanti.

## Cosa cambia

1. **Le mani si toccano davvero** (src/12, `_presa874`). Nella fase «mano» le due mani destre si incontrano a metà fra le due spalle destre, all'altezza delle spalle meno 0,55 braccia (mani a metà busto), dita verso l'altro, palmi a mezza distanza di gioco. Braccio e avambraccio si piegano con l'**IK a due ossa** nel piano del gomito (lo stesso metodo di `_spalle146` 146b); la mano ruota solo quanto serve (il rollio della posa resta). Due scosse di 2,2 cm. La presa entra ed esce in 0,25 s.
   - Va **dopo** clip e postura e **si disfa in testa al fotogramma** (`_dis874` prima di `_corrPostura23`), come vuole l'invariante del giro 261.
   - Le ossa si prendono dallo scheletro di una maglia **disegnata**: prendere «l'ultimo osso col nome giusto» rischia di mescolare scheletri diversi.
2. **Stretta a 0,70 u** invece di 0,92. Lo scambio torna a 0,92, l'abbraccio resta a 0,66.
3. **I due si guardano**: viene girata anche la radice del corpo 3D (eroe e avversario), come nelle altre cerimonie.
4. **Da campione è il giovane a chiederti la maglia** (src/15, `_decidi868`/`_campione874`):
   - campione = **popolarità 80+ da professionista** (il gradino «Idolo» della scala che già esiste);
   - chi te la chiede = il **più giovane dei loro titolari di movimento**. L'età è quella fissa già usata dal gioco per il capitano di riserva (`eta302`: dal nome + anni nel posto in rosa); nessun campo nuovo, nessun sorteggio;
   - nella scena lui arriva da 3,4 u e tu lo aspetti sul cerchio;
   - fascia **«TI CHIEDE LA MAGLIA»** con nome, «21 anni», club;
   - nella parete la maglia porta la riga dorata **«Te l'ha chiesta · N anni»** (campi facoltativi `chiesta`/`eta` nella maglia salvata, nessun bump del salvataggio).

## Scelte notturne (le più sobrie, da confermare)

- **Quando scatta da campione**: con le stesse regole di prima (coppa, Europa, Nazionale, avversario molto più forte). Cambia solo **chi**: da campione è il più giovane, non il migliore in pagella. Non l'ho fatto scattare in più partite (per esempio contro club più deboli) per non riempire di scene di 6 s le partite normali.
- **Anche quando la chiede lui è uno scambio**: la sua maglia va in parete come prima, con la riga «Te l'ha chiesta».
- **Soglia «campione» = popolarità 80**: è la scala già in Home, non ho inventato un numero nuovo.

## Misure (banco, corpi 3D accesi, 412x915)

Guardiano `npm run maglia-868`, esteso (bracci F e G + rosso 874). Esito **VERDE**, 1 min 51 s:

| braccio | esito |
|---|---|
| **verde** | palmi **0,039-0,040 u** · distanza 0,70 · stretta, scambio (6 pezzi) e abbraccio montati su entrambi · «Salta →» · parete. Nessuna maglia «chiesta» senza campione |
| **campione** | «Damiano Santoro, 21 anni» = il più giovane fra 10 candidati (23,28,27,28,22,22,25,29,21,31) · fascia «Ti chiede la maglia · 21 anni» · all'incontro eroe a −0,35, lui a 1,81 (sta arrivando) · palmi 0,039 · parete «Te l'ha chiesta · 19 anni» |
| **rosso 874** (`__CPM_NO_G874`, campione acceso) | nessuna maglia chiesta · palmi **0,789-0,798 u** (> 0,10): il guardiano lo vede |
| **rosso 868** | niente maglia, niente scena, niente parete (come prima) |

Soglie messe dopo la misura: palmi ≤ 0,06 (verde) e > 0,10 (rosso).

Foto in `docs/sviluppo/foto-giro874/`: `stretta-prima-dopo.jpg` (868 contro 874) · `campione-mano-412.jpg` · `abbraccio-412.jpg` · `parete-campione-412.jpg`. Nessun nome del tuo giocatore a schermo: i nomi sono quelli inventati della rosa e del salvataggio di prova.

**Altri controlli**: `save-compat` 15/15 verde · `test:logic` verde · `design-system` verde · `mappa-unica` verde · `check-src` identico · `career-critical` verde · `audit-copyright` 0 riferimenti.

**Non girati qui** (al trenino, come da mandato): le cerimonie (`festa-537`, `rigori-296`, `premiazione-*`), `pelle-240`, gate 14/14, `partita-vera`, `spalle-146`, `serata-261`. La presa tocca solo i corpi della scena dello scambio (eroe e avversario scelto, `_m868` attivo). Che le altre scene restino uguali **non posso confermarlo** senza averli girati.

## Cosa resta aperto

- La posa a chiavi `stretta868` sull'eroe porta ancora la mano di lato e indietro. Nella finestra di presa non si vede (comanda l'IK), ma nei 0,25 s di entrata il braccio parte da lì.
- L'abbraccio (`abbraccio577`) resta quello del giro 868: braccia poco avvolte. Ora i due si guardano, ma non è un abbraccio stretto.
- Le scosse della stretta non si vedono nelle foto (tempo fermo a 2,0 s). Vanno viste dal vivo sul telefono.
