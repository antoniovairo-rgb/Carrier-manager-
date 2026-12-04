# Rapporto giro 562 · PO-751 · il rosso B di home-colori-106 torna a vedere il difetto

Ramo: `claude/project-thread-3nc86m` (da main `afd8476`, 7.999.244). Solo `tests/visual`. GAME_VERSION non toccata.

## Causa misurata (su main)

1. **Prima di tutto il controllo non arrivava a giudicare in questa sessione.** Su main, senza il giro 555 (non ancora su main),
   `home-colori-106` cade in `Timeout 90000ms` al `page.reload` (riga 123): dopo il primo caricamento il service worker del gioco
   serve React/Three dai CDN fuori dalle rotte locali, 8 richieste `net::ERR_FAILED`, poi `Cannot destructure property 'useState'
   of 'React'`, pagina bianca. Stessa causa di PO-750.
2. **Il braccio rosso B spegneva una correzione che non è più in uso.** Dal giro 456 (PO-667) il fondo del riquadro della prossima
   partita viene da `coloriProssima456` (src/01): `TINTE.sup` per ogni club, il colore sociale diventa solo l'accento.
   `fondoClub106` (la correzione del giro 106, spenta da `__CPM_NO_G106B`) si raggiunge solo sotto `__CPM_NO_G456`.
   Misura con `CPM_ROSSO=B` su main: **fondo rgb(26,30,39), luminanza 0,013, canale 39 su tutti e otto i club**, contrasto minimo
   6,12:1 → «ROSSO NON RIUSCITO (B): cade su nessuno».

## Cosa cambia

- `home-colori-106.mjs`: il braccio B arma **`__CPM_NO_G106B` + `__CPM_NO_G456`**, cioè rimette la grafica della foto 179 (colore
  sociale pieno come fondo). Il contesto nasce con `serviceWorkers: 'block'` (il controllo ricarica la pagina; compatibile col giro
  555, che rispetta chi lo dichiara da sé).
- `ci-runner.mjs`: `home-colori-106` entra nella riga della MAPPA di src/01 e src/17-18 (accanto a `prossima-456`): i suoi rossi
  vivono lì. Prima non aveva righe né stava in `SOLO_NOTTE_329`.

## Cosa NON cambia

Nessuna soglia (abbaglio 0,070 / 148, contrasto 4,5 e 3:1, bracci A, C, D identici). Nessun file di `src/`, nessun cambio al gioco.

## Esiti

| Controllo | Esito |
|---|---|
| `npm run home-colori-106` verde | **VERDE**, 8 club a 360x800 (fondo 26,30,39 · contrasto min 6,12) |
| rosso A | cade su 8 club |
| rosso B | **cade su liv, wol, juve, mcy, napoli, krc, kaa** (tutti i 5 vivi richiesti). Es. liv: fondo 220,38,38, lum 0,167, «VS» 2,51:1. `tor` (granata #6c1f2e, lum 0,044) resta pulito, come deve |
| rosso D | cade su 8 club |
| `npm run mappa-unica` | verde col verde, rosso con la mappa vecchia |

Catena: solo uno script di controllo e una riga di mappa, nessun file di gioco → nessuna catena grafica/completa girata (non
posso confermare nulla su altri guardiani, che non ho eseguito).

## Resta aperto

- Il nome «B» del braccio ora dipende da due interruttori: se un giro futuro cambia di nuovo la sorgente del fondo, il rosso B va
  rimisurato (lo stesso tipo di cecità di questo giro).
- Il blocco generale del service worker sul banco resta compito del giro 555 (non su main al momento di questo giro).
