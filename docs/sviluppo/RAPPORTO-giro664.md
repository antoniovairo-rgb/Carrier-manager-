# Giro 664 — PO-848: dopo il fallo subito l'eroe resta a terra

Ramo `sviluppo/giro664-caduta-a-terra`, creato dalla punta di `sviluppo/giro654-caduta-ferma` (bc212ea): il giro 654 (e il 631 sotto di lui)
non è ancora su main. **Va unito dopo (o insieme a) i giri 631 e 654.** GAME_VERSION, main, docs/governo e ROSSI-DICHIARATI non toccati.

## Causa misurata (prima)
Testimone nuovo `__CPM_G664` (src/12, solo banco, scritto dal GIOCO a ogni fotogramma della caduta, tempo di scena, uguale nei due bracci):
gesto montato dell'eroe, clip, tempo della clip, pesi di tutte le azioni vive del mixer, altezza di testa e bacino sopra la radice.
Scena 150 «Dribbling provocatorio — il fallo c'è!» riuscita, corpi accesi, teatro acceso, pagina nuova per ognuna delle 4 clip della scivolata.

- L'orologio della caduta (7.999.8) dichiara le tre fasi `trip` → `fallen` → `standUp` (il testimone `__CPM_CADUTA8.seq` le elenca tutte e
  tre), ma **montata è solo la prima**: a 1,45 s il gesto dell'eroe diventa nullo, l'inciampo sfuma sulla posa ferma (`idle` 0,23 → 0,98 in
  0,7 s) e la **testa sale da 0,07 a 1,51 m**: a 2,2 s l'eroe è in piedi. `mx-fallen-idle` e `mx-standing-up` non partono mai (4 clip su 4).
- Il colpevole è la guardia «un gesto per azione» dell'eroe (7.396, chiave `_gKey396` = actType + scena + «esito»): l'inciampo spende la chiave
  e «a terra» e «rialzarsi», che hanno la stessa chiave, sono scartate come secondo e terzo gesto della stessa azione (codice 000).

## Cosa cambia (src/12, una condizione), rosso `__CPM_NO_G664`
La caduta è esentata da quella guardia quando il gesto voluto è la fase corrente dell'orologio della caduta (`_cad8`): è un'azione sola in tre
clip. Nient'altro: tempi delle fasi (1,45 / 2,45 / 4,4 s), clip, velocità nativa, posizione (giro 654) restano quelli di prima.

## Cosa NON cambia
- Quando l'eroe cade (giro 631), dove cade e quanto scivola (giro 654), esito, fischio, punizione, pallone, camera, difensore.
- La guardia 7.396 per tutti gli altri gesti dell'eroe.
- A corpi spenti (banco del gate, GLB OFF) nessuna clip: gate invariato. Nessun salvataggio toccato.

## Misure — guardiano `npm run caduta-664` (riga nella MAPPA di src/12)
| braccio | testa max fra 1,6 e 2,45 s (4 clip) | gesti montati | testa a fine rialzata (4,2-4,4 s) |
|---|---|---|---|
| verde | **0,41 · 0,41 · 0,41 · 0,41 m** | trip > fallen > standUp | 1,47 m |
| rosso `__CPM_NO_G664` | **1,52 · 1,52 · 1,52 · 1,52 m** | solo trip | 1,53 m |

Soglie: verde testa ≤ 0,6 m a terra, «a terra» e «rialzarsi» montate, testa ≥ 1,2 m a fine rialzata, 4 clip su 4; rosso testa ≥ 1,2 m a terra
su almeno 3; meno di 4 cadute oltre 2,45 s = non giudicato = rosso. Tracciato completo (verde, una corsa): testa ≤ 0,42 m da 1,45 a 3,0 s, poi
la rialzata la porta a 1,47 m a 4,1 s (bacino 0,17 → 0,93).

## Foto
`docs/sviluppo/giro664/664-prima-dopo-a-terra.jpg` (anche in /mnt/project-files/giro664/), sonda `tests/visual/foto-664.mjs`, clip
mx-soccer-tackle, scena ferma durante lo scatto, orologio della caduta 0,7 · 1,4 · 2,2 · 3,0 s. Sopra (prima) a 2,2 e 3,0 s l'eroe è in piedi
(testa 1,51-1,52 m); sotto (dopo) è a terra (0,41 e 0,36 m, a 3,0 s comincia la rialzata). Nomi in scena: nome di prova «FOTO664» e nomi
inventati. Sonda di misura `tests/visual/misura-664.mjs` (tracciato per fotogramma, `CPM_CLIP`, `CPM_FLAG`).

## Controlli girati
Catena `node ci-runner.mjs giro caduta-664 caduta-654 fallo-631 caduta-eroe validate-situations` (5 + 17 sentinelle) sul codice finale:
**22/22 verdi** — caduta-664 · caduta-654 · fallo-631 · caduta-eroe · validate-situations **14/14, impronta 00001505** · le 17 sentinelle
(mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285,
home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). `check-src` verde. Nessun rosso, nessuna
ripetizione. Le foto di collaudo grafico e `docs/governo/STABILITA.json` riscritte dalla catena sono state riportate com'erano (non committate).
Non girato: `piede-598` (rosso noto del braccio `rosso607` già sulla base, rapporto 654; il mio cambio vale solo durante la caduta).

## Cosa resta aperto
- Voce nuova: durante l'attesa del tocco (giro 631, orologio fermo a 0) l'inciampo è già montato e scorre: in alcune corse alla partenza
  dell'orologio la clip è già a 0,4 s e l'eroe è giù a 0,5 s invece che a 1,2 s; la fase «a terra» resta comunque coperta (testa bassa da
  ~1,3 s). Non toccato.
- La rialzata finisce a 4,4 s e poi la guida riprende (giro 654): se Antonio vuole l'eroe a terra più a lungo, si allunga «a terra».
- Resa sul telefono: non posso confermarla, misurata solo sul banco. Catena `notte` e mappa intera non girate (le fa il treno).
