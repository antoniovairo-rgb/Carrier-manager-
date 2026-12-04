# Rapporto giro 526 — PO-678 (strisce bianche fra capelli e fronte), rimisurato sulle teste nuove

Ramo `sviluppo/giro526-strisce-capelli`, creato da `main` (c97fbde, `GAME_VERSION` 7.999.228). Non toccati: `GAME_VERSION`, `main`,
`docs/governo`, `ROSSI-DICHIARATI`, `src/`, `CARRIER-MANAGER-AV.html`.

**Tutte le misure sono sul banco (rendering software, headless), corpi accesi (GLB), ora congelata (notte e giorno), salvataggio
`tests/visual/fixtures/save-190-s12-ovr93.json`. Non sono misure del telefono del PO.**

## Esito in una riga

**Sulla versione attuale (main 7.999.228, teste nuove dei giri 470/502/507 accese di default) la fascia bianca frastagliata NON si
riproduce**, ne' in partita ne' nelle cerimonie, ne' di notte ne' di giorno. Non ho cambiato il gioco. Lascio una sonda e un guardiano
che misurano l'attaccatura **sulle teste nuove**, che finora nessun controllo vedeva.

## 1. Perche' bisognava rimisurare: il guardiano del giro 414 non vedeva le teste nuove

Il difetto era stato corretto dal giro 414 (shader `_pelle225`, composizione della maschera del giro 240) e il suo guardiano
`attaccatura-414` e' verde su main (oggi: notte max 2,5 punti, giorno 1,1; rosso 15,7 / 10,7). Ma:

- la sonda `misura-414` fotografa all'ingresso in campo appena sono applicati i capelli NATIVI. Misurato oggi su main (sonda di
  appoggio): in quel momento **1 testa nuova su 22** (l'eroe); le altre 21 si cuociono dopo (sul banco ~30 s nel prepartita, ~80-95 s
  se la cottura parte all'ingresso, come gia' scritto nel giro 502);
- la sua etichetta «capelli» e' la calotta delle texture `HEAD_hair_*` nelle UV del pacchetto: sulla testa nuova la trama e' cotta per
  figurina (`_materiale470`, src/16) e lo shader della testa nuova **sovrascrive** il colore dopo la mappa (`diffuseColor.rgb =
  pow(t470,2.2)·K·resa`), quindi la composizione del 240/414 sulla testa nuova non agisce piu'. Il difetto, se ci fosse, starebbe nella
  trama cotta: un altro posto, che il 414 non guardava.

## 2. Misura (nuova sonda `tests/visual/misura-526.mjs`)

- **Prepartita**: la sonda resta nella scheda del prepartita finche' la coda delle cotture (`_CODA496`) e' vuota e il numero di ritratti
  cotti (`TESTE470.rit`) e' fermo per 6 s (misurato: 21 ritratti in 32-34 s), poi entra in campo: **22/22 teste nuove** dopo 2-3 s.
- **Scene**: ingresso in campo (22 corpi), festa e premiazione forzate dal gioco (`__CPM_FORCE_CEREMONY`, stessi corpi), serata di
  presentazione (`apriPresentazione(1)`, scena e renderer propri: 6/6 teste nuove dopo ~92 s).
- **Primi piani**: come `misura-414` (fronte, tre quarti a destra e a sinistra, camera a 1 m, piano vicino a 0,8 m, gli altri corpi e
  cio' che sta fra camera e viso nascosti).
- **Etichette**: la COPERTURA DELLA CHIOMA cotta (`cov8`, la stessa che il gioco usa per il velo del giro 496), capelli dove > 0,5.
- **Eccesso** (nuovo, locale): quota di pixel chiari (L* oltre la mediana della pelle interna + 15, come nel 414) nel CONFINE (pelle entro
  R = 3% del lato del viso dai capelli) MENO la quota nell'ANELLO subito dopo (pelle fra 2R e 4R). Motivo, misurato: con la luce di lato
  la fronte intera e' chiara (Oscar Hayes, tre quarti a destra, notte: 39,7% di chiari al confine contro 29,0% nella pelle lontana, che
  comprende guance e barba in ombra) e il confronto del 414 con tutto il viso dava **10,6 punti** a una fronte che a occhio non ha nessuna
  fascia (foto controllata). La sonda stampa anche l'eccesso «alla 414».

### Numeri (braccio verde, main)

| ora | scena | teste nuove | scatti giudicati | eccesso (locale) mediana · massimo | eccesso «alla 414» massimo |
|---|---|---|---|---|---|
| notte | ingresso | 22/22 | 60/66 (6 = teste senza capelli) | 0,0 · **2,0** | 9,9 (luce di lato, vedi sopra) |
| notte | serata | 6/6 | 18/18 | 0,0 · **3,5** | 3,8 |
| notte | festa | 5/5 | 6/15 (2 senza capelli, 7 non disegnati) | 0,0 · 0,1 | — |
| notte | premiazione | 13/13 | 12-20 su 39-45 (vedi «aperto») | 0,1-0,2 · **7,2-7,4** | — |
| giorno | ingresso | 22/22 | 60/66 | 0,0 · **2,7** | 9,4 |
| giorno | serata | 6/6 | 18/18 | 0,0 · **3,5** | 6,1 |
| giorno | festa | 5/5 | 6/15 | 0,0 · 0,0 | — |
| giorno | premiazione | 13/13 | 13/39 | 0,0 · 5,0 | — |

Connor Quinn (il caso del 412, carnagione scura): chiari al confine 0,0-2,9% contro 2,6-7,5% nell'anello, notte e giorno.
Foto: `docs/collaudo-po/526-attaccatura-notte-giorno.png` (Connor Quinn, fronte e tre quarti, notte | giorno): attaccatura netta.

L'unico scatto oltre 5 punti col metodo locale e' **Isaac Hughes nella premiazione, tre quarti a destra, notte (7,2-7,4)**: a occhio
nessuna fascia bianca, la tempia sotto la luce della premiazione e' chiara vicino all'attaccatura
(`docs/collaudo-po/526-attaccatura-cerimonie.png`, ultimo riquadro). Non e' nel guardiano (vedi sotto). Non posso confermare che sia
solo luce senza una misura a luce piatta della stessa scena: lo lascio aperto.

### Il braccio rosso (solo sonda)

Il gioco non ha piu' il difetto, quindi non c'e' un interruttore del gioco da spegnere. `window.__CPM_NO_G526` lo legge **la sonda**: sulla
trama cotta di ogni testa dipinge la fascia del 412 (texel di pelle fino a 6 texel su 512 dai capelli → pelle grezza chiara 235,214,196,
bordo frastagliato) solo durante lo scatto, poi rimette la trama. Serve a provare che la misura **vedrebbe** la fascia sulle teste nuove.
Foto `docs/collaudo-po/526-attaccatura-verde-rosso.png` (verde | rosso su due giocatori): il rosso somiglia alla foto 412-confronto-dopo-6.

## 3. Guardiano `npm run capelli-526`

`tests/visual/capelli-526.mjs` (~7 min, due pagine alla volta): ingresso + serata, notte e giorno, verde e rosso.
Soglie (dichiarate dopo aver visto i due bracci, lo dico): verde = nessuno scatto oltre **5 punti** (la soglia del 414); ingresso 22/22 e
serata con tutte le teste nuove; ogni scatto giudicato salvo le teste senza capelli. Rosso = almeno uno scatto oltre 5 punti per scena e
per ora, altrimenti misura cieca → rosso.

Esito (corsa diretta): verde ingresso max 1,5/1,4 punti, serata 3,8/3,6, zero oltre 5; rosso ingresso 30/26 scatti oltre 5 (max 48,8),
serata 12/12 (max 38,7). Riga MAPPA: `src/16-` (quella che esiste gia', accanto ad `attaccatura-414`); `npm run mappa-unica` verde.

Festa e premiazione **non** sono nel guardiano: la sonda giudica solo una parte dei corpi (vedi «aperto»), e un guardiano che non
giudica tutto cio' che dichiara sarebbe un falso verde.

## 4. Giro ufficiale

`node ci-runner.mjs giro capelli-526 pelle-240 teste-470 teste-502 volti-507 volti-difesa-520 memoria-275` (7 guardiani + 17 sentinelle,
24 passi): **24/24 verdi** su 7.999.228, nessun passo instabile. Tempi: capelli-526 442 s · pelle-240 340 s · teste-470 483 s ·
teste-502 218 s · volti-507 685 s · volti-difesa-520 230 s · memoria-275 467 s. Prima di questo: `attaccatura-414` da solo, verde
(notte max 2,5 / giorno 1,1 punti; rosso 15,7 / 10,7).

## Cosa cambia / cosa NON cambia

- Cambia: `tests/visual/misura-526.mjs` (sonda), `tests/visual/capelli-526.mjs` (guardiano), `tests/visual/package.json` (script
  `capelli-526`, `misura-526`), `tests/visual/ci-runner.mjs` (`capelli-526` nella riga MAPPA `src/16-`), tre foto
  `docs/collaudo-po/526-*.png` (primi piani senza nomi ne' figurine), questo rapporto.
- NON cambia: il gioco (`src/`, HTML ricomposto, asset), `GAME_VERSION`, `docs/governo`, le soglie degli altri guardiani,
  `attaccatura-414` (resta: copre la testa del pacchetto, quella che il gioco usa finche' la testa nuova non e' cotta e con la ritirata
  delle teste nuove).
- Parte (b) della voce (traversa bianca nelle foto della prova barba): strumento vecchio, non si e' riprodotta nelle sonde di oggi
  (nessun primo piano con pali davanti: le sonde 414/526 nascondono i pali `depthTest:false`). Non ho guardato oltre.

## Cosa resta aperto

1. **Isaac Hughes, premiazione, notte, tre quarti a destra: 7,2-7,4 punti** col metodo locale. A occhio niente fascia; non confermato con
   una misura a luce piatta.
2. **Festa e premiazione: la sonda non disegna alcuni corpi** nel primo piano (fotogramma tutto nero, nessun pixel del corpo nemmeno nel
   passaggio delle etichette, anche togliendo ritaglio, scissor e bersaglio di disegno). Causa non indagata: e' della sonda, non del gioco
   (in quelle scene la camera del gioco non li inquadra da vicino), ma vuol dire che li' la copertura e' parziale: 6/15 e 12-20/39-45.
3. Le misure sono del banco. Sul telefono del PO non posso confermarle: la verifica a occhio resta al collaudo.
4. Proposta per la madre/PO: PO-678 (a) si puo' chiudere come «non riprodotto sulle teste nuove; guardiano capelli-526».
