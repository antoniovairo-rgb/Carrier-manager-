#!/usr/bin/env node
/* [giro 798, PO-1042] SONDA: cosa muove il compagno prima del lancio del passaggio, fuori dal seme?
   Due (o CPM_CORSE) corse, pagina nuova per scena, pallone assestato, esito «success». Al lancio il testimone
   __CPM_PASS795 porta `c798`: per ogni compagno [indice, posizione viva x,z, bersaglio grezzo AI x,z,
   bersaglio commesso x,z, punto logico x,y]. Si confrontano le corse compagno per compagno. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep, waitBallSettle } from './lib/harness.mjs';
const CORSE = +(process.env.CPM_CORSE || 2);
const SCENE = (process.env.CPM_SCENE || '121,186,152,27,38,180,174,18,111,24,79,25').split(',').map(Number);
const extra = process.env.CPM_EXTRA || '';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const out = {};
const STESSA = !!process.env.CPM_STESSA; // una pagina per corsa, scene in fila (come in partita: la scena prima lascia i corpi dove sono)
async function apri() { const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  await page.addInitScript(x => { window.__CPM_GLB = false; if (x) for (const k of x.split(',')) window[k] = 1; }, extra);
  await openMatch(page, port); await sleep(600); return page; }
for (let c = 0; c < CORSE; c++) { let fissa = STESSA ? await apri() : null; for (const gi of SCENE) {
  const page = fissa || await apri();
  await forceSituation(page, gi, { settle: 400, choose: true });
  await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
  const att = (process.env.CPM_ATTESA || '0').split(',').map(Number); await sleep(att[c % att.length]); /* attesa diversa per corsa: il punto dipende dal tempo di lettura? */
  const t0 = await page.evaluate(() => { window.__CPM_PASS795 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); return performance.now(); });
  let p = null; for (let k = 0; k < 30 && !p; k++) { await sleep(100); p = await page.evaluate(() => (window.__CPM_PASS795 || [])[0] || null); }
  if (p) p.lag = Math.round(p.ht - t0);
  (out[gi] = out[gi] || []).push(p); if (!fissa) await page.close();
} if (fissa) await fissa.close(); }
await b.close(); srv.close();
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
for (const gi of SCENE) {
  const rr = out[gi]; if (rr.some(x => !x)) { console.log(`gi${gi}: —`); continue; }
  const righe = rr.map(p => { const r = p.c798.find(q => q[0] === p.ri);
    return `#${p.ri}→${p.tx},${p.tz}` + (r ? ` vivo ${r[1]},${r[2]} grezzo ${r[3]},${r[4]} commesso ${r[5]},${r[6]} chi ${r[13]}` : ''); });
  const uguali = rr.every(p => p.ri === rr[0].ri && Math.abs(p.tx - rr[0].tx) < 0.05 && Math.abs(p.tz - rr[0].tz) < 0.05);
  console.log(`gi${gi}: ${uguali ? 'UGUALE' : 'DIVERSO'} | ` + righe.join(' | '));
}
console.log('JSON ' + JSON.stringify(out));
