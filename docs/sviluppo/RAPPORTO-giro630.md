# Rapporto giro 630 — PO-782: pelle-240 confronta le teste cotte col ritratto

Ramo `sviluppo/giro630-pelle-ritratto`, da main 7.999.255 (fac5c7e). Decisione del PO (questionario 05/12, scelta A): il controllo
pelle-240 confronta la testa 3D col ritratto del giocatore, non più col riquadro naso-occhi della figurina.
Toccato solo il guardiano `tests/visual/pelle-240.mjs`: nessun file di gioco (src/ e CARRIER-MANAGER-AV.html identici a main),
GAME_VERSION e docs/governo non toccati.

## Il difetto c'è su main?

Sì. Notte, partita, scena di gioco, metro di prima: **Keith Carr 14,0** (resa 199,138,105 contro riquadro della figurina 237,176,143),
gli altri visi 3,0-6,4. Sullo stesso fotogramma, contro il suo ritratto sugli stessi pixel (testimone `_rif532`), lo stesso viso sta a **8,5**.
È il caso del rapporto 606: più di metà dello scarto sta nel ritratto (il riquadro cade su occhi e dorso del naso, la parte più chiara).

## Cosa cambia

- Per ogni corpo con **testa cotta** (giri 470/502/507) pelle-240 arma il testimone con `rif532` e confronta la **resa** con il **ritratto
  ridisegnato sugli stessi pixel** (come pelle-606 e teste-chiare-532). Le teste del pacchetto (non cotte: ingresso, serata, parata,
  quasi tutta la premiazione) restano col riquadro della figurina. Soglia 12, quota 75% e criteri per scena **invariati**.
- Le righe della scena dicono quante teste sono state giudicate col ritratto; con `CPM_MISURA=1` ogni corpo riporta i due metri.
- Controllo nuovo «metro 630» dentro pelle-240:
  - **verde**: in gioco e festa almeno 3 visi cotti giudicati col ritratto;
  - **rosso del metro**, sugli stessi dati (nessuna partita in più): col riquadro almeno un viso cotto fedele (≤ 12 dal ritratto) risulta
    oltre 12. È la classe di PO-780.
  - **interruttore** `CPM_NO_G630=1` (o `__CPM_NO_G630=1`): il guardiano torna al metro di prima e deve uscire rosso.

## Cosa NON cambia

Il gioco, RESA240, le soglie (12, quota 0,75, parata 602 ≤ 6), i bracci rossi 240 e 602, pelle-606, teste-chiare-532.

## Controlli

| controllo | esito |
|---|---|
| pelle-240 completo (verde + rosso 240 + rosso 602 + metro 630), notte | ✅ verde, 5 min 54 s |
| · verde | ingresso max 6,0 · gioco mediana 4,3 max 9,1 (9 cotte) · premiazione max 10,5 · festa mediana 7,6, 9/10 entro 12 · serata max 7,3 · parata mediana 2,8 |
| · rosso 240 | si vede in tutte le scene (gioco mediana 20,2, capelli sbagliati 2) |
| · metro 630 | 19 visi cotti col ritratto, mediana 5,4 (col riquadro 6,1) · rosso: Keith Carr 14,3 col riquadro, 9,1 col ritratto |
| pelle-240 con `CPM_NO_G630=1` (partita) | ❌ come atteso: «visi cotti giudicati col ritratto 0 < 3»; Keith Carr torna 14,3 |
| mappa-unica | ✅ (pelle-240 ha già il suo posto, nessuna riga nuova) |
| test:logic | ✅ 51/51 |

Non girati: catena grafica e completa (nessun file di gioco toccato), pelle-240 alle ore day/dusk, treno.

Foto: `docs/sviluppo/giro630/630-pelle-ritratto-prima-dopo.jpg` (Keith Carr, Aaron Lane, Donald Wright: riquadro della figurina,
ritratto stessa zona, resa 3D, con le distanze). Solo volti ritagliati, nessun nome di giocatore a schermo.

## Cosa resta aperto

- Festa, verde: l'eroe sta a 12,2 dal suo ritratto (resa 239,202,168, più chiara): passa per quota. Le luci della festa non sono compensate
  (giro 240); non posso confermare se sia un difetto vero o un fotogramma con fuochi.
- Non misurato alle ore day/dusk né sul telefono.
- Voce nuova: pelle-606 e pelle-240 ora usano lo stesso riferimento per le teste cotte in gioco; da valutare se pelle-606 (soglia per singolo
  viso 10) resti un guardiano separato o diventi un controllo dentro pelle-240 (risparmio ~5 min di treno).
