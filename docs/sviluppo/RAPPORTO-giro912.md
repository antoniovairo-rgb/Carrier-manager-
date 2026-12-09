# RAPPORTO giro 912 — «Esordio in prima squadra durante la Primavera» (PO-356, parte A)

**Ramo** `sviluppo/giro912-esordio-prima-squadra` · **base** `sviluppo/giro910-resto-primavera` 7b0bfe3 · `GAME_VERSION` non toccata ·
`SAVE_VERSION` invariato: un solo campo **facoltativo** nuovo nel salvataggio (`p.ps153`, che il salto 323 leggeva già).

Fonti: riga PO-356 del BACKLOG («L'anno della primavera è troppo limitante, non vorrei che i player si annoino alla prima stagione»;
resta da fare la parte A, esordio in prima squadra) · progetto `docs/progetto/PRIMAVERA-153.md` §4 (ramo `progetto/giro153-primavera`)
· decisioni PO dell'11/11 in DECISIONI.md: **D1** chiamate «media» (soglia Indice 65, centro 75, tetto 6) · **D2** nella settimana
della chiamata la Primavera **si simula senza di te** · **D3** le presenze in prima squadra contano nei totali da professionista ·
**D13** una presenza sblocca il primo contratto da OVR 62 · **D5/D6** il tasto «Vai al prossimo momento importante» si ferma sui
momenti importanti.

## 1. Misura PRIMA (base 7b0bfe3)

Nessuna chiamata possibile: `p.ps153` non esisteva (il salto 323 alla settimana 22 la leggeva e trovava sempre 0 esordi). Col rosso
`__CPM_NO_G912` (= la base) il guardiano trova **0 chiamate su 80 eroi** con Indice 94 alla settimana 10, e un OVR 62 con una presenza
a giugno riceve «Aggregato alla rosa (prestito interno)». Foto a sinistra in `giro912-prima-dopo.jpg`: settimana 10, la sola partita
della Primavera.

## 2. Cosa cambia

| Dove | Cosa |
|---|---|
| `src/08` (dopo `giugnoGarantito910`) | `ESORDIO912` (settimane 8-36, Indice ≥ 65, logistica centro 75 pendenza 6, tetto 6, una ogni 2 settimane). `convocazione912(p,w)` PURA e seedata (`ps153|chiamata|nome|nazione|stagione|settimana`): solo se nella settimana c'è **la sola** giornata di Primavera (niente coppa o Nazionale insieme), niente se infortunato, squalificato o svincolato. L'avversario è la giornata di quella settimana nel calendario della **prima squadra del club madre**, stesso seme di `legaDopoTrasferimento212`. `chiamata912(p)` legge la chiamata della settimana dal salvataggio. `esordioFatto912` (il dopo-partita, uno per tutti i percorsi) e `esordioSimulato912` (la partita dei grandi simulata). `primoContratto912` (D13). Rosso `window.__CPM_NO_G912`. |
| `src/18` effetto sul cambio di settimana | la decisione si prende all'ARRIVO nella settimana e si scrive in `p.ps153.conv` (anche il «no»), una per settimana: forma e fiducia che cambiano nella settimana non la riscrivono. Avviso «📞 Ti chiama il mister della prima squadra…» e riga di registro. |
| `src/18` `startMatch` | con la chiamata, «Gioca» apre la partita dei grandi: contesto `primaSquadra912`, **parti dalla panchina** ed entri al minuto della chiamata, nessun tocco alla giornata di Primavera. Dopo la partita dei grandi il «Gioca» della Primavera è chiuso («usa Simula»). |
| `src/18` `LiveMatch` | riceve l'eroe con la maglia dei grandi: club madre, compagni (`generateTeammates`) e mister della prima squadra seedati, classifica e calendario della Primavera fuori. Oggetto tenuto in memoria (niente oggetto nuovo a ogni disegno). |
| `src/18` `onMatchEnd` | ramo `primaSquadra912` come la Nazionale: niente avanzamento di settimana, niente classifica; presenza, gol, assist e voto in `p.ps153` (fuori dalla Primavera e dall'Indice), dentro `totalMatches/Goals/Assists` (D3). Esordio: morale +5, popolarità +4, crescita +5% fino a fine stagione (se non c'è già una spinta), diario «🌟 Esordio in prima squadra: {avversario}»; primo gol +3/+3 e «⚽ Il primo gol tra i grandi». Fatica +4..8 seedata. |
| `src/18` `simulateAndAdvance` e `doAdvanceWeek` | nella settimana della chiamata la Primavera gioca **senza di te** (voce `primaSquadra912`, voto nullo, niente presenza, niente infortunio né cartellini); se la partita dei grandi non è stata giocata dal vivo si simula prima (stesso motore, gol e assist in proporzione ai minuti, voce `sim`). |
| `src/18` riquadro «Gioca/Simula» e card «Prossima» | riquadro verde «Prima convocazione in prima squadra / Chiamata in prima squadra» con la frase del progetto §4.3, avversario e stemma dei grandi, tasto **«Gioca con la prima squadra»**; testata «Prima squadra · Lega A». Dopo la partita: «Hai giocato con la prima squadra … la Primavera gioca senza di te» e il tasto «Avanza: la Primavera gioca senza di te». La card «Prossima» della home dice la convocazione in una riga. |
| `src/18` «Vai al prossimo momento importante» | si ferma sulla chiamata (motivo «chiamata»). |
| `src/06` `generateProContracts` | D13: con una presenza in prima squadra nella stagione e OVR ≥ 62 il primo contratto del club madre (`isMain`, `esordio912:true`); numeri del contratto quelli di sempre. |
| `src/18` banco | ganci `conv912`, `chiamata912`, `partita912`, `fine912` (la fine VERA della partita dei grandi, `onMatchEnd`), `avanza912` (il terzo percorso). |
| `tests/visual` | guardiano `esordio-912.mjs` + script npm, nelle righe MAPPA di `src/18-`/`src/10-` e `src/0[0-8]-` (come resto-910). `resto-910.mjs`: il caso «OVR 62 senza il no di gennaio» ora parte **senza esordio** (`ps153:null`), perché con una presenza il contratto da OVR 62 lo dà la regola D13: la soglia del controllo non cambia. |

## 3. Misura DOPO

| Controllo | Esito |
|---|---|
| `npm run esordio-912` (verde) | ✅ 35/35 — R regola (3 eroi chiamati su 80 a Indice 94 nella settimana provata, seedata, niente sotto 65 / alla 7 / oltre 6 / a una settimana dall'ultima / da pro) · A dal vivo: chiamata scritta all'arrivo nella settimana 10, «Gioca» apre FC Rossoneri–FC Zebre in panchina, ingresso 68', a schermo la squadra dei grandi; fine partita: presenze 1, gol 1, voto 7,1, totali 8→9, Primavera 8→8, diario e +5/+4/+5%; la Primavera resta da giocare, il suo «Gioca» è chiuso, «Simula» la gioca senza di te (voce marcata, voto nullo) · B Simula senza giocarla e C Avanza: presenza dei grandi simulata, Primavera senza di te · D OVR 62 con una presenza → «Primo contratto professionistico», senza → «Aggregato», OVR 61 → niente |
| `CPM_ROSSO912=1 npm run esordio-912` (rosso `__CPM_NO_G912`) | ❌ atteso, esce 1 (0 chiamate, niente contratto da OVR 62) |
| `resto-910` verde / rosso | ✅ 17/17 · ❌ atteso (7 ko) |
| `salto-323` | ✅ 23/23 |
| `salta-163` | ✅ 19 verdi |
| `tripath-chokepoint-test` · `career-invariants` · `career-sim-test` · `stab-nat-trigger-test` | ✅ tutti verdi |
| `career-critical` | ✅ 26 verdi, 0 rossi — ⚠️ durante la corsa ho ricomposto la pagina due volte (solo testi della card «Prossima» e testata del riquadro): **non vale come corsa sul build esatto**, la rifà il trenino |
| `save-compat` | ✅ 15/15 |
| `test:logic` | ✅ |
| `build-src` + `check-src` | ✅ |
| `mappa-unica` | ✅ |
| Trenino su GitHub Actions | avviato dopo il push (esito nel messaggio del giro) |

Foto `docs/sviluppo/giro912-prima-dopo.jpg` (412×915): a sinistra la base alla settimana 10 (solo la Primavera), al centro la
settimana della chiamata (riga nella card, riquadro verde, «Gioca con la prima squadra»), a destra la pre-partita dei grandi
(Lega A, FC Zebre–FC Rossoneri, «La tua squadra · Ospite»). Nome del giocatore inventato dal banco, non a schermo.

## 4. Cosa NON cambia

- L'Indice Primavera (`indicePrimavera`) e la barra «Corsa alla prima squadra»; la regola del salto di gennaio (che ora vede gli esordi
  e può valutare anche la settimana 22); il «Resto in Primavera» del giro 910.
- Le settimane senza chiamata: tutto come prima (Gioca, Simula, Avanza, decisione del mister della Primavera).
- La classifica e il calendario della Primavera: la giornata della settimana della chiamata si gioca comunque (simulata, senza di te).
- Il motore della partita: la partita dei grandi è una partita di club con l'ingresso dalla panchina che esisteva già.

## 5. Scelte prudenti fatte di notte (da confermare)

1. **Si entra sempre.** Il progetto prevedeva un 35% di «solo panchina» con la partita simulata e raccontata: l'ho tolto per la
   regola «ogni competizione è giocabile». Ingresso 15% fra il 46' e il 64' (30% dopo un esordio da 6,5), altrimenti fra il 62' e
   l'80' (il progetto diceva 70-88: con l'ingresso all'88' non si fa niente).
2. **Solo settimane con la sola giornata di Primavera**: niente chiamata nelle settimane con coppa o Nazionale.
3. **La chiamata si decide all'arrivo nella settimana** e resta quella; un «no» resta «no» per la settimana.
4. **Simula e Avanza** non saltano la chiamata: la partita dei grandi si simula (con gol/assist in proporzione ai minuti) e conta
   come presenza (anche per il salto della settimana 22 e per D13). In alternativa si poteva considerarla persa: scelta tua.
5. **Partita dei grandi senza intervista** e senza cerimonie; nessun effetto sulla classifica della prima squadra.
6. **Effetti** quelli proposti dal progetto §4.4 (esordio +5/+4 e crescita +5%, primo gol +3/+3); le presenze successive: morale
   +2 vittoria / 0 pari / −1 sconfitta, +2 popolarità per un gol.
7. **Perf +0,6 a presenza** per il contratto di giugno (§4.4 del progetto) **non** fatto: non c'è una decisione registrata, c'è solo D13.

## 6. Aperto

- **Voce nuova:** la classifica della prima squadra dopo un salto a gennaio (`legaDopoTrasferimento212`) non usa i risultati veri
  delle partite giocate da convocato (§6.3 del progetto): per un club madre di un'altra lega (Primavera → Lega A, sempre) passa dalla
  classifica del mondo del giro 633, quindi il risultato della partita in cui hai debuttato può non coincidere. Non l'ho toccato.
- **Voce nuova:** la pre-partita con l'ingresso dalla panchina dice comunque «Gioca la partita · giochi tutti i 90 minuti» e offre
  «Gioca solo i momenti salienti» (testi di src/13 e del pre-partita, uguali per ogni partenza dalla panchina, non solo qui).
- **Voce nuova:** la «Corsa alla prima squadra» sulla home non mostra ancora «Convocazioni · Presenze · Gol» (§4.3 punto 5 del
  progetto); i numeri ci sono in `p.ps153`.
- Una partita dei grandi giocata **per intero** sul banco non l'ho fatta: la fine è provata col gancio `fine912`, che chiama la
  vera `onMatchEnd`; l'apertura (pre-partita coi nomi dei grandi, zero errori di pagina) è provata. Che i 90 minuti dal vivo con
  l'eroe dei grandi non abbiano difetti di presentazione (es. nomi dei compagni nella cronaca) **non posso confermarlo** senza una
  partita intera sul telefono.
- La taratura (quante chiamate per profilo nella stagione) non è misurata con la sonda del progetto: vale la curva decisa (D1).


## Trenino su GitHub Actions (corsa 48255315997, 9/12)

- 225/247 verdi in 14/14 parti, nessun non giudicato.
- 15 rossi nuovi: 13 (teste-chiare-532, salienti-243, rosa-228, big-match-684, squalifica-222, guance-627, testo-grande-400, salienti-246, pulsanti-263, ritiro-489, svincolato-264, nazionale-155, europa-530) sono gia' nel BLOCCO-RILASCI di main del 9/12 05:09: non nascono da questo giro.
- esordio-912 rosso sul runner (3 ko, «settimana null»): la sonda leggeva il calendario della Primavera prima che la migrazione lo scrivesse. Corretto nella sonda (`pronto` aspetta il calendario in `snapshot()`); il gioco non cambia. In locale: verde 35/35, rosso 10 ok · 4 ko (morde).
- sessioni-745 rosso sul runner per una sola differenza (tecnica 69 contro 70 fra due sessioni); in locale sul ramo e' verde (0 differenze, il rosso morde). Da riguardare nel prossimo trenino: se torna rosso e' un guardiano instabile, non legato alla Primavera.
