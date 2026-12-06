import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from '/home/user/Carrier-manager-/tests/visual/lib/harness.mjs';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const CLIP=process.env.CPM_CLIP||'mx-soccer-tackle';
const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
await page.addInitScript(([c,fl]) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_VAR23_FORZA = { tackle: c }; window.__CPM_G664 = []; window.__CPM_CADUTA8 = {}; (fl||'').split(',').filter(Boolean).forEach(f=>window[f]=1); }, [CLIP, process.env.CPM_FLAG||'']);
await openMatch(page, port, { name: 'Misura664' });
await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
await forceSituation(page, 150, { settle: 900, choose: true }); await sleep(1500);
await page.evaluate(() => { window.__CPM_G664 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
const t0=Date.now(); while(Date.now()-t0<30000){ await sleep(500); const n=await page.evaluate(()=>{const W=window.__CPM_G664;return W.length?W[W.length-1].c:0}); if(n>4.5)break; const ph=await page.evaluate(()=>window.__CPM_PHASE&&window.__CPM_PHASE()); if(ph!=='hl_result'&&Date.now()-t0>3000)break;}
const W=await page.evaluate(()=>({w:window.__CPM_G664,ph:window.__CPM_PHASE&&window.__CPM_PHASE(),c8:window.__CPM_CADUTA8}));
for(const r of W.w) console.log(r.c, r.g, r.clip, r.t, 'gw', r.gw, 'bac', r.b, 'testa', r.h, '|', r.vv);
console.log('fase', W.ph, JSON.stringify(W.c8));
await ctx.close(); await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
