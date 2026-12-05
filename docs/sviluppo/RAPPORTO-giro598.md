# Giro 598 — PO-769: il piede della scivolata arriva al pallone

Ramo `sviluppo/giro598-piede-pallone`, creato da main (7.999.250, 05caafd). GAME_VERSION e docs/governo non toccati.
Punto aperto dal giro 582: «in scivolata il piede degli avversari resta ad almeno 2,6 u dal pallone, nell'allungo dell'eroe passa a 0,4-0,7 u
(raggio del pallone 0,20)».

## Causa misurata (prima)
Sonda nuova `tests/visual/misura-598.mjs`: scene forzate col pilota del banco, corpi GLB accesi, teatro acceso, esito ok e fallito. A ogni
fotogramma delle fasi hl_* legge il testimone `__CPM_SCIV381` (src/12, sola lettura) per ogni corpo che suona una clip di contrasto:
distanza minima fra le ossa del piede e il centro del pallone (3D), posizione della radice, del piede e del pallone, e chi ha chiesto la
scivolata (etichetta `_src598`, scritta sul corpo nei sette punti che armano una scivolata: intercetto · passaggio perso · conduzione persa ·
fallo · muro · reazione al tiro 519 · cronaca).

Sulle scene del 582 (18, 19, 31, 168) le scivolate degli avversari sono tutte **intercetto** e **passaggio perso** (nessuna reazione al tiro).
Fotogramma per fotogramma, sull'intercetto:
1. la **radice** del difensore arriva sul punto del taglio, ma nelle clip della scivolata (`mx-soccer-tackle*`, `slide-tackle`) il piede di
   contrasto sta **fino a 3,3 u davanti alla radice** (il bacino avanza dentro la clip): piede a 2,5-3,4 u dal pallone;
2. la scivolata (`opp_tackle`) vive **0,85 s**, il volo dell'intercetto fino a 1,6 s: il corpo smette di scivolare prima che arrivi il
   pallone (gi158: difensore partito a 23 u, clip finita 0,2 s prima del pallone, piede a 14-21 u);
3. sul passaggio perso (post-arco) scivolava l'avversario più vicino all'**eroe**, non al pallone: una volta a 21 u dal pallone.

Su 14 scene (4 per tipo: passaggio, dribbling, tiro, difesa), braccio rosso: intercetto 0,56 · 0,92 · 2,51 · 2,79 · 3,00 · 3,19 · 13,4 · 21,0 u.

## Cosa cambia (solo src/12 + strumenti)
Blocco «giro 598» nella scivolata `opp_tackle` (ramo dei riflessi dell'avversario), solo coi corpi accesi (a corpi spenti, il banco del gate,
non fa nulla):
1. **Il piede, non la radice, va sul punto di contatto.** Bersaglio del corpo = punto di contatto − (piede − radice), letti dalle ossa
   dell'ultimo fotogramma disegnato; passo diretto fino a 9 u/s (col passo della scivolata, 2,5 u/s, lo scarto che cresce con la clip
   portava il piede via da 0,04 a 3,3 u). Punto di contatto: il bersaglio dell'arco se la scivolata va sul taglio (intercetto, muro), il
   pallone vero nell'ultimo tratto (entro 3 u: l'arco dell'intercetto si chiude fino a 0,8 u prima del bersaglio) e negli altri casi.
   Entro 7 u dal piede; dopo il tocco (piede a meno di 0,3 u, pallone basso) non insegue più.
2. **Parte in tempo**: sul volo lungo (più di 1 s al pallone) la clip aspetta (volo − 0,9 s) e intanto il corpo corre verso il taglio.
3. **Resta viva finché arriva il pallone** (vita di `opp_tackle` fino a 2,6 s, solo sul taglio e prima del tocco) e, passata metà clip, la
   gamba distesa **resta ferma** (azione in pausa) finché il pallone non arriva entro 1 u o c'è il tocco.
4. Passaggio perso: scivola l'avversario più vicino al **pallone**.
5. Testimoni (solo banco): `__CPM_SCIV381` porta anche radice, piede, pallone, chi l'ha chiesto, e vede la clip in pausa; `__CPM_P598`.
6. Rosso `__CPM_NO_G598`: tutto come prima.

## Cosa NON cambia
- La reazione al tiro (giro 519: il difensore più vicino scivola dove sta, al contatto) e la cronaca: non passano da `opp_tackle`.
- L'allungo dell'eroe (`allungo582`) e la scivolata dell'eroe: posizione dell'eroe e arco delle scene difensive non toccati.
- Clip, tabella GESTI, esiti, archi, punteggi. Nessun salvataggio toccato.

## Misure (dopo)
Guardiano `npm run piede-598` (scene 18, 47, 111, 158, 30, 150, 53, ok e fallito, corpi accesi), scivolate che passano dal punto toccato:

| braccio | scivolate | mediana | entro 1,0 u | intercetto: mediana (in pianta) |
|---|---|---|---|---|
| verde | 22 | **0,23 u** | 19/22 | **0,19 u** (0,15) |
| rosso `__CPM_NO_G598` | 22 | 1,22-2,25 u | 6-9/22 | 4,66-8,79 u |

Intercetto verde, una corsa: 0,19 · 0,61 · 0,40 · 0,08 · 0,17 · 0,08 · 1,50 · 0,07 u. Il centro del pallone sta a 0,22 u da terra e l'osso
del piede dentro la scarpa: sotto ~0,3 u è contatto. Resta un caso a 1,3-1,5 u (gi158 esito ok) in tutte le corse: non l'ho chiuso.
Le scivolate sono diverse da una corsa all'altra (cambia chi scivola): i numeri del rosso oscillano, il verde sta sotto le soglie.

### Dichiarati, non corretti (misura del verde, 14 scene)
- **Reazione al tiro (519)**: 0,14 · 1,07 · 1,46 · 1,62 · 4,99 · 5,14 u. Il difensore scivola dove sta mentre il pallone parte a piena
  velocità: farlo arrivare al pallone vorrebbe dire deviare il tiro, cioè cambiare l'esito. → voce nuova.
- **Allungo dell'eroe** (gi45, gi132): 0,86-1,18 u (in pianta 0,63-1,07). Il pallone passa accanto all'eroe ALTO (0,6-0,9 u da terra) e
  l'eroe guarda altrove: il piede non si allunga mai verso il pallone. È l'arco della scena difensiva, non la clip. → voce nuova.

## Controlli girati
Catena `node ci-runner.mjs giro piede-598 validate-situations scivolate-381 difesa-582 difesa-343 gesto-vocabolario` sul codice finale:
**23/23 verdi** (piede-598 381 s · validate-situations **14/14, impronta 00001505** · scivolate-381 · difesa-582 · difesa-343 ·
gesto-vocabolario · le 17 sentinelle: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico,
griglia-mobile, career-critical, battito-264, partita-vera, render-3d-023, tunnel-285, gk-dive-sync, home-298, schermate-97, web-237).
`check-src` verde, `mappa-unica` verde col verde e rosso con la mappa vecchia.

Rossi incontrati prima (dichiarati): la prima catena è stata fermata dopo due rossi di `piede-598` sul verde (intercetto 0,62-0,66 u): tre
intercetti su otto finivano la clip col pallone ancora in volo, e il testimone non vedeva una clip in pausa. Corretto con la gamba distesa
tenuta (punto 3) e col testimone che conta anche la clip in pausa; la catena è stata rifatta da capo sul codice finale.

Non girati: catena completa `notte` e mappa intera (le fa il treno).

## Foto
`docs/sviluppo/giro598/598-prima-dopo-gi111-fail.jpg` e `598-prima-dopo-gi18-ok.jpg` (anche in /mnt/project-files/giro598/), sonda
`tests/visual/foto-598.mjs`: a sinistra il rosso, a destra il verde, fotogramma col piede dell'avversario più vicino al pallone fra quelli
catturati a raffica (gi111: 3,51 → 1,16 u; gi18: 0,52 → 0,12 u). La raffica è più lenta della scena: il minimo vero della sonda è più
basso di quello della foto. Nomi in scena: solo il nome di prova «FOTO598» e i nomi inventati delle squadre.

## Voce nuova
- Voce nuova: reazione al tiro (giro 519) — il difensore che scivola sul tiro va sulla linea del tiro; se deve toccare il pallone, l'esito
  diventa una deviazione (decisione del PO).
- Voce nuova: allungo dell'eroe nelle scene difensive (gi45 «intercetta di piede», gi132) — il pallone passa alto e di lato: l'arco va
  portato al piede dell'eroe all'altezza del suo allungo.
