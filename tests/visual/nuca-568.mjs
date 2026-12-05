#!/usr/bin/env node
/* [giro 568 · PO-753 c] COLORE DELLA NUCA contro la chioma della figurina, banco teste-470.html, luce piatta (stessa regola del 554):
   figurina: pelle = mediana sulla guancia alta, «pelo» = 16 L* piu' scuro della pelle o 16 di tinta lontano, chioma = mediana del pelo
   da 0,2 a 2,4 u sopra gli occhi (|X| < 1,2 u); resa: testa vista da DIETRO, mediana della fascia centrale (30-70 % in larghezza,
   15-75 % fra la cima e la quota degli occhi). Diagnosi: CPM_SENZA_RICCI=1 nasconde i riccioli di geometria (solo la trama sotto).
   Uso: node nuca-568.mjs · CPM_CAMP=16,230,5 · CPM_NO568=1 (window.__CPM_NO_G568) · CPM_NO597=1 (window.__CPM_NO_G597, giro 597) · CPM_JSON=<file> */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
import { PNG } from 'pngjs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const man = n => MAN.find(x => +x.id.replace(/\D/g, '') === +n);
/* tutti i 20 brizzolati con figurina + 12 ricci medi + 7 controlli di altri tagli */
export const BRIZZ = [7, 16, 144, 230, 244, 273, 330, 344, 401, 416, 444, 516, 530, 644, 659, 730, 773, 844, 918, 936];
export const RICCI_M = [5, 12, 20, 23, 25, 43, 44, 83, 150, 151, 199, 203];
export const CONTROLLI = [1, 2, 3, 28, 32, 29, 47];
const L = 400;
export const lab = (r, g, b) => { const f = c => { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; }, R = f(r), G = f(g), B = f(b);
  let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883; const h = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; X = h(X); Y = h(Y); Z = h(Z); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
const medv = a => { if (!a.length) return null; const o = []; for (let k = 0; k < a[0].length; k++) { const s = a.map(v => v[k]).sort((x, y) => x - y); o.push(s[s.length >> 1]); } return o; };
const dec = url => PNG.sync.read(Buffer.from(url.split(',')[1], 'base64'));
const bgF = c => c[0] > 232 && c[1] > 230 && c[2] > 226 && Math.max(...c) - Math.min(...c) < 18, bgR = c => c[1] > 200 && c[0] < 90 && c[2] < 90;

export async function nuche(camp, opz = {}) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: 500, height: 500 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(([no, k, x, no597, k597]) => { if (k597) window.__CPM_K597 = JSON.parse(k597); if (no597) window.__CPM_NO_G597 = 1; if (no) window.__CPM_NO_G568 = 1; if (k) window.__CPM_K568 = JSON.parse(k); if (x) window.__CPM_X568 = x; }, [!!opz.no, process.env.CPM_K568 || '', process.env.CPM_X568 || '', !!opz.no597, process.env.CPM_K597 || '']);
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  { const e = await p.evaluate(() => window.LAB_ERR); if (e) throw new Error(e); }
  await p.evaluate(() => new Promise(r => _prep470(r)));
  const out = {};
  for (const n of camp) { const mm = man(n); if (!mm) continue;
    const r = await p.evaluate(async ([n, file, pelle, L, senza]) => { const S0 = TESTE470, riga = S0.dati.t[n + ''];
      const Rg = await new Promise(res => _leggi470(n, file, riga, null, res)); const fE = [Rg.cxo * L / 1000, Rg.oy * L / 1000], fM = (Rg.riga || riga)[1] * L / 1000; delete S0.rit[n + ''];
      const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
      while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 30));
      const U = c.av.userData.testa470; if (!U || !U.pronta) return null; LAB.luce('piatta');
      const ricci = []; c.av.traverse(o => { if (o.userData && o.userData.ricci478) ricci.push(o); }); if (senza) ricci.forEach(o => o.visible = false);
      const m = c.testa, sk = m.skeleton; let bi = -1; sk.bones.forEach((bn, i) => { if (/^head$/i.test(bn.name)) bi = i; }); const T = THREE;
      LAB.scatta('lod0', 0, 0, 0.72, L); const pj = (x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix4(m.bindMatrix).applyMatrix4(sk.boneInverses[bi]).applyMatrix4(sk.bones[bi].matrixWorld); v.project(LAB.cam); return [(v.x + 1) / 2 * L, (1 - v.y) / 2 * L]; };
      const eY = pj(S0.CX, S0.EY, 0.095)[1], dietro = LAB.scatta('lod0', 180, 0, 0.72, L); ricci.forEach(o => o.visible = true);
      const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; const gg = cv.getContext('2d'); gg.drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
      return { note: (U.rit && U.rit.note474) || null, fig, fE, fM, dietro, eY, cls: (U.rit && U.rit.mod && U.rit.mod.cls) || riga[8], ricci: ricci.length, t568: U.t568 || null }; }, [n, '../../' + mm.file, PELLE[n] || null, L, !!opz.senzaRicci]);
    if (!r) { out[n] = null; continue; }
    const F = dec(r.fig), u = r.fM - r.fE[1], at = (img, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= img.width || y >= img.height) return null; const i = (y * img.width + x) * 4; return [img.data[i], img.data[i + 1], img.data[i + 2]]; };
    const box = (x0, x1, y0, y1, f) => { for (let Y = y0; Y <= y1; Y += 1 / u) for (let X = x0; X <= x1; X += 1 / u) { const c = at(F, r.fE[0] + X * u, r.fE[1] - Y * u); if (c && !bgF(c)) f(c); } };
    const pel = []; box(0.25, 0.45, -0.30, -0.15, c => pel.push(c)); box(-0.45, -0.25, -0.30, -0.15, c => pel.push(c)); const sk = medv(pel); if (!sk) { out[n] = null; continue; }
    const lk = lab(...sk), pelo = c => { const q = lab(...c); return lk[0] - q[0] > 16 || Math.hypot(q[1] - lk[1], q[2] - lk[2]) > 16; };
    const fp = []; box(-1.2, 1.2, 0.2, 2.4, c => { if (pelo(c)) fp.push(c); });
    const B = dec(r.dietro), xs = [], ys = []; for (let y = 0; y < B.height; y++) for (let x = 0; x < B.width; x++) { const c = at(B, x, y); if (!bgR(c)) { xs.push(x); ys.push(y); } }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), hh = r.eY - y0, cs = []; for (let y = Math.round(y0 + 0.15 * hh); y < y0 + 0.75 * hh; y++) for (let x = Math.round(x0 + 0.3 * (x1 - x0)); x < x0 + 0.7 * (x1 - x0); x++) { const c = at(B, x, y); if (!bgR(c)) cs.push(c); }
    const a = medv(cs), f = medv(fp); if (!a || !f || fp.length <= 40) { out[n] = null; continue; }
    const la = lab(...a), lf = lab(...f);
    out[n] = { g597: r.note && r.note.g597, grigio: r.note && r.note.grigio, ca: r.note && r.note.ca, cls: r.cls, gr: mm.capelli, ricci: r.ricci, t568: r.t568, dE: +Math.hypot(la[0] - lf[0], la[1] - lf[1], la[2] - lf[2]).toFixed(1), dL: +(la[0] - lf[0]).toFixed(1), fig: lf.map(v => +v.toFixed(1)), resa: la.map(v => +v.toFixed(1)), png: opz.png ? { dietro: r.dietro, fig: r.fig } : null }; }
  await ctx.close(); await b.close(); srv.close(); if (err.length) console.log('errori di pagina:', err.slice(0, 3)); return out; }

const med = a => { const s = a.filter(v => v !== null && Number.isFinite(v)).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
export function gruppi(O) { const g = { brizzolati: [], 'ricci medi': [], controlli: [] };
  for (const [n, o] of Object.entries(O)) { if (!o) continue; if (/brizzolati/.test(o.gr) && o.cls !== 'R' && o.cls !== 'S') g.brizzolati.push(o); else if (/ricci medi/.test(o.gr)) g['ricci medi'].push(o); else if (CONTROLLI.includes(+n)) g.controlli.push(o); }
  const r = {}; for (const k in g) r[k] = { n: g[k].length, dL: med(g[k].map(o => o.dL)), dE: med(g[k].map(o => o.dE)) }; return r; }

if (import.meta.url === `file://${process.argv[1]}`) {
  const camp = process.env.CPM_CAMP ? process.env.CPM_CAMP.split(',').map(Number) : [...BRIZZ, ...RICCI_M, ...CONTROLLI];
  const O = await nuche(camp, { no: process.env.CPM_NO568 === '1', no597: process.env.CPM_NO597 === '1', senzaRicci: process.env.CPM_SENZA_RICCI === '1' });
  for (const n of camp) { const o = O[n]; console.log(o ? `${n} ${o.cls} «${o.gr}» grigio ${o.grigio} g597 ${JSON.stringify(o.g597)} ca ${o.ca} ricci ${o.ricci} · nuca ΔE ${o.dE} dL ${o.dL} · fig ${o.fig} resa ${o.resa}` : `${n}: non misurata`); }
  console.log('GRUPPI', JSON.stringify(gruppi(O)));
  if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(O, null, 1)); }
