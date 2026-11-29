# Rapporto giro 486 — riparazione del treno 221 (terza corsa)

Base `lavoro/205` (punta `c8ac7df`). Ramo `sviluppo/giro486-riparazione-221c`.
Corsa del treno 46209635380: «fermo: rossi nuovi (2): premiazione-434, statura-eroe-431», 387 verdi su 418.
`GAME_VERSION`, `docs/governo` e il codice del gioco (`src/`) non sono stati toccati. Non ho dichiarato rossi.

## Tabella

| Guardiano | Causa (misurata) | Correzione | Esito |
|---|---|---|---|
| `statura-eroe-431` (parte 17) | **Strumento.** Sul treno il campionatore della suola del giro 479 ha visto solo la **coda** del walkout. Partiva dopo l'attesa dei capelli dei 22 corpi + 2,5 s, e il walkout finiva poco dopo (12 e 11 fotogrammi). **Non è una macchina lenta**, anzi. Il guardiano sul treno dura 152 s (sul banco 164-168 s). Il gioco sul treno gira a **12-18 fps reali** (log della parte 04, `gk-dive-sync`), sul banco a 3,6-7. Col dt tappato a 0,05 (src/12) il walkout dura ~9,9 s di scena, che sul treno sono pochi secondi reali. In più i corpi CGTrader si montano durante la camminata (giro 54), quindi l'attesa dei capelli può mangiarne una parte. La CPU rallentata via CDP **non** riproduce: a ×8 restano 82 fotogrammi, perché rallenta allo stesso modo il JS e la scena. Riprodotto con `__CPM_DTREAL` (scena al passo del tempo reale): walkout finito 9,5 s dopo il rilevamento, **23 fotogrammi, 12 letture** con lo strumento vecchio. | La suola dell'eroe e le **letture dei 22 corpi** (statura sui vertici e suola, stessi vertici e campi di `leggi()`) si fanno **dentro la pagina** (`armaSuola`). La suola dal **primo fotogramma** in cui la sonda vede il walkout, anche prima dei corpi pronti; le letture a fotogrammi alterni appena tutti hanno i capelli, fino a 40. Col tetto di dt questo vale ~20 fotogrammi e ~10 letture per secondo di scena **su ogni macchina**. Soglie invariate: 40 fotogrammi, 12 letture, tolleranza 2 cm. Riga stampata con i tempi (eroe trovato, capelli, fine del walkout), così la prossima corsa del treno dice dove va il tempo. Manopola di sola misura `CPM_DTREAL486=1`. | Banco, catena: verde rapporto 0,9998, suola −0,090, 82 fotogrammi, 40 letture; rosso rapporto **1,0799**, suola −0,100, 82 fotogrammi, 40 letture → ✅ (168 s). Sotto `CPM_DTREAL486=1` resta **non giudicato** (36 fotogrammi, 17-18 letture). Quella condizione toglie il tetto di dt, cioè la garanzia dei 20 fotogrammi per secondo di scena, ed è più dura di qualunque macchina vera. Ho provato ad abbassare la soglia per misurare la suola a 36 fotogrammi: la prova è stata bloccata e la soglia non è stata toccata. |
| `premiazione-434` (parte 04) | **Strumento, non difetto del gioco.** La riga «trasferta forzata promozione, stadio girato» del verde ha la festa dal lato **giusto**: CURVA_X +40, tifosi a x+, bandiere +48,5 e telefoni +49,2. Sono gli stessi valori di tutte le altre righe di trasferta con stadio girato del **verde**, in questa corsa e nella 46185034874. Il −48,5 compare solo nel braccio rosso. Cade solo il controllo sull'eroe: 7,27 → 9,99, cioè +2,72 u nel verso giusto, sotto le 3 u richieste e sotto \|x\| 12. Nella corsa 46185034874 la stessa scena dava 7,21 → 12,1 (+4,9 u, 15 fotogrammi), qui 11 fotogrammi. Il guardiano aspettava **3,5 s fissi di tempo reale**: velocità × intervallo. Riprodotto sul banco con `CPM_CPU442=20`: lo strumento vecchio dà **3 falsi «sotto la curva avversaria» su 4** (+2,1 / +2,1 / +2,4 u, 14-18 fotogrammi). | Dopo i 3,5 s si **attende l'evento**: l'eroe si è spostato di almeno 4 u dal punto in cui il beat l'ha preso, in qualunque verso, con tetto 20 s. Il verso lo giudica `giudica()` come prima. Soglie invariate (3 u, \|x\| 12). Aggiunta la manopola di sola misura `CPM_CPU442`. | Banco: a ×20 la nuova versione è verde (0 su 4, +4,8 / +5,3 u, una a +2,9 u ma già oltre \|x\| 12 dal lato giusto). Corsa completa: verde 0 su 12, rosso `__CPM_NO_G434` **10 su 12** → ✅ (760 s nella catena). |

## Catena di chiusura

`node ci-runner.mjs giro statura-eroe-431 premiazione-434 intro-spalle-428 aspetto-412` + 17 sentinelle, sul commit `d59cb0b`, banco del 29/11:
**21/21 verdi**, nessun passo instabile.

- Guardiani: `statura-eroe-431` 168 s · `premiazione-434` 760 s · `intro-spalle-428` 231 s · `aspetto-412` 153 s.
- Sentinelle 17/17: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile,
  render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
- `docs/governo/STABILITA.json` e le foto in `docs/collaudo-grafico/` scritte dall'esecutore sono state rimesse com'erano.

## Cosa non posso confermare

- Perché sul treno l'attesa prima del campionatore sia durata quasi tutto il walkout: tempo di montaggio dei corpi, attesa dei capelli o
  rilevamento tardivo del walkout. Non posso confermarlo: il vecchio messaggio d'errore non lo diceva. Lo dirà la riga nuova (tempi di eroe,
  capelli e fine del walkout).
- Che sul treno, adesso, le 12 letture arrivino sempre. Partono quando i 22 corpi hanno i capelli. Se sul treno i capelli arrivano a meno
  di ~1,2 s di scena dalla fine del walkout, il guardiano dirà «non giudicato» con il tempo dei capelli nel messaggio. Non posso
  confermarlo prima della prossima corsa del treno.

## Ramo e commit

Ramo `sviluppo/giro486-riparazione-221c` (da `lavoro/205`). Commit della correzione `d59cb0b`; l'ultimo commit è quello del rapporto.
