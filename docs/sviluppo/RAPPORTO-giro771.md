# Giro 771 (PO-1022) — braccio rosso di tocco-670 stabile

## Causa (misurata)
Senza la riparazione 670 il «tocco» scattava alla prima vicinanza di QUALSIASI osso del difensore (soglia 0,3 u). In tackle-3 un piede è in volo e l'altro a terra: se arrivava per primo il piede d'appoggio (0,16-0,38 u) il difetto non si vedeva. Rosso a vuoto: 1 pagina su 3 (prima misura su main), poi 0/3 in tre giri di fila con un primo tentativo di gancio.

## Correzione (solo collaudo, sotto `?cpmtest=1`)
- src/12: gancio `__CPM_T771`, attivo solo con `__CPM_NO_G670`: alla prima vicinanza la clip tackle-3 salta una volta al 22% (in pieno volo) e da lì tocca solo un osso alzato (> 0,5 u). Stesso schema del `__CPM_T1017` del giro 757.
- tocco-670.mjs: il braccio rosso passa il gancio; `CPM_NO_T771=1` lo toglie.
- Soglie invariate (rosso: ≥2 pagine su 3 con tocco oltre 0,6 s o piede sopra 0,4 u).

## Misure
- Rosso con gancio, 2 giri: 3/3 pagine in difetto (piede 0,50-0,78 u) ogni volta.
- Verde (nessun gancio): 3/3 pagine ok (piede 0,12-0,28 u, tocco ≤ 0,43 s).
- Limite dichiarato: col gancio il rosso mostra il difetto nella condizione scelta (gamba alzata), non ne misura la frequenza naturale.
- Non girati qui: sentinelle e catena `giro`: al trenino su GitHub Actions. Nessun GAME_VERSION, nessun docs/governo, solo 2 giri rosso (campione piccolo: serve il trenino).
