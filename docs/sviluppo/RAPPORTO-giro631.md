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
CATENA_ESITO

## Foto
`docs/sviluppo/giro631/631-prima-dopo-fallo-gi150.jpg` (anche in /mnt/project-files/giro631/), sonda `tests/visual/foto-631.mjs`, clip
slide-tackle: fotogramma in cui l'eroe comincia a cadere. A sinistra (rosso) l'eroe è già a terra e il difensore è a 4,54 u; a destra
(verde) il piede del difensore è sulle gambe dell'eroe (0,15 u). Nomi in scena: solo il nome di prova «FOTO631» e nomi inventati.

## Cosa resta aperto
- Voce nuova: dopo il fallo l'eroe cade **continuando a scorrere avanti** di ~5 u (misurato: caviglia da x 33 a 38 in ~0,9 s mentre cade),
  perché la sua corsa del dribbling non si ferma al contatto. Da decidere se la caduta debba fermare l'avanzata.
- Voce nuova: con la clip mx-soccer-tackle-3 il tocco arriva tardi (fino a 1,4 s): nella prima metà della clip il piede di contrasto sta
  alto (fino a 1,4 u da terra), la scivolata vera parte dopo. Il tetto di 1,2 s fa cadere l'eroe comunque.
- Non girati: catena completa `notte` e mappa intera (le fa il treno). Resa sul telefono: non posso confermarla, misurata solo sul banco.
