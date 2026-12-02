#!/usr/bin/env node
/* [giro 492 · PO-715 «serata presentazione, le porte non sono posizionate bene ed i riflettori si vedono male»] GUARDIANO NON-gate
   serata-492, GLB acceso, notte congelata (__CPM_TOD=night), vista da PC, serata vera aperta dalla carriera (FC Augsburg, stagione 3,
   stadio «legacy» come nella foto del PO). Misure da misura-492.mjs:
     1) PORTE      scarto dei pali dalla linea di fondo dipinta: |m| <= 0,05 e <= 3 px a schermo; rotazione <= 0,5 gradi
     2) RIFLETTORI un alone per testata (aloni >= teste >= 4) e testata leggibile: altezza apparente >= 0,03 del quadro
   Rosso window.__CPM_NO_G492 (prato e torri della 7.999.221) deve cadere su ENTRAMBE: porte a >= 2 m dalla linea e zero aloni.
   «Non giudicato» (errore, porte non trovate, nessuna testata in quadro) = rosso. Verde e rosso stampati per ultimi. */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser } = await import('./lib/harness.mjs');
const { misura492 } = await import('./misura-492.mjs');
const SC_M = 0.05, SC_PX = 3, ROT = 0.5, ALT_Q = 0.03, SC_ROSSO = 2;
fs.mkdirSync('out/g492', { recursive: true });
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const [V, R] = await Promise.all([misura492(browser, port, 'pc', [], null), misura492(browser, port, 'pc', ['__CPM_NO_G492'], null)]);
await browser.close(); srv.close();
const giudica = m => { const ko = [];
  if (!m || m.errore) return ['non giudicato: ' + (m && m.errore)];
  if (m.porte.some(p => p.errore)) return ['non giudicato: porte non trovate'];
  for (const p of m.porte) { if (!(Math.abs(p.scartoM) <= SC_M && p.scartoPx <= SC_PX)) ko.push(`porta lato ${p.lato}: ${p.scartoM} m / ${p.scartoPx} px dalla linea di fondo`);
    if (!(Math.abs(p.rotGradi) <= ROT)) ko.push(`porta lato ${p.lato} ruotata di ${p.rotGradi} gradi`); }
  const f = m.fari; if (!f.testeInQuadro) ko.push('non giudicato: nessuna testata di riflettore in quadro');
  else { if (!(f.teste >= 4 && f.aloni >= f.teste)) ko.push(`aloni ${f.aloni} su ${f.teste} testate`); if (!(f.testaAltQ >= ALT_Q)) ko.push(`testata alta ${f.testaAltQ} del quadro < ${ALT_Q}`); }
  return ko; };
const kv = giudica(V), kr = giudica(R);
const cade = R && !R.errore && R.porte.every(p => !p.errore && Math.abs(p.scartoM) >= SC_ROSSO) && R.fari.aloni === 0;
fs.writeFileSync('out/g492/serata-492.json', JSON.stringify({ verde: V, rosso: R }, null, 1));
const breve = m => m && !m.errore ? { porte: m.porte.map(p => `${p.lato}: ${p.scartoM} m ${p.scartoPx} px ${p.rotGradi}°`), fari: m.fari } : m;
console.log('verde ' + JSON.stringify(breve(V)) + (kv.length ? ' · rilievi: ' + kv.join(' · ') : ''));
console.log('rosso (__CPM_NO_G492) ' + JSON.stringify(breve(R)) + ' · rilievi: ' + kr.join(' · '));
if (kv.length || !cade) { console.log('❌ serata-492 — ' + (kv.length ? 'verde con rilievi' : '') + (cade ? '' : ' il rosso __CPM_NO_G492 non cade su porte e aloni')); process.exit(1); }
console.log('✅ serata-492 verde (porte sulla linea di fondo, riflettori a volume con alone) e il rosso __CPM_NO_G492 cade');
