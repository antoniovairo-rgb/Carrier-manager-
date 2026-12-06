# Rapporto giro 678 — PO-742: riallineare il guardiano `hud-voci`

Ramo `sviluppo/giro678-hud-voci`, da main `f0fd7d2` (7.999.263). Nessun file del gioco toccato: cambiano solo
`tests/visual/hud-overlap-test.mjs` e una riga della MAPPA in `tests/visual/ci-runner.mjs`.

## Causa misurata
Su main il guardiano usciva rosso (14,8 s):
`VERDE — banner assente · panchina assente` → `❌ le voci si accavallano…`.
Non era un difetto del gioco. Il guardiano cercava due elementi che in gioco fluido non esistono più:
- il banner in `[data-cpm="fmrow"]`: dal 7.661/7.669 la telecronaca in `playing` è `[data-cpm="com661"]`
  (sottopancia sempre acceso dal 7.892); `fmrow` si disegna solo sotto i rossi `__CPM_NO661`/`__CPM_NO669`;
- la panchina accanto al banner: dal 7.919 in gioco fluido la panchina non ha più un riquadro suo
  (si vede solo sotto `__CPM_NO919B`, o dentro il blocco della cronaca quando non è in sottopancia).

In più la misura del tasto Salta guardava la colonna `voci`, che in gioco fluido oggi è vuota (altezza 0):
dava 0 px² per costruzione. E il braccio rosso passava solo grazie al coro, cioè una misura su quattro.

## Cosa cambia
Il guardiano misura gli elementi di oggi sui rettangoli veri del DOM (412×915), in due scene: A gioco fluido
e S «uscito dal campo» (`__CPM_FORCE_SUBOFF`, l'unico stato col tasto Salta accanto alla cronaca).
- **M1** panchina × banner = 0 px² (ogni panchina fuori dal blocco `com661`).
- **M2** tasto Salta × voci (banner, colonna `voci` se piena, panchina) = 0 px²; in S il tasto deve esserci.
- **M3** coro leggibile: pillola con fondo proprio, corpo ≥ 14 px, coro × banner = 0 px².
- **M4** banner nella fascia bassa (cima ≥ 55% dello schermo) in A e S; nessun testo largo nella fascia
  centrale in A.
- Banner o coro non trovati = non giudicato = rosso; errori di pagina nel verde = rosso.

Bracci rossi: ognuno rimette un difetto fotografato con gli interruttori che il gioco ha già, e deve far
cadere **la sua** misura (non «una qualunque»):

| braccio | interruttori | misura che cade | numero |
|---|---|---|---|
| R1 | `__CPM_NO548` | M3 | coro 13 px, fondo trasparente |
| R2 | `__CPM_NO541` | M3 | coro × banner 4.687 px² |
| R3 | `__CPM_NO919B`+`__CPM_NO899B` | M1 | panchina × banner 8.931 px² (scena S, la foto 7.899) |
| R4 | R3 + `__CPM_NO565` | M2 | Salta × voci 9.245 px² |
| R5 | `__CPM_NO892` | M4 | banner con la cima al 44% dello schermo |

Riga nella MAPPA: `hud-voci` nella riga di `src/15-`. `npm run mappa-unica` verde.

## Esiti
- `npm run hud-voci`: **VERDE 3 su 3** (verde 4/4, rossi 5/5), ~39 s a giro.
  Verde: banner cima 0,82 (S 0,77) · panchina × banner 0/0 · Salta × voci 0 · coro 16 px fondo
  rgba(26,30,39,0,86), coro × banner 0.
- `npm run mappa-unica`: verde col verde, rosso con la mappa vecchia.
- Non ho girato catene del gioco: nessun file di `src/` né l'HTML ricomposto sono cambiati.

## Cosa NON cambia
Nessun file del gioco, nessuna soglia di altri guardiani, niente `docs/governo`, niente `GAME_VERSION`.

## Cosa resta aperto
- La parte «nessun testo largo nella fascia centrale» di M4 non ha un braccio rosso suo: R5 fa cadere M4
  sulla quota del banner. Nel gioco di oggi non ho trovato un interruttore che rimetta un testo largo non
  etichettato al centro durante il gioco fluido.
- In S la scheda «🔁 Sostituito al N' · Segui il finale dalla panchina» sta nella fascia centrale per scelta
  (7.132/7.135): il guardiano la stampa e non la giudica.
- Voce nuova: in gioco fluido la voce della panchina oggi non si vede da nessuna parte (sottopancia sempre
  acceso dal 7.892, e dal 7.919 la colonna `voci` non la mostra più in `playing`). Misurato con
  `__CPM_HUD_FORCE`: zero elementi `panchina` disegnati in A e S. Non posso confermare se è voluto: il 7.919
  dice che il mister parla «nel banner della cronaca e nel pop-up della scelta», ma il banner in
  sottopancia non la ospita (7.788). Da far decidere ad Antonio.
