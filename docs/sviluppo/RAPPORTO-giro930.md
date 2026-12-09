# Rapporto giro 930 — PO-1109 «nel gavettone il getto cade dietro la testa con l'inquadratura del gioco»

Ramo `sviluppo/giro930-getto-inquadratura`, base `sviluppo/giro895-secchio-getto` (54490e5). GAME_VERSION e docs/governo non toccati. Codice solo in src/16 (festa dello spogliatoio, dentro `_g887()`/`_g895()`).

## Cosa c'era (misurato dalla camera DISEGNATA)
Nella festa la camera che va a schermo e' una sola (`cam`, passata a `renderer.render` subito dopo `gocce893`): non c'e' la regia del giro 241 ne' l'arbitro d'inerzia della partita, quindi «camera disegnata» qui vuol dire quella. Sonda `misura-930.mjs` (GLB acceso, 412x915, tempi di scena fermi, proiezione con la camera del disegno).

La causa non era (solo) la camera, era la mira del getto:
- le gocce erano mirate all'osso `head` (`hy+0,06`), che sta alla **base** del cranio (la cima, capelli compresi, e' a `hy+0,23`, misurata sui vertici deformati);
- l'urto «sulla testa» era una sfera di **0,2 m** di raggio attorno a `hy+0,05`: le gocce, che arrivano da dietro e dall'alto (chi porta il secchio sta dietro il marcatore), la toccavano 10-15 cm **dietro la nuca** e venivano spinte via nella direzione da cui arrivavano, cioe' all'indietro;
- dalla camera del gioco: delle gocce vicine alla testa 20 su 22 erano dietro il cranio in profondita' (a 3,3 s), quelle gia' «sulla testa» davanti al cranio 4-13% (rosso del guardiano), spostate sullo schermo di 1-2 raggi della testa a destra. Risultato a schermo: una colonna d'acqua che scende dietro la spalla del marcatore, sulla testa niente (foto, riga «PRIMA»).

## Cosa vedi adesso
- Il getto arriva sulla **cima del cranio** e da li' si apre tutto intorno, un po' in su e di piu' dalla parte verso cui la testa e' china: l'acqua scivola dalla testa sul viso e sulle spalle, davanti alla camera.
- La camera del momento 1 (il gavettone) sta sulla **stessa linea** del giro 887 ma **0,7 m piu' in alto** e guarda in giu': la bocca del secchio sale sopra la testa nel quadro (1,5-2,1 raggi della testa sopra il centro del cranio contro 0,6-1,2 prima, sul marcatore «tu»).

Foto dall'inquadratura vera (lo schermo, `page.screenshot`), tu e compagno a 3,35 · 3,55 · 3,8 s: `docs/sviluppo/giro930/930-getto-prima-dopo.jpg`; da vicino a 3,55 s: `docs/sviluppo/giro930/930-getto-vicino-prima-dopo.jpg`.

## Come e' fatto (src/16)
- `CR930={c:0.11,r:0.13,top:0.22}`: il cranio rispetto all'osso head, **lungo l'asse collo→testa** (la testa si incassa e si gira: il cranio non sta sopra l'osso). Centro e asse si calcolano una volta per fotogramma nel ciclo delle gocce (`A.c930*`, `A.u930*`), senza allocazioni.
- Nascita del getto (ramo 895): apice `hy+0,32`, arrivo alla cima vera del cranio.
- Urto: sfera del cranio vero (raggio 0,13); dopo l'urto direzione = caso intorno + 0,6 × verso dove la testa e' china + 0,15 × da dove arriva; velocita' 0,5-0,9 m/s e 0,2-0,8 m/s in su (uno spruzzo fuori dalla sagoma: dentro il corpo le gocce non si vedono, l'ho provato con una colata piu' lenta e spariva).
- Camera: `CAM930={p:[0.85,2.4,1.3],g:[0.15,-0.05,-1.35]}` (g.y sopra la testa del marcatore). Solo banco: `window.__CPM_CAM930` per ritararla. La vista di tre quarti di lato (provata, `p:[1.75,1.85,0.55]`) e' scartata: un ballerino dell'anello (1,4 · −0,25) copre la coppia in primo piano.
- Testimone (solo banco, tutti e due i bracci) `G.gav.cam930` in `gocce893`, dopo la camera e prima del disegno; `G.c930` conta gli urti e quanti arrivano dall'alto.
- Rosso `window.__CPM_NO_G930` = getto, urto e camera del giro 895.

## Guardiano `npm run gavettone-930` (riga src/16 della MAPPA, prima di gavettone-895)
Tempo di scena a passi di 0,05 s (un fotogramma per passo): a tempo libero il banco fa ~4 fps e la finestra del versamento aveva 3-5 fotogrammi con l'acqua al rallentatore (la fisica delle gocce avanza al massimo 0,05 s per fotogramma).

| controllo | verde tu · compagno | rosso tu · compagno |
|---|---|---|
| CIMA (urti sopra il centro del cranio ≥ 0,6) | 0,90 · 0,89 | nessun urto sul cranio vero · idem |
| DAVANTI (colata oltre 0,18 m davanti al cranio ≥ 0,19) | 0,249 · 0,251 | 0,046 · 0,137 |
| NASCOSTE (gocce in arrivo coperte dalla testa ≤ 0,15) | 0 · 0 | 0,118 · 0 |
| BOCCA (solo stampata) | 0,88 · 1,47 | 0,63 · 1,22 |

Esito: `PASS (verde VERDE su NASCOSTE/DAVANTI/CIMA · rosso ROSSO su almeno due)`.

Detto chiaro: DAVANTI ha margine piccolo (0,25 contro soglia 0,19; il rosso arriva a 0,137). NASCOSTE non separa sul compagno e BOCCA non separa sul compagno (il rosso sta a 1,22): BOCCA la stampo e non la giudico. Il controllo che separa netto e' CIMA.

## Catena (solo src/16, festa)
check-src identico al ricomposto · mappa-unica verde · test:logic 51/0 · **gavettone-930 PASS** · **gavettone-887 PASS** · **gavettone-895 PASS** · **gocce-893 PASS** · **camera-241**: braccio verde 22/22 in locale; il braccio rosso e' stato tagliato dal tetto di 10 minuti (camera-241 misura la partita, src/12, che qui non tocco).

**Non girati qui (al trenino su GitHub Actions)**: festa-882, spogliatoio-854/879, pelle-240, catena completa. Su questi non posso confermare l'esito finche' la corsa non torna.

## Scelte prudenti
1. Ho toccato la mira e l'urto delle gocce e la sola camera del momento 1; posa di chi porta il secchio e tempi del giro 895 invariati (gavettone-895 verde).
2. La camera resta davanti (stessa linea del 887), solo piu' alta: la vista di lato era piu' leggibile sul getto ma copriva la coppia con un ballerino; spostare i ballerini era fuori ambito.

## Cosa resta aperto
- Non provato su telefono vero.
- Il secchio capovolto sta quasi appoggiato sulla testa: fra bocca e cranio non c'e' una colonna d'acqua visibile, l'acqua si vede dall'urto in giu'. Per vedere un getto che cade da piu' in alto andrebbe alzata la presa del 895 (tarata sulle distanze testa-secchio): non l'ho toccata.
- Le gocce non urtano il corpo: quelle che cadono dentro la sagoma non si vedono (per questo lo spruzzo va fuori).
- Voce nuova: «Gavettone: il secchio versa da piu' in alto (colonna d'acqua visibile fra bocca e testa), presa del giro 895 da ritarare».
- Voce nuova: «gavettone-930 DAVANTI con margine piccolo (0,25 contro 0,19): se si fa instabile, misurarlo sull'intera colata e non sulla finestra 0,1-1,0 s».
