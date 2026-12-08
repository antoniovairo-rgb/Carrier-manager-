# Giro 746 — PO-991: la punizione fuori non passa più dalla finta respinta

Ramo `sviluppo/giro746-finta-respinta`, creato da `sviluppo/giro738-rigore-rosso-393` (b5606b2). GAME_VERSION e docs/governo non toccati.

## La domanda (dal giro 738)
Sul rigore fuori senza la 393 la respinta 7.514 spinge il pallone di lato come se il portiere l'avesse toccato. Il giro 738 non poteva
confermare che un caso del gioco vero ci passasse ancora: il candidato era la **punizione diretta fuori**, che il commento del giro 367
lasciava «com'era» (bersaglio dentro i pali).

## Misura (misura-367, punizioni gi13 «a giro» · gi78 «curva a rientrare» · gi81 «botta sopra la barriera», esito forzato «wide», corpi accesi, un browser per tiro, 3 corse per scena)
**Sì, ci passa, in 9 corse su 9.** Il bersaglio della punizione diretta era `_rz*7` scalato per q, cioè |z| 0,25-2,66 (dentro i pali, 3,66);
l'arco si chiudeva a x 41,8-44,3, davanti alla porta, e il post-arco era la respinta 7.514 (riflessione + spazzata della mano di un portiere
che non ha toccato niente). Dall'arrivo in poi il pallone si allontanava dal bersaglio di **1,48-4,45 m**; su gi81 è partito verso +0,6 ed è
finito a -3,8, cioè ha attraversato lo specchio di lato. Poi la scivolata 7.533 lo portava appena oltre il palo: 0,07-0,81 m.

## Cosa cambia
- **src/12 (gioco):** nella punizione diretta (non le tre consegne: cross alto, cross basso, corta) con esito «wide»/«out» il bersaglio va
  oltre il palo dal suo lato, 0,6-1,2 m (q alta = più vicino), e l'arco arriva sulla linea (x ≥ 48). È la stessa regola del rigore (giro
  393). Con |z| ≥ 4,1 il post-arco prende il ramo del giro 367: nessuna spinta, il pallone finisce sul punto deciso. Rosso `__CPM_NO_G746`.
  CARRIER-MANAGER-AV.html ricomposto, `check-src` identico.
- **misura-367:** `CPM_NO746=1` arma il rosso.
- **Guardiano nuovo `npm run punizione-746`** (riga src/12 della MAPPA): le tre punizioni, 2 volte per braccio. Verde: esito invariato,
  fuori ad almeno 0,5 m dal palo, spinta ≤ 0,35 m, scarto ≤ 1,5 m. Rosso: almeno 4 su 6 spinte oltre 0,35 m.

## Cosa NON cambia
Respinta 7.514 sulla parata, ramo 367 dei tiri e delle teste, rigore (393), consegne su punizione, soglie di altri guardiani.

## Esiti
| Controllo | Esito |
|---|---|
| misura-367 sulle 3 punizioni, prima | 9/9 spinte (1,48-4,45 m), uscita 0,07-0,81 m dal palo |
| misura-367 sulle 3 punizioni, dopo | 9/9 spinta 0,00, uscita 0,79-0,87 m dal palo, mai in porta |
| `punizione-746` | ✓ verde 6/6 (spinta 0, 0,79-0,87 m) · ✓ rosso 6/6 spinte (1,29-3,61 m) |
| `mappa-unica` | ✓ |
| catena del giro (`ci-runner giro punizione-746 tiri-367` + 17 sentinelle) | ✓ 19/19 verdi; **tiri-367 instabile**: rosso alla prima prova, verde alla seconda |
| tiri-367, primo rosso | braccio verde: gi62 «di prima» naturale arriva sul fondo a 0,41 m dal bersaglio (tetto 0,35). È un tiro, il ramo che ho toccato è solo la punizione; nella stessa corsa gi13 punizione naturale: 0,87 m dal palo, 0,00 dal bersaglio |

## Resta aperto
- Su gi78 («curva a rientrare») in una corsa su sei l'arco si chiude a x 46,1 con z -3,0 (davanti al palo, dentro la luce) e il pallone
  raggiunge il punto deciso (-4,45) negli ultimi 2,5 u verso il fondo: la stessa chiusura «sul punto deciso» dei tiri del giro 367. A occhio
  non posso confermare se si nota.
- Nessun esito «over» per le conclusioni nel codice (cercato in src/): la sola via della punizione fuori e' «wide»/«out», coperta.
- Voce nuova: `tiri-367` verde, gi62 «di prima» naturale a 0,41 m dal bersaglio dell'arco contro il tetto 0,35 (una corsa su due nella catena del giro 746). Ramo dei tiri, non toccato qui: da misurare.
