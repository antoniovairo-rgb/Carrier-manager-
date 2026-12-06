#!/usr/bin/env node
/* SONDA giro 682 (PO-879) — stampa. Per le scene difensive forzate (corpi GLB accesi, teatro acceso) dice quale gesto suona l'EROE
   nelle fasi hl_* (testimone __CPM_GST, solo __CPM_REC) e quale gesto difensivo ha deciso il motore (hlDefGesto, da __CPM_SCIV381).
   Uso: node misura-682.mjs  CPM_SCENE=18,19  CPM_ESITO=success,fail  CPM_FLAG=... */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
const flags = process.env.CPM_FLAG || '';
await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_REC = 1; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
await openMatch(page, port, { name: 'Sonda682' });
await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
const scene = process.env.CPM_SCENE ? process.env.CPM_SCENE.split(',').map(Number) : await page.evaluate(() => SITUATIONS.map((s, i) => s && s.type === 'def' ? i : -1).filter(i => i >= 0));
const esiti = (process.env.CPM_ESITO || 'success,fail').split(',');
await page.evaluate(() => { const R = window.__CPM_R682 = { v: {} }; const L = () => { try { const g = window.__CPM_GST, s = window.__CPM_SCIV381 && window.__CPM_SCIV381(); const ph = window.__CPM_PHASE && window.__CPM_PHASE();
  if (ph && ph.indexOf('hl_') === 0 && s && s.sk) { const k = s.sk; const e = R.v[k] || (R.v[k] = { dg: {}, cur: {}, cn: {}, act: {} }); e.dg[s.dg || '-'] = 1; if (g) { e.cur[g.cur || '-'] = (e.cur[g.cur || '-'] | 0) + 1; e.cn[g.cn || '-'] = (e.cn[g.cn || '-'] | 0) + 1; }
    const st = window.__CPM_STATE && window.__CPM_STATE(); const a = st && st.act; if (a) e.act[(a.t || '-') + '/' + a.ht] = 1; } } catch (e) { R.err = String(e); } requestAnimationFrame(L); }; requestAnimationFrame(L); });
for (const gi of scene) for (const es of esiti) {
  await page.evaluate(() => { window.__CPM_FROZEN = false; });
  await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500);
  const sk = await page.evaluate(() => { const s = window.__CPM_SCIV381 && window.__CPM_SCIV381(); return s && s.sk; });
  await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es);
  const t0 = Date.now(); while (Date.now() - t0 < 9000) { await sleep(300); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph !== 'hl_result' && Date.now() - t0 > 1500) break; }
  const v = await page.evaluate((k) => window.__CPM_R682.v[k] || null, sk);
  const txt = await page.evaluate((i) => { const s = SITUATIONS[i]; return s ? String(s.text || s.title || '').slice(0, 40) : ''; }, gi);
  console.log(`gi${gi} ${es.padEnd(7)} ${txt.padEnd(40)} dg=${v ? Object.keys(v.dg).join('|') : '?'} act=${v ? Object.keys(v.act).join('|') : '?'} cur=${v ? JSON.stringify(v.cur) : '?'} cn=${v ? JSON.stringify(v.cn) : '?'}`);
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
