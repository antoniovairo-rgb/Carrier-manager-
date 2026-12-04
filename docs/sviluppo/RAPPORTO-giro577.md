# Giro 577 — PO-757: esultanze fatte da noi, compagni che partecipano

Domanda del PO (04/12 17:17): «ci sono anche nuovi gesti da migliorare? ad esempio esultanze, finte, cross, passaggi, interventi
difensivi?». Voce del censimento PO-754: «Eroe dopo il gol: sorteggio fra mx-victory, mx-victory-jump, mx-fist-pump — ok, ma solo 3.
Compagni: corsa verso il marcatore, nessun gesto».

Ramo `sviluppo/giro577-esultanze`, creato da `sviluppo/giro576-passaggi-cross` (contiene 570/572/575/576: serve `_sterzata570` con la
tabella delle chiavi come parametro). Toccati `src/11` (voci di esultanza), `src/12` (clip, montaggio, compagni), `src/15` (il piano porta
il gesto), più guardiano, sonda, mappa e una riga di `package.json`. `GAME_VERSION`, main e `docs/governo` non toccati.

## Causa misurata

- **Eroe**: tutte le voci del piano d'esultanza (`CELEBRATIONS`) con braccia chiedono lo stesso canale `lift`, che sul corpo del gioco
  sorteggia fra tre clip del pacchetto; due su tre sono «braccia al cielo» (posa tenuta quasi identica: mani a 94-101 cm sopra il bacino,
  distanza fra le due pose 12,6 cm sommando le due mani, provini-577).
- **Compagni**: MISURATO (sonda del giro, tre gol forzati, corpi accesi): nessun compagno arriva accanto al marcatore prima che
  l'esultanza finisca (il più vicino a 12,6 u). La corsa c'era, il gesto no, e la corsa non arrivava mai.
- Le 5 clip Rohr del repo (`rohr-goal-celebration-01/02/03`, `rohr-fist-up-cheering`, `rohr-pointing-up-cheering`) NON sono state usate:
  la consegna chiedeva esultanze «fatte da noi» con lo schema del 570.

## Cosa cambia

1. **Sette clip a fotogrammi chiave** (`CHIAVI577` in src/12, marcatori `ESULTANZE577-INIZIO/FINE`) con la funzione della sterzata. Base:
   la posa FERMA di `idle` (primo fotogramma tenuto per 2,4 s, `_fermo577`): `idle` del corpo è un'attesa di 8,2 s che sposta il peso e
   alza un ginocchio, misurato nella prima stesura dei provini (le gambe camminavano sotto l'esultanza). Nessuna chiave sotto il bacino
   (col bacino inchiodato piegare le ginocchia alza i piedi, giro 366).
   - Eroe: **aeroplano** (braccia larghe inclinate, il corpo vira tre volte) · **mani alle orecchie** («fatemi sentire», il busto gira) ·
     **batte lo stemma** (mano destra sul petto sinistro tre volte, braccio sinistro al cielo) · **applauso** (mani che battono
     all'altezza del viso) · **urlo coi pugni** (pugni chiusi davanti, busto in avanti, tre colpi).
   - Compagni: **abbraccio** (braccia avanti che si chiudono) · **batti cinque / braccio al cielo**; anche l'**applauso**.
   La clip si suona una volta e **tiene l'ultima posa** finché l'esultanza la chiede (pausa all'ultimo fotogramma, come la tenuta
   all'apice del 7.384), a velocità nativa.
2. **Piano** (src/11, src/15): cinque voci nuove sul posto in `CELEBRATIONS` (`airplane`, `cup_ears`, `badge_tap`, `applause`,
   `fists_roar`) con `clip:"lift"` (resta il canale e la rete se la clip nostra non c'è) e `gesto` (la clip nostra). Il piano porta
   `gesto`. Le voci di prima restano tutte, con lo stesso significato (le braccia al cielo restano braccia al cielo: `esultanza-braccia`
   le giudica). Scelta deterministica e anti-ripetizione come prima.
3. **Eroe** (src/12): con l'esultanza attiva, fermo, senza compagno marcatore, il gesto è la clip nostra invece di `lift`
   (`sr.current._g577`); la regola del giro 152 (niente braccia in posa mentre si corre) vale uguale perché passa dallo stesso
   `_celLift371`.
4. **Compagni** (src/12, ciclo «reazione dei compagni»): chi arriva entro 3,4 u fa abbraccio o cinque; chi sta entro 18 u, passato il 40%
   dell'esultanza, **rallenta su un punto fermo** (un ottavo di strada verso il marcatore) e lo festeggia da lì (cinque o applauso). Il
   gesto parte solo a corpo quasi fermo (velocità smussata sotto 1,5 u/s). Canale per corpo (`mesh._cel577`), non lo slot unico `_mateFx`.
5. **PO-764**: i gesti nostri hanno un NOME proprio (non `lift`): quando parte la cerimonia (che chiede `lift`) il nome cambia e la clip
   d'esultanza si smonta; in più all'avvio della cerimonia e alla fine/abbandono dell'esultanza si azzerano `_g577`, `_cel577` e il punto
   fermo dei compagni.
6. Testimoni solo collaudo: `__CPM_G577W` (fotogrammi con clip nostra tenuta, per eroe/compagni/cerimonia), `__CPM_G577D` (distanze e
   frenate dei compagni). Rosso `__CPM_NO_G577`: niente clip nostre, niente voci nuove, compagni come prima.

## Cosa NON cambia

- Le otto voci di prima (corse, scivolata, sobria, autorete), la durata dell'esultanza, il salto, la scelta della corsa e del lato curva
  (giro 420), la festa di fine partita e la premiazione (clip `lift` del pacchetto, congelamento al 45%).
- Il compagno che SEGNA (gol del compagno) usa ancora `lift` dal canale `_mateFx`.
- Le clip Rohr restano inutilizzate.

## Misure (provini-577, corpo lod1, posa tenuta; mani rispetto al bacino [avanti, destra, su] in cm)

| clip | mano sinistra | mano destra | mano più alta vs testa | mani-testa | mano dx-petto sx | ritmo | piedi su | sotto prato |
|---|---|---|---|---|---|---|---|---|
| mx-victory-jump (prima, al 45%) | 5 · −14 · 101 | 6 · 29 · 97 | +39,6 | 46 | 67,6 | 108 | 0 | 0 |
| mx-victory (prima) | 19 · −18 · 94 | 15 · 16 · 96 | +35,0 | 42 | 61,6 | 96 | 0 | 0 |
| mx-fist-pump (prima) | 15 · −29 · 8 | 42 · 12 · 1 | −28,3 | 43 | 37,9 | 171 | 0 | 0 |
| **aereo577** | 29 · −38 · 65 | 8 · 57 · 29 | +4,2 | 58 | 66,2 | 53 | 0 | 0,1 |
| **orecchie577** | 17 · −28 · 61 | 6 · 20 · 58 | +1,3 | **25** | 34,3 | 28 | 0 | 0,2 |
| **petto577** | 20 · −19 · 77 | 13 · −3 · 35 | +15,5 | 33 | **13,3** | 28 | 0 | 0 |
| **applauso577** | 19 · −12 · 51 | 18 · 18 · 52 | −9,0 | 27 | 32,7 | 18 | 0 | 0 |
| **pugni577** | 24 · −44 · 38 | 11 · 51 · 40 | −18,4 | 53 | 60,9 | 21 | 0 | 0 |
| **abbraccio577** | 33 · −15 · 42 | 33 · 22 · 40 | −17,7 | 37 | 40,0 | 23 | 0 | 0 |
| **cinque577** | 19 · −34 · 5 | 19 · 42 · 57 | −3,4 | 55 | 55,3 | 22 | 0 | 0 |

Distanza minima fra due pose tenute dell'eroe (nostre e del pacchetto, somma delle due mani): **33,6 cm** (era 12,6 cm fra le due
«braccia al cielo» del pacchetto). Piedi mai sopra la posa ferma, niente sotto il prato.

Taratura dichiarata (sei passaggi sulle foto prima di fissare le soglie): base `idle` sostituita con la posa ferma; «indica il cielo»
tolta perché uguale a mx-victory, al suo posto l'aeroplano; «braccia larghe» tolta perché sembrava una T (difetto già segnalato dal PO,
PO-332), al suo posto l'applauso; mani alle orecchie alzate (da −12,5 a +1,3 cm dalla testa); l'applauso con le braccia al cielo non
chiudeva le mani (asse del corpo sbagliato per un braccio verticale), rifatto davanti al viso.

## Partita (esultanze-577, corpi accesi, gol forzati con l'esultanza e l'intensità imposte)

| | verde | rosso `__CPM_NO_G577` |
|---|---|---|
| scelta su 4 intensità × 40 semi | 5 esultanze nostre escono (orecchie 28, aeroplano 16, applauso 16, stemma 14, pugni 12); due di fila uguali 0 | nessuna |
| eroe suona la clip chiesta | 5/5 gol (36-57 fotogrammi ciascuno) | 0 |
| compagni con un gesto | 216 fotogrammi (cinque, applauso) | 0 |
| cerimonia partita con l'esultanza in corso | eroe sulla clip d'esultanza 0 fotogrammi | 0 |
| pose (provini) | tutte leggibili | clip non costruite |

L'intensità è imposta a 2 (gol decisivo) nel guardiano: dal secondo gol forzato il punteggio farebbe una goleada (intensità 0), dove i
compagni per regola non reagiscono. **L'abbraccio non è mai comparso in partita**: nessun compagno è arrivato entro 3,4 u nei gol forzati
(il più vicino 2,9 u in una sonda). Esiste e si vede nei provini, ma non posso confermare quanto spesso esca in partita.

## Controlli

- `npm run esultanze-577`: **verde + rosso come attesi** (esito sopra).
- `node ci-runner.mjs giro esultanze-577` (guardiano + 17 sentinelle): **18/18 verdi** (esultanze-577, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). Girata PRIMA del ritocco del saltello (sotto); dopo il ritocco rigirati `esultanze-577` (verde + rosso), `celebration` e `test:logic`: verdi.
- Altri guardiani dell'esultanza: `esultanza-152` (percorso forzate, verde + rosso): 14 esultanze, nessuna in volo; il rosso cade (4 in volo) · `esultanza-braccia`: PASS (braccia al cielo 42 fotogrammi sopra la testa) · `celebration`: OK (le voci nuove escono anche a intensità 0: stemma, applauso) · `celebration-visible`: VISIBILE (4 esultanze, clip a scala 1,0x, nessun ri-armo oltre 1). La catena ha riscritto foto in `docs/collaudo-grafico` e `docs/governo/STABILITA.json`: ripristinate, non committate (regola del giro).
- Ritocco dopo `celebration-visible`: le voci nuove senza `jump` facevano il salto di 1,2 delle braccia al cielo; stemma, orecchie e applauso hanno ora il saltello corto 0,35 (come la sobria), aeroplano e pugni tengono il salto.
- `node tools/check-src.mjs`: identico byte per byte.

## Foto

`docs/sviluppo/giro577/` e cartella del progetto `giro577/`: `prima-dopo-esultanze.jpg` (posa tenuta: le 3 di prima, le 5 nuove
dell'eroe, le 3 dei compagni), `sequenza-<clip>.jpg` (12 fotogrammi di ogni clip nostra, e `mx-victory-jump` per confronto). Nessun nome
di giocatore nelle foto (provini su sfondo neutro).

## Cosa resta aperto

- Nessuna foto in partita dei compagni che festeggiano: misurati col testimone, non fotografati.
- L'abbraccio esce di rado (vedi sopra): per vederlo spesso i compagni dovrebbero partire prima o l'esultanza durare di più (scelta del PO).
- Il compagno che segna usa ancora la clip del pacchetto.
- Le cinque clip Rohr restano nel repo inutilizzate.
- Collaudo sul telefono: le pose sono misurate sui provini e nella partita forzata sul banco, non sul dispositivo.
