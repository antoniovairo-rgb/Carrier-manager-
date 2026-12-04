#!/usr/bin/env node
/* [giro 571] SONDA (non guardiano): ripete la scena «partita» di spalle-146 (highlight + premiazione) N volte sullo stesso build e stampa,
   per ogni campione «da fermo» dell'highlight, quota spalle/anche (qS*H/Aj, soglia -0,43) e per l'eroe in premiazione spalle/statura (SjH,
   soglia 0,28). Serve a dire se il guardiano e' instabile e dove. Uso: CPM_N=4 node misura-571.mjs */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const M = await import('./spalle-146-scene.mjs');
const N = +(process.env.CPM_N || 3);
const srv = await M.startServer(); const port = srv.address().port; const browser = await M.launchBrowser();
for (let i = 0; i < N; i++) {
  const S = await M.scenaPartita(browser, port, { width: 360, height: 800 }, false, 'misura571-' + i);
  const r3 = x => x == null ? null : +x.toFixed(3);
  const hl = S.filter(x => x.scena === 'highlight' && x.H && !/^gesto/.test(x.fase || '')).map(x => `${x.fase}/${x.chi}:${r3(x.qS * x.H / x.Aj)}`);
  const pr = S.filter(x => x.scena === 'premiazione' && x.chi === 'eroe').map(x => ({ SjH: x.SjH, H: x.H, Sj: x.Sj, Aj: x.Aj, SjAj: x.SjAj, qS: x.qS, sx: x.sx, sy: x.sy }));
  const tr = S.find(x => x.chi === 'trofeo');
  const err = S.filter(x => x.errore).map(x => x.errore);
  console.log(`GIRO ${i} highlight[${hl.join(' ')}] premiazione ${JSON.stringify(pr)} cer ${JSON.stringify(tr && tr.prem24)} mani ${JSON.stringify(tr && tr.mani137)} ${err.join('|')}`);
}
await browser.close(); srv.close();
