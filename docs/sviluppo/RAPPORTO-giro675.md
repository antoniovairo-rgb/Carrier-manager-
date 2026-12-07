# Giro 675 — PO-871: nella deviazione del tiro il piede della scivolata sta sul pallone

Ramo `sviluppo/giro675-deviazione-628`, creato da `sviluppo/giro672-scene598-tempo-scena` (14a6e51e). GAME_VERSION e docs/governo non
toccati. Tocca il gioco (src/12, ricomposto con build-src) e il guardiano `deviazione-628`.

## Il compito
Il giro 672 ha misurato che nella deviazione del tiro con la scivolata circa un tocco su dieci (17 su 173) finiva col piede a 0,61-0,91 u
dal pallone, contro la soglia 0,60, anche con la sonda vecchia: il difetto e' del gioco. Trovare la causa, correggere, rimisurare, senza
toccare le soglie.

## Causa misurata
Ho aggiunto al testimone `__CPM_DEV628` (solo sonde) la distanza in pianta del piede scelto dal punto della deviazione (`dd`) e la sua quota
al tocco (`fy`). Cinque corse del braccio verde (una da sola, quattro insieme), 40 tocchi:
- **tutti** i tocchi oltre 0,55 u avevano il piede scelto ALZATO dalla scivolata: quota 0,89-1,25 u (0,57 · 0,58 · 0,70 · 0,71 u);
- in pianta quel piede stava invece sul punto: 0,11-0,24 u (mai oltre il tetto di 1,2 u del giro 628);
- il pallone al tocco sale al massimo a 0,45 u (`yc`, src/12, blocco del giro 628).

Il gioco sceglieva il piede piu' vicino **in pianta** (`_piede628`): in una fase della clip della scivolata e' quello alzato, e il pallone
rasoterra gli passava sotto. Il caso non dipende dall'attesa della sonda ne' dal carico: dipende dalla fase della clip quando il pallone arriva.

## Cosa cambia (src/12, due blocchi del giro 628, rosso `__CPM_NO_G675`)
1. `_piede628` sceglie il piede in **tre dimensioni** contro un pallone a terra (quota 0,25), sia per il pallone sia per la corsa del
   difensore: vince il piede davvero vicino al pallone, di solito quello steso.
2. Se anche il piede piu' vicino e' alzato (misurato: c'e' una fase in cui entrambi stanno a 0,9-1,2 u, o l'altro e' lontano), il pallone
   **sale fino al piede** (tetto 1,3 u invece di 0,45): un tiro che sbatte sulla gamba alzata.
3. Il testimone misura la distanza dal piede **piu' vicino, qualunque sia** (prima: dal piede scelto) e porta `fy` e `cy` (quota del
   pallone al tocco). Solo sonde: con `__CPM_DEV628` assente non cambia niente.
Coi corpi spenti (banco del gate) il blocco del giro 628 non parte: nessun effetto.

## Cosa NON cambia
Le soglie di deviazione-628 (mediana <= 0,30 · massimo <= 0,60 · angolo >= 8° · arrivo <= 0,30 · rosso628 >= 1,0), il bersaglio e l'esito
decisi dal motore, chi devia e quando, le altre sonde e i guardiani, docs/governo, GAME_VERSION.

## Il guardiano deviazione-628 (tre bracci)
- **verde** (invariato) + al tocco il pallone non passa sotto il piede scelto: `fy - cy <= 0,15` in ogni tocco.
- **rosso** (giro 628, invariato).
- **rosso675** (`__CPM_NO_G675`): almeno un tocco col pallone oltre 0,30 u sotto il piede scelto.
- **Ripetizione dichiarata** (non una soglia): la scena forzata eredita i corpi dove li ha lasciati il banco, e in circa una corsa su sette
  (5 su 40 misurate) i difensori partono 15-20 u piu' indietro (media x logica degli avversari 73-80 contro 80-98) e nessuno arriva sul
  tiro: 4 deviazioni invece di 7-8, braccio verde non giudicato. Se il verde ha meno di 5 tocchi, o il rosso675 nessun piede alzato, si
  gioca una seconda pagina con le stesse scene e si giudica su tutti i tocchi; l'uscita lo stampa. Questa instabilita' c'era anche prima
  del giro, nascosta dal rosso del piede.

## Esiti
| misura | esito |
|---|---|
| braccio verde con la correzione completa, 28 corse (quattro alla volta) | piede-pallone massimo per corsa 0,14-0,26 u, mediana 0,08-0,17 (prima: 17 tocchi su 173 oltre 0,60, fino a 0,91) |
| solo il punto 1 (piede in 3D, pallone ancora fermo a 0,45 u), 4 corse | massimi 0,16 · 0,50 · 0,54 · 0,72: restavano tocchi col piede alzato a 0,94-1,17 u, da qui il punto 2 |
| collaudo: deviazione-628 completo, **8 corse in due giri da quattro insieme** (il carico, fps 7) | **8 verdi su 8**; verde massimo 0,14-0,25 u; rosso628 0 deviazioni; rosso675 rosso in 8 su 8 (piede a 0,89-1,34 u, pallone a 0,45), una volta con la seconda pagina dichiarata |
| altre 4 corse di prova (una completa, due rosso675, un verde) | verdi |
| angolo-642, scatto-638, fallo-631, piede-598 (stessa riga della MAPPA, quattro insieme) | verdi tutti e quattro |
| `node tools/check-src.mjs` | il ricomposto coincide con src/ |
| `npm run mappa-unica` | verde |

Durata di deviazione-628: ~8-11 minuti sotto carico (prima ~5: c'e' il terzo braccio), fino a ~13 con la seconda pagina.

Non girati: validate-situations e la catena con le 17 sentinelle (il cambio vive solo coi corpi accesi; il gate gira a corpi spenti), la
mappa intera: le fa il treno. Nessun collaudo sul telefono: «il tiro che sbatte sulla gamba alzata» (pallone che sale fino a 1,3 u) non
posso confermare come si veda dal vivo.

## Cosa resta aperto
- Voce nuova: nel percorso forzato del banco, in circa una corsa su sette le posizioni logiche dei giocatori non seguono le scene forzate
  (si spostano di 1-3 u fra una scena e l'altra invece di 15-20) e i difensori restano lontani dal tiro. Non ho trovato cosa decide la
  modalita' (la fase prima del caricamento e' sempre `playing`, il cronometro e' a 0): sospetto lo stato del motore del possesso
  (finestra di scena, src/15 r. ~4578), non confermato. Tocca tutti i guardiani che usano `scene598`.
- La deviazione resta un fatto di posizione: se nessun difensore arriva sulla linea del tiro non si devia, come deciso al giro 628.
