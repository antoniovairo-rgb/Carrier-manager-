# Giro 631 — PO-793: la scivolata del fallo di gi150 si misura sulle gambe dell'eroe

Ramo `sviluppo/giro631-fallo-gi150`, creato da main (7.999.255, fac5c7e). GAME_VERSION, docs/governo e ROSSI-DICHIARATI non toccati.
Decisione di Antonio (questionario del 5/12, scelta A): sul fallo di gi150 («Dribbling provocatorio — il fallo c'è!») la scivolata si
misura sulle **gambe dell'eroe**, non sul pallone.

## Causa misurata (prima, main)
Testimone nuovo: `__CPM_SCIV381` (src/12, solo banco) porta per ogni corpo in scivolata anche `piedeGambe`, la distanza fra le ossa del
piede del difensore e le gambe dell'eroe (segmenti anca-ginocchio-caviglia-punta di entrambe le gambe), e `cad8`, l'orologio della caduta
dell'eroe (7.999.8). Sonda `tests/visual/misura-631.mjs`: scena 150 **riuscita** (`__CPM_FORCE_OUTCOME='success'`, esito `win_freekick`),
corpi accesi, teatro acceso, una pagina nuova per ognuna delle quattro clip della scivolata (imposta con `__CPM_VAR23_FORZA`).

1. **L'eroe cade all'esito, non al contatto.** L'orologio della caduta partiva al primo fotogramma di `hl_result`; il difensore arriva da
   ~6 u. Nel fotogramma in cui l'eroe comincia a cadere il piede del difensore è a **4,5-6,0 u** dalle sue gambe (4 clip su 4, più corse;
   nella foto 4,54 u). È la cosa che si vede: l'eroe va giù da solo, il difensore arriva dopo.
2. **Il piede andava sul pallone.** Il blocco del giro 598 porta il piede della scivolata sul pallone anche nel fallo, dove il pallone
   corre davanti all'eroe: il piede passava vicino alle gambe solo per caso (minima sulla scivolata 0,04-0,78 u secondo la clip e la corsa,
   molto variabile).
3. **La scivolata moriva a 0,85 s** anche senza contatto, e col passo di 9 u/s il difensore non raggiungeva l'eroe che scappa avanti a
   ~6-8 u/s.

Nota sullo strumento: la sonda del giro 598 (`misura-598`, guardiano `piede-598`) forza l'esito con `'ok'`, che il gioco legge come
**fallito**: gi150 «ok» lì è una conduzione persa, il fallo non c'è mai stato. È la voce PO-790 già in coda; qui non l'ho toccata, la sonda
631 forza `'success'`.

## Cosa cambia (src/12 + strumenti), rosso `__CPM_NO_G631`
1. **Punto di contatto sul fallo = caviglia dell'eroe** più vicina al piede del difensore (ossa dell'ultimo fotogramma disegnato), dentro
   il blocco 598 della scivolata `opp_tackle`; passo 15 u/s (il difensore raggiunge l'eroe allo scatto).
2. **Tocco = piede del difensore entro 0,3 u da una gamba dell'eroe** (3D, tutti i segmenti di entrambe); dopo il tocco non insegue più.
3. **La scivolata del fallo resta viva fino al tocco** (tetto 1,6 s).
4. **L'eroe cade al tocco**: l'orologio della caduta (7.999.8) riparte quando si arma la scivolata del fallo e resta fermo finché la
   scivolata è in viaggio (tetto 1,2 s di scivolata: se il tocco non arriva, l'eroe cade comunque).
5. Testimoni solo banco: `piedeGambe` e `cad8` in `__CPM_SCIV381`; `__CPM_G631` (tocchi, e all'inizio della caduta la minima piede-gambe
   degli ultimi 0,15 s di scena, scritta dal gioco nel fotogramma in cui succede).

## Cosa NON cambia
- Le altre scivolate (intercetto, passaggio perso, conduzione persa, muro, reazione al tiro): il ramo 631 vale solo con l'etichetta `fallo`.
- Esito, fischio e punto della punizione/rigore (giro 389), cartellino, pallone, arco, camera. Nessun salvataggio toccato.
- A corpi spenti (banco del gate) il blocco 598, e quindi il 631, non fa nulla; la caduta resta all'esito come prima.

## Misure (dopo) — guardiano `npm run fallo-631`
| braccio | alla caduta, piede-gambe (gioco) | minima sulla scivolata | tocco |
|---|---|---|---|
| verde | **0,01 · 0,06 · 0,10 · 0,20 u** (corse diverse: max 0,41) | 0,01-0,21 u | 4/4 |
| rosso `__CPM_NO_G631` | l'eroe è già a terra prima che la scivolata parta (sonda: 4,8-6,0 u) | 0,11-0,51 u | 0/4 |

Soglie: verde alla caduta ≤ 0,5 u e tocco su 4 clip su 4, minima ≤ 0,3 u su almeno 3; rosso ≥ 2,0 u (o scivolata non ancora partita) su
almeno 3. L'osso del piede sta dentro la scarpa e quello della gamba al centro dello stinco: sotto ~0,3 u è contatto.

Rosso incontrato (dichiarato): la prima catena è stata fermata da `fallo-631` rosso sul verde (mx-soccer-tackle-2: 1,44 u alla caduta,
col tocco registrato). Causa: la distanza la misurava la sonda, che sotto carico campiona ogni 0,1-0,2 s, e il piede che ha appena toccato
scorre via fino a ~1 u fra due campioni. Ora la distanza la scrive il gioco nel fotogramma della caduta (minima degli ultimi 0,15 s);
nella stessa corsa la sonda leggeva 1,26 u e il gioco 0,10. La catena è stata rifatta da capo sul codice finale.

## Controlli girati
Catena `node ci-runner.mjs giro fallo-631 validate-situations piede-598 scivolate-381 difesa-582 difesa-343 allungo-605 fallo-389
gesto-vocabolario` (9 + 17 sentinelle) sul codice del commit 6af04d6: **25/26 verdi** — fallo-631 · validate-situations **14/14** ·
piede-598 · scivolate-381 · difesa-582 · difesa-343 · allungo-605 · gesto-vocabolario · le 17 sentinelle (mappa-unica, test:logic,
save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237,
career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97).

**Rosso: `fallo-389`**, solo il braccio E (partita vera), 2 su 2 identici: «90' fallo FUORI area → niente» (falli cercati al 68', 81', 90':
i primi due giusti, punizione e rigore calciato; al 90' nessuna punizione). **Su main (fac5c7e, stesso guardiano, worktree pulito) è rosso
anche lui**, ma per un motivo diverso: un solo fallo cercato in tutta la partita (68'), «nessun fallo cercato IN area giudicato». Le due
partite non sono le stesse (cambia la durata delle scene). Che il caso del 90' non dipenda dal mio giro non posso confermarlo: la mia
ipotesi, non misurata, è che al 90' la partita finisca prima della punizione. → voce nuova sotto.

Dopo la catena un solo ritocco, che restringe: il rinvio della caduta e la vita lunga della scivolata valgono solo se il difensore ha il
corpo acceso (`_glbDriven`); a corpi spenti (il banco del gate) il tocco non può mai arrivare e la caduta torna all'esito come su main.
Rigirati sul codice finale: `fallo-631` verde (alla caduta 0,06 · 0,09 · 0,29 · 0,25 u, tocco 4/4) + rosso (4/4) e `validate-situations`
**14/14, impronta 00001505**. `check-src` verde, `mappa-unica` verde.
Non rigirate dopo il ritocco le altre 24 voci della catena (il ritocco tocca solo il ramo del fallo a corpi spenti).

## Foto
`docs/sviluppo/giro631/631-prima-dopo-fallo-gi150.jpg` (anche in /mnt/project-files/giro631/), sonda `tests/visual/foto-631.mjs`, clip
slide-tackle: fotogramma in cui l'eroe comincia a cadere. A sinistra (rosso) l'eroe è già a terra e il difensore è a 4,54 u; a destra
(verde) il piede del difensore è sulle gambe dell'eroe (0,15 u). Nomi in scena: solo il nome di prova «FOTO631» e nomi inventati.

## Cosa resta aperto
- Voce nuova: dopo il fallo l'eroe cade **continuando a scorrere avanti** di ~5 u (misurato: caviglia da x 33 a 38 in ~0,9 s mentre cade),
  perché la sua corsa del dribbling non si ferma al contatto. Da decidere se la caduta debba fermare l'avanzata.
- Voce nuova: con la clip mx-soccer-tackle-3 il tocco arriva tardi (fino a 1,4 s): nella prima metà della clip il piede di contrasto sta
  alto (fino a 1,4 u da terra), la scivolata vera parte dopo. Il tetto di 1,2 s fa cadere l'eroe comunque.
- Voce nuova: `fallo-389` braccio E (partita vera) è rosso anche su main: su main la partita produce un solo fallo cercato, sul ramo il
  fallo al 90' fuori area non dà la punizione. Da guardare il fallo cercato negli ultimi minuti (la partita chiude prima del fermo?).
- Non girati: catena completa `notte` e mappa intera (le fa il treno). Resa sul telefono: non posso confermarla, misurata solo sul banco.

## Unione con main 7.999.259 e col giro 640 (5/12 sera, richiesta del treno)
Il treno non poteva unire il giro: conflitto in src/12 coi giri 629 (allungo sul gol subito) e 640 (pallone al difensore dopo
l'intercetto), negli stessi blocchi del testimone 598 e del passo del difensore. Uniti nel ramo main 7.999.259 (che contiene il 629) e
`sviluppo/giro640-intercetto-al-difensore` (il 640, previsto nella 260). Tenute tutte e tre le correzioni: nel testimone `__CPM_SCIV381`
ci sono insieme `piedeGambe`/`cad8` (631), `epx/epz/epy` e `g629` (629); nel blocco 598 il passo del fallo (631) accanto al passo del
taglio (607) e al testimone esteso del 626; `misura-598` raccoglie G631, INT640, FIN626 e DEV628; la riga della MAPPA di src/12 porta
allungo-629, fallo-631, mister-622 e deviazione-628.
Rigirati sull'unione finale, tutti verdi: `fallo-631` (verde + rosso), `allungo-629` (verde + rosso), `piede-598` (verde + rosso, bracci
607, 626 e 640 compresi), `validate-situations` **14/14, impronta 00001505**, `mappa-unica`, `check-src`.
Correzione mia durante l'unione: una mia risoluzione precedente aveva tolto la «[» iniziale della riga della MAPPA; ripresa dalla riga di main.
