#!/usr/bin/env node
/* SONDA giro 683 (PO-880) — «una corsa del banco su sette parte con le posizioni logiche ferme». Stesso pilota di scene598 (corpi accesi,
   teatro acceso), ma prima di ogni risoluzione legge lo stato LOGICO (__CPM_MP): x media degli avversari di movimento, distanza del
   difensore piu' vicino all'eroe, spostamento medio dei ventidue rispetto alla scena prima. E per ogni pagina dichiara le candidate
   della modalita': il motore del possesso esiste gia' alla prima forzatura? a che minuto e' il cronometro? quante scritture del pressing?
   Uso: node misura-683.mjs · CPM_N=6 (pagine) · CPM_SCENE=2,22,62,72,145 · CPM_FLAG=... · CPM_GLB=0 (corpi spenti) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
export async function pagina683(b, port, { scene, flags = '', glb = true, nome = 'Pos683', attesaProvino = 0 }) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([fl, g]) => { window.__CPM_GLB = g; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_PRESS959 = {};
    (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, [flags, glb]);
  const t0 = Date.now(); await openMatch(page, port, { name: nome, attesaProvino }); const tOpen = Date.now() - t0;
  if (glb) await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const leggi = () => page.evaluate(() => { const mp = (window.__CPM_MP && window.__CPM_MP()) || []; const st = window.__CPM_STATE && window.__CPM_STATE();
    const mot = typeof window.__CPM_MOTORE === 'function' ? window.__CPM_MOTORE() : null;
    return { mp: mp.map(q => q ? [q.t, q.x, q.y, q.gk ? 1 : 0] : null), hero: st && st.hero ? st.hero : null, fase: window.__CPM_PHASE && window.__CPM_PHASE(),
      b683: window.__CPM_B683 | 0, mot: !!mot, motScena: mot ? !!mot.scena : null, motMin: mot && mot.min != null ? mot.min : null, press: Object.values(window.__CPM_PRESS959 || {}).reduce((a, v) => a + v, 0),
      clock: (window.__CPM_CLOCK && window.__CPM_CLOCK()) ?? null }; });
  const prima = await leggi();
  const righe = []; let prec = prima.mp; let pPrec = prima.press;
  for (const gi of scene) for (const es of ['success', 'fail']) {
    await page.evaluate(() => { window.__CPM_FROZEN = false; });
    await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500);
    const s = await leggi();
    const av = s.mp.filter(q => q && q[0] === 'away' && !q[3]); const ax = av.reduce((a, q) => a + q[1], 0) / Math.max(1, av.length);
    let mv = 0, n = 0; s.mp.forEach((q, i) => { const p = prec && prec[i]; if (q && p && q[0] !== 'ref') { mv += Math.hypot(q[1] - p[1], q[2] - p[2]); n++; } }); prec = s.mp;
    righe.push({ k: `gi${gi}/${es}`, ax: +ax.toFixed(1), mv: +(mv / Math.max(1, n)).toFixed(1), mot: s.mot, motScena: s.motScena, press: s.press - pPrec, fase: s.fase }); pPrec = s.press;
    await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es);
    const t1 = Date.now(); while (Date.now() - t1 < 9000) { await sleep(300); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph !== 'hl_result' && Date.now() - t1 > 1500) break; }
  }
  await ctx.close();
  return { tOpen, prima: { b683: prima.b683, fase: prima.fase, mot: prima.mot, motScena: prima.motScena, motMin: prima.motMin, press: prima.press }, righe, errori };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const scene = (process.env.CPM_SCENE || '2,22,62,72,145').split(',').map(Number); const N = +(process.env.CPM_N || 3);
  for (let k = 0; k < N; k++) {
    const R = await pagina683(b, port, { scene, flags: process.env.CPM_FLAG || '', glb: process.env.CPM_GLB !== '0', nome: 'Pos683', attesaProvino: +(process.env.CPM_ATTESA || 0) });
    const axm = R.righe.reduce((a, r) => a + r.ax, 0) / R.righe.length, mvm = R.righe.slice(1).reduce((a, r) => a + r.mv, 0) / Math.max(1, R.righe.length - 1);
    console.log(`PAGINA ${k} apertura ${R.tOpen} ms · prima della forzatura: nascite bloccate ${R.prima.b683} · fase ${R.prima.fase} motore ${R.prima.mot} scena ${R.prima.motScena} min ${R.prima.motMin} press ${R.prima.press} · errori ${R.errori.length}`);
    console.log(`  x media avversari ${axm.toFixed(1)} · spostamento medio per scena ${mvm.toFixed(1)} u · ${mvm < 6 ? 'FERME' : 'seguono'}`);
    console.log('  ' + R.righe.map(r => `${r.k}:ax${r.ax}/mv${r.mv}/m${r.mot ? 1 : 0}${r.motScena ? 's' : ''}/p${r.press}`).join(' '));
  }
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
