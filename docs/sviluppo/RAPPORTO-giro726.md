# Giro 726 (PO-968) — il tiro del compagno fuori, sul palo o murato si vede in 3D

Ramo `sviluppo/giro726-tiri-compagni`, base `sviluppo/giro710-parate-assist` (323a173: la 7.999.268 non era ancora uscita).
GAME_VERSION non toccata, docs/governo non toccati.

## 1. Causa misurata

Dopo un passaggio arrivato dell'eroe il motore (`giocaScena`) decide il tiro del compagno: gol, parato, **fuori**, **palo** o
**murato** (esiti del PO-298, giro 93). La partita scrive l'esito nel riquadro (`outcome.mate298`) e src/12 ha da allora un ramo
che lo legge (`P.hlMate298`), ma **src/15 non ha mai passato quella prop a `ThreeMatchView`** (`git log -S"hlMate298="`: nessun
commit). Quindi il 3D cadeva sempre nel ramo della parata.

Misura su partite vere (sonda nuova `misura-726.mjs`: salvataggio S12, pilota automatico con politica «assist», pagina nuova per
partita, testimone `__CPM_W710` sul fotogramma disegnato), versione di partenza:

| prova | esiti decisi dal motore | esito arrivato alla scena | cosa mostra la scena |
|---|---|---|---|
| 2 partite naturali (semi 2021, 7) | 3 parati, 4 gol, **1 fuori** | 0 su 4 | 4 parate |
| 2 partite con esiti provocati (semi 1234, 99) | **3 fuori, 2 palo, 2 murati** | 0 su 7 | 7 parate (tuffo, rimbalzo a 0,8-1,4 u dal portiere) |

Cioè: 8 tiri del compagno fuori/palo/murati decisi dal motore, **8 su 8 mostrati come una parata**, mentre il riquadro diceva
«non trova la porta». Nelle partite naturali lo spreco «fuori/palo/murato» è raro (1 su 8 assist in 2 partite), per questo la
prova usa anche gli esiti provocati (stesso schema di `misura-710`/`highlight-95`: si riscrive solo l'esito che `giocaScena`
restituisce, il resto lo fa il gioco).

Altre due cose trovate leggendo il ramo, e misurate:
- **palo**: il ramo armava `oppActType="gk_dive"` senza portiere, lato né bersaglio (la stessa nota del giro 719);
- **murato**: il pallone rimbalzava da solo a 9 u dalla rete interna, senza nessun difensore. Misurato: il compagno servito è quasi
  sempre **davanti ai difensori** (11 tiri murati su 15 senza nessun avversario fra lui e la porta entro 12 u; resta solo il portiere);
- **scelta del lato**: `_zs298` restava armato se la scena prima si chiudeva a metà volo, e la scena dopo saltava la preparazione
  (visto con i corpi accesi: 1 murato su 2 senza difensore).

## 2. Cosa cambia

- **src/15** (una prop): `hlMate298={outcome.mate298}` a `ThreeMatchView`. Rosso `__CPM_NO_G726` = prop nulla, come prima.
- **src/12**, ramo `_m298` del post-arco `assist_shot`:
  - **palo**: il tuffo è quello vero del portiere avversario (oppMesh, lato del palo colpito, bersaglio a un terzo della strada:
    battuto, come il gol del compagno 7.407), poi il pallone rimbalza dal legno come prima;
  - **murato**: il difensore avversario di movimento più vicino (entro 14 u, da dietro fino a 6 u, a parità chi sta davanti)
    **scivola sulla linea del tiro** col canale del muro (`opp_tackle` + `_slideToX/Z`, giro 41/343) e la clip `tackle` (`_mateFx`);
    il punto del muro è 2 u davanti a chi tira (o il difensore stesso se è già più avanti sulla linea), sulla retta verso il centro
    della porta; il rimbalzo aspetta il difensore arrivato (entro 1,6 u dal pallone) o la fine del volo (u 0,8). Senza nessuno
    entro 14 u resta il rimbalzo di prima;
  - il lato e la preparazione si rifanno a ogni scena (chiave `_actSitKey403`), non solo quando `_zs298` è vuoto;
  - testimone solo-sonde `__CPM_W726` (distanza pallone-difensore al rimbalzo).
- **fuori**: nessuna modifica al ramo (esce oltre il palo a |z| 6, senza tuffo); ora semplicemente viene raggiunto.

Effetto collaterale voluto: con la prop passata si accendono anche i due rami del giro 93/95 sull'uno-due (6542, 6602 di src/12),
scritti per «il compagno spreca» e mai raggiunti: nell'uno-due con spreco il pallone non torna all'eroe, il compagno riceve e tira.

## 3. Cosa NON cambia

Esito, chiave, riquadro, cronaca, voto e tabellino: decide sempre il motore, qui cambia solo la scena. Il tiro del compagno
**parato** (giro 710) e il **gol** del compagno non sono toccati. Nessun salvataggio nuovo.

## 4. Misura dopo

| prova | sprechi in scena | esito arrivato | mostrati come deciso |
|---|---|---|---|
| esiti provocati a rotazione, semi 1234 + 99 | 7 (3 fuori, 2 palo, 2 murati) | 7 su 7 | **7 su 7** (fuori 3/3 · palo 2/2 · murato 2/2) |
| solo murati provocati, 4 partite (semi 1234, 99, 2021, 7) | 15 | 15 su 15 | **15 su 15** addosso al difensore (distanza al rimbalzo 0,46-1,44 u), nessun tuffo del portiere al contatto |
| braccio rosso `__CPM_NO_G726`, stessi semi | 7 | 0 su 7 | 0 (7 parate) |

Foto prima/dopo (corpi accesi, stesse partite e stesse scene, partita vera):
`docs/sviluppo/giro726/726-palo-prima-dopo.jpg` · `726-murato-prima-dopo.jpg` · `726-fuori-prima-dopo.jpg`.
Prima: il portiere si tuffa e para. Dopo: pallone sul palo col portiere battuto · difensore in scivolata sul pallone · nessun
tuffo e pallone fuori (il riquadro dice «non trova la porta»).

## 5. Guardiano

`npm run tiri-726` (tests/visual/tiri-726.mjs, gira `misura-726` con esiti provocati a rotazione, semi 1234 + 99, verde e rosso in
parallelo; ~8 min): verde = almeno 5 sprechi in scena e uno per esito, tutti con l'esito arrivato, mostrati come deciso ≥ 85%;
rosso (`__CPM_NO_G726`) = nessun esito arrivato e nessuno mostrato. Riga nella MAPPA (`src/12|src/13`), fra i LENTI.
Prima corsa: **verde 6/7** (un palo letto «altro»: vedi aperto), **rosso 0/7** → ✅.

## 6. Controlli

Catena del giro `node ci-runner.mjs giro tiri-726` sul build finale (base 7.999.265 del ramo 710): **18/18 verdi** — mappa-unica,
test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298,
web-237, **tiri-726** (287 s, verde + rosso), career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
`check-src` IDENTICO; `mappa-unica` verde con la riga nuova.

## Resta aperto

- In una corsa del guardiano un tiro sul palo su 2 è stato letto «altro» dalla sonda (nelle altre corse palo 2/2 e 1/1): non ho
  isolato se è la sonda (soglia |z| 2,9-3,8 al fotogramma prima del rimbalzo, a pochi fotogrammi al secondo) o la scena. Non posso
  confermarlo; il pavimento dell'85% lo tollera, un secondo caso lo farebbe diventare rosso.
- Nei murati il portiere a volte ha ancora in corso il tuffo di un gesto precedente della stessa scena (incornata/cross): al contatto
  non c'è tuffo, ma la resa sul telefono va guardata. Non posso confermarla.
- Uno-due col compagno che spreca: i rami del giro 95 ora si accendono; non li ho misurati a parte (li copre `highlight-95`, non
  girato da me).
- Non girati da me (li gira il treno): parata-710, highlight-95, assist-298, portiere-295, gk-dive-sync oltre la catena del giro.
