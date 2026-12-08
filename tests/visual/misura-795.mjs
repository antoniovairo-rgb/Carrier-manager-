#!/usr/bin/env node
/* [giro 795, PO-1037] SONDA: il bersaglio del passaggio cambia fra due corse sullo stesso seme?
   Per ogni corsa: pagina NUOVA, si forzano le scene di passaggio in ordine fisso (come gesture-window),
   esito forzato «success», si legge il testimone __CPM_PASS475 (origine/bersaglio) e il primo arco. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep, waitBallSettle } from './lib/harness.mjs';
const CORSE = +(process.env.CPM_CORSE || 3);
const SCENE = (process.env.CPM_SCENE || '121,186,111').split(',').map(Number);
const NUOVA = !!process.env.CPM_NUOVA; // pagina nuova per OGNI scena
const extra = process.env.CPM_EXTRA || '';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
async function pagina() {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  await page.addInitScript(x => { window.__CPM_GLB = false; if (x) for (const k of x.split(',')) window[k] = 1; }, extra);
  await openMatch(page, port); await sleep(600); return page;
}
const out = {};
for (let c = 0; c < CORSE; c++) {
  let page = NUOVA ? null : await pagina();
  for (const gi of SCENE) {
    if (NUOVA) page = await pagina();
    await forceSituation(page, gi, { settle: 400, choose: true });
    if (process.env.CPM_ASSESTA) await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
    await page.evaluate(() => { window.__CPM_ARC = null; window.__CPM_PASS475 = []; window.__CPM_PASS795 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
    let primo = null; for (let k = 0; k < 20 && !primo; k++) { await sleep(100); primo = await page.evaluate(() => { const a = window.__CPM_ARC; return a && a.on && a.t ? { t: a.t, dur: +a.dur.toFixed(2) } : null; }); }
    await sleep(1500);
    const p = await page.evaluate(() => (window.__CPM_PASS795 || [])[0] || null);
    (out[gi] = out[gi] || []).push({ arc: primo, p });
    if (NUOVA) await page.close();
  }
  if (!NUOVA) await page.close();
}
await b.close(); srv.close();
for (const gi of SCENE) console.log(`gi${gi}: ` + out[gi].map(r => `${r.arc ? r.arc.dur : '—'}s ${r.p ? `b${r.p.bx},${r.p.bz} rz${r.p.rz} →${r.p.tx},${r.p.tz} #${r.p.ri} d${r.p.dur}` : '—'}`).join(' | '));
console.log('JSON ' + JSON.stringify(out));
