# Rapporto giro 564 — il mister e il vice in panchina guardano il campo (PO-648, parte «zombie»)

**Voce del PO.** PO-648 (26/11 01:05): «Il mister quando compare nelle scene 3D sembra uno zombie, poi meglio vestito in tuta o
vestito con giacca e cravatta!».

**Base:** ramo `sviluppo/giro553-mister-figurina` (commit `b47671a`, non ancora su main: verificato con `git merge-base
--is-ancestor` su clone completo) · **ramo:** `sviluppo/giro564-mister-sguardo` · GAME_VERSION, main e `docs/governo` non toccati.
**L'abito non è toccato** (aspetta la scelta del PO).

Tutte le misure sono sul **banco** (Chromium headless, grafica software, corpi accesi, notte congelata), partita vera dal salvataggio
`save-190` col prepartita (`apriIngresso526`, come `misura-553`). Non misurato sul telefono del PO.

## 1. Misura prima (braccio rosso = ramo 553)

Sonda `tests/visual/misura-564.mjs`, camera sul dugout di ciascun lato (la clip dello staff gira solo in quadro), 8 istanti a ~0,9 s.
Sguardo = gradi sotto l'orizzonte della testa rispetto alla sua posa di legame (metodo del giro 457, `sguardo564`).

| Chi | Sguardo prima (min..max) |
|---|---|
| mister di casa | 23,2..35,2° |
| vice di casa | 23,1..34,9° |
| mister ospite | 24,3..35,3° |
| vice ospite | 24,6..34,2° |

Riproduce la misura del giro 457 (23-34°): la clip `idle` del calciatore, montata anche su mister e vice in piedi, guarda a terra.

## 2. Cosa cambia (solo `src/12-three-match-view.jsx`)

1. **`sguardo564` / `alzaTesta564`** (funzioni pure, vicino a `_ossa23`): dopo l'aggiornamento della clip, collo (40%) e testa (60%)
   ruotano attorno all'asse laterale del corpo fino a 4° sotto l'orizzonte. A retroazione: misura, corregge la differenza, non accumula
   (la clip riscrive collo e testa a ogni aggiornamento). Ripreso dal giro 457 (non unito), senza la tuta e senza la camminata.
2. **Panchina** (`_replaceBenchWithCgtrader293` e ciclo della panchina): chiamata **solo per `_isCoach904`** (mister e vice), dopo
   `_spalle146`, e una volta alla costruzione. I sei seduti di ogni lato (giocatori) non passano di lì.
3. **Testimoni (solo `?cpmtest=1`)**: `__CPM_MISTER553` porta ora `sguardo564` per ogni membro dello staff; nuovo `__CPM_PANCA564`
   con, per ogni corpo della panchina, la quota delle punte (osso `ball_l/ball_r`, il metro di `panchina-293`) e della **suola**
   disegnata (vertice più basso delle maglie visibili, deformato dalle ossa).

Rosso: `window.__CPM_NO_G564` (nessuna correzione dello sguardo = comportamento di prima).

## 3. Dopo (braccio verde)

| Chi | Sguardo dopo (min..max), 3 giri |
|---|---|
| mister di casa | 4,5..8,1° |
| vice di casa | 4,4..7,2° |
| mister ospite | 3,8..6,7° |
| vice ospite | 2,4..6,5° |

**Foto** (guardate prima della consegna): `docs/collaudo-po/564-mister-sguardo-prima-dopo.png` — mister e vice di casa e vice ospite,
PRIMA | DOPO, ritagliate alla sola vista 3D (nessun nome a schermo). Il mister ospite non è nella foto: da quell'angolo una parete
del dugout copre la camera in entrambi i bracci (i numeri sopra lo misurano lo stesso).

## 4. Guardiano

`npm run sguardo-564` (tests/visual): braccio verde `CPM_GIUDICA=1 node misura-564.mjs`, braccio rosso `CPM_ROSSO=1` (arma
`__CPM_NO_G564`). Giudizio: **A** quattro membri dello staff letti, almeno 3 istanti ciascuno («non giudicato» = rosso); **B** verde:
ogni istante fra −6° e 10°; il rosso deve vedere uno sguardo oltre 15°. Esiti: verde **ESITO VERDE** (nessun rosso), rosso **4 rossi
B** visti (23,1..34,5°) → ESITO VERDE. Riga nella MAPPA di `ci-runner.mjs` (riga src/12|src/13, accanto a `mister-553`);
`npm run mappa-unica` verde.

## 5. panchina-293: sonda o piedi? → **la sonda (i corpi non volano); la clip alza davvero un piede**

Misurato con `__CPM_PANCA564` (4 istanti per lato, braccio verde; i piedi non dipendono da questo giro):

| Corpi | punta (osso) min..max | suola disegnata |
|---|---|---|
| 12 seduti | 0,08..0,12 (ferma: la clip seduta è un fotogramma fermo) | 0,02..0,06 |
| 4 staff in piedi | **0,015..0,30** | **−0,034..0,001** |

Lo staff ha sempre un piede a terra (la suola sta fra 3 cm dentro il prato e il prato): il corpo **non** vola. Nella clip `idle` del
calciatore una delle due punte sale ciclicamente fino a **27-30 cm** (l'altra resta a 1,5-2 cm). `panchina-293` giudica la **media
delle due punte** contro 0,15: quando un piede è alzato la media arriva a 0,15-0,165 e il guardiano dichiara «piedi dal suolo»,
anche se il corpo ha un piede piantato. Per questo era rosso anche su main (0,157) e sul ramo 457/553, e lo sarà anche qui.

Non ho cambiato `panchina-293` (non è di questo giro e cambiare il metro va deciso). Due strade possibili, da scegliere:
1. (consigliata) `panchina-293` giudica lo staff in piedi sulla **punta più bassa** (o sulla suola, come `__CPM_PANCA564`): un piede
   alzato non è un corpo che vola;
2. tenere la media e togliere dalla clip dello staff il piede alzato (es. un'altra posa d'attesa per mister e vice: sarebbe un giro
   sul gesto, vicino a PO-666 «gesti di contorno»).
Non posso confermare dalle foto se il piede alzato di 27-30 cm si veda male a schermo: dal dugout i cartelloni coprono i piedi.

## 6. Catena

`node ci-runner.mjs giro sguardo-564 mister-553 spalle-146 panchina-293 validate-situations` (+ 17 sentinelle): esiti in coda a
questo rapporto (sezione 7). `docs/governo/STABILITA.json`, che il runner riscrive, è stato rimesso com'era (non si tocca).

## 7. Esiti della catena

Catena del giro: **20/22 verdi**.

| Controllo | Esito | Nota |
|---|---|---|
| sguardo-564, mister-553, validate-situations (gate) | verdi | |
| sentinelle: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97 | verdi | |
| panchina-293 | **rosso** (verde: «piedi dal suolo 0,163 > 0,15») | lo stesso rosso di main (0,157) e dei rami 457/553: è la media delle due punte con un piede alzato dalla clip, vedi sezione 5. Il giro non tocca i piedi |
| spalle-146 | **rosso, instabile** | vedi sotto |

**spalle-146** (guardiano che il 553 aveva già segnalato instabile). Sei passate del solo braccio verde, tutte da sole:
- ramo 553 (base): verde, nessun rilievo;
- questo ramo con la correzione spenta (funzione resa vuota nel build): verde, nessun rilievo;
- questo ramo: tre volte rosso sull'**eroe in premiazione** (spalle/statura 0,292 > 0,28, braccia col trofeo sopra la testa) e su
  `highlight/m0` (−0,421); poi, **stesso build**, premiazione a 0,245 (verde) e un solo rilievo, `highlight/m0` −0,427 contro −0,43.

Quindi l'istante della premiazione che il guardiano fotografa cambia fra due passate dello stesso codice (trofeo al petto o sopra la
testa), e `m0` è un giocatore in campo vicino alla soglia. Né l'eroe né i giocatori in campo passano dal codice di questo giro (solo
`_isCoach904` della panchina; in premiazione lo staff è fuori quadro e la funzione non viene chiamata: misurato, corpi della panchina
`vis:false`, mani e testa dell'eroe identiche con e senza `__CPM_NO_G564` a 4 s dal sollevamento: mani 3,000/2,993 contro 3,002/2,997).
**Non posso escludere del tutto** un effetto indiretto (3 rossi contro 2 verdi prima del verde con rilievo minimo), ma non ho trovato
una strada nel codice per cui la testa dello staff tocchi l'eroe. Da tenere d'occhio nel treno; non ho abbassato soglie.

## 8. Cosa NON cambia / cosa resta aperto

- **Abito**: invariato (abito scuro a tinta unita, che di notte appare grigio-azzurro). Tuta o giacca e cravatta = scelta del PO.
- **Giocatori**: nessun cambio (seduti e in campo non chiamano `alzaTesta564`).
- **Mister della premiazione** (corpo del pacchetto mosso a ossa, giro 553) e mister del **ritiro**: non toccati; il testimone ora
  riporta anche il suo sguardo, ma questo giro non lo giudica.
- **Camminata con clip** del mister in premiazione (giro 457): non riportata.
- Il ramo dipende dal 553: va unito **dopo** (o insieme a) `sviluppo/giro553-mister-figurina`.
- Peso: quattro chiamate ogni tre fotogrammi, solo coi corpi dello staff in quadro (due rotazioni d'osso e una lettura di matrici).
  Non misurato sul telefono.
