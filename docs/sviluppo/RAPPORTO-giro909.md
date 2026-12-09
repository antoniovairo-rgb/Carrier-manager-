# Rapporto giro 909 · PO-574 «Riduci scossa e lampi»

Ramo `sviluppo/giro909-riduci-scossa`, base origin/main 6bc514d. GAME_VERSION non toccata (la mette la madre).

## Cosa c'era (misurato, nessuna ipotesi)
- **Scossa**: una sola sorgente, `shakePow` in src/12 (gol 0,55 · rigore segnato 0,5 · palla in rete 0,15-0,20 · palo 0,38), sommata
  dal giro 548 solo al fotogramma DISEGNATO. Col rosso `__CPM_NO_G909` e la preferenza scritta il banco misura ancora la scossa:
  p max 0,55 sul gol gi8.
- **Lampi**: tutti i lampi a schermo intero passano da `flashScreen` (src/15, governatore anti-strobo del 6.5.1): bianco del gol,
  rosso/giallo/arancio di cartellini, infortuni, gol subito. In più al gol c'è un lampo di luce calda sullo stadio
  (`goalBurstLight`, src/12) e la scritta «GOL» trema (`goalShake`, CSS).
- La preferenza «Riduci animazioni» (giro 234) esisteva gia', ma toccava solo i menu: in partita scossa e lampi restavano.

## Cosa cambia
- **Opzioni → card «Lettura»**: nuova voce **«⚡ Riduci scossa e lampi»** (switch con nome per il lettore di schermo), sotto
  «Riduci animazioni». Foto 412x915: `docs/sviluppo/giro909/opzioni-412.png` (spenta) e `opzioni-412-acceso.png` (accesa).
- **Preferenza del dispositivo**, non del salvataggio: `localStorage cpm-riduci-scossa` ('1'/'0'); nessun SAVE bump.
- **Legata a prefers-reduced-motion**: senza scelta esplicita la voce segue il sistema (e quindi anche «Riduci animazioni», che fa
  rispondere «reduce» a matchMedia dal giro 234). La scelta esplicita vince. Strada prudente scelta di notte: chi ha il sistema su
  «meno movimento» parte gia' protetto, ma puo' riaccendere gli effetti dalla voce.
- **Quando e' attiva**: niente scossa della camera; niente lampi a schermo intero (tutti i colori: sono lampi anche quelli rossi e
  gialli); niente lampo di luce sullo stadio al gol; niente tremolio della scritta «GOL».
- **Non cambia**: gli stacchi NERI di regia (`cutFx`/`blackCut`) restano identici (controllo statico nel guardiano); il piccolo
  bagliore del pallone al contatto (anello sul pallone, non a schermo) resta; nessun bersaglio di camera nuovo (la scossa si toglie
  dal fotogramma disegnato, non dai bersagli: l'arbitro d'inerzia non e' toccato).
- Interruttore rosso `window.__CPM_NO_G909` = come prima (voce assente, effetti sempre accesi).
- Funzioni in src/01: `riduciScossa909()` (valore tenuto in memoria, letto dal render-loop a ogni fotogramma),
  `impostaScossa909(on)`, `dimenticaScossa909()`.

## Guardiano
`npm run riduci-909` (riga nella MAPPA su `src/19-`): bracci O (Opzioni: voce, tocco, ricarica, sistema «reduce», scelta «spento»),
P (partita gi8 gol, corpi GLB accesi: nessun fotogramma di scossa, lampi chiesti e tutti rifiutati), S (statico: stacco nero intatto).
- Verde: Opzioni `{"iniziale":"false","ls":"1","dopoRicarica":"true","sistemaReduce":"true","sceltaZero":"false"}` · partita
  72 fotogrammi, scossa 0, lampi chiesti 1, passati 0.
- Rosso `__CPM_NO_G909`: voce assente · scossa in 4 fotogrammi (p max 0,55) · lampo passato 1. Il rosso riproduce.

## Controlli eseguiti
- `check-src` IDENTICO · `mappa-unica` verde (verde + rosso).
- Verdi: `riduci-909` (verde + rosso), `design-system`, `test:logic`, `save-compat` (15/15), `hud-voci`, `scossa-548` (braccio verde:
  con la preferenza spenta, il default, la scossa arriva come prima), `griglia-mobile` (14 schermate x 5 larghezze; le foto rigenerate
  in docs/collaudo-grafico non sono committate).
- `camera-241`: **non concluso** in sessione, fermato dal tetto di 10 minuti dopo 23 scene tutte verdi, nessun rosso. Da rifare al treno.
- `framing-guard` e `career-critical`: **non eseguiti** in sessione (prove lunghe): al treno su GitHub Actions. Ho toccato src/12 e
  src/15 (partita) solo con effetti di presentazione spenti dalla preferenza; nel dubbio la catena completa la gira il treno.

## Resta aperto
- Non posso confermare la resa sul telefono: il banco misura la scossa e i lampi chiesti, non come li percepisci tu.
- Se Antonio preferisce che «meno movimento» del sistema forzi la voce anche contro la scelta esplicita, e' una riga in `riduciScossa909`.
- Voce nuova: le cerimonie e le scene 3D fuori partita (src/16) non hanno scosse misurate; se ne compaiono, vanno fatte passare da
  `riduciScossa909()`.
