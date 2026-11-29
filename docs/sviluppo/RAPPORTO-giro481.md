# Rapporto giro 481 — idee 3D per il ritiro precampionato (PO-708)

Giro di **idee e bozze**, non di rilascio. Base: `main` 7.999.220. Ramo: `sviluppo/giro481-ritiro-idee`.
`GAME_VERSION` e `docs/governo` non toccati.

Voce del PO (29/11): «idee per la fase ritiro, è carino ma inserire qualche cosa anche in 3D. Fable dammi qualche idea».

Ogni affermazione qui sotto dice da dove viene: **letto nel codice** (file e funzione), **misurato** (sonda `tests/visual/misura-481.mjs`)
oppure **stima** (dichiarata come tale).

---

## 1. Com'è oggi il ritiro

### Dove compare
- Solo da professionista, dalla stagione 2 in poi, se non sei infortunato e il ritiro di quella stagione non è già fatto
  (`openingPending()`, `src/18-career-app.jsx`: `isPro&&sn>=2&&!p.campDone&&!p.injured`). Da svincolato non c'è.
- È il primo passo del **wizard di apertura stagione** (giro 7.491): tasto «Avvia Stagione» → «Passo 1 — Ritiro pre-campionato» con due tasti:
  «🚌 Parti per il ritiro» e «Salta il racconto».

### Cosa succede
Tutto è deciso da tre funzioni pure e seedate su club + stagione (`src/10-folla-stadi-ritiro.jsx`):
- `ritiroPlan`: località (14 inventate), albergo, centro sportivo, sponsor dei teloni, durata 10-17 giorni, 4 eventi di vita del ritiro,
  nuovi acquisti, e la **preparazione scelta dallo staff** fra cinque (atletica, tattica, tecnica, equilibrata, rigenerante).
- `ritiroHierarchyVerdict`: il responso del mister sulle gerarchie (5 fasce, da «punto fermo» a «panchina»).
- `ritiroFriendlies`: fino a 3 amichevoli **simulate** (squadra del posto, pari categoria, club internazionale) con impiego e voto.

Il racconto è una serie di **schede di solo testo** su sfondo blu (`_ritOverlay`, `src/18`). Nella carriera di prova sono **8 battute** (misurato):
destinazione → decisione dello staff → vita del ritiro → gerarchie → 3 amichevoli → «La tua risposta».
Si avanza con «Avanti →»; «Vai al finale» salta all'ultima.

### L'unica scelta del giocatore
L'ultima scheda, tre atteggiamenti (`RITIRO_BEHAVIORS`): «Testa bassa» (forma +2, fatica +4, fiducia +2), «Aiuta i nuovi» (chimica +4, morale +3),
«Cura ogni dettaglio» (fiducia +3, morale +1). Con «Salta il racconto» il ritiro si fa lo stesso ma senza questa scelta.

### Effetti (letti in `doRitiro2`)
Somma di: preparazione dello staff + responso del mister + atteggiamento + esiti delle amichevoli + 3 di morale fisso.
Tocca **forma, fatica, fiducia del mister, morale, chimica di squadra**; scrive `campDone`, una pagina di diario e le righe di registro.
**Non tocca le 8 statistiche** né `matchHistory` (le amichevoli non contano come presenze).

Misurato sulla carriera di prova (attaccante, stagione 6, scelta «Testa bassa»):
forma 75→81 · morale 70→75 · fatica 5→23 · fiducia 80→87 · chimica 60→62.

### Durata
8 tocchi per leggere tutto; 2 tocchi con «Vai al finale»; 1 tocco con «Salta il racconto». Il tempo reale dipende da quanto si legge: non l'ho misurato.

### Foto di oggi (telefono 390×844, densità 2)
| | |
|---|---|
| Home di apertura | `docs/collaudo-po/481-oggi-1-home.png` |
| Wizard, passo ritiro | `docs/collaudo-po/481-oggi-2-wizard.png` |
| Le 8 battute | `docs/collaudo-po/481-oggi-3-battuta1.png` … `481-oggi-10-battuta8.png` |
| Dopo la scelta | `docs/collaudo-po/481-oggi-11-dopo.png` |

![wizard](../collaudo-po/481-oggi-2-wizard.png)
![battuta 1](../collaudo-po/481-oggi-3-battuta1.png)

Osservazione: in ogni scheda **metà schermo sopra il testo è vuota**. È lo spazio naturale per una finestra 3D, senza allungare nulla.

### Nel backlog
- PO-426 (14/11, in coda): «Amichevole del ritiro giocabile in breve (un tempo, 3-4 azioni), facoltativa». L'idea 3 qui sotto è quella voce.

---

## 2. Le idee (8)

Tutte usano una scena nuova e leggera, il **campo del ritiro**: prato con strisce e linee, una porta, teloni con lo sponsor del ritiro
(nomi già inventati nel gioco: `RITIRO_SPONSOR`), alberi, colline o montagne secondo la località, l'albergo. Niente stadio, niente folla.
Questa scena esiste già nella bozza (`RitiroStage481`, `src/16`), quindi le idee 1, 2, 4, 5, 7 e 8 partono da lì.

**Asset.** Corpi e clip sono quelli già nel gioco: corpo CGTrader `cgtrader-review-lod1-kit-adapter.glb` (7,3 MB, lo stesso file della serata di
presentazione, quindi stessa cache) con le sue 33 clip; clip `mx-*` (`cgtrader-clip-mixamo.glb` 3,0 MB, `cgtrader-clip-po.glb` 0,65 MB);
clip Rohr (`cgtrader-clip-rohr.glb` 1,9 MB). Licenze: quelle già registrate in `docs/governo/CREDITI-fonti.md` e nella decisione del 27/09
(`docs/governo/DECISIONI.md`, riga 1329). **Nessuna idea chiede asset nuovi da comprare o scaricare**: tutto il resto è geometria procedurale.

**Peso sul telefono.** Non misurato su un telefono vero. Dato certo: la scena ha da 7 a 12 corpi e nessuna folla, contro i 9 corpi + stadio +
13.000 sagome della serata di presentazione; quindi è più leggera di una scena che il gioco fa già girare. Il numero di fotogrammi al secondo
resta da misurare sul dispositivo.

**Giri di lavoro: sono stime mie**, non misure. Un «giro» = un giro come questo, con guardiano e rosso.

| # | Idea | Cosa vede e fa il giocatore | Effetto sul gioco (proposta) | Asset riusati · nuovi | Tempo aggiunto · si salta? | Giri (stima) | Rischio |
|---|---|---|---|---|---|---|---|
| 1 | **Seduta di tiri in porta** *(bozza fatta)* | L'eroe davanti alla porta del campo di ritiro, portiere tra i pali. Sceglie fra 3 tiri (incrocio basso, potenza, a giro): rincorsa, tiro, tuffo, esito. | +1 forma oppure +1 fiducia se segna; niente se sbaglia. L'esito dipende da tecnica / tiro / dribbling. | Corpo lod1 + clip `penalty`, `gk-ready`, `gk-dive`, `idle`. Nuovi: nessuno. | ~10-15 s (1 tocco + 3 s di scena). «Avanti» la salta subito. | 2 | Medio: regia (portiere coperto dall'eroe), tuffo da tarare per esito. |
| 2 | **Foto di squadra** *(bozza fatta)* | Due file davanti al telone (dietro in piedi, davanti seduti sulla panca, l'eroe al centro col pallone, il mister di lato). «📸 Scatta»: lampo, e la foto resta come cartolina con località e stagione. | Nessun numero: un ricordo. Proposta: la cartolina nel diario (solo testo nel salvataggio, l'immagine si rifà dalla scena). | Corpo lod1 + clip `idle`, `sit-to-stand` (ferma all'inizio = seduto). Nuovi: nessuno. | ~5 s (1 tocco). Si salta. | 1 | Basso. |
| 3 | **Amichevole con un mini-highlight** (è PO-426) | Una delle 3 amichevoli si gioca: una sola azione con scelta, nel motore di partita vero, sul campo di ritiro o in uno stadio piccolo. | L'esito sostituisce il voto simulato di quell'amichevole (fiducia/forma come oggi). | Tutto il motore degli highlight. Nuovi: nessun asset; va insegnato al motore un contesto «amichevole» che non scrive presenze. | 30-45 s. Facoltativa per forza. | 3-4 | Alto: tocca motore di partita e carriera (catena completa dei controlli). |
| 4 | **Test atletico col cronometro** | Scatto sui 30 metri fra i conetti, cronometro in sovrimpressione; un tocco al via (tempo di reazione). | Tempo calcolato da velocità e fisico; dato mostrato nel responso dello staff. Proposta: +1 forma se sei tra i primi. | Corpo lod1 + clip `running`, `idle`. Nuovi: nessuno. | ~8 s. Si salta. | 1-2 | Basso-medio: il tocco «a tempo» va provato su telefoni lenti. |
| 5 | **Torello (rondo)** | Cinque in cerchio, uno in mezzo. 2 scelte rapide (prima o controllo; a destra o a sinistra). | Chimica +1 se il giro riesce. | Clip `pass`, `receive`, `mx-soccer-tackle`. Nuovi: nessuno. | ~15 s. Si salta. | 2-3 | Medio-alto: 6 corpi che si passano il pallone = sincronia pallone-piede, il punto dove il gioco ha già avuto più difetti. |
| 6 | **L'arrivo in pullman** | Il pullman del club entra nel piazzale dell'albergo, la squadra scende. Solo da guardare, sulla prima scheda. | Nessuno. | Il pullman della parata (`ParataBus3D`, `src/16`) + clip `walk`. Nuovi: una versione chiusa del pullman (procedurale). | 0 s se sta dietro al testo della scheda 1. | 2 | Medio: scendere dal pullman non ha una clip; si può solo farli comparire già a terra. |
| 7 | **Palleggi e autografi coi tifosi** | Fuori dal campo, dietro la transenna, pochi tifosi che applaudono; l'eroe palleggia (3 varianti), poi firma. Lega con l'evento «Firma autografi» che il ritiro ha già. | Popolarità +1. | Clip Rohr `rohr-juggling-01/02/03`, `rohr-standing-clapping`, `rohr-standing-selfie`. Nuovi: nessuno. | ~6 s. Si salta. | 1-2 | Medio: il pallone dei palleggi va legato al piede a mano (la clip non porta il pallone). |
| 8 | **Il campo vivo dietro le schede** | Nessuna scheda in più: il campo del ritiro riempie la metà vuota di OGNI scheda (camera lenta, compagni che corricchiano, sera nelle schede serali). | Nessuno. | La scena della bozza + clip `jog`, `idle`. Nuovi: nessuno. | 0 s. | 1 | Basso; unico punto: tenere una sola tela 3D per tutto il racconto, non una per scheda. |

---

## 3. Le due che consiglio, con la bozza

Consiglio la **2 (foto di squadra)** e la **1 (seduta di tiri)**: la prima costa poco e lascia un ricordo, la seconda è l'unica
piccola che fa *giocare* qualcosa. Insieme aggiungono circa 15-20 secondi, e ognuna si salta con «Avanti».

### Come si accendono
Spente di default. Si accendono solo con `window.__CPM_RITIRO481 = 1` prima di aprire il ritiro: il racconto guadagna due schede con la finestra 3D
(la seduta di tiri dopo «La vita del ritiro», la foto prima della scelta finale). **Nella bozza nessuna delle due scrive nel salvataggio**:
l'effetto è solo proposto e la scheda lo dice.

### Bozza A — la foto di squadra (di giorno e di sera, corpi accesi)
![foto giorno](../collaudo-po/481-idea-foto-day-1.png)
![foto sera](../collaudo-po/481-idea-foto-dusk-1.png)
![cartolina sera](../collaudo-po/481-idea-foto-dusk-3.png)

Altre: `481-idea-foto-day-2.png` (il lampo), `481-idea-foto-day-3.png` (cartolina di giorno), `481-idea-foto-dusk-2.png`.

**Giudizio, guardandola.** Regge come bozza, e di sera è la più bella delle due. Difetti che vedo:
- i giocatori hanno tutti la stessa pelle chiara: non ho applicato pelle e capelli dalla figurina (invariante del giro 240), solo corporatura e capelli dal seme;
- maglie a tinta unita: il motivo del club (strisce ecc.) non è applicato;
- il mister a destra è al bordo del quadro; di giorno il prato in primo piano è piatto e vuoto;
- gli alberi sono coni: si legge «bozza».

### Bozza B — la seduta di tiri (di giorno e di sera, corpi accesi)
![tiri giorno, scelta](../collaudo-po/481-idea-tiri-day-1.png)
![tiri giorno, tiro](../collaudo-po/481-idea-tiri-day-3.png)
![tiri sera, esito](../collaudo-po/481-idea-tiri-dusk-4.png)

Altre: `481-idea-tiri-day-2/4/5.png`, `481-idea-tiri-dusk-1/2/3/5.png`.

**Giudizio, guardandola.** Funziona, ma è **la più grezza**; così com'è non la rilascerei. Difetti che vedo:
- dopo la rincorsa l'eroe copre in parte il portiere: l'inquadratura va rifatta (camera più alta o di lato);
- il tuffo finisce oltre il palo: la clip `gk-dive` si sposta da sola di 3,5 m (misurato) e non si accorcia; per il gol l'ho solo fatta partire in ritardo;
- il pallone nel riquadro è piccolo e si segue male;
- i quattro compagni in attesa non entrano nel quadro; nessuna esultanza dopo il gol;
- di sera il prato in basso è troppo scuro.

Cosa ho verificato: i tre tiri e i tre esiti (gol, parata, fuori) girano senza errori di pagina e li ho guardati; il contatto piede-pallone è
tarato sulla clip (il destro colpisce a 0,68 s, misurato). Cosa **non** ho verificato: telefono vero, fotogrammi al secondo, corpi spenti
(`__CPM_GLB=false`: resta il campo senza giocatori), impostazione «riduci movimento». Il gancio di prova `__CPM_R481_FERMA` è scritto ma non l'ho usato.

---

## 4. Spento non cambia nulla

- Senza `__CPM_RITIRO481` il racconto ha le stesse 8 battute e gli stessi effetti di prima (rimisurato dopo le modifiche: 8 battute, forma 75→81 ecc.).
- `node tools/check-src.mjs`: il file ricomposto corrisponde ai frammenti.
- `node ci-runner.mjs giro home-opening` (guardiano dell'apertura di stagione + 17 sentinelle): **17 verdi su 18** (29/11, ~50 minuti).
  Le 17 sentinelle sono tutte verdi: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile,
  render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
  **Rosso: `home-opening`** («Vivi la Settimana non apre il wizard d'apertura»). **Non dipende da questo giro**: l'ho rilanciato due volte
  sulla base senza le mie modifiche (frammenti e file ricomposto messi da parte) ed è rosso uguale, 2 su 2, con lo stesso messaggio.
  In più il guardiano stampa il rosso ma esce con codice 0 sulla base (visto: «uscita base 0»): l'uscita che ho stampato è quella del filtro, non del guardiano, quindi questo dettaglio non lo posso confermare.
  Cosa ho visto: sulla home c'è una scheda «Offerta di sponsor» e il clic del guardiano non apre il wizard; la mia sonda, che clicca il
  tasto «🏁 Avvia Stagione», il wizard lo apre (foto `481-oggi-2-wizard.png`). Quindi il percorso nel gioco funziona e il difetto sembra
  del guardiano (quale elemento clicca), ma la causa esatta non l'ho misurata. `home-opening` non è in `ROSSI-DICHIARATI.json`.
  È materia del giro dei guardiani (479): non l'ho toccato.

Unica cosa che cambia anche da spento: in `CareerApp` c'è uno stato React in più (`r481`, sempre `null`) e il codice della scena sta nel file
(circa 26 KB in più su 8,2 MB). Nessun campo nuovo nel salvataggio.

## 5. File toccati
- `src/16-scene-3d-cerimonie.jsx`: in coda, `TIRI481`, `esitoTiro481`, `RitiroStage481`.
- `src/18-career-app.jsx`: stato `r481`, due schede in più nel racconto solo a bandiera accesa.
- `CARRIER-MANAGER-AV.html`: ricomposto.
- `tests/visual/misura-481.mjs`: sonda fotografica (non è un guardiano, nessuno script npm la nomina).
- `docs/collaudo-po/481-*.png`, questo rapporto.

---

## 6. Domanda al PO

Quale strada per il 3D nel ritiro?

1. **(consigliata) Foto di squadra + campo vivo dietro le schede (idee 2 e 8), poi la seduta di tiri (idea 1) in un secondo giro.**
   Stima: 2 giri + 2. Il primo rilascio non allunga quasi nulla (la foto ~5 s, saltabile) e riempie la metà vuota di ogni scheda;
   la seduta di tiri arriva solo dopo aver rifatto la regia.
2. **Solo la foto di squadra (idea 2).** Stima: 1 giro. Rischio più basso, ma il ritiro resta quasi tutto testo.
3. **Subito foto + tiri come nelle bozze (idee 1 e 2).** Stima: 3 giri. Più gioco da subito, con la parte più grezza da sistemare.
4. **L'amichevole giocabile (idea 3, PO-426) al posto di tutto.** Stima: 3-4 giri, rischio alto (motore e carriera), ~30-45 s in più.
5. **Niente per ora:** le bozze restano spente nel codice o si tolgono.

E una domanda piccola: gli effetti proposti (+1 forma/fiducia per il tiro, cartolina nel diario) vanno bene, o il 3D del ritiro deve restare
solo da guardare, senza numeri?
