#!/usr/bin/env node
/* GUARDIANO giro 746 (PO-991) — LA PUNIZIONE FUORI ESCE FUORI DAI PALI, E NESSUN PORTIERE LA RESPINGE.

   Voce nata dal giro 738: sul rigore fuori senza la 393 la finta respinta 7.514 spingeva il pallone di lato come se il portiere l'avesse
   toccato. Il caso del gioco vero che ci passava ancora era la PUNIZIONE diretta fuori: bersaglio _rz*7 scalato per q, cioe' dentro i pali.
   Misura madre (misura-367, gi13/78/81 forzate «wide», 9 corse, corpi accesi, main del giro 738): bersaglio |z| 0,25-2,66, arco chiuso a
   x 41,8-44,3 davanti alla porta, post-arco «deflect» con la respinta 7.514; dall'arrivo in poi il pallone si allontana dal bersaglio di
   1,48-4,45 m (9 su 9), su gi81 da +0,6 a -3,8 passando davanti allo specchio, e si ferma a 0,07-0,81 m dal palo.

   Strumento: lo stesso di misura-367/tiri-367 (traccia della mesh del pallone in tempo di scena, porta dalle mesh, corpi GLB accesi, un
   browser nuovo per tiro). Esito forzato «fuori» (wide). Campione dichiarato: tre punizioni dirette (gi13 a giro · gi78 curva a rientrare ·
   gi81 botta sopra la barriera), DUE volte per braccio.
   VERDE, per ogni punizione: (1) l'esito non cambia (wide in ogni fotogramma, nessun post-arco di rete/legno, mai in porta, tabellone
   fermo); (2) all'uscita non e' nello specchio ed esce ad almeno 0,5 m dal palo; (3) nessuna spinta: dall'arrivo in poi il pallone resta
   entro 0,35 m dal bersaglio deciso al calcio; (4) lo scarto dal palo non supera 1,5 m (il tetto piu' basso di tiri-367).
   ROSSO (window.__CPM_NO_G746 = comportamento di prima): almeno 4 punizioni su 6 spinte oltre 0,35 m dal bersaglio (misurato 9 su 9,
   minimo 1,48). Un tiro non giudicabile e' ROSSO.
     CPM_CHROME=… node punizione-746.mjs     CPM_SOLO=verde|rosso   CPM_PAR=n (default 3) */
import { startServer } from './lib/harness.mjs';
import { tiro, misura } from './misura-367.mjs';

const SOLO = process.env.CPM_SOLO || '', PAR = +(process.env.CPM_PAR || 3), REP = 2;
const SC = [['13', '0', 'a-giro'], ['78', '0', 'curva-rientro'], ['81', '0', 'botta']].map(([gi, ai, fam]) => ({ gi, ai, fam }));
const f = (v, d = 2) => v == null ? '—' : (+v).toFixed(d);

async function braccio(port, nome) {
  if (nome === 'rosso') process.env.CPM_NO746 = '1'; else delete process.env.CPM_NO746; /* misura-367 lo legge al lancio di ogni pagina */
  const lavori = []; for (const sc of SC) for (let r = 0; r < REP; r++) lavori.push(sc);
  const ris = []; let nx = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (nx < lavori.length) { const sc = lavori[nx++];
    let o = await tiro(null, port, sc, {}); if (o.skip && /^errore/.test(o.skip)) o = await tiro(null, port, sc, {}); /* un guasto del browser si riprova una volta */
    const m = misura(o); ris.push({ sc, o, m });
    console.log(`  [${nome}] gi${sc.gi} ${sc.fam.padEnd(14)} ` + (m.nonGiud ? 'NON GIUDICATO: ' + m.nonGiud : m.nonLinea ? `non arriva alla linea (x max ${f(m.xMax, 1)})` : `bersaglio z ${f(m.atz)} · fine arco x ${f(m.ax, 1)} z ${f(m.az)} · uscita z ${f(m.cz)} → ${f(m.lato)} m dal palo · spinta ${f(m.spinta)} m · post-arco ${m.post.join('/')}`)); } }));
  return ris;
}

function giudica(nome, ris) {
  const motivi = [];
  for (const r of ris) { const m = r.m, chi = `gi${r.sc.gi} ${r.sc.fam}`;
    if (m.nonGiud) { motivi.push(`${chi}: non giudicato (${m.nonGiud})`); continue; }
    if (m.nonLinea) { motivi.push(`${chi}: non giudicato (il pallone non arriva alla linea, x max ${f(m.xMax, 1)})`); continue; }
    if (r.o.errs && r.o.errs.length) motivi.push(`${chi}: errore di pagina ${r.o.errs[0]}`);
    if (nome === 'rosso') continue;
    if (m.tipi.length !== 1 || m.tipi[0] !== 'wide') motivi.push(`${chi}: (1) l'esito cambia (${m.tipi.join('/')})`);
    if (m.post.some(p => /in_net|hit_post/.test(p))) motivi.push(`${chi}: (1) post-arco ${m.post.join('/')}`);
    if (m.inRete) motivi.push(`${chi}: (1) il pallone entra in porta`);
    if (r.o.esito && r.o.esito.score0 !== r.o.esito.score) motivi.push(`${chi}: (1) il tabellone si muove`);
    if (m.nelloSpecchio || m.lato < 0.5) motivi.push(`${chi}: (2) esce a ${f(m.lato)} m dal palo (minimo 0,5)`);
    if ((m.spinta ?? 0) > 0.35) motivi.push(`${chi}: (3) spinto a ${f(m.spinta)} m dal bersaglio dell'arco (tetto 0,35)`);
    if (m.lato > 1.5) motivi.push(`${chi}: (4) esce a ${f(m.lato)} m dal palo (tetto 1,5)`);
  }
  if (nome === 'rosso') { const g = ris.filter(r => r.m.spinta != null), sp = g.filter(r => r.m.spinta > 0.35).length;
    console.log(`[rosso] spinta dal bersaglio (m): ${g.map(r => f(r.m.spinta)).join(' · ')}`);
    if (sp < 4) motivi.push(`il rosso non riproduce: ${sp} punizioni su ${ris.length} spinte oltre 0,35 m (servono 4)`); }
  return motivi;
}

const srv = await startServer(); const port = srv.address().port; let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue;
  const motivi = giudica(nome, await braccio(port, nome));
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${nome === 'rosso' ? 'senza la correzione la punizione fuori viene spinta dalla finta respinta' : 'ogni punizione fuori esce oltre il palo, senza spinta'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ punizione-746 ROSSO' : '\n✅ punizione-746 VERDE (verde + rosso)');
srv.close(); setTimeout(() => process.exit(esito), 200);
