# Rapporto giro 758 (PO-931) — il «salto di scena» nell'apertura degli highlight

Ramo `sviluppo/giro758-salto-scena-intro`, da main 01f8a4bb (7.999.271). Tocca `src/12-three-match-view.jsx` e
`src/15-live-match.jsx` (ricomposto in `CARRIER-MANAGER-AV.html`), una sonda-guardiano, uno script npm e una riga della MAPPA.
GAME_VERSION, main e docs/governo non toccati.

## 1. La domanda
Il giro 700 ha lasciato la voce: «con `CPM_DT691=1` lo scrittore `scena` in `hl_intro` fa un salto di 10 u fuori dallo stacco
(dt di scena 0,3 s): la maschera dello stacco (in tempo di parete) e' troppo corta col tempo di scena reale, o e' un salto vero?».

## 2. Risposta misurata: e' un salto vero, e il tempo di scena non c'entra
- **Riprodotto** col censimento del giro 691 (`CPM_DT691=1`, CPU 3x, 8 scene, corpi accesi, main): 1 coppia «vero-scoperto»,
  11,4 u, scrittore `scena`, `hl_intro`, chiave 0, maschera spenta, non «prima immagine». I due fotogrammi prima erano
  `inseguitore` gia' nella stessa scena: l'immagine vecchia era a schermo.
- **Sonda nuova `misura-758`** (partite vere, corpi accesi, CPU 3x, testimone `__CPM_SC758` per ogni fotogramma di `hl_intro`):
  in ogni scena lo scrittore `scena` scrive DUE volte. La prima e' l'apertura (sempre «prima immagine», gia' coperta dal giro 40).
  La seconda e' il **ri-taglio sul commit di staging** (7.456, `_reSnap401`): arriva 150-406 ms dopo l'inizio dello stacco
  d'apertura e sposta corpi e pallone in quell'istante.
- **Stesso quadro al tempo di scena del gioco (dt 0,05) e a quello reale (dt 0,3)**: 1 ri-taglio a 406 ms a dt 0,05; a dt 0,3
  i ri-tagli cadono a 157-241 ms. Il tempo di scena non e' la causa: lo e' l'orologio dell'occhio.
- **La maschera del censimento non e' troppo corta, e' troppo lunga.** Conta come coperto tutto `max(300, durata)`, ma lo stacco
  (`blackCut`, src/00) e' opaco solo fra il 18% e il 52% della sua durata: 61-177 ms su 340. Su 11 ri-tagli misurati a dt
  0,3 e 0,05: 4 a nero pieno, 6 nella dissolvenza d'uscita (182-241 ms), 1 a schermo pieno (406 ms).
- **Giudicato con l'opacita' vera** (getComputedStyle sullo stacco a fine fotogramma), main, 10 scene: **8 ri-tagli dei corpi su 8
  scoperti** (nero 0: lo stacco e' appena stato chiesto e non e' ancora a schermo, 14-54 ms), mentre lo scatto del pallone, che
  arriva un fotogramma dopo, cade quasi sempre nel nero. Cioe' il difetto e' piu' largo della voce: oltre al pallone, i
  ventidue si ri-piazzano a vista.
- Seconda causa trovata in corsa: sui fotogrammi lenti l'animazione CSS dello stacco parte quando il browser ricalcola gli stili,
  100-250 ms dopo il commit. Con l'eta' calcolata da `_CUT471.at` la prima stesura ha lasciato 4 scoperti su 13 (nero 0 e 0,74 a
  258-266 ms «dall'inizio»).

## 3. Cosa cambia
- **src/12, blocco del ri-taglio di staging (7.456):** se il nero non e' pieno, il ri-taglio ASPETTA. Chiede il suo stacco
  (`onCutNeeded(D)`, D = 8 fotogrammi del dispositivo fra 340 e 1200 ms: su un telefono a 30-60 fps resta 340) e scatta nel primo
  fotogramma in cui il nero e' opaco anche per il fotogramma dopo (quello in cui scatta il pallone). L'eta' del nero si legge
  dall'animazione vera (`getAnimations().currentTime` sullo stacco marcato `data-cut758`), solo mentre il ri-taglio aspetta.
  Se il nero viene mancato si richiede (al piu' 2 volte), poi scatta comunque; tetto 2,5 s; al cambio di scena l'attesa muore.
  Intanto il gioco continua: i corpi vanno verso i bersagli nuovi a passo di corsa.
- **src/15:** `onCutNeeded` accetta una durata (default 340, come prima); lo stacco porta `data-cut758`.
- Testimoni solo-banco: `__CPM_SC758` (fotogrammi di `hl_intro`: scrittore, passo, eta' dello stacco, opacita' vera nei
  fotogrammi di ri-taglio e di scatto) e `__CPM_P758` (attese del ri-taglio).
- Guardiano `npm run salto-scena-758` (`tests/visual/misura-758.mjs`, 6 scene per braccio, CPU 3x, corpi accesi): verde = ogni
  ri-taglio dei corpi e ogni scatto del pallone >= 2 u (esclusa la prima immagine) a nero >= 0,9, con almeno 2 ri-tagli (sotto =
  cieco, esce 2). Rosso `CPM_NO_G758=1` (ri-taglio immediato, come main) deve uscire 1. Riga nella MAPPA su `src/12-|src/13-`.

## 4. Cosa NON cambia
Lo stacco d'apertura e la prima immagine (giro 40), il ri-taglio quando lo staging arriva a nero pieno (scatta subito come
prima), la camera (7.471), il resto degli scrittori del pallone, la maschera del censimento (`max(300, durata)`) e le soglie di
ogni altro guardiano. Nessun effetto fuori dalle scene con ri-taglio di staging.

## 5. Esiti (sessione cloud)
| Controllo | Esito |
|---|---|
| censimento 691 a tempo reale (`CPM_DT691=1`, CPU 3x, 8 scene), main | 1 «vero-scoperto» 11,4 u `scena` (riprodotto) |
| `misura-758` main, opacita' vera, dt del gioco, 10 scene | ❌ 8 scoperti su 14 (8 ri-tagli dei corpi a nero 0) |
| `misura-758` prima stesura (eta' da `_CUT471.at`), 10 scene | ❌ 4 scoperti su 13 |
| `misura-758` correzione finale, 10 scene | ✅ 0 scoperti su 12 (8 ri-tagli, 4 scatti del pallone, tutti a nero 1) · attese 584-1082 ms |
| `misura-758` rosso `CPM_NO_G758=1`, 10 scene | ❌ atteso: 8 scoperti su 14 |
| `mappa-unica` | ✅ verde |
| `ci-runner giro salto-scena-758` (+17 sentinelle) | ✅ 18/18 verdi su 7.999.271 ricomposta, nessuna ripetizione (salto-scena-758 696 s verde+rosso, partita-vera, replay, save-compat, career-critical, gk-dive-sync, griglia-mobile…). `STABILITA.json` e le foto di `docs/collaudo-grafico` riscritte dal runner NON committate |
| censimento 691 a tempo reale dopo la correzione | ✅ 0 salti veri scoperti >= 6 u; 8 scatti `scena` tutti dentro lo stacco (prima: 1 scoperto da 11,4 u). Resta 1 coppia da 2,1 u `esito:assist_shot` sotto soglia, la famiglia del giro 711 (patch della sonda non ancora applicata) |

## 6. Limiti
- Il banco gira a ~7-10 fotogrammi al secondo (CPU 3x): lo stacco chiesto dura 900-1200 ms e l'attesa 0,6-1,1 s. Su un telefono
  a 30-60 fps lo stacco resta 340 ms e l'attesa e' di pochi fotogrammi, ma non l'ho misurato su un dispositivo: non posso
  confermarlo.
- La sonda misura l'opacita' del nero nel fotogramma del ri-taglio, non di quanto si spostano i ventidue in quel fotogramma.
- Catena completa del motore non girata qui (giro + sentinelle); il resto lo fa il treno.

## 7. Aperto
- Voce nuova: la maschera dello stacco usata dal censimento e dal varco `__CPM_BJ478` (`max(300, durata)`, bit 16 dell'anello)
  conta come coperta anche la dissolvenza d'uscita: lo stacco e' opaco solo fra il 18% e il 52%. Valutare se giudicare con
  l'opacita' vera (come `misura-758`) anche li'; renderebbe il censimento piu' severo.
- Voce nuova: lo stesso ritardo dell'animazione CSS sui fotogrammi lenti vale per l'attesa di 120 ms della camera (7.471), che
  conta sull'orologio di parete: da misurare con l'opacita' vera.
