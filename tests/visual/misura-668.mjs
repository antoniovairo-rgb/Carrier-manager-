#!/usr/bin/env node
/* SONDA giro 668 (PO-833) — «sul gol subito l'eroe sta addosso al tiratore». Scene difensive con gesto `lunge` forzate a 'fail'
   (corpi GLB accesi, teatro acceso, come misura-605). Il testimone __CPM_G668 (src/12, blocco giro 644/668, solo banco) da' per scena:
   f (frazione della corda dove cade l'eroe), d0 (scarto laterale iniziale), L (corda), B (pancia), pk (massimo della pancia: 0 = giro 644),
   min (distanza minima in pianta pallone-radice dell'eroe durante il volo), salto (passo massimo del pallone fra due fotogrammi).
   Il gioco oggi non produce f <= 0,08 (nessuna scena): si PROVOCA con window.__CPM_ADDOSSO668={f,d}, che sposta la partenza dell'arco
   (l'eroe resta fermo dov'e').
   Uso: node misura-668.mjs · CPM_SCENE=33,133 · CPM_ADD=0.04,0.06 (f provocati; 'n' = naturale) · CPM_FLAG=__CPM_NO_G668 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
export async function misura668(b, port, { flags = '', scene = [33, 133], prove = ['n'], d = 0, nome = 'Addosso668' } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
  await openMatch(page, port, { name: nome });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const glb = await page.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  const lista = await page.evaluate(() => { const o = []; SITUATIONS.forEach((s, i) => { if (s.type !== 'def') return; const k = (s.actions || []).findIndex(a => a.defGesto === 'lunge'); if (k >= 0) o.push([i, k]); }); return o; });
  const sel = lista.filter(([i]) => scene.includes(i)); const righe = [];
  for (const [gi, k] of sel) for (const pr of prove) {
    await page.evaluate(([pr, d]) => { window.__CPM_FROZEN = false; window.__CPM_G668 = {}; window.__CPM_ADDOSSO668 = pr === 'n' ? null : { f: +pr, d }; }, [pr, d]);
    await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500);
    await page.evaluate((k) => { window.__CPM_FORCE_OUTCOME = 'fail'; window.__CPM_RESOLVE(k); }, k);
    const t0 = Date.now(); while (Date.now() - t0 < 9000) { await sleep(300); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph !== 'hl_result' && Date.now() - t0 > 1500) break; }
    const W = await page.evaluate(() => { const w = window.__CPM_G668 || {}; window.__CPM_ADDOSSO668 = null; return Object.values(w)[0] || null; });
    righe.push({ g: `gi${gi}`, prova: pr, ...(W || { vuoto: true }) });
  }
  await ctx.close(); return { glb, errori, righe };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const R = await misura668(b, port, { flags: process.env.CPM_FLAG || '', scene: (process.env.CPM_SCENE || '33,133').split(',').map(Number), prove: (process.env.CPM_ADD || 'n').split(','), d: +(process.env.CPM_D || 0) });
  console.log('glb', R.glb, '| errori', R.errori.length, R.errori[0] || '');
  for (const r of R.righe) console.log(`  ${r.g.padEnd(6)} prova ${String(r.prova).padEnd(5)} f ${r.f} d0 ${r.d0} L ${r.L} B ${r.B} pk ${r.pk} · pallone-radice minimo ${r.min} · passo max ${r.salto} · fotogrammi ${r.n}${r.vuoto ? ' (testimone vuoto)' : ''}`);
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
