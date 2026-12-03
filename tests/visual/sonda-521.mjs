#!/usr/bin/env node
/* [giro 521 PO-593] SONDA: il maxischermo copre ancora la coreografia? Misura su TUTTE le 14 tipologie di stadio (il guardiano
   maxischermo-458 ne giudica tre), con il testimone del giro 458 (__CPM_COPRE458: maschere di render con camera e renderer veri).
   Per ogni tipologia: copertura massima della coreografia di casa (ingresso + inno), pixel della coreografia, dimensioni del pannello
   (larghezza/altezza in unita' di scena, prima del 458 e oggi), quota, area del pannello in frazione dello schermo.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers CPM_CASI=provincia:3000,inglese:30000 node sonda-521.mjs
   Solo sonda: non giudica, stampa una riga JSON per caso. */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, ROOT } from './lib/harness.mjs';
import { misura458 } from './sonda-458.mjs';
const DIR = path.join(ROOT, 'tests', 'visual', 'out', 'giro521'); fs.mkdirSync(DIR, { recursive: true });
const CASI = (process.env.CPM_CASI || 'provincia:3000').split(',');
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const mx = (a, k) => a.reduce((m, x) => (x && x[k] != null && x[k] > m ? x[k] : m), 0);
for (const c of CASI) {
  const [tpl, cap] = c.split(':');
  const o = await misura458(b, port, { tpl, cap: +cap, tod: process.env.CPM_TOD || 'night', tipo: process.env.CPM_TIPO || 'finale', rosso: !!process.env.CPM_ROSSO, casa: 'liv', avv: 'wat', gioco: false, hl: false, foto: process.env.CPM_FOTO ? `521-${tpl}` : null, dir: DIR });
  const C = [...o.ingresso, ...o.inno].filter(m => m && !m.errore); const conCoreo = C.filter(m => m.pxCoreo >= 400);
  const scr = 195 * 422;/* il testimone misura a meta' risoluzione CSS */
  const J = o.jumbo || {};
  console.log(JSON.stringify({ caso: o.caso, walk: o.walk, campioni: C.length, conCoreo: conCoreo.length,
    copreMax: +(mx(conCoreo, 'copre') * 100).toFixed(2), copertiMax: +(mx(C.filter(m => m.pxBoard >= 200), 'coperti') * 100).toFixed(2),
    pxCoreoMax: mx(C, 'pxCoreo'), pxBoardMax: mx(C, 'pxBoard'), boardSchermoMax: +(mx(C, 'pxBoard') / scr * 100).toFixed(2),
    cifre: mx(C, 'cifrePx'), w: J.w, h: J.h, x: J.x, y: J.y, lvl: J.lvl, errori: o.errori, errore: o.errore }));
}
await b.close(); srv.close();
