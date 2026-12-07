#!/usr/bin/env node
/* [giro 714 PO-936] SONDA del caso peggiore: il clic su «Ingresso in campo» arriva mentre la scena si sta preparando sulle formazioni.
   Clic VERO (page.mouse) a CPM_ISTANTI ms dall'arrivo sulle formazioni; ritardo misurato dal timestamp dell'evento (e.timeStamp,
   quando il tocco e' nato) al fotogramma con l'attesa disegnata, e al momento in cui la scena e' pronta. Una pagina nuova per istante.
   Uscita: una riga M714 per istante. Tempi del banco. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const IST = (process.env.CPM_ISTANTI || '300,1200,2500,4000,6000,9000').split(',').map(Number);
const EXTRA = process.env.CPM_EXTRA ? JSON.parse(process.env.CPM_EXTRA) : {};
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const ist of IST) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page); const out = { ist };
  try {
    await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; window.__CPM_COMEVERO703 = 1; window.__CPM_T714 = []; Object.assign(window, o.x); if (!localStorage.getItem('cpm-v3')) localStorage.setItem('cpm-v3', JSON.stringify(o.s));
      const T = window.__M714 = { ts: null, dis: null, pronto: null, lunghi: [] }; try { new PerformanceObserver(l => { for (const e of l.getEntries()) T.lunghi.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
      addEventListener('pointerdown', e => { if (T.ts == null && /Ingresso in campo/.test((e.target && e.target.closest && e.target.closest('button') || {}).textContent || '')) { T.ts = e.timeStamp; T.gestito = performance.now();
        const mo = new MutationObserver(() => { if (T.dis == null && document.querySelector('[data-cpm="attesa703"]')) { T.dis = -1; requestAnimationFrame(() => setTimeout(() => { T.dis = performance.now(); }, 0)); } }); mo.observe(document.body, { childList: true, subtree: true });
        const iv = setInterval(() => { const f = window.__CPM_PHASE && window.__CPM_PHASE(); if (f === 'walkout' && window.__CPM_HYPER_COMPILED74 === true && !document.querySelector('[data-cpm="attesa703"]')) { T.pronto = performance.now(); clearInterval(iv); } }, 50); } }, true); }, { s: SAVE, x: EXTRA });
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    for (let k = 0; k < 40; k++) { if ((await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null)) === 'formations') break; await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && /Vedi le formazioni|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '')); if (x) x.click(); }); await sleep(250); }
    const box = await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && (b.textContent || '').includes('Ingresso in campo')); if (!x) return null; x.scrollIntoView({ block: 'center' }); const r = x.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await sleep(ist); let cdp = null; if (process.env.CPM_PROF) { cdp = await page.context().newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); }
    if (box) await page.mouse.click(box.x, box.y);
    if (cdp) { await sleep(+(process.env.CPM_PROFMS || 9000)); const { profile } = await cdp.send('Profiler.stop'); const tc = await page.evaluate(() => window.__M714.ts); const st = profile.startTime / 1000; /* us → ms, stesso orologio monotono? si stampa il tempo per funzione dopo il clic */
      const byId = new Map(profile.nodes.map(n => [n.id, n])); const par = new Map(); for (const n of profile.nodes) for (const c of (n.children || [])) par.set(c, n.id);
      const stk = id => { const o = []; let x = id; while (x != null) { const cf = byId.get(x).callFrame; o.push((cf.functionName || '(anon)') + ':' + cf.lineNumber); x = par.get(x); } return o; };
      let tt = profile.startTime, tClic = null; profile.samples.forEach((id, i) => { tt += profile.timeDeltas[i] || 0; if (tClic == null && stk(id).some(k => k.startsWith('_avvia703'))) tClic = tt; });
      out.trovatoClic = tClic != null;
      let t = profile.startTime; const incl = new Map(); profile.samples.forEach((id, i) => { t += profile.timeDeltas[i] || 0; if (tClic != null && (t < tClic || t > tClic + 3600000)) return; const seen = new Set(); let x = id; while (x != null) { const cf = byId.get(x).callFrame; const k = (cf.functionName || '(anon)') + ':' + cf.lineNumber; if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + (profile.timeDeltas[i] || 0)); } x = par.get(x); } });
      out.prof = [...incl].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, v]) => k + ' ' + Math.round(v / 1000)); }
    const t0 = Date.now(); while (Date.now() - t0 < 60000) { await sleep(300); const T = await page.evaluate(() => window.__M714).catch(() => null); if (T && T.pronto != null && T.dis > 0) break; }
    const T = await page.evaluate(() => window.__M714);
    out.lunghi = T.ts != null ? T.lunghi.filter(x => x[0] + x[1] > T.ts - 500 && x[0] < T.ts + 8000).map(x => [Math.round(x[0] - T.ts), Math.round(x[1])]) : null; out.passi = await page.evaluate(() => (window.__CPM_T714 || []).map(([k, t]) => k + '@' + Math.round(t - window.__M714.ts)).join(' ')); out.input = T.ts != null ? Math.round(T.gestito - T.ts) : null; out.disegnata = T.dis > 0 ? Math.round(T.dis - T.ts) : null; out.pronto = T.pronto != null ? Math.round(T.pronto - T.ts) : null;
  } catch (e) { out.errore = String(e.message).slice(0, 160); }
  console.log('M714 ' + JSON.stringify(out)); await ctx.close();
}
await b.close(); srv.close();
