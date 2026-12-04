# Giro 595 · PO-766 — la lista del CT segue la sua regola

**Richiesta** (Antonio, 04/12 23:03, foto della Carriera › «Il centravanti — La lista del CT»): «Che senso ha questa classifica??»
Nella foto l'eroe ha OVR 74 (soglia 78), 0 presenze, ed è 3° davanti a Franco Scotti (29 presenze); la frase dice «Sei tra i convocabili».

## Causa misurata (`ctListView`, src/18)
1. **Due scale in un solo ordine.** I tre avversari avevano come punteggio un «livello» seedato (`nd.p-3-5i+0..5`: per l'Italia 69-84),
   l'eroe invece `OVR + min(14, presenze×0,5) + min(12, gol×0,8) + ruolo`. Con 5 gol e ruolo titolare un OVR 74 fa 81-82 e scavalca.
2. **Nessuno guardava la soglia** di convocazione (`NAT_CALL_LEVEL - 8`, Italia 78), che la scheda sopra dichiara.
3. **La frase** per il 3° posto in giù era sempre «davanti c'è chi segna di più», anche quando non era vero.

Riprodotto sul banco (braccio rosso, salvataggio sintetico Italia OVR 74, 0 presenze): eroe **2°**, davanti a 30 e 29 presenze.

## Cosa cambia
- Tutti in lista hanno **OVR, gol in campionato della stagione e presenze**, mostrati sotto il nome, e lo **stesso punteggio**
  (quello di prima dell'eroe; gli avversari contano come titolari nel club).
- Gli avversari hanno OVR **sopra la soglia** (soglia +6/+3/+1, +0..2 seedato: Italia 84-88 · 81-83 · 79-81) e gol =
  partite di campionato giocate dal club × 0,38-0,65 (seedato). Nessun campo nuovo nel salvataggio.
- **Sotto soglia l'eroe non ha un posto**: compare sotto la lista con «—» e «fuori lista», e la frase dice
  «Non sei ancora nella lista: il CT chiama da OVR 78 e tu sei a 74. Ti mancano 4 punti.»
- In lista, la frase nomina il motivo vero rispetto a chi sta subito davanti (segna di più / più presenze / livello più alto).
- Intestazione: «Ordine del CT: livello (OVR), gol in campionato, presenze in Nazionale e ruolo nel club. In lista solo chi ha almeno OVR 78.»

## Cosa NON cambia
Regola di convocazione (soglia, idoneità, finestre), nomi e presenze degli avversari, pesi del punteggio, rapporto col CT, salvataggio.

## Scelta fatta da me (23:03, fascia senza domande) — da confermare
Ho tenuto i pesi di prima (presenze fino a +14). Effetto: un esordiente sopra soglia parte dietro ai veterani
(caso B del guardiano: OVR 84, 6 presenze, 9 gol → 4°, perché il 3° ha 30 presenze), e la frase lo dice («ha più presenze in Nazionale»).
Se Antonio vuole che il livello pesi di più delle presenze, è una riga (`ctPunti595`).

## Controlli
| Controllo | Esito |
|---|---|
| `npm run ct-595` (nuovo) | VERDE A ok (eroe fuori lista, avversari OVR 86/82/79) · VERDE B ok (ordine = punteggio 115/109/104/94) · ROSSO `__CPM_NO_G595` bocciato (eroe 2° a OVR 74) |
| `mappa-unica` | verde (ct-595 nella riga src/18) |
| `test:logic` | 51 pass · 0 fail |
| `design-system` | OK |
| `griglia-mobile` | uscita 0, 14 schermate × 5 larghezze |
| `save-compat` | 15 pass · 0 fail |
| `career-critical` | PASS |
| `rifiniture-200` (P7, lista del CT) | verde + rosso bocciato |

Catena scelta: carriera leggera (tocca solo una vista e la sua frase, nessuno stato). Non girati: gate 14/14 e partita-vera (motore non toccato).

## Foto
`docs/sviluppo/giro595/prima-dopo-lista-ct.png` (sinistra prima, destra dopo; giocatore sintetico «Guardiano Home»).

## Aperto
- La foto del PO era alla settimana 9 circa: a inizio stagione i gol degli avversari sono pochi (proporzionali alle giornate giocate), coerente col gol dell'eroe ma da guardare dal vivo.
- Numero del giro: avevo preso 590, ma un altro giro (volti GPU) lo usava già dalle 22:12 (cartella giro590 nei file di progetto): rinumerato 595 per non collidere con i prossimi numeri in sequenza. PO-766 scelto perché PO-765 è sul ramo `claude/po765-postpartita`: se un altro giro lo ha preso, la madre rinumera.
