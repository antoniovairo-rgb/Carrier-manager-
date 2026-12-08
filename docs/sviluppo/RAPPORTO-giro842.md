# Rapporto giro 842 — PO-845 «il pallone che arriva addosso all'eroe arriva da un fianco»

Ramo `sviluppo/giro842-corpo-al-contatto`, da main 7.999.278. GAME_VERSION e docs/governo non toccati.

## Misura prima (difetto riprodotto)
Sonda del giro 650 (`misura-650.mjs`, `CPM_DUMP`) su gi132 e gi157, corpi GLB accesi, teatro acceso, pagina nuova.
Nella scena riuscita il pallone parte dal portatore (2,2 u) e arriva all'eroe fermo da +x (direzione 90°). Il corpo disegnato
(spalle + anche) dell'eroe guarda -56°: **146° dal pallone che arriva** per tutto l'avvicinamento. Il gesto (`allungo582`)
parte quando il pallone è già sui piedi (0-0,18 u): lì il blocco a 0,45 u del giro 650 prendeva la direzione da `atan2` di un
vettore quasi nullo, cioè 0°. Al contatto il corpo stava a circa 90° dal pallone arrivato da un fianco.
Nota sulla misura del giro 650: il suo «angolo palla» al contatto (25°, 85°) è calcolato col pallone a distanza 0 dalla radice,
quindi non ha significato; la grandezza giusta è l'angolo rispetto alla **direzione d'arrivo**.

## Causa
La regola del giro 650 vale solo con il gesto già partito (`actType` tackle/header); nell'attesa del pallone non c'è nessuna regola
di direzione, e quando il gesto parte il pallone è già dentro 0,45 u senza una direzione memorizzata.

## Cosa cambia (src/12, facing dei corpi GLB, rosso `window.__CPM_NO_G842`)
1. Nella scena difensiva dell'eroe (`hl_result`, `hlDef`), anche nell'attesa (`actType` nullo) con il pallone entro 4 u, il corpo si
   gira verso il pallone (stessa regola e stessa velocità del giro 650, dt·10) e la direzione resta memorizzata per la scena.
2. Se il pallone è dentro 0,45 u senza una direzione nota, nessuna direzione inventata: il corpo resta com'è.

## Cosa NON cambia
Esiti, pallone, archi, posizioni, scelta delle clip, regola del portatore del giro 650, allungo 629, carriera e salvataggi.

## Guardiano `npm run contatto-842` (riga MAPPA src/12|src/13, ~2 min)
Dai fotogrammi di `__CPM_TERGO650`: direzione d'arrivo = eroe→pallone all'ultimo fotogramma col pallone oltre 0,45 u; angolo fra il
corpo disegnato al contatto (primo fotogramma entro 0,45 u) e quella direzione.
- verde: gi132 **0-2°**, gi157 **0°** (due corse).
- rosso (`__CPM_NO_G842`): gi132 **148°**, gi157 **68-69°** (due corse).
Soglie: verde mediana ≤ 30° e nessuno oltre 60°; rosso almeno uno oltre 60°; meno di 2 contatti = non giudicato = rosso.

## Altri controlli
- `node tools/check-src.mjs`: ✅ identico byte per byte.
- `npm run mappa-unica`: ✅.
- `npm run interventi-650` (giro 650, stessa regola): ✅ verde 2 corse su 2 (mediana palla 14°, entro 45° 14/15, da tergo 0).
- Gate `validate-situations` e resto della catena completa: **NON girati** in questo giro (prove pesanti al treno su GitHub Actions).

## Foto
`docs/sviluppo/foto-giro842/842-prima-dopo-gi132-vicino.jpg` (gi132 riuscito, fermo al primo fotogramma col pallone entro 0,45 u;
sinistra rosso: eroe girato verso destra con il pallone che arriva dal suo fianco; destra verde: eroe rivolto al portatore da cui
arriva il pallone). Sonda `tests/visual/foto-842.mjs`. Le due inquadrature sono diverse (la regia varia da corsa a corsa).

## Resta aperto
- Sul banco a pochi fotogrammi al secondo il pallone a volte copre l'avvicinamento in 2-3 fotogrammi e il corpo arriva a ~20° invece
  di 0° (visto in una corsa della foto, a deviceScaleFactor 2). Sul telefono a 60 fps l'avvicinamento dura molti più fotogrammi:
  non posso confermarlo senza il collaudo tuo.
- La sonda misura-650 calcola «palla» col pallone a distanza 0: misura da rivedere (non toccata qui).
