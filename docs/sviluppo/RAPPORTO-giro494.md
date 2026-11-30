# Rapporto giro 494 — i tre rossi nati dalla 7.999.222 (trenino, corsa 46418540040)

Ramo `sviluppo/giro494-rossi-222`, base `lavoro/207` (d2fee32, treno 7.999.222: vagoni 409, 441, 489, 400, 402, 403).
GAME_VERSION, SAVE_VERSION, `main`, `docs/governo` e `lavoro/207` non toccati.

## In breve

| guardiano | causa misurata | correzione | dove |
|---|---|---|---|
| `musica-avvio-430` | la **sonda** del 430 cammina il grafo audio contando i GainNode: il limitatore d'uscita del 402 aggiunge due GainNode di compensazione (0,821 × 0,849 = **0,697**) che annullano il *makeup* automatico del DynamicsCompressor, che la sonda non contava. Uscita vera misurata: **1,000** | la sonda conta il compressore col suo makeup | `tests/visual/musica-avvio-430.mjs` (+ sonda `misura-430.mjs`) |
| `kit-061` | **non sono i GLB del 403**: la pagina del provino moriva con `kitCG489 is not defined`. Il vagone 489 ha spostato il codice delle maglie nella funzione di modulo `kitCG489` (src/12) e fra i marcatori `KIT061` e' rimasta solo la chiamata | il provino copia anche la funzione, coi confini dati dall'albero sintattico di Babel | `tests/visual/provino-kit061.mjs` |
| `testo-grande-400` | la testata della partita del giro 475 (barra alta 60, punteggio e tasti in quadrati FISSI da 28 px) e' arrivata su main **dopo** la base del giro 400: il guardiano la incontra per la prima volta su lavoro/207. A 200% punteggio (24→48 px) e «1,5×» uscivano dai loro riquadri. In piu' il titolo dell'highlight (2 righe, interlinea 1,05) era troncato | regole sotto `.cpm-tg400` (attive solo col carattere di sistema ≥ 115%, giro 400): barra, punteggio e tasti crescono col testo; titolo intero con interlinea 1,2 | `src/19-app-root.jsx` (blocco `testoGrande400`) |

L'elenco dei difetti noti (`testo-grande-400-noti.json`) **non e' stato toccato**.

## 1. `musica-avvio-430`

**Prima (lavoro/207):** braccio verde rosso su ✗1 (`g=0.115`, atteso 0,165) e ✗7 (`g=0.2295`, atteso 0,33). I ✗3/✗4/✗5 citati
nella segnalazione sono del **braccio rosso** (`__CPM_NO_G430`), che deve cadere: li' sono attesi.

**Causa.** Il rapporto e' lo stesso nei due casi: 0,115/0,165 = 0,697 = 0,2295/0,33. Il limitatore del giro 402 (src/09) mette in
uscita due `DynamicsCompressor` (soglie −3 e −2,5 dB, rapporto 20), ciascuno seguito da un `GainNode` `_comp402` =
10^(−0,6·|soglia|·(1−1/rapporto)/20): 0,821 e 0,849. Quel GainNode serve ad annullare il makeup che Chromium applica da se' nel
compressore. La sonda `guad()` moltiplica i soli GainNode fino alla destinazione: vedeva la compensazione, non il makeup.

**Misura (No Blind Fix).** OfflineAudioContext in Chromium, sinusoide 440 Hz, picco con e senza la catena dei due limitatori:
0,05 → 0,0499984 · 0,165 → 0,1649949 · 0,33 → 0,3299898. **Guadagno netto 1,000**: il gioco suona al volume giusto, i livelli
di bus del 402 restano quelli (fuori partita `_bg402` = 1) e la musica d'avvio del 430 e' intatta. Il difetto era dello strumento.

**Correzione.** In `guad()` un `DynamicsCompressorNode` vale il suo makeup, calcolato dai suoi parametri. Stessa riga nella sonda
`misura-430.mjs`. Nessun cambio al gioco.

**Dopo:** verde 7/7, rosso cade (home senza il brano A). `lufs-402` verde + rosso bocciato (prima e dopo: −17,7 LUFS, picco vero
−1,6 dBTP nel verde; −30,6 LUFS nel rosso).

## 2. `kit-061`

**Prima:** timeout a 120 s su `waitForFunction(window.__PROVINO)`.

**Causa.** Pagina del provino aperta con gli ascoltatori di errore: `PAGEERR kitCG489 is not defined`. L'ipotesi «GLB ricompressi
senza decodificatore» e' **esclusa**: i GLB del 403 usano solo `EXT_texture_webp` (letto dall'intestazione JSON dei file), che il
GLTFLoader r128 supporta da se'. Il gioco li carica: `peso-403` verde con «28 GLB caricati senza errori».

**Correzione.** Se il blocco fra i marcatori chiama `kitCG489(`, il provino copia anche la funzione dal sorgente vero, coi confini
del nodo `FunctionDeclaration` dato da `@babel/standalone` (gia' in devDependencies). Primo tentativo a mano (taglio alla prima
graffa in colonna 0) bocciato dalla misura: c'e' una graffa in colonna 0 dentro la funzione (riga ~1219) e la pagina dava
«Unexpected end of input». La funzione finisce a riga 582 su `};}`.

**Altre sonde sugli stessi GLB:** `provino-spalle.mjs` (copia anche lui codice da src/12) → esce 0 con le misure; `clip-180`
(GLTFLoader dentro node) → VERDE. `clip-180-foto`, `proposte-242-foto`, `avvio-233`, `presentazione-142-misura` caricano i GLB nel
browser col loader r128: stesso caso del gioco, non eseguite una per una.

**Dopo:** verde (banda verticale 0,37 · maniche 0,301 · fascia 0,212 · pelle sul petto [7,7,8,5] · pittore in partita
band/solid/vband); rosso `CPM_ROSSO=1` «ROSSO come atteso» (banda 0 · pelle [35,35,39,27] · pittore spento).

## 3. `testo-grande-400`

**Prima (lavoro/207, corsa completa):** ROSSO, 3 difetti nuovi:
`span@risultato-v2 tagliato y 8px` (130% e 200%), `button.cpm-t475@velocita475 tagliato y 16px` (200%),
`span@risultato-v2 sovrapposto 37%` (200%). Foto: `docs/collaudo-po/494-partita-200-prima.png`, `494-partita-130-prima.png`.

**Causa.** La testata del giro 475 (commit 14a2538 su main) non e' antenata del giro 400 (989763e): il 400 ha scritto il suo
elenco dei noti su una partita senza quei quadrati fissi. `_sty475` = 28×28 px fissi, `risultato-v2` `height:28`, barra
`height:60`; il corpo del punteggio e' FS.h = 24 px → 48 px a 200%.

**Correzione** (solo con `cpm-tg400`, a 100% nessuna regola cambia): barra `height:auto; min-height:60px` (+4 px sopra e sotto),
`risultato-v2` `height:auto; min-height:28px`, `.cpm-t475` `width/height:auto; min 28 px; padding 2px 4px`.
Foto dopo: `docs/collaudo-po/494-partita-200-dopo.png`, `494-partita-130-dopo.png` (412 px).

**Il titolo dell'highlight** (`titolo-hl-v2 · line-clamp · 430/200` visto dalla madre). In locale 4 corse su 4 della partita a
430 px non lo incontrano (la foto del guardiano cade nel gioco fluido; sul runner, piu' lento, a volte in un highlight). Provocato
con la sonda nuova **`misura-494.mjs`** (191 situations forzate, testo al N%, stessa regola del guardiano `scrollHeight >
clientHeight + 1`):

| 430 px | 100% | 130% | 200% |
|---|---|---|---|
| prima (troncati su 123 titoli diversi) | 0 | 70 | 123 |
| dopo | — | 0 | 0 |

e a **360 px / 200%**: con 3 righe restavano 11 titoli troncati (fino a 5 righe richieste) → senza tetto di righe: **0**.
Due famiglie: sbordo di 2-3 px (l'emoji non sta in un'interlinea 1,05) e titoli veri su 3-5 righe. Correzione: col testo
ingrandito il titolo e' intero (`line-height:1.2`, `display:block`, niente line-clamp). Foto 430 px / 200%, scena 3:
`docs/collaudo-po/494-titolo-hl-200-prima.png` («…TRA TE E L…») → `494-titolo-hl-200-dopo.png` (titolo intero).

**Dopo:** vedi esiti sotto.

## 4. Esiti prima / dopo

| guardiano | prima (lavoro/207, d2fee32) | dopo (questo ramo) |
|---|---|---|
| `testo-grande-400` | ROSSO uscita 1, 3 difetti nuovi (90 misure) | VERDE, 90/90 giudicate, 0 nuovi (8 noti, 0 guariti), 466 s · rosso `fix` (partita 412): uscita 1, i 3 difetti tornano · rosso `banco` (home+carriera 412): uscita 1, 10 difetti |
| `musica-avvio-430` | ROSSO (✗1, ✗7 nel verde) | VERDE 7/7 + rosso `__CPM_NO_G430` cade |
| `kit-061` | timeout 120 s | VERDE + `CPM_ROSSO=1` «ROSSO come atteso» |
| `lufs-402` | VERDE (−17,7 LUFS · −1,6 dBTP) + rosso bocciato | VERDE + rosso bocciato |
| `peso-403` | — | VERDE (pacchetto 52,20 MiB · partita 15,25 MiB · 28 GLB caricati senza errori) + rosso (3 rossi) |
| `clip-180`, `provino-spalle` | — | VERDE / uscita 0 (controllo sui GLB ricompressi) |

Giro `node ci-runner.mjs giro testo-grande-400 musica-avvio-430 kit-061 lufs-402 peso-403` (5 guardiani + 17 sentinelle),
eseguito dentro il turno: **22/22 verdi**, nessun passo instabile (fra le sentinelle griglia-mobile, design-system, tema-unico,
career-critical, partita-vera, replay, save-compat, test:logic, web-237). Il registro `docs/governo/STABILITA.json` scritto dal
runner e' stato riportato com'era (direttiva: `docs/governo` non si tocca); foto e `dati.json` riscritti dai guardiani in
`docs/collaudo-grafico` riportati com'erano.

⚠️ Il braccio rosso `banco` sulla sola partita esce VERDE: l'alterazione colpisce i tasti con testo, e quelli della partita sono
icone o numeri corti. Per questo e' stato rifatto su home + carriera, dove cade.

## 5. Cosa NON e' verificato / resta aperto

- **Scelte dell'highlight fuori schermo a 200%** (preesistente, non nato qui): con la sonda 494, a 430 px / 200% in 167 situations
  su 191 almeno una scelta esce dal fondo dello schermo **gia' prima** della correzione (168 dopo: il titolo intero allunga la
  scheda di una riga). Non so se il pannello scorra: non misurato. Il guardiano 400 non lo vede perche' la sua foto della partita
  cade nel gioco fluido. Da aprire come voce a se'.
- Il titolo dell'highlight sul **runner** di GitHub: verificato solo provocando le scene in locale, non sulla corsa della CI.
- Android vero (font di sistema reali, WebView): come nel giro 400, l'ingrandimento e' simulato con `text-size-adjust`.
- Il makeup del DynamicsCompressor e' misurato su Chromium headless di questo banco; su altri browser non verificato.
- Le sonde che caricano i GLB ricompressi elencate al punto 2 senza esecuzione.
