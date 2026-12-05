#!/usr/bin/env node
/* SONDA giro 605 (PO-778) — «l'allungo dell'eroe va verso il pallone?». Scene difensive forzate col pilota del banco, corpi GLB accesi,
   teatro acceso, azione col gesto `lunge` (allungo582), esito success e fail (⚠️ il gioco riconosce 'success'/'fail': il valore 'ok'
   della sonda 598 finiva sempre in FALLITO). A ogni fotogramma delle fasi hl_* legge __CPM_SCIV381 (src/12, sola lettura) sull'eroe:
   distanza piede-pallone (3D e in pianta), quota del pallone, tempo della clip, verso del corpo; e il contesto della scena (esito,
   descrittore della traiettoria difensiva, gol subito, testimone del blocco 605).
   Per ogni intervento: min (3D), hmin (pianta), uMin (tempo di clip al minimo), ang (gradi fra la direzione radice→piede e
   radice→pallone al minimo), passa (il pallone e' passato entro 2 u in pianta dalla radice durante la clip).
   Uso: node misura-605.mjs · CPM_SCENE=45,132 · CPM_ESITO=success,fail · CPM_FLAG=__CPM_NO_G605 · CPM_MAX=40 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
export async function scene605(b, port, { flags = '', scene = null, esiti = ['success', 'fail'], nome = 'Allungo605', max = 40 } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
  await openMatch(page, port, { name: nome });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const glb = await page.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  /* scene: le difensive con un'azione di famiglia lunge; k = indice di quell'azione */
  const lista = await page.evaluate(() => { const o = []; SITUATIONS.forEach((s, i) => { if (s.type !== 'def') return; const k = (s.actions || []).findIndex(a => a.defGesto === 'lunge'); if (k >= 0) o.push([i, k]); }); return o; });
  let sel = scene ? lista.filter(([i]) => scene.includes(i)) : lista; if (!scene && sel.length > max) { const p = sel.length / max; sel = Array.from({ length: max }, (_, j) => sel[Math.floor(j * p)]); }
  await page.evaluate(() => { const R = window.__CPM_R605 = { righe: [], tag: '' }; const L = () => { try { const s = window.__CPM_SCIV381 && window.__CPM_SCIV381();
      if (s && s.errore) R.err = s.errore;
      if (s && s.corpi && !window.__CPM_FROZEN && String(s.fase || '').indexOf('hl_') === 0) for (const c of s.corpi) if (c.eroe && /allungo582/.test(c.clip) && R.righe.length < 60000)
        R.righe.push({ g: R.tag, fase: s.fase, ok: s.ok, dk: s.dk, og: s.og, inb: s.inb, g605: s.g605 ? JSON.stringify(s.g605) : null, g629: s.g629 ? JSON.stringify(s.g629) : null, g644: s.g644 ? JSON.stringify(s.g644) : null, t: c.t, w: c.w, pp: c.piedePalla, py: c.pallaY, rx: c.rx, rz: c.rz, bx: c.bx, bz: c.bz, fpx: c.fpx, epx: c.epx, epz: c.epz, epy: c.epy, fpz: c.fpz, fpy: c.fpy, fx: c.fx });
    } catch (e) { R.err = String(e); } if (window.__CPM_R605 === R) requestAnimationFrame(L); }; requestAnimationFrame(L); });
  const giri = [];
  for (const [gi, k] of sel) for (const es of esiti) {
    await page.evaluate((t) => { window.__CPM_FROZEN = false; window.__CPM_R605.tag = t; }, `gi${gi}/${es}`);
    await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500);
    await page.evaluate(([e, k]) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(k); }, [es, k]);
    const t0 = Date.now(); while (Date.now() - t0 < 9000) { await sleep(300); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph !== 'hl_result' && Date.now() - t0 > 1500) break; }
    giri.push(`gi${gi}/${es}`);
  }
  const R = await page.evaluate(() => ({ righe: window.__CPM_R605.righe, err: window.__CPM_R605.err || null }));
  await ctx.close(); return { glb, errori, giri, scene: sel, ...R };
}
export function interventi605(righe) {
  const per = new Map();
  for (const r of righe) { if (r.w < 0.5 || r.pp == null) continue; let p = per.get(r.g); if (!p) per.set(r.g, p = { g: r.g, n: 0, min: null, at: null, passa: false, ok: r.ok, dk: r.dk, og: r.og, inb: r.inb, g605: null });
    p.n++; if (r.g605) p.g605 = r.g605; if (r.ok != null) p.ok = r.ok; if (r.dk) p.dk = r.dk; p.og = p.og || r.og;
    if (Math.hypot(r.bx - r.rx, r.bz - r.rz) < 2) p.passa = true;
    if (p.min == null || r.pp < p.min) { p.min = r.pp; p.at = r; } }
  return [...per.values()].map(p => { const a = p.at; const hm = Math.hypot(a.fpx - a.bx, a.fpz - a.bz);
    const v1x = a.fpx - a.rx, v1z = a.fpz - a.rz, v2x = a.bx - a.rx, v2z = a.bz - a.rz; const l1 = Math.hypot(v1x, v1z), l2 = Math.hypot(v2x, v2z);
    const ang = (l1 > 0.15 && l2 > 0.15) ? Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1z * v2z) / (l1 * l2)))) * 180 / Math.PI : null;
    return { g: p.g, n: p.n, ok: p.ok, dk: p.dk, og: p.og, inb: p.inb, passa: p.passa, min: +p.min.toFixed(2), hmin: +hm.toFixed(2), py: a.py, uMin: a.t, ang: ang == null ? null : Math.round(ang), radice: +l2.toFixed(2), g605: p.g605 }; });
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const sc = process.env.CPM_SCENE ? process.env.CPM_SCENE.split(',').map(Number) : null;
  const R = await scene605(b, port, { flags: process.env.CPM_FLAG || '', scene: sc, esiti: (process.env.CPM_ESITO || 'success,fail').split(','), max: +(process.env.CPM_MAX || 40) });
  console.log('scene', JSON.stringify(R.scene), '| errori', R.errori.length, R.errori[0] || '', R.err || '', '| glb', R.glb);
  for (const x of interventi605(R.righe)) console.log(`  ${x.g.padEnd(14)} ok=${String(x.ok).padEnd(5)} dk=${String(x.dk).padEnd(15)} og=${x.og ? 1 : 0} inb=${String(x.inb).padEnd(7)} passa=${x.passa ? 1 : 0} piede-pallone ${x.min} (pianta ${x.hmin}, pallone y ${x.py}, u ${x.uMin}, ang ${x.ang}°, radice-pallone ${x.radice}) ${x.g605 || ''}`);
  if (process.env.CPM_DUMP) for (const r of R.righe.filter(r => r.g === process.env.CPM_DUMP)) console.log('   ', r.fase, 't', r.t, 'w', r.w, 'radice', r.rx, r.rz, 'fx', r.fx, 'piede', r.fpx, r.fpz, r.fpy, 'pallone', r.bx, r.bz, r.py, 'pp', r.pp);
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
