# Rapporto giro 660 · PO-851 — «Vai al prossimo momento» si ferma solo su cose importanti

**Richiesta del PO (05/12 21:45):** «Il vai al prossimo al momento si blocca per stupidaggini» (foto: FC Alanya, Liga
Anatolica, St. 3, sett. 29, forma P P P P P). Seguito 21:45: «E quando lo uso il gioco è molto severo».
**Scelta del PO (05/12 21:59, scheda a tre opzioni):** «Quasi tutto da solo».

## 1. Misura prima della correzione (main 883983d2)
Sonda `tests/visual/misura-660.mjs`: professionista in FC Alanya (prestigio 62, OVR 64), stagione 3 dalla settimana 5 alla
38, percorsa SOLO col tasto; a ogni fermata la sonda chiude la finestra (o risponde col primo tasto) e riparte. Tre carriere
(nomi diversi = semi diversi).

- **Prima (rosso `__CPM_NO_G660`, stesso codice di main): 75 fermate in 3 stagioni = 25 a stagione su 34 settimane**,
  una ogni ~1,4 partite. Delle 75: 36 partite chiave e **39 finestre**: verifica del mister 12, momenti di carriera 4,
  seguiti di scelte 4, sponsor/offerte economiche 3, «mercato» del concessionario d'auto 2, altre.
  (Primo giro della sonda, senza risposta alle finestre: 64 fermate, verifica del mister 9, momenti di carriera 10.)
- **Difetto vero trovato:** l'impulso `wi_auto_lusso` («Un **conCESSIONario** ti presta un'auto…») fermava la corsa come
  «mercato»: la regola `/cession/` lo leggeva come una cessione. Stesso errore con `wi_amichevole` («amichevole all'estero»
  letto come mercato da `/estero/`).

## 2. Severità («quando lo uso il gioco è molto severo»)
Stesse tre carriere percorse (a) col tasto e (b) una partita alla volta col percorso del tasto Simula (`step()`):
**risultati identici** — 8V 6N 16P, 1,00 punti a partita, voto medio 6,77-6,83 in entrambi i modi (una carriera:
0,90 vs 1,00, stesso ordine). Il tasto chiama la stessa funzione del bottone Simula (`simulateAndAdvance`). **Il salto non
penalizza**: le sconfitte vengono dalla simulazione in sé, cioè dalla curva su cui il PO ha deciso «Tengo PO-360»
(05/12 15:32) e dai doppi conteggi fermi in PO-830. Non toccata. Non posso confermare che le cinque sconfitte della foto
del PO siano nella norma per il suo salvataggio: non ho il suo salvataggio, solo uno simile.

## 3. Cosa cambia (src/18-career-app.jsx, tutto sotto `_g660()`)
Durante la corsa passano da sole, con la stessa estrazione seedata della routine (giro 163, `_pick660`, che scarta le
scelte non pagabili `sotto265`), e finiscono nel riepilogo «Scelte fatte da solo»:
1. **verifica del mister** (`monthlyReviewModal`): la risposta della finestra e quella automatica sono ora lo stesso
   gestore `_rispVerifica660` (estratto dal tasto, invariato);
2. **momenti di carriera** (`careerMomentModal` → `handleCareerMoment`) — opzione B del PO;
3. **sponsor** (`wi_sponsor*`) e **offerte economiche** (`OFFERTE182`);
4. **seguiti** di una scelta già fatta (`im.seg`);
5. regola «mercato» degli impulsi: `\bcession` (niente più concessionario) e senza «estero» da solo.
Testimone `window.__CPM_G660` (solo banco).

## 4. Cosa NON cambia
Fermano ancora: partite chiave (regole posta165/185 intatte), mercato vero (offerte di club, prestiti, trattative, saga,
procuratore, controllo del procuratore), rinnovo, Nazionale, infortunio, scelte del mister (MISTER173), interviste non
settimanali, traguardi (`milestoneModal`), presentazione, ritiro. Primavera: la verifica e i momenti passano da soli
anche lì (stessa corsa). Nessun campo salvato, nessun bump SAVE, GAME_VERSION non toccata.

## 5. Misura dopo
Stessa sonda, verde: **53 fermate in 3 stagioni (17-19 a stagione), 39 partite chiave**; delle 14 finestre, 8 sono il
controllo del procuratore che la sonda non sa aprire (scheda Agente) e quindi riferma ogni settimana 20-23 per
costruzione; al giocatore vero ferma una volta. Restano 2-3 fermate non-partita a stagione (mister, procuratore, prestito
di un compagno, intervista sorpresa). Le partite chiave sono ora ~75% delle fermate: se il PO le trova ancora troppe, la
leva è `posta165` (lo «scontro diretto in classifica» per una squadra di metà classifica pesa 14-15 fermate su 3 stagioni).

## 6. Controlli
- `npm run salto-660` (nuovo, riga MAPPA src/18|src/10): verde 7/7 (5 routine passano da sole, procuratore e scelta del
  mister fermano), **rosso `__CPM_NO_G660` bocciato 5/5** (fermate di prima: verifica, momento di carriera, offerta,
  mercato concessionario, seguito).
- Guardiani del tasto: salta-163, momento-165, momento-165b, momento-173, momento-185, momento-194 → tutti VERDI.
- `npm run mappa-unica` verde.
- Giro `node ci-runner.mjs giro salto-660` (guardiano + 17 sentinelle): vedi §7.

## 7. Esito del giro di controllo
`node ci-runner.mjs giro salto-660` su 7.999.260 + questa modifica: **18/18 verdi** (salto-660, mappa-unica, test:logic,
save-compat, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237,
career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97 e le altre). Non girati: la mappa intera (la gira il treno).

## 8. Aperto
- Se le partite chiave restano troppe per il PO: regola `posta165` (scontro diretto in classifica a metà classifica).
- Severità delle simulate: fuori da questo giro (PO-360 decisa, PO-830 in coda).
