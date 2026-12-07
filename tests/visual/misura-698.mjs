#!/usr/bin/env node
/* SONDA giro 698 (PO-868) — «sotto forzatura hl_result si chiude?». Scene forzate col pilota del banco (come misura-598: corpi GLB accesi,
   teatro acceso, __CPM_CINE), esito chiesto, poi si guarda per `CPM_DOPO` secondi DI SCENA (default 16) cosa succede dopo la risoluzione:
   quando (in secondi di scena) la fase lascia hl_result, quando il gioco chiama handleContinue (registro __CPM_CONT461, gia' esistente),
   quando il testimone di fine scena __CPM_FINE698 cresce, e quando il renderer smette di dichiararsi occupato (__CPM_CB95).
   Non giudica: stampa. Uso: node misura-698.mjs · CPM_SCENE=18,47 · CPM_ESITO=success,fail · CPM_FLAG=__CPM_NO_G698 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
export async function misura698(b, port, { flags = '', scene = [18, 47, 111, 158], esiti = ['success', 'fail'], dopo = 16, prima = 1.2, basta = false } = {}) { /* basta: smette di guardare 0,5 s di scena dopo la fine segnata */
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_REC = true; (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
  await openMatch(page, port, { name: 'Fine698' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await page.evaluate(() => { const C = window.__CPM_SC663 = { s: 0, fr: 0, w0: performance.now() }; let last = performance.now(); const L = (now) => { const raw = (now - last) / 1000; last = now; if (!window.__CPM_FROZEN) { C.s += Math.min(Math.max(raw, 0), 0.05); C.fr++; } requestAnimationFrame(L); }; requestAnimationFrame(L); });
  const sc = () => page.evaluate(() => window.__CPM_SC663.s);
  const out = [];
  for (const gi of scene) for (const es of esiti) {
    await page.evaluate(([i]) => { window.__CPM_FROZEN = false; window.__CPM_FORCE_SIT(i, true); }, [gi]); const s0 = await sc();
    const w0 = Date.now(); while ((await sc()) - s0 < prima && Date.now() - w0 < 60000) await sleep(50);
    const n0 = await page.evaluate(() => ({ c: (window.__CPM_CONT461 || []).length, f: (window.__CPM_FINE698 || []).length }));
    await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es); const s1 = await sc();
    const r = { gi, es, esce: null, cont: null, fine: null, libero: null, ultimaFase: null, fineRec: null };
    const w1 = Date.now(); let s = s1;
    while (Date.now() - w1 < 150000) { await sleep(120); const q = await page.evaluate(() => { const c = window.__CPM_CB95 && window.__CPM_CB95(); return { ph: window.__CPM_PHASE && window.__CPM_PHASE(), s: window.__CPM_SC663.s, c: (window.__CPM_CONT461 || []).length, f: (window.__CPM_FINE698 || []).length, busy: c ? !!(c.on && (c.tl || c.arc || c.pa)) : null, rec: (window.__CPM_FINE698 || []).slice(-1)[0] || null }; });
      s = q.s; const d = +(s - s1).toFixed(2); r.ultimaFase = q.ph;
      if (r.esce == null && q.ph !== 'hl_result' && d > 0.3) r.esce = d;
      if (r.cont == null && q.c > n0.c) r.cont = d;
      if (r.fine == null && q.f > n0.f) { r.fine = d; r.fineRec = q.rec; }
      if (r.libero == null && q.busy === false && d > 0.3) r.libero = d;
      if (d >= dopo || (basta && r.fine != null && d >= r.fine + 0.5)) break; }
    r.scena = +(s - s1).toFixed(2); if (process.env.CPM_DIAG) r.diag = await page.evaluate(() => ({ dur: window.__CPM_RESULT_DUR, w: (window.__CPM_WAIT461 || []).length, wl: (window.__CPM_WAIT461 || []).slice(-2), paused: window.__CPM_STATE && window.__CPM_STATE().paused, forced: window.__CPM_FORCED_MODE }));
    out.push(r);
    await page.evaluate(() => { window.__CPM_FROZEN = true; });
  }
  const fps = await page.evaluate(() => window.__CPM_SC663.fr / ((performance.now() - window.__CPM_SC663.w0) / 1000));
  await ctx.close(); return { errori, out, fps: +fps.toFixed(1) };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const R = await misura698(b, port, { flags: process.env.CPM_FLAG || '', scene: (process.env.CPM_SCENE || '18,47,111,158').split(',').map(Number), esiti: (process.env.CPM_ESITO || 'success,fail').split(','), dopo: +(process.env.CPM_DOPO || 16) });
  console.log('fps', R.fps, 'errori', R.errori.slice(0, 3));
  for (const o of R.out) console.log(`gi${o.gi}/${o.es} · scena guardata ${o.scena} s · esce da hl_result ${o.esce ?? 'MAI'} · handleContinue ${o.cont ?? 'mai'} · fine698 ${o.fine ?? 'mai'} · 3D libero ${o.libero ?? '—'} · fase ${o.ultimaFase}${o.fineRec ? ' · rec ' + JSON.stringify(o.fineRec) : ''}${o.diag ? ' · diag ' + JSON.stringify(o.diag) : ''}`);
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
