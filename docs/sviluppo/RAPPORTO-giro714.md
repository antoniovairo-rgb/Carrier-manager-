# Giro 714 · PO-936 + PO-937 — la partita si prepara mentre guardi le formazioni

Antonio, è il seguito del giro 703. Il ramo parte da `sviluppo/giro703-avvio-partita` (il 703 non è ancora su main): unendo
questo ramo entra anche il 703.

## Causa misurata (prima, banco, telefono 412×915, corpi accesi, percorso del gioco vero)
Dal clic su «Ingresso in campo» alla scena pronta: **9,1-9,8 s** (sonda `misura-703`, guardiano `avvio-714` braccio rosso).
Tutto il lavoro nasce al clic, perché la scena 3D si montava solo lì. I tre blocchi del filo principale dopo il clic:
- **3,4 s** montaggio della scena (stadio, folla, campo, corpi CH38);
- **2,6-2,7 s** corpi CGTrader, panchina e **giacca del mister** (`_giaccaTex573` da sola 0,7 s);
- **1,7-3,3 s** compilazione degli shader e fotogramma di prova (`renderer.compile` + `_prova16`).

## Cosa cambia
1. **PO-936 (src/15 + src/12).** Arrivato sulle formazioni, dopo 0,7 s (il tempo che le formazioni si disegnino) la stessa scena
   3D si **monta in anticipo**: fuori schermo, nascosta, col giro di disegno fermo (`pre714`). Fa tutto il lavoro di prima
   (scena, corpi, giacca, compilazione) mentre leggi le formazioni. Al clic resta montata (è lo stesso elemento: niente secondo
   montaggio) e l'ingresso parte da dov'era fermo, al tunnel.
   - «Salta l'ingresso» con la scena già preparata passa dal salto dell'ingresso del giro 54 (tutti al loro posto nello stesso fotogramma).
   - «Indietro» smonta la scena preparata; tornando alle formazioni si riprepara.
   - Se tocchi prima che la preparazione parta, si monta al clic come prima.
2. **Il tocco ha la precedenza sulla preparazione.** Misurato (`misura-714`): un tocco arrivato a preparazione in corso aspettava
   anche il passo pesante successivo, perché la compilazione partiva fra il dito giù e il clic. Ora i passi pesanti ancora in coda
   (corpi, compilazione, fotogramma di prova) aspettano un fotogramma se un dito è appena sceso su un tasto o se un'attesa è chiesta
   e non ancora disegnata (`_cedi714`, al massimo 40 fotogrammi).
3. **PO-937 (src/15).** Il tasto Invio sulle formazioni passava direttamente all'ingresso (un secondo ascoltatore di tastiera in
   LiveMatch): ora passa da `_avvia703` come il tasto, e un solo avvio anche se Invio arriva a due ascoltatori.

## Misure prima/dopo (banco: tempi del filo principale, grafica software)
| | rosso (`__CPM_NO_G714`) | verde |
|---|---|---|
| Ingresso in campo, dopo 12 s sulle formazioni: clic → scena pronta | 9,3 s | **2,0 s** |
| Salta l'ingresso: clic → gioco | 9,2 s (gioco a 3,1 s) | **0,3 s** |
| Invio: attesa disegnata | **mai** | 41 ms |
| Invio: scena pronta | 5,4 s | 1,9 s |
| Indietro e ritorno, poi Ingresso | 9,4 s | 2,3 s |

Il tempo che resta dopo il clic (~2 s) è il primo fotogramma vero a piena grandezza (ombre, ridimensionamento della tela).

**Il caso che peggiora: tocco DURANTE la preparazione** (sonda `misura-714`, clic vero a vari istanti dall'arrivo sulle formazioni,
ritardo dal tocco all'attesa a schermo · alla scena pronta):
| istante | 0,3 s | 1,2 s | 2,5 s | 4 s | 6 s | 9 s |
|---|---|---|---|---|---|---|
| verde | 42 ms · 8,8 s | 1,9 s · 8,0 s | 0,6 s · 6,9 s | 2,8 s · 5,1 s | 67 ms · 2,4 s | 25 ms · 2,0 s |
| rosso | 30 ms · 8,9 s | — | — | 33 ms · 9,0 s | — | 30 ms · 9,2 s |

Cioè: il totale non è mai peggio di prima, ma se tocchi proprio mentre un passo pesante della preparazione è in corso, il tasto
può restare **muto fino a ~3 s sul banco** (la durata di quel passo: un compito sincrono non si può interrompere). Prima di questa
correzione del tocco erano fino a 5,5 s. **Sul telefono non posso confermarlo**: lì la compilazione è sulla scheda grafica vera e
dovrebbe pesare meno, ma il montaggio della scena è processore e pesa anche lì.

## Cosa NON cambia
- Sul banco (`?cpmtest=1`) la preparazione è spenta: gate e guardiani montano la scena come prima, salvo `__CPM_COMEVERO703` (percorso vero) o `__CPM_PRE714`.
- L'ingresso, le sue attese (velo 74, attesa dei corpi 196) e l'attesa con curiosità del giro 703 sono gli stessi.
- `pre714` ferma solo il giro di disegno: nessuna logica della partita gira prima del clic.

## Guardiano
`npm run avvio-714` (riga della MAPPA `src/15-`), verde + rosso `__CPM_NO_G714`, quattro prove per braccio su pagine nuove:
ING (scena preparata e invisibile prima del clic · pronta in meno della metà del rosso · l'ingresso finisce da solo), SALTA,
BACK, INVIO (attesa DISEGNATA entro 400 ms: fotogramma dopo l'inserimento, con tasto vero). Esito: **VERDE**
(rosso: «P1 scena non preparata prima del clic · BACK scena non ripreparata · INVIO attesa mai disegnata»).
Testimone dei passi pesanti: `window.__CPM_T714=[]` (montaggio, ch38, corpi, precompila, prova).

## Controlli
`node ci-runner.mjs giro avvio-714 avvio-703 tocco3d-219` (i due guardiani dell'avvio + quello del tocco sul 3D, che tocco
con la precedenza + 17 sentinelle) sul build 7.999.265 + giro 703 + giro 714: **19/20 verdi** — avvio-714 · avvio-703 · mappa-unica ·
test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico · griglia-mobile · render-3d-023 · tunnel-285 · home-298 ·
web-237 · career-critical · battito-264 · partita-vera · gk-dive-sync · schermate-97.
**Rosso: tocco3d-219**, 3 su 3, solo «G3 compito lungo 277-364 ms > 250» nelle tre scene su PC: è il rosso già dichiarato in
ROSSI-DICHIARATI (decisione 02/12, giro 513: G3 su PC misura il disegno software, non JavaScript). Il resto del guardiano è verde
(telefono 6/6, rosso bocciato 6/6). Non è nuovo, ma non posso dire che sia indipendente da questo giro senza una corsa sulla base.
Non girati qui: il gate validate-situations completo e la mappa intera (li gira il treno). STABILITA.json e le foto rigenerate di
docs/collaudo-grafico riportate come sul ramo.

## Cosa resta aperto
- Voce nuova: il tasto può restare muto fino a ~3 s se tocchi proprio durante la preparazione (primi ~9 s sulle formazioni, sul banco).
  Per toglierlo bisogna spezzare la compilazione (`renderer.compile`) e il montaggio della scena in passi più piccoli.
- Da collaudare sul tuo telefono: tempo dal tocco all'ingresso dopo qualche secondo sulle formazioni.
