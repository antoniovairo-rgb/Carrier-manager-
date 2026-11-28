# RAPPORTO giro 470 — la testa definitiva: testa ripulita + volto dalla figurina (PO-700)

Giro del 28/11/2026. Base: `sviluppo/giro467-teste-fable` (main 7.999.220). Ramo: `sviluppo/giro470-teste-definitive`.
Il gioco **non cambia**: tutto sta dietro `window.__CPM_TESTE470`, spento di default. `GAME_VERSION` e `docs/governo` non toccati.
Gli originali CGTrader sono intatti; i file nuovi sono **derivati** in `assets/teste470/` (registro: `assets/teste470/LICENZE.md`).

**In una riga.** È un **passo intermedio pulito, non la consegna finale**: la testa ripulita c'è sui tre livelli, il volto della figurina
c'è di fronte e i lati non hanno più riquadri, cuciture né gradini (misurato dal guardiano, verde + rosso). Restano **cinque difetti che
si vedono** (§5): per la tua regola non va acceso finché non li chiudo. Le foto sono in `docs/collaudo-po/470-*.png`.

---

## 1. Cosa c'è di nuovo, e come è costruito

### 1.1 La testa ripulita (file derivati, strumento offline riproducibile)

`python3 tools/teste-470.py` (numpy, scipy, Pillow; 15 secondi; `--controlla` confronta coi file su disco: 0 differenze). Per lod0, lod1, lod2:

| Richiesta | Come | Misura |
|---|---|---|
| Via il volume dei capelli scolpito | i vertici del cuoio capelluto prendono il raggio di un cranio liscio: inviluppo basso del raggio, bordo senza bersaglio (la fronte continua liscia verso l'interno), lisciatura sulla maglia. Il campo si calcola sul lod0 e si riusa sugli altri | spostamento massimo 14,4-15,5 mm; cima da 1,7578 a 1,7523 |
| Via i capelli dipinti | `tools/teste-470-pelle.py` → `pelle.webp` (1024², 70 KB): zona dei capelli e pelo del petto ricostruiti a pelle, via barba di fondo, sopracciglia e **luce di studio**; resta la grana e il disegno dell'orecchio | 13,2 % della trama era capelli dipinti |
| Niente cucitura su naso e fronte | (a) normali saldate sui vertici doppi; (b) trama accordata sulla mezzeria; (c) **lod1 e lod2 avevano i due mezzi volti con bordi non coincidenti** (fessure fino a 3,9 e 4,4 mm, e in main il lod2 ha due metà con ombre diverse): chiusura «a cerniera» stagna, con vertici nuovi dove serve | scarto di luce sulla mezzeria della trama: da 3,1 % a 1,3 % (mediana); cuciti 166 / 122 / 82 vertici |
| UV | **reimpaginate**: nel pacchetto la testa occupa circa un ottavo della trama. Le due mezze teste si staccano dal collo, si ruotano e riempiono i tre quarti alti; una «lente» dà più texel al volto (pendenza 1,7 al centro, 0,5 alla nuca). La forma delle isole non cambia | il volto ha circa il doppio dei texel per lato |
| Pesi delle ossa fino alla nuca | **misurati, erano già lisci** (peso dell'osso `head` sulla nuca: 0,06 → 0,15 → 0,29 → 0,53 → 0,75 → 0,89 → 1 fra quota 1,50 e 1,66). I gradini dei giri 432-461 venivano dai gusci legati a un osso solo, non dalla maglia. Qui la chioma **è** la maglia (stessi vertici, stessi pesi): gradini impossibili per costruzione. I pesi sono solo ripuliti (sotto l'1 % via) e normalizzati | — |
| Bocca accigliata | lisciatura locale di bocca e arcata (giri proporzionati al livello) | attenuata, **non sparita** (§5) |

Tre fatti scoperti misurando, che correggono ipotesi dei giri prima:
- l'**orecchio** di questa testa sta fra quota 1,588 e 1,650, non fino a 1,676: la linea dei capelli attorno all'orecchio va disegnata lì;
- le «varianti» di capelli del pacchetto sono un **taglio sfumato alto**: la sua zona dei capelli non vale per gli altri tagli. La zona
  ora è una **linea anatomica** (basetta, giro sopra l'orecchio, nuca), scritta una volta in `tools/teste-470.py` e letta dal gioco;
- nei ritratti la calotta è **più bassa** di quella della testa 3D rispetto a occhi-bocca (ritratto 12: 1,35 contro 1,58). Sopra le
  sopracciglia il ritratto si distende fino alla cima del cranio; sotto resta com'è.

### 1.2 Il volto dalla figurina, sopra la testa ripulita

Una volta per giocatore, al caricamento, si **cuoce una trama 512²** e si costruisce la geometria della chioma. Poi la testa costa come
quella di prima: una lettura di trama per pixel (il prototipo 467 ne faceva 7).

- **Davanti**: il ritratto proiettato, allineato su occhi e bocca. Vale dove la superficie guarda la camera del ritratto (peso sulla
  normale) e dove il ritratto è davvero testa. Nessuna soglia a riquadro. La **luce di studio** del ritratto (spesso da un lato: nel
  ritratto 12 una guancia a 235, l'altra a 160) si toglie per metà, solo sulla pelle.
- **Lati, nuca, collo — la costruzione vera** (non pixel prolungati):
  1. la pelle è quella **fotografata di profilo** del pacchetto, ripulita (orecchio, collo, guancia), nella carnagione del giocatore;
  2. la **barba segue la mandibola**: *se* la mandibola ha barba lo dice il catalogo delle figurine («barba corta», «barba piena»);
     *quanta, fin dove e di che colore* lo dice il ritratto sul suo bordo utile, quota per quota; da lì corre fino alla basetta fra due
     linee anatomiche. Ho provato a leggere anche il «se» dal ritratto: una barba bionda corta e l'ombra sotto la mandibola di un rasato
     danno lo stesso numero (0,15 contro 0,40), quindi **non è affidabile** e l'ho tolto;
  3. i **capelli** di lati e nuca stanno sopra la linea anatomica; la **sommità** che il ritratto non vede ripete, colonna per colonna,
     ciò che il ritratto mostra sulla linea di cima (chi è calvo in mezzo lo resta, coi capelli a ferro di cavallo);
  4. l'**orecchio** si riconosce dalla geometria (ciò che sporge oltre 4,5 mm dal fianco, pezzo connesso), deciso sul lod0 e riportato
     sugli altri livelli: così le orecchie dei livelli bassi non escono più scure.
- **Capelli con volume = geometria di questo cranio**: i vertici del cuoio capelluto si spostano in fuori fino alla **sagoma della
  figurina**, entro i limiti della classe (rasati 0 · stempiati 1,5-7 mm · corti 4-13 · mossi 5-16 · ricci corti 8-24 · ricci medi 12-36 ·
  afro 14-45 · raccolti 2,5-8), col rilievo delle ciocche per ricci e afro. Nessun guscio, nessuna griglia, **zero triangoli in più**.
  I raccolti hanno il nodo dietro (320 triangoli, geometria nostra).
  **Lo dico chiaro**: è la superficie del cranio spostata, non una seconda maglia di capelli sopra il cranio. L'ho scelta perché non può
  avere fessure, gradini né compenetrazioni. Se per «geometria vera sopra il cranio» intendi una maglia separata, è la domanda 2 (§7).

### 1.3 Giocatori e mister

- **Giocatori**: agganciati in partita (`_pelleFig240`, `src/12`) e nelle cerimonie (`figurina240` e serata, `src/16`).
- **Mister**: sul banco funziona con le figurine dello staff (773, 273: foto). **In partita su questo ramo no**: il corpo del mister con
  la sua figurina vive nel ramo `giro465-mister-figurina`, che non è su main. Lì il mister porta la figurina in `_fig240` e passa da
  `_pelleFig240`, cioè dallo stesso aggancio: unendo i due rami dovrebbe vestirsi da solo. **Non l'ho provato: non posso confermarlo.**

---

## 2. Le foto, guardate una per una

Banco, `470-{giorno,notte}-<soggetto>.png`: riga alta = main, riga bassa = 470; colonne figurina · davanti · lato · tre quarti · dietro.
Anche `-lod2` (stempiato, lunghi, barba folta) e `-lod1` (ricci, grigio). Partita: `470-partita-{giorno,notte}-primi-piani.png`
(figurina · main davanti/lato/dietro · 470 davanti/lato/dietro) e i fotogrammi `470-partita-*-{main,470}.png`.

| Soggetto (figurina) | Davanti | Lato e tre quarti | Dietro | Giudizio |
|---|---|---|---|---|
| stempiato (29) | è lui | pulito, capelli a ferro di cavallo | pulito, chierica giusta | **buono** |
| lunghi raccolti (3) | è lui | pulito, nodo credibile | il nodo è un disco scuro | buono, nodo da dietro debole |
| ricci (5) | è lui, ricci veri | la chioma ha il volume giusto ma la grana sembra **a macchie**, non riccioli | idem | **difetto** (§5.3) |
| rasato (9) | è lui | pulito | pulito | **buono** |
| barba folta (12) | è lui | barba continua fino alla basetta, **nessun riquadro** | grana a macchie | buono di lato; **strisce chiare** sul viso (§5.5) |
| baffi (15) | è lui | pulito | pulito | **difetto**: attaccatura davanti a chiazze (§5.2) |
| biondo (32) | è lui | la barba corta di lato finisce con una **linea dritta** | pulito | difetto lieve (§5.4) |
| grigio alle tempie (6) | è lui | barba continua ma col bordo **frastagliato** sotto l'orecchio | pulito | difetto lieve (§5.4); le tempie grigie si perdono |
| mister 1 (773) | il volto è lui | pulito | pulito | **difetto**: sopra è calvo, la figurina ha capelli grigi (§5.1) |
| mister 2 (273) | è lui | pulito | pulito | buono; di notte sembra accigliato (§5.5) |

**Riquadri, cuciture, gradini: non ne ho visti in nessuna delle 30 tavole**, né di giorno né di notte, e il guardiano li misura.
**Viso da manichino: no** — sono i volti delle figurine. In partita (ingresso in campo, 5 corpi): cinque volti diversi e riconoscibili;
in main cinque volte lo stesso uomo, e in main da dietro si vede la riga della cucitura sulla nuca, che nel 470 non c'è.
Nota sulle tavole di partita: in due righe le colonne «lato» e «dietro» sono inquadrate male (la sonda segue l'osso della testa mentre
il corpo cammina). È un limite della sonda, uguale nei due bracci.

---

## 3. Peso

| Misura | main | 470 | Nota |
|---|---|---|---|
| Triangoli della testa (lod0 / lod1 / lod2) | 9.083 / 3.178 / 1.088 | 9.084 / 3.211 / 1.122 | i triangoli in più chiudono la mezzeria |
| Triangoli in scena, ingresso in campo, notte | 301.521 | 303.888 | +0,8 % (cuciture + nodi dei raccolti) |
| Chiamate di disegno | 765-769 | 768-774 | oscillano con l'istante nei due bracci |
| Texture in memoria | 933-934 | 951-952 | +18: una trama 512² per figurina in campo |
| Programmi shader | 34-37 | 36-37 | |
| Da scaricare in più | — | **739 KB** (5 file: 333 + 128 + 50 + 70 + 158) | dimensioni dei file su disco |
| Memoria grafica in più | — | **≈ 31 MB** (22 × 512² con mipmap) | **calcolata**, non misurata |
| Heap JS | 203-227 MB | 286-305 MB | **non confrontabile**: letto senza forzare la pulizia; di stabile restano ≈ 40 MB (atlante 9 MB, copertura e tela per figurina, geometrie) — **stima mia** |
| Tempo di cottura per testa | — | 190-330 ms sul banco | una volta per figurina, al caricamento. **Sul telefono non misurato** |
| Fotogrammi al secondo, CPU ×4, notte, ingresso in campo | 2,4 | 2,6 | banco software: vale solo come confronto fra i bracci (nessun calo misurabile) |
| Fotogrammi al secondo, senza freno (tre giri) | 3,3-4,1 | 3,4-4,2 | idem |

Le quattro trame HEAD del pacchetto (2048², ≈ 21 MB l'una in memoria grafica) a regime non servono più, ma **oggi vengono ancora
caricate**: toglierle è un risparmio da fare quando l'interruttore diventa il default, non prima.

---

## 4. Guardiani

**Nuovo: `npm run teste-470`** (banco, corpi accesi, lod0 e lod2, 10 figurine, verde + rosso; ≈ 20 s). Il rosso è l'interruttore spento:
la testa di main deve uscire rossa. Soglie fissate **dopo** aver misurato i due bracci, a metà strada:

| Prova | Verde (470) | Rosso (main) | Soglia |
|---|---|---|---|
| Somiglianza davanti (correlazione della luce coi punti della figurina) | 0,86-0,97 | 0,01-0,60 | ≥ 0,75 |
| Colore davanti (CIE76 medio) | 3,4-7,9 | 16,8-25 | ≤ 12 |
| Pelle di lato rispetto alla carnagione (CIE76) | 0,9-4,6 | 4,6-22,8 | ≤ 8 |
| Barba di lato, chi ce l'ha (CIE76 mandibola-guancia) | 10,8-25,4 | 4,0-4,5 | ≥ 8 |
| Barba di lato, chi non ce l'ha | 0,1-0,4 | 4,0-4,5 | ≤ 3 |
| Capelli della nuca rispetto al ritratto (CIE76) | 1,1-3,0 | 6,0-43,3 | ≤ 10 |
| Riquadri sulla guancia (scarto chiaro-scuro) | 10,5-35,5 | 68,9-72,8 | ≤ 50 |
| Gradini della nuca (px fuori dalla curva liscia) | 0,25-1,5 | 0,25-1 | ≤ 2,6 |
| Cucitura (salto di luce a cavallo della mezzeria) | 2,0-11,9 | 3,7-6,6 | ≤ 14 |

Esito: **verde 0 prove fallite; rosso 96 prove fallite, 0 non giudicate.** Limiti dichiarati dello strumento:
- **cucitura e gradini non separano i due bracci**: sul banco la testa di main non ha strati sopra, quindi è liscia anche lei. Restano
  come tetto, non come prova della correzione. La cucitura dei livelli bassi di main si vede nelle foto (`forma`, e in partita da dietro);
- sui ricci cucitura e gradini non si giudicano (la grana delle ciocche passa sulla mezzeria e sul profilo), sui raccolti i gradini no
  (il nodo sta sul profilo);
- la somiglianza **di lato** si misura su ciò che il ritratto permette di sapere (carnagione, barba sì/no, colore dei capelli): un profilo
  vero da confrontare non esiste;
- il guardiano ha già fatto il suo mestiere in questo giro: ha preso una barba finta di lato su due figurine senza barba (15 e 3), nata
  da una mia correzione, prima che arrivasse alle foto.

Il guardiano **non vede** i cinque difetti del §5 (chioma grigia in cima, attaccatura a chiazze, grana dei ricci, bordo della barba,
strisce di luce): servono prove nuove, da scrivere insieme alle correzioni.

**Catena del giro** (`node ci-runner.mjs giro teste-470 pelle-240 spalle-146 aspetto-412 tunnel-245`): **21 verdi su 22** (2 ore e 20 circa).
- Verdi: `teste-470`, `pelle-240`, `aspetto-412`, `tunnel-245` e le 17 sentinelle (fra cui `partita-vera`, `career-critical`, `replay`,
  `save-compat`, `griglia-mobile`, `design-system`).
- **Rosso: `spalle-146`**, tre volte su tre, braccio verde «con rilievi»: «spalle ALTE da fermi (quota/anche > −0,43): highlight/m0 −0,42».
  **È rosso anche sulla base**: l'ho rieseguito su `origin/main` 7.999.220 in una copia a parte ed esce rosso («verde con rilievi:
  spalle/statura fuori da [0,21 · 0,28]»). Il rilievo cambia fra un giro e l'altro, quindi è un guardiano instabile sulle spalle del
  corpo, non sulla testa; con l'interruttore spento il codice del 470 non gira. Non è nell'elenco dei rossi dichiarati di main: lo
  segnalo al giro 468 (riparazione dei guardiani) senza toccarlo, come da consegna. **Non posso confermare** la causa: non l'ho indagata.

Altre verifiche: `build-src --check` allineato; `mappa-unica` verde (guardiano nuovo nella riga `src/16`).
**Non eseguiti**: gate 14/14 completo, guardiani di carriera, prova sul telefono. L'interruttore è spento di default.

---

## 5. Cosa resta (difetti che si vedono: per questo non è finito)

1. **Capelli grigi e radi in cima** (mister 1): la figurina ha capelli grigi sopra, il 3D è calvo. Il grigio chiaro sta troppo vicino
   alla pelle per la mia lettura del ritratto; nella vista di fronte i capelli ci sono ma senza contrasto. È un errore di somiglianza.
2. **Attaccatura a chiazze** (baffi, 15; in parte barba folta): nella frangia compaiono due macchie color pelle dove il ritratto ha
   capelli lucidi.
3. **Ricci di lato e da dietro**: volume e sagoma giusti, ma la grana cotta sembra a macchie, non riccioli. Servono ciocche disegnate
   nella direzione dei capelli, o più rilievo sul lod0.
4. **Bordo della barba di lato**: continuo fino all'orecchio, ma con un bordo dritto (biondo) o frastagliato (grigio alle tempie).
   La trama 512² dà ai lati circa 2-3 mm per texel: o bordo più morbido, o cottura a 768² (≈ 69 MB di memoria grafica invece di 31).
5. **Luce e rilievo del viso**: su alcuni volti restano strisce chiare accanto al naso (riflessi del ritratto più la luce del banco), e
   di notte il rilievo delle sopracciglia del pacchetto fa sembrare accigliati i volti neutri (rasato, mister 2). L'attenuazione della
   geometria non è bastata.

Non fatti in questo giro: tempie brizzolate (si perdono); capelli lunghi sciolti e caschetto dello staff (12 figurine su 1.000: oggi
hanno solo il volume); premiazione e gala non agganciate; mister in partita (dipende dal ramo 465); misura sul telefono; rimozione delle
quattro trame HEAD; forma del viso per giocatore (largo, allungato): la maglia del viso è la stessa per tutti.

**Stima mia, non un dato**: 2 giri per i punti 1-5, 1 giro per mister in partita, cerimonie restanti e telefono.

---

## 6. File

| Nuovi | |
|---|---|
| `tools/teste-470.py`, `tools/teste-470-pelle.py`, `tools/teste-470-figurine.py` | strumenti offline, deterministici |
| `assets/teste470/` | `testa-lod{0,1,2}.glb`, `pelle.webp`, `figurine.json`, `derivazione.json`, `LICENZE.md` |
| `tests/visual/teste-470.html`, `teste-470.mjs`, `teste-470-partita.mjs`, `forma-470.mjs` | banco e sonde delle foto |
| `tests/visual/teste-470-guardiano.mjs` | il guardiano (`npm run teste-470`) |
| **Toccati** | `src/16` (blocco `TESTE470-INIZIO…FINE`, due agganci), `src/12` (un aggancio), `CARRIER-MANAGER-AV.html` (ricomposto), `tests/visual/package.json`, `ci-runner.mjs` (una voce nella riga `src/16`) |

Il prototipo 467 resta com'è, dietro il suo interruttore: col 470 acceso non parte.

---

## 7. Domande al PO

**1 — Come proseguo?**
1. **Chiudo i cinque difetti del §5 prima di ogni accensione (consigliata, già applicata: l'interruttore è spento).** Nuove foto e
   prove nuove nel guardiano; il gioco resta com'è finché non approvi.
2. **Accendi ora solo rasati e stempiati** (le classi senza i difetti 2-4): circa 250 figurine su 1.000 avrebbero la testa nuova, le
   altre quella di main. In campo si vedrebbero due stili di testa insieme.
3. **Ti fermi qui e torni a main**: i file derivati restano nel repo, spenti.

**2 — I capelli con volume: superficie del cranio spostata, o maglia separata?**
1. **Superficie del cranio spostata fino alla sagoma (consigliata, già applicata).** Zero triangoli in più, nessuna fessura né
   compenetrazione possibile. Limite: il bordo dell'attaccatura è una salita, non una ciocca che sporge.
2. **Maglia separata per ricci, afro e lunghi**, costruita sui vertici di questo cranio (non a griglia): bordo che sporge e ciocche
   vere, ma circa 3.000 triangoli in più per corpo sul lod0 e il rischio di tornare ai problemi dei gusci.
3. **Mista**: superficie spostata per corti, mossi, stempiati; maglia separata solo per afro e lunghi sciolti.

**3 — Trama per testa: 512² o 768²?**
1. **512² (consigliata, già applicata)**: ≈ 31 MB di memoria grafica per 22 giocatori; ai lati 2-3 mm per texel.
2. **768²**: bordi di barba e attaccatura più fini; ≈ 69 MB e cottura circa 2,2 volte più lunga. Da decidere dopo la misura sul telefono.
3. **512² per tutti, 768² solo per il protagonista.**

**4 — Il mister in partita.** Serve unire il ramo 465 (non ancora su main). Lo unisce la madre prima del prossimo giro delle teste,
oppure lo provo io su un ramo di prova che parte da 465?
