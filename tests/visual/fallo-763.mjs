#!/usr/bin/env node
/* [giro 763 — PO-876, decisione PO 07/12 «Togliere quella scivolata dal fallo»] GUARDIANO «SUL FALLO IL DIFENSORE NON SCIVOLA CON
   mx-soccer-tackle-3». Rosso __CPM_NO_G763 (src/12, _scegliGesto23: sul fallo il sorteggio di `tackle` toglie tackle-3 dalla rosa).
   Misura: scena 150 RIUSCITA (fallo cercato), corpi GLB accesi, teatro acceso, NESSUNA clip imposta (il sorteggio vero del gioco),
   una pagina per nome (CPM_NOMI, default due). Testimoni scritti dal gioco:
     __CPM_G763  = per ogni scelta della scivolata sul fallo: rosa delle esecuzioni e clip scelta;
     __CPM_SCIV381 (via scene598) = clip davvero suonata dal difensore del fallo e quota dei suoi piedi prima del tocco (dichiarata).
   VERDE: almeno una scelta registrata, nessuna rosa contiene tackle-3, nessun fotogramma del difensore del fallo suona tackle-3.
   ROSSO: la rosa del fallo contiene tackle-3 (il sorteggio puo' darla). Nessuna scelta registrata o corpi spenti: NON GIUDICATO = rosso.
   Uso: node fallo-763.mjs · CPM_SOLO=verde|rosso · CPM_NOMI=Fallo763a,Fallo763b */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598 } from './misura-598.mjs';
const SOLO = process.env.CPM_SOLO || '';
const NOMI = (process.env.CPM_NOMI || 'Fallo763a,Fallo763b').split(',');
const T3 = 'mx-soccer-tackle-3';
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
export async function falli763(b, port, { rosso = false, nomi = NOMI } = {}) {
  const out = [], errori = []; let glb = true;
  for (const nome of nomi) {
    const R = await scene598(b, port, { flags: rosso ? '__CPM_NO_G763' : '', scene: [150], esiti: ['success'], nome, attesa: 25000, leggi: ['__CPM_G763'] });
    glb = glb && R.glb; errori.push(...R.errori);
    const L = R.righe.filter(r => !r.e && !r.gk && r.src === 'fallo' && r.w >= 0.5);
    const clip = [...new Set(L.map(r => r.clip))];
    const prima = L.filter(r => !(r.cad > 0)); let volo = null; for (const r of prima) for (const y of [r.fyL, r.fyR]) if (y != null && (volo == null || y > volo)) volo = y;
    out.push({ nome, scelte: R.extra && R.extra.__CPM_G763 || [], clip, n: L.length, volo });
  }
  return { righe: out, errori, glb };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
    const R = await falli763(b, port, { rosso });
    R.righe.forEach(x => console.log(`[${nome}] ${x.nome}: scelte ${x.scelte.length} · rosa ${x.scelte.length ? x.scelte[0].pool.join(', ') : '—'} · scelta ${x.scelte.map(s => s.scelta).join(', ') || '—'} · clip suonata ${x.clip.join(', ') || '—'} (${x.n} fotogrammi) · piedi prima del tocco fino a ${f(x.volo)} u`));
    const sc = R.righe.flatMap(x => x.scelte);
    if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
    if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
    if (!sc.length) motivi.push('non giudicato: nessuna scivolata sul fallo registrata');
    else if (!rosso) { const conT3 = sc.filter(s => s.pool.includes(T3) || s.scelta === T3).length, suon = R.righe.filter(x => x.clip.includes(T3)).length;
      if (conT3) motivi.push(`${conT3}/${sc.length} scelte con tackle-3 nella rosa`); if (suon) motivi.push(`${suon} pagine con tackle-3 suonata sul fallo`); }
    else { if (!sc.some(s => s.pool.includes(T3))) motivi.push('il rosso non riproduce: tackle-3 non e\' nella rosa del fallo'); }
    righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione il sorteggio del fallo puo\' dare tackle-3' : 'sul fallo tackle-3 non e\' mai nella rosa ne\' suonata'}`);
    if (motivi.length) esito = 1; }
  console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ fallo-763 ROSSO' : '\n✅ fallo-763 VERDE (verde + rosso)');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
}
