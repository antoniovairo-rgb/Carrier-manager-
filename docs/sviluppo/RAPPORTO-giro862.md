# Rapporto giro 862 · PO-976 «L'ufficio del mister»

Decisione di Antonio (07/12 22:19, questionario idee 3D): «Sì, ma più piccola» — solo i colloqui importanti (panchina, fiducia,
rinnovo) diventano una breve scena 3D nell'ufficio (scrivania, lavagna, finestra sul campo), con una sola posa del mister; testo e
risposte sotto. Ramo `sviluppo/giro862-ufficio-mister` da `origin/main` (7.999.278).

## Cosa c'era prima (misurato sul codice)

- I colloqui col mister erano due finestre normali (Modal): «Il mister ti cerca» (`COACH_DIALOGUES`, esce a caso a settimana in base a
  forma, morale, fiducia, stanchezza) e la «Verifica trimestrale» (W.8/16/24/32).
- Un colloquio sul **rinnovo** col mister non esisteva: la domanda «Stai valutando altre offerte di mercato?» non era raggiungibile
  (non è tra i dialoghi che il gioco apre), il rinnovo lo propone il club (avviso del giro 94).

## Cosa cambia

1. **Quali colloqui vanno nell'ufficio** (`ufficio862`, src/16), una regola sola:
   - «Il mister ti cerca» con tema dichiarato nel dialogo (`ufficio:` in src/03): **panchina** = «Questo week mi aspettavo di più da
     te» (forma bassa); **fiducia** = «Ottimo lavoro…» e «Sei diventato uno dei punti fermi…» (fiducia alta); **rinnovo** = dialogo
     nuovo (sotto). Gli altri dialoghi (stanchezza, «come stai?») restano nella finestra normale.
   - Verifica trimestrale: forma bassa (`bad`) = panchina, forma alta (`excellent`) = fiducia; la media resta nella finestra normale.
2. **Colloquio del rinnovo** (src/03 + src/18): dialogo nuovo «Il tuo contratto scade a fine stagione. Io ti voglio ancora qui: tu
   cosa pensi di fare?» con tre risposte (fiducia +8/+1/−6). Esce solo nell'ultimo anno di contratto, con la stessa regola
   dell'avviso del giro 94 (non svincolato, non in prestito, durata ≤ 1, non già rinnovato in stagione). Trigger «scadenza» valutato
   dopo gli altri; il suo sorteggio (8% a settimana) è messo **in coda** ai sorteggi esistenti, così gli altri restano nello stesso
   ordine; il ripiego «nessun tema» non lo pesca mai.
3. **La scena** (`UfficioStage862` + cornice `UfficioColloquio862`, src/16): schermo pieno; sopra (42% dell'altezza) la stanza
   procedurale — pavimento in legno, fascia nel colore del club, **lavagna** con la tattica 4-3-3, **finestra** sul campo (tribuna e
   prato a strisce), **scrivania** con fogli, portatile chiuso, tazza e gagliardetto del club, sedia; il **mister** dietro la scrivania
   col corpo del pacchetto dei giocatori, in **giacca** (lo stesso abito della panchina, `_vesti573` dei giri 573/581, cravatta nel
   colore del club), **pelle e capelli dalla sua figurina** (`figurina240`, tipo «mister», chiave = nome del mister come la figurina
   2D accanto), **una sola posa** (clip `idle` già nel pacchetto, a 0,6×). Camera che si avvicina piano per 6 s e si ferma. Sotto:
   la stessa finestra di prima (domanda e tre risposte, stesso gestore). Etichetta «Ufficio del mister · Panchina/Fiducia/Rinnovo»
   e tasto **«Salta ›»** in alto a destra: toglie la scena e lascia la finestra normale. Nessun asset nuovo, nessun file in più
   scaricato (lo stesso pacchetto dei corpi del ritiro e della partita).
4. **Pelle tarata sulle luci dell'ufficio** (`RESA240.ufficio`, regola del giro 240 «ogni scena ha la sua compensazione misurata»):
   col metro di pelle-240 (viso cotto contro il suo ritratto, CIE76, soglia 12) — `[1,1,1]` → **23,3** · `[2.45,1.98,1.85]` → 10,3 ·
   `[2.75,1.76,1.50]` → **2,7 / 3,2** (due giri). Valore tenuto: `[2.75,1.76,1.50]`.

## Cosa NON cambia

- Testi, risposte ed effetti dei colloqui esistenti; la Modal resta identica per tutti gli altri colloqui e dopo «Salta».
- Nessun campo nuovo nel salvataggio (nessun SAVE bump). GAME_VERSION non toccato (lo fa il rilascio).
- Partita, motore, ritiro, cerimonie: non toccati.

## Scelte notturne (sobrie, da confermare se vuoi)

- **Sotto il banco di prova (`?cpmtest=1`) la scena è spenta** salvo `window.__CPM_UFFICIO862=1`: i guardiani della carriera continuano
  a vedere la finestra di prima (un WebGL in più con un modello da 3,7 MB in ogni sonda della carriera era un rischio di lentezza e di
  rossi altrui). Nel gioco vero è accesa; è spenta anche con i corpi spenti (`?glb=0`).
- **«Salta» toglie solo la scena**, non il colloquio: le risposte restano da dare (come prima c'era «Annulla» per chiuderlo).
- **Posa in piedi dietro la scrivania** (clip `idle`) e non seduta: la sola clip «seduta» del pacchetto (`sit-to-stand`) congelata
  avrebbe chiesto una prova a parte; idle è già usata ovunque e passa dalla regola delle spalle (`_spalle146`).
- **Verifica trimestrale «media»** resta nella finestra normale (non è né panchina né fiducia).

## Guardiano

`npm run ufficio-862` (tests/visual/ufficio-862.mjs), corpi accesi, telefono 412×915, salvataggio S12; riga nella MAPPA su src/16 e
src/18 (`npm run mappa-unica` verde).

| Controllo | Verde | Rosso `__CPM_NO_G862` |
|---|---|---|
| A · panchina: schermo dell'ufficio, tela 3D, 1 corpo, figurina, abito `giacca`, posa `idle` | ✅ | nessun ufficio (atteso) |
| A · 3 risposte sotto la scena dentro lo schermo, «Salta» in alto, 64×36 px | ✅ | — |
| B · dopo «Salta» finestra normale con domanda e 3 risposte | ✅ | — |
| C · colloquio senza tema fuori dall'ufficio | ✅ | — |
| D · fiducia: risposta nell'ufficio → fiducia 60 → 68, scena chiusa | ✅ | nessun ufficio (atteso) |
| Pelle del mister contro il ritratto (metro pelle-240, soglia 12) | ✅ 3,2 | — |
| Errori di pagina | 0 | 0 |

Esito: **VERDE** (e il rosso si vede). Foto con i corpi accesi (solo la parte 3D, ritagliata):
`docs/sviluppo/giro862/ufficio-panchina.png`, `docs/sviluppo/giro862/ufficio-fiducia.png`.

## Catena (tocca carriera: un trigger e un dialogo nuovo)

- `save-compat` ✅ 15/0 · `test:logic` ✅ · `design-system` ✅ · `career-critical` ✅ · `griglia-mobile` ✅ (14 schermate × 5 larghezze;
  le foto che riscrive in docs/collaudo-grafico non sono state committate) · `offerta-249` ✅ (usa «Il mister ti cerca»).
- `pc-289` ❌ 2 controlli: `carriera-nazionale@1366/1920`, righe oltre 100 caratteri nel testo del CT (giro 595). **Rosso uguale su
  origin/main** (provato in una copia di main): non dipende da questo giro. Voce nuova: pc-289 rosso su main per le righe lunghe della
  lista del CT su PC.
- Non girati qui (al trenino): gate 14/14 e `partita-vera` (partita e motore non toccati), `pelle-240` completo (le sue scene non
  cambiano), `mister-553`/`abito-573`/`abito-581` (le funzioni dell'abito e della figurina sono usate, non modificate).

## Cosa resta aperto

- **Capelli del mister**: la testa 3D esce con la variante «biondi» mentre la figurina 2D di quel mister (Tarantola) sembra grigia;
  è la mappatura dei capelli della figurina (giro 240/470), la stessa della panchina in partita: non toccata qui. Non posso confermare
  se è un difetto senza confronto col ritratto della panchina.
- La posa `idle` è un po' curva (testa verso il basso): se vuoi il mister che guarda il giocatore serve una piccola rotazione di
  collo/testa verso la camera (un giro piccolo).
- Il colloquio del rinnovo è testato solo nella scena (gancio `misterUfficio862('rinnovo')` non nel guardiano: il guardiano apre
  panchina e fiducia); il trigger «scadenza» non ha una prova in partita di carriera lunga.
- Pelle tarata su un solo mister (carnagione chiara): non posso confermare la resa sulle carnagioni scure; se serve, una sonda con
  più nomi di mister.
