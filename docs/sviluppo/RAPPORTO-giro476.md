# Giro 476 — PO-706 «nella partita 2D metti un pulsante per passare ai momenti salienti e viceversa!»

Base: `sviluppo/giro471-via-collaudo` (main + giro 471). Ramo: `sviluppo/giro476-2d-salienti`.
GAME_VERSION e `docs/governo` non toccati. Pulsanti della testata del giro 475 non toccati.

## 1. Come si vede una partita oggi (misurato sul codice, `grep -n`)

| Modo | Come si entra | Come si esce | Dove si sceglie | Cosa si salva |
|---|---|---|---|---|
| **Campo 2D con la cronaca** (gioco fluido) | è il modo di partenza di ogni partita: in fase `playing` il campo è il `Campo2D` (src/15, `_c2d`, giro 297) | a ogni momento saliente (`hl_intro` → 3D) e al fischio; durante il rigore «da guardare» (giro 204) il 2D cede al 3D | nessuna scelta: è il default | niente |
| **Momenti salienti in 3D** (fasi `hl_*`) | dalla coda degli highlight (minuti decisi al fischio d'inizio + coda reattiva) | a fine scena si torna a `playing` | non si sceglie | niente |
| **Solo momenti salienti** (`_solo166`, giri 166/243/246) | tasto «Gioca solo i momenti salienti» nella **pre-partita** (`data-cpm="solo-243"`, src/13), in ogni partita da titolare (campionato, coppe, Nazionale, Primavera, provino: giro 246) | fino a questo giro: **nessuna uscita** fino al fischio | solo pre-partita, **per partita** | nessuna preferenza; la **ripresa** di una partita interrotta salva la modalità (`s166` in `localStorage` `cpm-match-resume`) |
| **Provino** | pre-partita del provino (`prePartita246`, src/17), stessa scelta | come sopra | pre-partita | come sopra |
| **Nazionale, coppe** | stessa pre-partita (giro 243/246: via dal prompt e dalle lobby) | come sopra | pre-partita | come sopra |
| (ripiego) **2D anche negli highlight** (`modo2D196`) | automatico se il 3D è troppo lento sul dispositivo (giro 196) | non si esce | nessuna | niente |

Unica preferenza di partita oggi esistente fra una gara e l'altra: la **velocità** (`localStorage` `cpm-match-speed`), non la modalità.
I salienti non sono un secondo motore: `_solo166` decide **solo** come batte l'intervallo (a orologio, oppure a lotti dentro
`flushSync`) e se il velo copre il campo; battito, sorteggi, coda degli highlight, cronaca e punteggio sono gli stessi
(guardiano `solo-highlight-166`: libro mastro identico alla partita intera).

## 2. Cosa cambia (`src/15`, un punto solo)

- Stato `salienti476` (null = segue la scelta di partenza; true/false la sostituisce fino al fischio). `_solo166` legge quello.
  Nessun battito nuovo, nessun sorteggio nuovo: il passaggio cambia solo l'interruttore che c'era già.
- Pulsante `data-cpm="salienti476"` in alto a destra sul campo, in `playing` e in tutte le fasi `hl_*` (non durante la serie
  dei rigori né durante il rigore «da guardare»): «⏩ Salienti» in 2D, «Campo 2D» (in oro, come lo stato attivo del giro 475)
  nei salienti. Stessa famiglia dei comandi della testata del giro 475: `TINTE.tasto`/`TINTE.testo`, `RAD.xs`, `FONT_TV`, icona
  SVG `currentColor`; alto 44, area di tocco piena con ogni puntatore. `aria-pressed`, `aria-label` che dice il verso;
  `data-pausa417ok` (resta vivo in pausa).
- **Durante una scena o una scelta** il tocco non interrompe niente: `_solo166` conta solo in `playing`, quindi il cambio vale
  dal prossimo gioco fluido e il pulsante lo dice («dopo la scena»).
- La ripresa di una partita interrotta salva la modalità **in corso** (`s166`).
- Nessuna preferenza fra partite (oggi non ne esiste una simile per la modalità): vedi dubbio 2.
- Testimone di sola sonda `window.__CPM_G476` (fuori dal libro mastro, che deve restare identico).
- Rosso `window.__CPM_NO_G476`: niente pulsante, la modalità resta quella scelta in pre-partita.

## 3. Misure

(vedi sotto, sezione «Esiti»)

## 4. Dubbi per il PO

1. **Dove sta il pulsante** — (a, *applicata*) in alto a destra sul campo, sempre visibile in partita; (b) nella testata accanto
   a pausa/velocità/audio (riga già piena al telefono: quattro quadrati da 28 + punteggio); (c) solo dentro il velo dei salienti
   e nella barra «Statistiche / Pagelle» del 2D (meno visibile).
2. **Preferenza per le partite successive** — (a, *applicata*) no: la scelta resta per partita, come oggi la pre-partita
   (non esisteva una preferenza simile, e il compito diceva di tenerla solo se esisteva); (b) ricordare l'ultima modalità usata
   in `localStorage` e proporla preselezionata nella pre-partita; (c) un'impostazione nelle Opzioni «Modalità partita: intera /
   solo salienti».
3. **Cambio durante una scena** — (a, *applicata*) vale dal prossimo gioco fluido, la scelta non si interrompe e il pulsante
   dice «dopo la scena»; (b) pulsante nascosto durante le scene (meno confusione, ma non si può decidere in anticipo);
   (c) passaggio immediato che chiude la scena (rompe la scelta e la sequenza: sconsigliato).
4. **Partenza dal velo dei salienti** — (a, *applicata*) il velo resta com'è e il pulsante sta sopra; (b) aggiungere sul velo
   anche una scritta «Tocca Campo 2D per guardare la partita».
