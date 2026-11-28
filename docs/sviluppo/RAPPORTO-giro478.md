# RAPPORTO giro 478 — ricci di geometria, grigio del mister, lettura robusta di un selfie (PO-700 · PO-702 · PO-703)

Giro del 28/11/2026. Base: `sviluppo/giro474-teste-rifinitura`. Ramo: `sviluppo/giro478-teste-ricci-selfie`.
Il gioco **non cambia**: tutto resta dietro `window.__CPM_TESTE470`, spento di default (regola del PO: si accende solo col suo OK sulle foto).
`GAME_VERSION` e `docs/governo` non toccati. Nessun file CGTrader nuovo né modificato; nessuna foto di persone scaricata; il selfie del PO non
l'ho avuto e non l'ho chiesto.

**In una riga.** I ricci non sono più una trama cotta: sono **riccioli di geometria** (lamine ritagliate col disegno di un ricciolo, posate sul
cranio ripulito), adattati al taglio (ricci medi · ricci corti · afro corti). Il grigio del mister 1 è più freddo. Lo strumento del ritratto ora
**normalizza da solo** un selfie e **rifiuta** quando la lettura non è affidabile (§4). **Non fatti**: il dente alla tempia e le tempie
brizzolate (§6).

---

## 1. I ricci (il difetto più visibile)

**Causa** (già scritta nel 474, §2.3): con 1,4 mm per texel in cima, un ricciolo dipinto non si disegna; le celle dipinte da vicino sono ciottoli.

**Cura** (`_ricci478`, `_atl478`, `_matRicci478` in `src/16`, dentro il blocco `TESTE470`):
- sul cuoio capelluto, dove la cottura dice «capelli», si spargono **ciocche**: ogni ciocca è un quadrilatero a due facce, inclinato a caso sul
  cranio (la punta sta fuori dalla calotta: è rilievo vero e la sagoma diventa mossa), ritagliato col disegno di un ricciolo (spirale chiusa,
  arco aperto, onda: 16 disegni in un atlante 256² in grigio + alfa, **uno per tutto il gioco**; il colore è per vertice);
- le normali sono quelle del cranio piegate verso la lamina: la ciocca prende luce come un volume;
- le ciocche sono figlie dell'osso della testa (come il nodo dei raccolti) e usano **lo stesso materiale della testa** (tinta 225, compensazione
  delle luci 240, correzione del 470), quindi in partita hanno il colore della calotta;
- sul bordo dell'attaccatura la ciocca punta verso la chioma e arretra di mezza lunghezza; davanti, una ciocca la cui punta cadrebbe sulla pelle
  viene scartata (senza, la frangia copriva la fronte e la somiglianza sul lod2 scendeva a 0,67: misurato);
- la calotta dipinta del 474 resta **sotto**, più scura e con meno contrasto: è il fondo in ombra fra i riccioli;
- **il taglio comanda**: ricci medi = ciocche di 20 mm alzate di 14-52°; ricci corti = 12,5 mm, 10-38°; afro corti = 9,5 mm, 6-28°, solo riccioli
  chiusi; tutte si accorciano se la sagoma della figurina è più sottile del tipico della classe. Questa regola è nata **guardando la partita**:
  con le ciocche dei ricci medi, gli «afro corti» avevano una chioma arruffata che la figurina non ha.

**Cosa vedo nelle foto** (guardate una per una):
- `478-giorno-ricci.png`, `478-notte-ricci.png` (riga alta 474, riga bassa 478): riccioli al posto dei ciottoli, sagoma mossa. Il rosso resta un
  po' più scuro e più «fitto» della figurina, che ha ricci più morbidi e larghi;
- `478-ricci-da-vicino.png` (riga alta 474, bassa 478; molto più vicino delle tavole): si leggono i fili dentro ogni ricciolo. **Da dietro, al
  centro, resta una fascia verticale più scura** (lungo la mezzeria le ciocche sono più rade): si vede solo così da vicino;
- `478-giorno-afro-corti.png`, `478-giorno-ricci-corti.png` (riga alta = testa di main, perché nel 474 queste due figurine non avevano tavola):
  chioma corta e compatta col bordo crespo, come nelle figurine;
- `478-giorno-ricci-lod1.png`, `-lod2.png`: meno ciocche, più grandi; la sagoma resta mossa;
- `478-partita-{giorno,notte}-primi-piani.png` (figurina · 474 davanti/lato/dietro · 478 davanti/lato/dietro, tre corpi ricci dell'ingresso in
  campo): di giorno la differenza si vede; **di notte, sui capelli neri, quasi non si vede** (chioma scura in tutti e due i bracci).

**Limiti che dichiaro**:
- i riccioli sono lamine piatte: in un primissimo piano di taglio una lamina si vede come lamina;
- 379 figurine su 1.000 sono ricce (classi C 142 · M 130 · A 107): nella partita di prova **9 corpi su 22**. È un costo (§5), non un dettaglio;
- provati a vista 4 soggetti (5, 12, 858, 129) più i 3 della partita: non tutte le 379.

---

## 2. Il grigio del mister 1

**Causa**: il colore dei capelli era la media dentro la chioma, che su una chioma grigia e rada prende anche la pelle che si vede fra i capelli
e i riflessi caldi: (135, 111, 92), cioè beige.
**Cura**: se la chioma è grigia (chiara e poco satura), il colore è quello del 40 % dei pixel **meno saturi** della chioma, riportato alla luce
media della chioma (senza questo passo usciva argento: provato e guardato). Vale solo per i grigi: sugli altri nove soggetti il colore letto è
identico a prima (stampato e confrontato).
**Misura** (D7, saturazione della chioma da dietro): **0,19** contro **0,327** del 474.
**Cosa vedo** (`478-giorno-mister-1.png`, `478-notte-mister-1.png`): grigio freddo su tutta la testa. Rispetto alla figurina resta **un po' più
chiaro e uniforme**: la figurina è sale e pepe, con fili scuri che qui non ci sono.

---

## 3. Guardiano `npm run teste-470`

Ora ha **quattro bracci** più la lettura del ritratto (§4): verde · rosso (interruttore spento) · rosso 474 (`__CPM_NO_G474`) ·
**rosso 478** (`window.__CPM_NO_G478`: ricci cotti e grigio del 474; deve uscire rosso su D6 e D7 e verde su tutto il resto).

Le prove vecchie **non sono state toccate** (stesse soglie). Misure nuove, soglie fissate **dopo** la misura dei due bracci, a metà strada:

| Prova | Cosa misura | Verde (478) | Rosso (`__CPM_NO_G478`) | Soglia |
|---|---|---|---|---|
| D6 sagoma mossa (mm) | contorno della chioma contro il fondo, da dietro e di lato: scarto del raggio dalla sua media mobile di ±7° | 1,54-1,55 | 1,08-1,09 | ≥ 1,31 |
| D6 rilievo che prende luce (%) | stessa vista con luce radente da sinistra e da destra: (A−B)/(A+B) toglie il colore dipinto e lascia la geometria | 10,8-12,0 | 0,48-0,60 | ≥ 5,9 |
| D7 grigio non caldo | saturazione della chioma del mister 1 da dietro, luce piatta | 0,19 | 0,327 | ≤ 0,26 |

Esito sul build finale: **verde 0 fallite, 0 non giudicate · rosso (main) 129 fallite · rosso 474: rossi D1-D5, prove del 470 fallite 0 ·
rosso 478: rossi D6 e D7, altre prove fallite 0.**

Limiti dello strumento, detti chiari:
- D6 poggia su **2 soggetti** (5 e 12, tutti e due «ricci medi»): afro corti e ricci corti **non sono nel guardiano**, li ho giudicati solo a vista;
- la sagoma separa i bracci di poco (1,54 contro 1,08): è il rilievo la misura forte;
- «somiglianza davanti» sul lod2 dei ricci sta a **0,755 con soglia 0,75** (nel 474 era 0,757): margine stretto, come già dichiarato nel 474;
- D3 («scuro a toppe») è sceso da 20,3-23,5 a 16-18: resta verde, ma quella prova era pensata per la trama dipinta.

---

## 4. Lettura robusta del ritratto (PO-702 · PO-703)

LETTURA_ROBUSTA

---

## 5. Peso

| Misura | 474 | 478 | Nota |
|---|---|---|---|
| Triangoli disegnati, ingresso in campo (22 corpi, 9 ricci) | 303.928 | 315.316-315.324 | **+11.400 (+3,7 %)** |
| Chiamate di disegno · texture · programmi | 777-778 · 951 · 36 | 785-789 · 952-956 · 38-39 | una chiamata in più per testa riccia visibile; un atlante 256² in più per tutto il gioco |
| Triangoli di riccioli **costruiti** | 0 | 62.768 | in partita ogni corpo ha tre teste (una per livello) e i riccioli si costruiscono per tutte e tre; se ne disegna una |
| Memoria dei riccioli | 0 | ≈ 3,5 MB | **calcolata** (15.700 ciocche × 4 vertici × 44 byte + indici), non letta dalla scheda |
| Triangoli di una testa riccia sul lod0 | 0 | 5.700 (ricci medi) · 6.300 (ricci corti) · 8.900 (afro corti) | lod1 quattro decimi · lod2 meno di due decimi |
| Fotogrammi al secondo (banco software) | 3,9-4,2 | 3,6-3,9 | misura rumorosa (fra due giri uguali cambia di 0,3): **non posso confermare** né escludere un calo. Sul telefono **non misurato** |
| Tempo di cottura di una testa riccia (banco) | 520-1.010 ms | 875-1.140 ms | lettura delle 4 tavole; non è una misura dedicata |
| Dimensione del file di gioco | 8.299.476 byte | 8.312.766 byte | +13 KB (spento) |

---

## 6. Cosa resta

**Non fatti in questo giro** (li dichiaro, non li nascondo):
- **dente sull'attaccatura alla tempia** (mister 1, baffi 15): non toccato. Si vede ancora in `478-giorno-mister-1.png`, vista di lato;
- **tempie brizzolate** (punto 7 del 470): non fatte. Guardando la figurina 6 alla scala delle tavole io il grigio alle tempie non lo distinguo:
  prima di scrivere codice servirebbe misurare se nel ritratto c'è (non l'ho misurato);
- mister in partita, premiazione e gala, misura sul telefono: come nel 474.

**Limiti di ciò che ho fatto**: la fascia scura al centro della nuca da molto vicino; il rosso un po' più scuro della figurina; il grigio del
mister più chiaro e uniforme della figurina; i riccioli di notte sui capelli neri quasi non si distinguono; D6 su due soli soggetti.

---

## 7. Domande al PO

**1 — I ricci: bastano così?**
1. **Riccioli di geometria su tutti e tre i livelli (consigliata, già applicata, spenta dietro l'interruttore).** Si vedono anche da lontano;
   costo +3,7 % di triangoli nella partita di prova.
2. **Riccioli solo sul livello dei primi piani (lod0), trama dipinta sugli altri**: costo quasi nullo in partita, ma chi è lontano torna ai
   ciottoli (a quella distanza si leggono come ricci, era il giudizio del 474).
3. **Riccioli più radi e più grandi ovunque** (metà delle ciocche): metà del costo, chioma meno piena da vicino.
4. **Tornare alla trama cotta del 474** (`window.__CPM_NO_G478`): nessun costo, ricci a ciottoli.

**2 — Il grigio del mister.**
1. **Tinta dei fili grigi, luce della chioma intera (consigliata, già applicata).** Grigio freddo, un po' più chiaro e uniforme della figurina.
2. **Più scuro**, verso il sale e pepe della figurina: servirebbe dipingere fili scuri nella grana, non solo cambiare il colore medio.
3. **Come nel 474** (beige): sconsigliata.

**3 — Dente alla tempia e tempie brizzolate.**
1. **Un giro dedicato, prima di accendere (consigliata).** Sono i due punti dello stato che non ho chiuso.
2. Accendere comunque: i due difetti si vedono solo ingrandendo oltre la scala delle tavole.
3. Lasciar perdere le tempie brizzolate (12 figurine circa) e chiudere solo il dente.

**4 — Il selfie.**
DOMANDA_SELFIE

**5 — Accendo?**
1. **No: prima guardi queste foto (consigliata, già applicata: interruttore spento).**
2. Accensione solo nelle cerimonie, dove le teste sono poche.
3. Accensione ovunque: sconsigliata finché cottura e riccioli non sono misurati sul telefono.

---

## 8. File ed esito della catena

| Toccati | |
|---|---|
| `src/16-scene-3d-cerimonie.jsx` | solo dentro `TESTE470-INIZIO…FINE`: `_v478`, `_atl478`, `_matRicci478`, `_ricci478`; fondo più scuro sotto i riccioli; colore dei grigi; `via470` toglie anche i riccioli |
| `CARRIER-MANAGER-AV.html` | ricomposto (`build-src`, `check-src` allineati) |
| `tests/visual/teste-470-guardiano.mjs`, `package.json` | D6, D7, braccio rosso 478 |
| `tests/visual/teste-470-partita.mjs` | `CPM_PRIMA=474`, `CPM_RICCI=1`, conteggio dei riccioli |
FILE_FORK
| **Nuovi** | `docs/collaudo-po/478-*.png` · questo rapporto |

ESITO_CATENA
