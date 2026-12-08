#!/usr/bin/env node
/* [giro 784 · PO-1000] SONDA (non guardiano): gioca «Tobia Ferrante» con il processore RALLENTATO (CDP setCPUThrottlingRate)
   per provocare la divergenza vista sul treno (runner lenti) e confrontarla con la sequenza di riferimento.
   Uso: CPM_784_CONF="1:1,1:4,1.5:4" CPM_784_RIF=<dump di riproduci-175> CPM_784_FERMA=36 node sonda-784.mjs */
import fs from 'node:fs';
import { apriCarriera166, apriPrompt166, gioca166, seq166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const E = process.env, NOME = E.CPM_784_NOME || 'Tobia Ferrante', FERMA = +(E.CPM_784_FERMA || 0);
const CONF = (E.CPM_784_CONF || '1:1,1:4').split(',').map(s => { const [v, r, d, no, g] = s.split(':'); return { vel: v, rate: +r, sposta: +(d || 0), no: no === 'no', glb: g === 'glb' }; });
const rif = E.CPM_784_RIF ? JSON.parse(fs.readFileSync(E.CPM_784_RIF, 'utf8'))['verde|' + NOME][0].seq : null;
const INIT = E.CPM_784_INIT ? JSON.parse(E.CPM_784_INIT) : {};
async function una(c, k) {
  const A = await apriCarriera166({ init: { ...INIT, ...(c.sposta ? { __CPM_SPOSTA784: c.sposta } : {}), ...(c.no ? { __CPM_NO_G784: true } : {}) }, nome: NOME, vel: c.vel, glb: !!c.glb, reseed: 1000 + 77 * k });
  let r = { ev: [] };
  try {
    await apriPrompt166(A.page);
    await A.page.evaluate(() => { window.__TR784 = []; const lo = +(window.__TR784_LO || 26), hi = +(window.__TR784_HI || 32);
      const rec = (k, n, a) => { try { const ck = window.__CPM_CLOCK ? window.__CPM_CLOCK() : -1; if (ck < lo || ck > hi) return; const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); const S = M && M._S;
        let as = ''; try { as = JSON.stringify(a, (kk, v) => (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 12) ? '{…}' : (typeof v === 'number' ? +v.toFixed(3) : v)).slice(0, 160); } catch (e) { as = '?'; }
        window.__TR784.push({ k, n, a: as, st: S ? S.tick : null, ck, ph: window.__CPM_PHASE ? window.__CPM_PHASE() : '-', ev: (window.__CPM_EV || []).length }); } catch (e) {} };
      window.__PP784 = []; let lp = ''; setInterval(() => { try { const ck = window.__CPM_CLOCK ? window.__CPM_CLOCK() : -1; if (ck < lo || ck > hi) return; const pp = window.__CPM_PPOS && window.__CPM_PPOS(); const b3 = window.__CPM_BALL3 && window.__CPM_BALL3(); const ms = window.__CPM_MOTORE && window.__CPM_MOTORE(); const kk = (pp ? pp.x + ',' + pp.y : '-') + '|' + (b3 ? b3.t.x + ',' + b3.t.y + ',' + b3.l.x + ',' + b3.l.y : '-'); if (kk !== lp) { lp = kk; window.__PP784.push({ ck, ph: window.__CPM_PHASE ? window.__CPM_PHASE() : '-', x: pp && pp.x, y: pp && pp.y, tx: b3 && b3.t.x, ty: b3 && b3.t.y, lx: b3 && b3.l.x, ly: b3 && b3.l.y, mp: ms ? [+ms.palla.x.toFixed(3), +ms.palla.y.toFixed(3), ms.poss.stato, ms.arco && ms.arco.to ? [+ms.arco.to.x.toFixed(2), +ms.arco.to.y.toFixed(2)] : null, ms.poss.a ? [+(+ms.poss.a.x).toFixed(2), +(+ms.poss.a.y).toFixed(2)] : null] : null, n: window.__TR784.length }); } } catch (e) {} }, 2);
      const iv = setInterval(() => { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); if (!M || M.__w784) return; M.__w784 = 1;
        for (const key of Object.keys(M)) { if (typeof M[key] !== 'function' || key === 'stato') continue; const f = M[key]; M[key] = function (...a) { rec('M', key, a); const out = f.apply(this, a); if (key === 'tick' && Array.isArray(out)) for (const e of out) if (e && /occasion/.test(String(e.t))) { try { window.__TR784.push({ k: 'E', n: e.t, a: JSON.stringify({ x: e.x, y: e.y, tipo: e.tipo, min: e.min }), st: null, ck: -1, ph: '-', ev: 0 }); } catch (_) {} } return out; }; }
        if (M.chiedi) for (const key of Object.keys(M.chiedi)) { if (typeof M.chiedi[key] !== 'function') continue; const f = M.chiedi[key]; M.chiedi[key] = function (...a) { rec('C', key, a); return f.apply(this, a); }; }
      }, 3); });
    if (c.rate > 1) { const s = await A.page.context().newCDPSession(A.page); await s.send('Emulation.setCPUThrottlingRate', { rate: c.rate }); }
    r = await gioca166(A.page, 'intera', { seme: 7300, tetto: 1500000, fermaAlMinuto: FERMA });
    r.tr = await A.page.evaluate(() => window.__TR784 || []).catch(() => []); r.pp = await A.page.evaluate(() => window.__PP784 || []).catch(() => []); r.w = await A.page.evaluate(() => ({ w784: (window.__CPM_W784 || []).slice(0, 12), fuori: window.__CPM_FUORI712 || null, w187: window.__CPM_W187 || null })).catch(() => null);
  } catch (e) { r.err = String(e.message).slice(0, 200); }
  await A.b.close(); A.srv.close();
  return { ...c, score: r.score, minMax: r.minMax, scene: r.scene, seq: seq166(r.ev || []), w: r.w, err: r.err, tr: r.tr || [], pp: r.pp || [] };
}
const R = await Promise.all(CONF.map(una));
const fino = (x, m) => { if (!m) return x; const j = x.findIndex(e => (e.min | 0) > m); return j < 0 ? x : x.slice(0, j); };
for (const p of R) {
  let d = null; if (rif) { const A = fino(rif, FERMA ? FERMA - 3 : 0), B = fino(p.seq, FERMA ? FERMA - 3 : 0); const n = Math.max(A.length, B.length); for (let i = 0; i < n; i++) if (JSON.stringify(A[i]) !== JSON.stringify(B[i])) { d = { i, a: A[i], b: B[i] }; break; } }
  p.div = !!d;
  console.log(`${p.vel}× cpu/${p.rate}${p.sposta ? ' sposta ' + p.sposta : ''}${p.no ? ' ROSSO' : ''} — ${p.score ? p.score.h + '-' + p.score.a : '—'} ${p.seq.length}v ${p.minMax}' ${p.scene}sc ${p.err || ''} ${d ? `DIVERGE voce ${d.i}: ${JSON.stringify(d.a).slice(0, 140)} ≠ ${JSON.stringify(d.b).slice(0, 140)}` : 'uguale al riferimento'}`);
  console.log('   w ' + JSON.stringify(p.w).slice(0, 1500));
}
{ const key = t => t.k + '|' + t.n + '|' + t.a; const bad = R.filter(p => p.div), good = R.filter(p => !p.div && p.tr.length);
  if (bad.length && good.length) { const g = good[0].tr, b = bad[0].tr; let i = 0; while (i < g.length && i < b.length && key(g[i]) === key(b[i])) i++;
    console.log(`TRACCIA: buono ${g.length} chiamate · divergente ${b.length} · prima differenza alla chiamata ${i}`);
    const f = t => t ? `${t.k}.${t.n}(${t.a}) st=${t.st} ck=${t.ck} ph=${t.ph} ev=${t.ev}` : '—';
    for (let j = Math.max(0, i - 6); j < i + 8; j++) console.log(`  ${j === i ? '>>' : '  '} B ${f(g[j])}\n     D ${f(b[j])}`); }
  else console.log(`TRACCIA: divergenti ${bad.length} · buoni ${good.length} (serve almeno uno per parte)`); }
if (E.CPM_784_DUMP) fs.writeFileSync(E.CPM_784_DUMP, JSON.stringify(R));
