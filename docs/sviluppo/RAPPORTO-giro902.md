# Giro 902 · PO-1113 · la lettura fra i fotogrammi del 901 negli altri controlli a tempo di parete

**Cosa ho fatto (e cosa NO).** Qui non ci sono i `node_modules` (nessun guardiano girabile nella sessione) e le prove pesanti vanno al trenino: le correzioni sono verificate solo per sintassi (Babel 7.23.6 sul frammento src/16, OK) e per `check-src` IDENTICO. Non posso confermare il verde/rosso sul banco: lo giudica il trenino.

**1. Censimento.**
- Guardiani con cronometro di parete (`Date.now`/`performance.now`/`waitForTimeout`) e letture di posa (rotazioni, clip, inclinazioni): `corpi-073`, `coreografie-244/252`, `presentazione-225`, `bambini-294`, `statura-eroe-431`, `testa-342`, `spalle-146-scene`, `misura-*` (sonde, non guardiani).
- Instabili in `STABILITA.json` (solo 11 passi con flag «instabile», quasi tutti di ottobre): `difesa-220-scena`, `corpi-073`, `gk-miss-229`, `piedi-252`, `nomi-219`, `portiere-702`. In `ROSSI-DICHIARATI`: `coreografie-244`, `difesa-220-scena`, `piedi-252`, `gk-miss-229`, `volano-366`.
- Filtro decisivo: il difetto del 901 esiste solo dove l'estremo letto è una **funzione pura del tempo di scena** campionata sui soli fotogrammi disegnati. Nei guardiani sopra le pose sono ossa/mesh vere (non pure) o sono già misurate in tempo di scena: non li ho toccati senza una misura che li accusi.
- Dove il difetto c'è davvero: **lo stesso `gavettone-887`**, braccio REAZIONE e ROVESCIA. `incassa` (0,32·k) e `brivido` (0,08·k·sin 9 Hz) vivono in una finestra di ~0,45 s dopo `reazT`; `ang` (rovesciamento) è `curva887(s).ang`. Con vuoti di 2,6–4,6 s fra fotogrammi (misurati dal 901 sotto carico) il picco può non cadere su nessun fotogramma.

**2. Correzione (soglie invariate: incassa ≥0,2 · brivido ≥0,04 · ang ≥1,5).** In `src/16`:
- `gav887Prima`: il riempimento dei vuoti del 901 legge anche `ang` (solo dove `w≥0,999`, come prima).
- `gav887Dopo`: la reazione del marcatore è riletta fra due fotogrammi (passo 0,01 s, solo se il vuoto supera 0,05 s); `Q.reazGap902` espone il vuoto massimo.
Non cambia: nessuna posa disegnata, nessuna ossa scritta, il gioco è identico (solo testimone).

**Esiti.** Sintassi OK · build-src + check-src IDENTICO · guardiano `gavettone-887`, catena grafica e `mappa-unica`: **non girati qui, al trenino**. Non ho provato il rosso (`__CPM_NO_G887` resta quello del 887).

**Aperto.** `ALZA` (`yAlto`/`yBasso`) e `sopraTesta` dipendono dalle ossa vere: non si possono leggere dalla legge, vanno misurati sotto carico se escono rossi. Dei guardiani del censimento nessuno ha una prova di instabilità da tempo di parete: se il trenino ne accusa uno, si ripara con la stessa lettura.

Voce nuova: un estremo letto sui fotogrammi disegnati si legge dalla legge solo se la posa è pura nel tempo; le pose fatte di ossa vere si misurano in tempo di scena (`tScena`), non si interpolano.
