#!/usr/bin/env node
/* [giro 810, PO-1054/1046] SONDA: dove sta il compagno al lancio, fra corse della stessa scena.
   CPM_SCENE=gi:ai,... · CPM_CORSE · CPM_STESSA=1 (scene in fila su una pagina per corsa) · CPM_EXTRA=flag,flag
   Testimone __CPM_TIRO801 (tiro/testa/costruzione) o __CPM_PASS795 (passaggio). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep, waitBallSettle } from './lib/harness.mjs';
const CORSE = +(process.env.CPM_CORSE || 3);
const SCENE = (process.env.CPM_SCENE || '126:0,27:0,38:0').split(',').map(x => x.split(':').map(Number));
const extra = process.env.CPM_EXTRA || '', STESSA = !!process.env.CPM_STESSA, ESITO = process.env.CPM_ESITO || 'success';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function apri() { const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  await page.addInitScript(x => { window.__CPM_GLB = false; if (x) for (const k of x.split(',')) window[k] = 1; }, extra);
  await openMatch(page, port); await sleep(600); return page; }
const out = {};
for (let c = 0; c < CORSE; c++) { const fissa = STESSA ? await apri() : null;
  for (const [gi, ai] of SCENE) { const page = fissa || await apri();
    if (+process.env.CPM_TRACCIA === gi) await page.evaluate(i => { window.__CPM_TR810 = []; if (i) window.__CPM_TR810I = +i; }, process.env.CPM_TR_I || "");
    await forceSituation(page, gi, { settle: 400, choose: true });
    await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
    await page.evaluate(([a, e]) => { window.__CPM_TIRO801 = []; window.__CPM_PASS795 = []; window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(a); }, [ai, ESITO]);
    let p = null; for (let k = 0; k < 40 && !p; k++) { await sleep(100); p = await page.evaluate(() => { const a = (window.__CPM_PASS795 || [])[0]; if (a) return { ...a, w: 'pass' }; const t = (window.__CPM_TIRO801 || [])[0]; return t ? { ...t, w: 'tiro' } : null; }); }
    if (p && +process.env.CPM_TRACCIA === gi) { await sleep(300); p.tr = await page.evaluate(() => window.__CPM_TR810); }
    (out[gi + ':' + ai] = out[gi + ':' + ai] || []).push(p); if (!fissa) await page.close(); }
  if (fissa) await fissa.close(); }
await b.close(); srv.close();
for (const k in out) { const rr = out[k];
  console.log(`gi${k}:`);
  for (const p of rr) { if (!p) { console.log('   —'); continue; } const cc = p.c810 || p.c798 || [];
    const r = cc.find(q => q[0] === p.ri);
    console.log(`   ${p.w} ri #${p.ri} → ${p.tx},${p.tz} · ricevente ${r ? JSON.stringify(r) : '—'}`);
    console.log(`      compagni ${JSON.stringify(cc.map(q => [q[0], q[1], q[2]]))}`); } }
for (const k in out) for (const p of out[k]) if (p && p.tr) { console.log(`traccia gi${k}:`); let prev = ''; for (const r of p.tr) { const sig = r[1] + r[6] + r[7]; if (sig !== prev || r[1] === 'hl_choose' || process.env.CPM_TR_I) console.log('   ' + JSON.stringify(r)); prev = sig; } }
if (process.env.CPM_JSON) console.log('JSON ' + JSON.stringify(out));
