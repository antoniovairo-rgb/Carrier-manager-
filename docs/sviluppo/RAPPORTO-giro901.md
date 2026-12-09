# Giro 901 · PO-1110 · il controllo SCHIENA di gavettone-887 non è più instabile

**Sintomo.** `npm run gavettone-887`: SCHIENA rosso 1 volta su 2 (visto dal giro 895).

**Causa misurata: tempo di parete, non posa che deriva.** La posa della schiena è una funzione pura del tempo di scena `s` (orologio di parete): il massimo all'indietro (−0,12 rad) sta in una finestra di ~0,6 s (s 2,58–3,17); il testimone leggeva i valori solo sui fotogrammi disegnati. Sotto carico (6 corse in parallelo, 12 aperture) il vuoto massimo fra due fotogrammi è stato **2,6–4,6 s**: in 7 aperture su 12 la finestra è stata saltata (`dietro` letto 0 contro soglia −0,08) e in una anche `avanti` (0,032 contro 0,06). Da solo, a ~7 fps, il vuoto è piccolo e il controllo passa: da qui il «a volte».
La posa non deriva: il valore letto per legge è identico in tutte le 12 aperture (−0,12 / 0,10).

**Correzione.** Il testimone (`gav887Prima`, src/16) legge la legge della schiena anche fra due fotogrammi (passo 0,01 s, solo se il vuoto supera 0,05 s). Soglie invariate (−0,08 / 0,06). Restano esposti `inclinCamp` (solo fotogrammi disegnati) e `gapMax` (vuoto massimo) per vedere la causa.

**Prove.** 12 aperture sotto carico: SCHIENA verde 12/12 (sul solo campionato sarebbe stata rossa 7/12). Corsa completa a riposo: PASS (verde VERDE · rosso ROSSO, SCHIENA rossa nel braccio rosso). check-src IDENTICO.
**Ripetizioni dichiarate:** 6 corse parallele ×2 aperture (SOLO=verde) + 1 corsa completa. Non girato: catena completa (cambia solo il testimone), restano al trenino.

Voce nuova: nei guardiani che leggono un estremo di una posa a tempo di parete, leggere la legge fra i fotogrammi (stessa trappola di 7.360/7.502).
