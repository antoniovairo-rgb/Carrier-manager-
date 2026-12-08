# Giro 815 (PO-1059): festa-537, il big match vinto torna provocato

**Causa.** Dopo i semi nuovi della 7.999.278 nessuno dei semi b:1-8 vinceva il big match: «big match vinto con festa» restava non giudicato, quindi il verde e il rosso big non potevano pronunciarsi.

**Misura (CPM_CERCA=1, partite intere, 7.999.278).** b:1 persa 0-2 · b:9 VINTA 2-1 (gol 0, voto 6,2: senza prestazione super) · b:10 pari · b:11 pari · b:12 persa · b:13 persa · b:14 VINTA 2-0 (gol 1, assist 1) · b:15 persa.

**Correzione.** Solo `tests/visual/festa-537.mjs`: b:9 e b:14 in testa all'elenco del verde e a quello del rosso big; i vecchi semi restano in coda. Nessuna soglia toccata, nessuna copertura abbassata, gioco e salvataggio derivato invariati.

**Esito (girato intero, 1 volta ciascuno).**
- Verde: 4 partite, vinte con festa 1 (big match 1), non vinte senza festa 3, big match giudicati 2, difetti 0, non giudicate 0 → FESTA-537 VERDE.
- Rosso (`__CPM_NO_G537`): 3 difetti visti (punteggio rovesciato, festa su persa, festa su pari).
- Rosso big (`__CPM_NO_G733`): 2 difetti visti (b:9 e b:14 vinti ma senza festa).

**Limite.** I semi sono validi per questa versione: ogni cambio del motore può spostarli; la nota nel file dice come rimisurarli.

Voce nuova: nessuna.
