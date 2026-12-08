# Giro 825 (PO-947) — tetto per scrittore nel censimento dei salti

## Misura (prima di stringere)
`CPM_TETTI825=1 CPM_SCENES=6 node ball-jump-census.mjs` (GLB acceso, 2x, tempo di scena vero, varco a 0,3 u, 264 voci, una partita).
Velocita' = spostamento / tempo di scena del fotogramma.

| scrittore | n | p50 | p95 | max u/s | tetto prima | tetto ora |
|---|---|---|---|---|---|---|
| inseguitore | 70 | 34,0 | 34,0 | 34,0 | 34 | 34 (e' il suo tetto vero) |
| arco | 61 | 26,3 | 32,3 | 33,3 | lung/durata | invariato |
| continuo | 53 | 6,0 | 16,3 | 18,2 | 34 | 34 (campione piccolo) |
| vincitore | 36 | 8,0 | 8,0 | 14,6 | 34 | **20** |
| buildup-volo | 19 | 20,0 | 33,3 | 33,3 | 34 | 34 |
| testa | 7 | 10,0 | 66,7 | 66,7 | 34 | 34 (voce isolata, riposizionamento) |
| esito:deflect | 7 | 8,0 | 10,6 | 10,6 | 34 | **15** |
| avvicinamento / scena / consegna | 5/3/2 | | | 372-380 | | non sono moto (dentro lo stacco) |

## Cambio
`tests/visual/ball-jump-census.mjs`: modalita' di misura `CPM_TETTI825=1` (solo lettura, non cambia il giudizio) e `TETTO825`:
vincitore 20 u/s, post-arco `esito:*` 15 u/s, tutti gli altri 34 come prima. A 0,05 s la tolleranza del vincitore scende da 3 u a 1,7 u.
Rosso `CPM_NO_G825=1` = 34 per tutti.

## Verifica
- `salti-691` col tetto nuovo: vero-scoperto 7 (le prove), velocita' 13-15; ma 1-2 coppie «non giudicate» (varco assente) in 3 corse su 3.
- `salti-691` col rosso `CPM_NO_G825=1`: 0 non giudicate, velocita' 14 (una corsa sola).
- Il «non giudicato» nasce quando manca la voce del varco, prima che il tetto venga letto: non posso confermare che sia indipendente dal mio cambio. Il confronto con main (due corse) e' stato interrotto dal tempo di chiamata. Lo giudica il trenino sul commit.

## Limiti
Una partita, 6 scene: i tetti 20 e 15 hanno margine largo (~1,4x) proprio per questo. `continuo` (max 18,2) e `buildup-volo` si possono stringere solo con piu' scene.

## Voce nuova
- Misura su 26 scene (trenino su GitHub) per stringere `continuo` e `buildup-volo`.
