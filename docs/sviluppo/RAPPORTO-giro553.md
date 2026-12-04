# Rapporto giro 553 — il mister e lo staff in 3D con la loro figurina (PO-699, parte di PO-648)

**Voci del PO.** PO-699 (28/11): «anche il mister ha la sua figurina!» … «e di conseguenza barba, capelli ecc diversi».
PO-648 (24/11, 26/11): «Il mister è davvero brutto … è vestito da vecchio» · «nelle scene 3D sembra uno zombie, poi meglio vestito in
tuta o vestito con giacca e cravatta!».

**Base:** main `a067ee9` (7.999.242) · **ramo:** `sviluppo/giro553-mister-figurina` · GAME_VERSION, main, `docs/governo` non toccati.
I rami 457 e 465 non sono stati uniti: ne ho preso solo due idee (staff dalla figurina «mister» con chiave per persona, salto al volto
successivo per non avere due facce uguali; mister della premiazione = corpo del pacchetto dei giocatori invece di actor-presenter).
La parte barba/calotte del 465 dipendeva dai giri 432/440/445/454, che su main sono stati superati dalle **teste cotte dal ritratto**
(giri 470/496/502/532): qui la barba e i capelli arrivano da lì, senza strati sopra la testa.

Tutte le misure sono sul **banco** (Chromium headless, grafica software, corpi accesi, notte), non sul telefono del PO.

## 1. Misura su main (prima)

Sonda `tests/visual/misura-553.mjs`, braccio rosso (`__CPM_NO_G553` = main), partita vera dal salvataggio `save-190` con il prepartita
(come `misura-526`), testimone `__CPM_MISTER553` (solo `?cpmtest=1`).

| Chi | Corpo su main | Figurina | Testa cotta | Statura |
|---|---|---|---|---|
| mister e vice di casa e ospiti (4) | corpo del calciatore (LOD leggero), clip `idle`, «abito scuro» a tinta unita | **nessuna** (aspetto dal seme `benchH_<i>`/`benchA_<i>`) | **nessuna**: testa del pacchetto, capelli dalla classe del seme, nessuna barba | fissa 1,82 / 1,76 |
| mister della premiazione | `actor-presenter.glb` posato a ossa | **nessuna** | **nessuna** (l'attore non ha la testa del pacchetto) | 1,88 fissa |

Cioè: nessuno dei cinque aveva il volto della figurina che il giocatore vede (`NpcFaceCoach`), e tutti e quattro in panchina avevano
la stessa testa da calciatore giovane (foto: colonna «PRIMA»). Nel ritiro, invece, il mister ha già la sua figurina dal giro 489.

## 2. Cosa cambia

1. **`staff553(casa, osp)`** (src/16, pura): i quattro dello staff dalla figurina «mister» (stesso gruppo di `NpcFaceCoach`: i 19
   uomini di 52-58 anni). Mister di casa = **nome del mister della partita** (`misterInPartita`, CT in Nazionale), cioè la stessa
   figurina che il giocatore vede; mister ospite = chiave del club avversario (`chiaveOspiti553`); i vice «vice/»+chiave. Una persona,
   una faccia: se il volto è già preso si passa al successivo del gruppo (`aspettoFigurina225` ha ora un terzo argomento `salto`,
   default 0 = comportamento di prima). Corporatura dallo stesso seme del ritiro (`'mister/'+nome`), statura dal seme del nome
   (1,70-1,86 m: la figurina del mister non stampa cm).
2. **Panchina** (src/12 `_replaceBenchWithCgtrader293`): mister e vice prendono aspetto, statura e `_fig240` dalla loro figurina e
   passano dalla strada dei giocatori (`_applyCgtraderNativeHair` → pelle 240 → **testa cotta 470** dal ritratto: barba, capelli,
   pelle). `userData.chi240` con `tipo:'mister'`.
3. **Premiazione** (src/12, blocco del mister della cerimonia): se il pacchetto dei corpi è pronto il mister è un corpo del pacchetto
   (LOD alto) con la figurina del **mister di casa** (lo stesso uomo della panchina), alla sua statura; le ossa le muovono le stesse
   macchine di prima (braccia del giro 77, falcata del giro 192, nel riferimento del mondo: riconoscono ora anche `upperarm_l`,
   `lowerarm_l`, `thigh_l`, `calf_l`, `foot_l`). Se il pacchetto non c'è si torna ad `actor-presenter.glb` come prima.
4. **Pre-cottura** (src/15 → `preparaTeste502`, src/16): nel prepartita, dopo i ventidue, si cuociono anche le quattro teste dello
   staff (`preparaTeste502` accetta ora una figurina già risolta). Misurato: senza, le teste dello staff erano in fila dietro le 66
   richieste dei corpi e **dopo 7 minuti di partita non erano ancora indossate**; con la pre-cottura sono pronte **all'ingresso
   in campo (attesa 0 s)**, prepartita di 30 s con 25 ritratti cotti.
5. Testimone `__CPM_MISTER553` (solo banco) e chiavi forzabili dal banco `__CPM_CHIAVI553={casa,ospiti}`.

Rosso unico: `window.__CPM_NO_G553` (panchina col seme, premiazione con l'attore, nessuna pre-cottura dello staff).

## 3. Dopo (numeri, notte, partita vera)

| Chi | Chiave | Volto | Testa cotta | alto misurato / statura |
|---|---|---|---|---|
| mister di casa | «Mister Tarantola» (il mister del salvataggio) | 687 (= `voltoId23('mister', nome, 0)`, la sua figurina) | indossata | 1,754 / 1,81 |
| vice di casa | vice/Mister Tarantola | 101 | indossata | 1,730 / 1,79 |
| mister ospite | mister/new | 859 | indossata | 1,658 / 1,72 |
| vice ospite | vice/mister/new | 587 | indossata | 1,754 / 1,81 |
| mister premiazione | Mister Tarantola | 687 (= casa) | indossata | 1,730 / 1,81 |

Quattro volti diversi, rapporto alto/statura max/min **1,014** (l'altezza misurata è sulle ossa, testa + 10 cm).

**Foto** (guardate prima della consegna): `docs/collaudo-po/553-mister-figurina-3d.png` — per ognuno figurina | PRIMA (main) |
DOPO in panchina, e per il mister di casa anche DOPO in premiazione. Barbe (pizzetto, baffi e pizzo), attaccatura, stempiatura e
carnagione seguono la figurina. Nessun nome a schermo nei ritagli.

## 4. Guardiano

`npm run mister-553` (tests/visual): braccio verde `CPM_GIUDICA=1 node misura-553.mjs` e braccio rosso `CPM_ROSSO=1` (deve fallire
A). Giudizio: **A** tutti e cinque portano una figurina «mister» e la sua testa cotta è indossata · **B** il mister di casa ha la
figurina del nome del mister della carriera · **C** quattro volti distinti in panchina, in premiazione lo stesso del mister di casa ·
**D** statura alto/dichiarata max/min ≤ 1,03. «Non giudicato» (staff o premiazione non trovati) = rosso.
Esiti (build finale): verde **nessun rosso**; rosso **6 rossi** (A×5 + C) → giudizio VERDE. Riga MAPPA in `ci-runner.mjs` (righe src/12, src/15,
src/16); `npm run mappa-unica` verde.

## 5. Catena

`node ci-runner.mjs giro mister-553 teste-502 teste-chiare-532 capelli-526 volti-507 mister-77 cerimonie-192 panchina-293 pelle-240
spalle-146 validate-situations` (+ 17 sentinelle): **25/28 verdi** al primo giro, poi i tre rossi chiariti:

| Controllo | Esito | Nota |
|---|---|---|
| mister-553, teste-502, teste-chiare-532, capelli-526, volti-507, mister-77 | verdi | mister-77: le braccia del nuovo corpo in premiazione restano nei limiti |
| validate-situations (gate) | verde | |
| sentinelle (mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, career-critical, battito-264, partita-vera, render-3d-023, tunnel-285, gk-dive-sync, home-298, schermate-97, web-237) | verdi | |
| spalle-146 | verde alla 2ª prova | instabile (primo rosso sul braccio rosso, poi verde): non toccato da questo giro, da tenere d'occhio |
| cerimonie-192 | rosso → **verde** | il testimone del mister (`__CPM_COACH77`) cercava le punte dei piedi solo coi nomi dell'attore (`LeftToeBase`): sul corpo del pacchetto (`ball_l`) contava 0 passi in entrambi i bracci. Aggiunti i nomi del pacchetto; rigirato: verde, «ogni rosso si vede», punti A,B,C,D |
| pelle-240 | rosso → **verde** | il guardiano cercava lo staff fra le figurine dei **giocatori** (stesso nome, tipo sbagliato: «castani» contro «biondi» della figurina mister 687). Il testimone ora porta `tipo`/`salto` e `__CPM_FIG240` li accetta; rigirato: verde e il rosso si vede (capelli sbagliati 0 in tutte le scene) |
| panchina-293 | **rosso anche su main** | «piedi dal suolo 0,156 > 0,15» qui, **0,157 su main** `a067ee9` (misurato oggi con lo stesso script): non è di questo giro. Il primo giro aveva anche «fps 3,75 < 0,85 × 4,43» con la partita-vera in parallelo; rigirato da solo gli fps passano |

Dopo le correzioni dei testimoni ho rigirato sul build finale: mister-553 (verde + rosso), cerimonie-192, pelle-240, panchina-293. Il
gate e le sentinelle sono stati girati sul build precedente: le differenze col finale sono solo codice dei testimoni (`?cpmtest=1`).

## 6. Cosa NON cambia / cosa resta aperto (PO-648)

- **L'abito non cambia**: mister e vice restano con l'«abito scuro» a tinta unita del 7.904 (che sotto le luci di notte appare
  grigio-azzurro, vedi foto). Tuta o giacca e cravatta sono una **scelta del PO** (PO-648) che questo giro non prende.
- **«Zombie»**: in panchina la clip `idle` del calciatore tiene la testa china (misurato dal giro 457: 23-34° sotto l'orizzonte,
  visibile nelle foto); in premiazione il corpo resta senza clip, mosso a ossa come l'attore di prima. Lo sguardo alzato e la
  camminata con clip del giro 457 **non** sono riportati: restano da fare (PO-648).
- **Colore dei capelli del mister 687**: nella testa cotta viene più rossiccio del castano chiaro del ritratto. È la resa delle teste
  cotte in generale (giri 470/532), non di questo giro: non posso confermare se capita anche ai giocatori con lo stesso colore.
- Il **ritiro** tiene la sua statura fissa 1,8 per il mister (giro 489): stesso volto e corporatura, statura diversa da quella
  della partita. Non toccato.
- `actor-presenter.glb` resta precaricato (giro 219) come ritirata: nessun risparmio di download in questo giro.
- **Peso sul telefono**: +4 teste cotte nel prepartita (cotte dopo i ventidue) e, in premiazione, un corpo LOD alto del pacchetto
  già in memoria al posto dell'attore. Non misurato sul telefono vero.
