#!/usr/bin/env node
/* SONDA giro 650 (PO-834) — «l'intervento difensivo dell'eroe non e' mai da tergo: l'eroe e' rivolto verso il pallone e l'avversario».
   Scene difensive forzate (type 'def'), corpi GLB accesi, teatro acceso, esiti riuscito e fallito. A ogni fotogramma di hl_result legge
   __CPM_TERGO650 (src/12) e al CONTATTO (fotogramma col piede dell'eroe piu' vicino al pallone mentre suona una clip di contrasto; senza
   clip, radice dell'eroe piu' vicina al pallone) misura:
     palla  = angolo fra il facing del corpo disegnato dell'eroe e la direzione eroe -> pallone (gradi)
     avv    = angolo fra il facing dell'eroe e la direzione eroe -> portatore
     tergo  = angolo fra il facing del portatore e la direzione portatore -> eroe (180 = eroe esattamente alle spalle)
   Uso: node misura-650.mjs · CPM_SCENE=... · CPM_ESITO=success,fail · CPM_FLAG=__CPM_NO_G650 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
const D = (a) => { let x = (a % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return Math.abs(x) * 180 / Math.PI; };
/* facing del CORPO: media circolare fra spalle e anche (ossa del corpo disegnato); senza ossa, la radice */
export const corpo650 = (sh, hp, ry) => { const L = [sh, hp].filter(v => v != null); if (!L.length) return ry; return Math.atan2(L.reduce((a, v) => a + Math.sin(v), 0), L.reduce((a, v) => a + Math.cos(v), 0)); };
export async function scene650(b, port, { flags = '', scene = 'def', esiti = ['success', 'fail'], nome = 'Fronte650' } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
  await openMatch(page, port, { name: nome });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const glb = await page.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  if (scene === 'def') scene = await page.evaluate(() => SITUATIONS.map((s, i) => s.type === 'def' ? i : -1).filter(i => i >= 0));
  await page.evaluate(() => { const R = window.__CPM_R650 = { righe: [], tag: '' }; const L = () => { try { const s = window.__CPM_TERGO650 && window.__CPM_TERGO650();
      if (s && s.errore) R.err = s.errore; else if (s && s.fase === 'hl_result' && s.def && R.righe.length < 80000) R.righe.push({ g: R.tag, ...s });
    } catch (e) { R.err = String(e); } if (window.__CPM_R650 === R) requestAnimationFrame(L); }; requestAnimationFrame(L); });
  const giri = [];
  for (const gi of scene) for (const es of esiti) {
    await page.evaluate((t) => { window.__CPM_FROZEN = false; window.__CPM_R650.tag = t; }, `gi${gi}/${es}`);
    await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1200);
    await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es);
    const t0 = Date.now(); while (Date.now() - t0 < 9000) { await sleep(300); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph !== 'hl_result' && Date.now() - t0 > 1500) break; }
    giri.push(`gi${gi}/${es}`);
  }
  const R = await page.evaluate(() => ({ righe: window.__CPM_R650.righe, err: window.__CPM_R650.err || null }));
  await ctx.close(); return { glb, errori, giri, scene, ...R };
}
/* un contatto per giro: il fotogramma di contatto e le tre misure */
export function contatti650(righe) {
  const per = new Map(); for (const r of righe) { if (!per.has(r.g)) per.set(r.g, []); per.get(r.g).push(r); }
  const out = [];
  for (const [g, L] of per) {
    const conClip = L.filter(r => r.clip && r.cw >= 0.5 && r.pd != null);
    let k = null, modo = '';
    if (conClip.length) { k = conClip.reduce((a, r) => r.pd < a.pd ? r : a); modo = 'clip'; }
    else { const v = L.filter(r => r.hx != null && r.bx != null); if (v.length) { k = v.reduce((a, r) => Math.hypot(r.hx - r.bx, r.hz - r.bz) < Math.hypot(a.hx - a.bx, a.hz - a.bz) ? r : a); modo = 'radice'; } }
    if (!k) continue;
    const fh = corpo650(k.hsh, k.hhp, k.hy), fc = k.cx != null ? corpo650(k.csh, k.chp, k.cy) : null;
    const palla = D(Math.atan2(k.bx - k.hx, k.bz - k.hz) - fh);
    const avv = k.cx != null ? D(Math.atan2(k.cx - k.hx, k.cz - k.hz) - fh) : null;
    const tergo = fc != null ? D(Math.atan2(k.hx - k.cx, k.hz - k.cz) - fc) : null;
    const radPalla = D(Math.atan2(k.bx - k.hx, k.bz - k.hz) - k.hy);
    out.push({ g, modo, clip: k.clip, dg: k.dg, act: k.act, palla: +palla.toFixed(0), radPalla: +radPalla.toFixed(0), avv: avv == null ? null : +avv.toFixed(0), tergo: tergo == null ? null : +tergo.toFixed(0),
      dPalla: +Math.hypot(k.bx - k.hx, k.bz - k.hz).toFixed(2), dAvv: k.cx == null ? null : +Math.hypot(k.cx - k.hx, k.cz - k.hz).toFixed(2), pd: k.pd, n: L.length });
  }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const sc = process.env.CPM_SCENE ? process.env.CPM_SCENE.split(',').map(Number) : 'def';
  const R = await scene650(b, port, { flags: process.env.CPM_FLAG || '', scene: sc, esiti: (process.env.CPM_ESITO || 'success,fail').split(',') });
  console.log('scene', JSON.stringify(R.scene), '| errori', R.errori.length, R.errori[0] || '', R.err || '', '| glb', R.glb, '| righe', R.righe.length);
  const C = contatti650(R.righe);
  for (const x of C) console.log(`  ${x.g.padEnd(14)} ${x.modo.padEnd(6)} ${String(x.clip).padEnd(22)} dg=${String(x.dg).padEnd(7)} act=${String(x.act).padEnd(10)} palla ${String(x.palla).padStart(3)}° (radice ${String(x.radPalla).padStart(3)}°) · avv ${String(x.avv).padStart(3)}° · tergo ${String(x.tergo).padStart(3)}° · d palla ${x.dPalla} · d avv ${x.dAvv} · piede ${x.pd}`);
  const tg = C.filter(x => x.tergo != null && x.tergo > 120).length, sp = C.filter(x => x.palla > 60).length;
  console.log(`RIASSUNTO contatti ${C.length} · da tergo (>120°) ${tg} · spalle/fianco al pallone (>60°) ${sp}`);
  if (process.env.CPM_DUMP) for (const r of R.righe.filter(r => r.g === process.env.CPM_DUMP)) console.log('   ', r.act, r.clip, r.ct, r.cw, 'eroe', r.hx, r.hz, 'fc', (corpo650(r.hsh,r.hhp,r.hy)*57.3).toFixed(0), 'palla', r.bx, r.bz, 'avv', r.cx, r.cz, 'fc', r.cx==null?'-':(corpo650(r.csh,r.chp,r.cy)*57.3).toFixed(0), r.cfont, 'pd', r.pd);
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
