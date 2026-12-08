#!/usr/bin/env node
/* GUARDIANO giro 367 (PO-651) — UN TIRO SBAGLIATO DELL'EROE ESCE DI UNA DISTANZA CREDIBILE, E RESTA UN TIRO SBAGLIATO.

   Taccuino PO 7.999.208: «quando l'eroe sbaglia una conclusione a volte la palla esce davvero di tanto, ridimensiona le distanze!».
   Misura madre (misura-367, 69 tiri fuori, corpi accesi): scarto dal palo all'uscita mediana 0,99 m · 90° 2,45 · massimo 7,47;
   dopo l'uscita il pallone rimbalzava e scivolava lungo il fondo fino a 11,68 m dal palo (gli veniva data la respinta di una parata).

   Strumento: lo stesso di misura-367 — traccia del pallone (mesh) in tempo di scena, porta letta dalle mesh della stessa scena, corpi
   GLB accesi, un browser nuovo per tiro. Esito forzato «fuori» (wide) come lo assegna il motore.
   CAMPIONE DICHIARATO: otto scene, una per famiglia di tiro/testa (da fuori, potenza, di prima, uno contro uno, a giro, pallonetto,
   volee, testa), ciascuna DUE volte nel verde: una «provocata» (il bersaglio di lato della variante messo a ±11 dal gancio di solo
   collaudo __CPM_PZ367: e' il valore che giro e secondo palo sorteggiano da soli, 6-13) e una «naturale» (sorteggio del gioco);
   piu' punizione e rigore naturali. Nel rosso (window.__CPM_NO_G367) solo le otto provocate, piu' tre rigori fuori con window.__CPM_NO_G393 (giro 393: almeno due a meno di 0,5 m dal palo o nello specchio); nel verde anche il rigore passa ad almeno 0,5 m dal palo.
   VERDE, per ogni tiro:
     (1) l'esito non cambia: il motore dichiara «wide» in ogni fotogramma, nessun post-arco di rete o di legno, il pallone non entra
         mai in porta, il tabellone non si muove;
     (2) e' fuori davvero: all'uscita non sta nello specchio; tiri e colpi di testa passano ad almeno 0,5 m dal palo;
     (3) distanza credibile: all'uscita lo scarto dal palo non supera il tetto 1,0 + 0,10 × distanza del tiro (fra 1,5 e 4,0 m), +0,35 di
         tolleranza di campionamento;
     (4) nessuna spinta dopo il volo: tiri e colpi di testa arrivano sul fondo entro 0,35 m dal bersaglio deciso al calcio, e dopo
         l'arrivo il pallone non si allontana dal palo piu' di 1,2 m.
   ROSSO: almeno tre tiri provocati su otto escono oltre 4,35 m dal palo, e almeno quattro arrivano sul fondo a piu' di 0,35 m dal
   bersaglio dell'arco (la spinta della finta respinta: misurato 7 su 8, da 0,41 a 5,31 m). Soglie fissate
   DOPO la misura: in due corse senza la correzione sono usciti larghi sempre gli stessi quattro (potenza 7,3 · di prima 7,3-7,4 · a giro
   8,0-8,1 · volee 6,9-10,2 m dal palo) con scivolata massima 4,4 e 4,7 m; negli altri quattro la vecchia ricerca cambiava lato.
   Un tiro non giudicabile (corpi spenti, porta non letta, esito diverso, calcio non campionato, linea non raggiunta) e' ROSSO.
     CPM_CHROME=… node tiri-367.mjs     CPM_NO_G680=1 (attese di parete, giro 680: deve uscire rosso)   CPM_SOLO=verde|rosso   CPM_PAR=n (default 3)   CPM_FOTO=1 (foto prima/dopo in docs/collaudo-po) */
import path from 'node:path';
import { ROOT, startServer } from './lib/harness.mjs';
import { tiro, misura } from './misura-367.mjs';

const SOLO = process.env.CPM_SOLO || '', PAR = +(process.env.CPM_PAR || 3), FOTO = !!process.env.CPM_FOTO;
const FAM = [['8', '0', 'tiro-da-fuori'], ['3', '1', 'tiro-potenza'], ['62', '1', 'di-prima'], ['0', '0', 'uno-contro-uno'], ['17', '2', 'a-giro'], ['0', '2', 'pallonetto'], ['1', '0', 'volee'], ['86', '0', 'testa']].map(([gi, ai, fam]) => ({ gi, ai, fam }));
const PIAZZATI = [{ gi: '13', ai: '0', fam: 'punizione' }, { gi: '5', ai: '0', fam: 'rigore' }];
/* [giro 680 PO-792] LA SCELTA PARTE A UN NUMERO FISSO DI GIRI DEL CICLO DEL PRESSING, non dopo 300 ms di parete. Nelle scene il portiere avversario
   logico (da cui il 3D prende il bersaglio del portiere, e il blocco del giro 367 il lato libero del tiro fuori) si sposta dell'8% verso la y
   dell'eroe a ogni giro del ciclo del pressing di scena (src/15), che gira a orologio da POLSO (550-700 ms) senza tetto di giri. Con l'attesa di
   parete la scelta cadeva dopo 0 o 1 giri, e col carico dopo di piu': gi62 «di prima» provocato 2 volte su 24 «oltre» il tetto (2,45 · 3,20 m,
   anche da solo). Passando alla sola attesa in tempo di scena (1,5 s) gi62 tornava stabile (36/36) ma sotto carico i giri diventavano 8 e gi86
   (testa) usciva a 5-8 m dal palo. Ora: GIRI680 giri contati (testimone __CPM_PRESS959, in sola lettura) e almeno 0,3 s di scena; misurato
   gi62 12/12 a 2,18-2,21 m e gi86 8/8 a 0,70-1,99 m, con e senza 4 processi a vuoto. Una scena scelta a un numero di giri diverso e' NON
   GIUDICATA (= rosso). CPM_NO_G680=1 rimette le attese di parete (prova del rosso: tutte le scene non giudicate). */
const NO680 = !!process.env.CPM_NO_G680, GIRI680 = 4, PRIMA680 = 0.3, RIP680 = true, RZ738 = 0.02;
const TETTO = d => Math.min(4.0, Math.max(1.5, 1.0 + 0.10 * d));
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);

async function braccio(port, nome) {
  const rosso = nome === 'rosso'; const lavori = [];
  FAM.forEach((sc, i) => lavori.push({ sc, pz: i % 2 ? -11 : 11, foto: FOTO && [1, 2, 4].includes(i) ? path.join(ROOT, 'docs', 'collaudo-po', `367-${sc.fam}-${rosso ? 'prima' : 'dopo'}.png`) : null }));
  if (!rosso) { FAM.forEach(sc => lavori.push({ sc, pz: null })); PIAZZATI.forEach(sc => lavori.push({ sc, pz: null })); }
  /* [giro 680] nel rosso (in tempo di scena) le otto provocate si girano DUE volte e per ogni scena vale la ripetizione peggiore: la spinta della finta
     respinta arriva solo se il portiere si tuffa, e sulla stessa scena alla stessa scena passata capita una volta si' e una no (gi62 rosso a 0,30 s:
     1,39 · 1,44 · 0 · 0 · 0 · 0 m dal bersaglio). Le soglie e i conteggi (3 larghi, 4 spinti su 8 scene) non cambiano. */
  if (rosso && !NO680 && RIP680) FAM.forEach((sc, i) => lavori.push({ sc, pz: i % 2 ? -11 : 11, rip: 1 }));
  /* [giro 393] rosso del rigore fuori: senza la correzione (__CPM_NO_G393) il pallone si ferma a 0,02-0,29 m dal palo (12 corse su 12 sotto 0,5) */
  /* [giro 738 PO-886] RIGORE PROVOCATO. Senza la correzione lo scarto dipendeva dal punto sorteggiato con Math.random (frazione _rz, -0,5..0,5,
     non seminata) e dalla spazzata della finta respinta 7.514 (±4,2 u/s per il verso del tuffo): misurato su 15 rigori 3 oltre 0,5 m (0,71 ·
     0,82 · 1,43), quando il pallone a fine volo stava vicino al palo e la spazzata lo portava oltre prima della scivolata 7.533. In piu' il
     timer di scelta della scena precedente risolveva a volte la scena forzata (3 su 9: rigore «intercepted» senza 393, guardiano timer-738).
     Ora il punto lo fissa la sonda (__CPM_RZ738 = 0,02, bersaglio a 0,12 m dal centro: e' un punto che il gioco sorteggia da solo): rosso
     12 su 12 sotto 0,5 m (0,10-0,24) con due processi a vuoto, e nel verde lo stesso rigore provocato passa a 0,76 m. Conteggio e soglia
     del rosso (2 su 3 sotto 0,5) non cambiano. */
  if (rosso) for (let k = 0; k < 3; k++) lavori.push({ sc: PIAZZATI[1], pz: null, no393: true, rz: RZ738 });
  if (!rosso) lavori.push({ sc: PIAZZATI[1], pz: null, rz: RZ738 });
  const ris = []; let nx = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (nx < lavori.length) { const L = lavori[nx++];
    const op = { rosso: rosso && !L.no393, pz: L.pz, foto: L.foto, no393: !!L.no393, tempoScena: !NO680, prima: PRIMA680, giri: L.no393 ? 0 : GIRI680, rz: L.rz ?? null }; /* il rosso 393 (rigore: portiere fisso sul bersaglio 98;50, il ciclo non lo muove) sceglie a 0,3 s di scena: misurato al 4° giro 1,07 · 0,26 · 0,51 m (uno solo sotto 0,5), a 0,3 s 12 rigori su 12 sotto 0,5 tranne uno (2,20) in quattro corse */
    let o = await tiro(null, port, L.sc, op); if (o.skip && /^errore/.test(o.skip)) o = await tiro(null, port, L.sc, op); /* un guasto del browser si riprova una volta */
    const m = misura(o); if (!m.nonGiud && !(o.sc680 && (L.no393 ? o.sc680.s >= PRIMA680 - 0.001 : o.sc680.giri === GIRI680))) m.nonGiud = `scelta dopo ${o.sc680 ? o.sc680.giri : '?'} giri del pressing di scena (servono ${GIRI680}: e' il portiere logico a decidere il lato)`; ris.push({ ...L, o, m });
    console.log(`  [${nome}] gi${L.sc.gi} ${L.sc.fam.padEnd(14)} ${L.pz == null ? (L.rz != null ? 'provocato' : 'naturale ') : 'provocato'} ` + (m.nonGiud ? 'NON GIUDICATO: ' + m.nonGiud : m.nonLinea ? `non arriva alla linea (x max ${f(m.xMax, 1)})` : `da ${f(m.dist, 0)} m · esce a ${f(m.lato)} m dal palo (tetto ${f(TETTO(m.dist))}) · a ${f(m.daBersaglio)} m dal bersaglio dell'arco · dopo l'uscita fino a ${f(m.dopoLato)} · esito ${m.tipi.join('/')} · post-arco ${m.post.join('/') || '—'}${m.inRete ? ' · IN RETE' : ''}${o.foto ? ' · foto' : ''}`)); } }));
  return ris;
}

function giudica(nome, ris) {
  const motivi = []; const prov = ris.filter(r => r.pz != null);
  for (const r of ris) { const m = r.m, chi = `gi${r.sc.gi} ${r.sc.fam}${r.pz == null && r.rz == null ? '' : ' provocato'}`;
    if (m.nonGiud) { motivi.push(`${chi}: non giudicato (${m.nonGiud})`); continue; }
    if (m.nonLinea) { motivi.push(`${chi}: non giudicato (il pallone non arriva alla linea di fondo, x max ${f(m.xMax, 1)})`); continue; }
    if (r.o.errs && r.o.errs.length) motivi.push(`${chi}: errore di pagina ${r.o.errs[0]}`);
    if (nome === 'rosso') continue;
    const tiroTesta = r.sc.fam !== 'punizione' && r.sc.fam !== 'rigore';
    if (m.tipi.length !== 1 || m.tipi[0] !== 'wide') motivi.push(`${chi}: (1) l'esito cambia (${m.tipi.join('/')})`);
    if (m.post.some(p => /in_net|hit_post/.test(p))) motivi.push(`${chi}: (1) post-arco ${m.post.join('/')}`);
    if (m.inRete) motivi.push(`${chi}: (1) il pallone entra in porta`);
    if (r.o.esito && r.o.esito.score0 !== r.o.esito.score) motivi.push(`${chi}: (1) il tabellone si muove (${r.o.esito.score0} → ${r.o.esito.score})`);
    if (m.nelloSpecchio) motivi.push(`${chi}: (2) all'uscita il pallone e' nello specchio`);
    if ((tiroTesta || r.sc.fam === 'rigore') && m.lato < 0.5 && m.sopra <= 0) motivi.push(`${chi}: (2) esce a ${f(m.lato)} m dal palo (minimo 0,5)`); /* [giro 393] anche il rigore: a 0,02-0,29 m dal palo l'uscita era a volte ancora nello specchio, secondo il fotogramma campionato */
    if (m.lato > TETTO(m.dist) + 0.35) motivi.push(`${chi}: (3) esce a ${f(m.lato)} m dal palo da ${f(m.dist, 0)} m (tetto ${f(TETTO(m.dist))} + 0,35)`);
    if (tiroTesta && m.daBersaglio > 0.35) motivi.push(`${chi}: (4) il pallone arriva sul fondo a ${f(m.daBersaglio)} m dal bersaglio dell'arco (tetto 0,35)`);
    if (m.dopoLato != null && m.dopoLato - m.lato > 1.2) motivi.push(`${chi}: (4) dopo l'uscita scivola di ${f(m.dopoLato - m.lato)} m (tetto 1,2)`);
  }
  if (nome === 'rosso') { const r393 = ris.filter(r => r.no393), g393 = r393.filter(r => r.m.lato != null), s393 = g393.filter(r => r.m.nelloSpecchio || (r.m.lato < 0.5 && r.m.sopra <= 0)).length;
    console.log(`[rosso] rigore fuori senza la correzione 393 (m dal palo): ${r393.map(r => r.m.lato == null ? 'non giudicato' : f(r.m.lato)).join(' · ')}`);
    if (s393 < 2) motivi.push(`il rosso 393 non riproduce: ${s393} rigori fuori su ${r393.length} a meno di 0,5 m dal palo o nello specchio (servono 2)`); }
  if (nome === 'rosso') { const per = {}; for (const r of prov.filter(r => r.m.lato != null)) { const k = r.sc.gi + ':' + r.sc.fam, q = per[k];
      if (!q) per[k] = { ...r, m: { ...r.m } }; else { q.m.lato = Math.max(q.m.lato, r.m.lato); q.m.daBersaglio = Math.max(q.m.daBersaglio, r.m.daBersaglio); q.m.spinta = Math.max(q.m.spinta, r.m.spinta); q.m.dopoLato = Math.max(q.m.dopoLato ?? 0, r.m.dopoLato ?? 0); } }
    const g = Object.values(per), larghi = g.filter(r => r.m.lato > 4.35).length, sciv = Math.max(0, ...g.map(r => r.m.dopoLato - r.m.lato));
    if (larghi < 3) motivi.push(`il rosso non riproduce: ${larghi} tiri provocati su ${g.length} oltre 4,35 m dal palo (servono 3)`);
    /* [giro 738 PO-886] LA SPINTA SI MISURA DALL'ARRIVO IN POI, non nel solo fotogramma d'arrivo. Misurato (gi62 provocato, rosso, 6 corse): la finta
       respinta da' sempre 3,6-5,2 u/s di lato (spostamento 1,1-1,6 m), ma l'arco si chiude a x 48,31-48,38, a un passo dal piano d'arrivo
       (48,45): nel fotogramma d'arrivo il pallone si era mosso di lato 0,00 m in 5 corse su 6 e 1,41 nell'unica in cui l'arco si era chiuso a
       48,06. Il conteggio dipendeva da dove cade l'ultimo fotogramma dell'arco (passo × fotogrammi al secondo): 3, 5, 5 spinti su 8 in tre
       corse. Soglia (0,35 m) e conteggio (4 su 8) non cambiano; nel verde la scivolata dopo l'uscita resta 0,05 m al massimo. */
    const spinti = g.filter(r => Math.max(r.m.daBersaglio, r.m.spinta ?? 0) > 0.35).length;
    console.log(`[rosso] lontano dal bersaglio dell'arco all'arrivo · dall'arrivo in poi (m): ${g.map(r => f(r.m.daBersaglio) + '·' + f(r.m.spinta)).join('  ')} · scivolata massima ${f(sciv)}`);
    if (spinti < 4) motivi.push(`il rosso non riproduce: ${spinti} tiri provocati su ${g.length} arrivano o finiscono a piu' di 0,35 m dal bersaglio dell'arco (servono 4)`); }
  const v = ris.filter(r => r.m.lato != null).map(r => r.m.lato).sort((a, b) => a - b);
  console.log(`[${nome}] ${v.length} tiri giudicati su ${ris.length} · scarto dal palo all'uscita: mediana ${f(v[Math.floor(v.length / 2)])} m · massimo ${f(v[v.length - 1])} m · scivolata massima dopo l'uscita ${f(Math.max(...ris.filter(r => r.m.dopoLato != null).map(r => r.m.dopoLato - r.m.lato)))} m`);
  return motivi;
}

const srv = await startServer(); const port = srv.address().port; let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue;
  const ris = await braccio(port, nome); const motivi = giudica(nome, ris);
  /* braccio e motivo stampati per ultimi */
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${nome === 'rosso' ? 'senza la correzione i tiri provocati escono oltre 4,35 m dal palo e il pallone viene spinto via dal suo bersaglio' : 'ogni tiro sbagliato resta un tiro fuori ed esce di una distanza credibile'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ tiri-367 ROSSO' : '\n✅ tiri-367 VERDE (verde + rosso)');
srv.close(); setTimeout(() => process.exit(esito), 200);
