#!/usr/bin/env node
/* [giro 685 · PO-869] SONDA «il pizzetto chiaro o rado si vede sul volto?» — banco teste-470.html (corpo CGTrader vero, lod0, cottura vera,
   rendering software headless: NON e' il telefono), camera bassa (dy −0,04, come pizzetto-667), davanti.
   Due luci: «piatta» (quella del banco 589/667) e «notte» (luce di notte del banco + la compensazione della partita di notte RESA240.partita.night
   sulla testa, uResa240 come la mette _pelle225 in partita; lo sfondo resta verde per la misura).
   CONTRASTO = L* della guancia alta (mediana, stessa zona di misura-589) − L* MEDIO della zona del pizzetto, centro ±0,3 u (u = occhi→bocca):
     Z pizzetto intero: resa 1,10-1,48 u sotto gli occhi (contorno del mento 3D a ~1,52) · figurina 1,10-1,75 (contorno a ~1,7-1,8)
     F fondo: resa 1,36-1,48 · figurina 1,55-1,75 (le zone F1/F2 del giro 667)
   Uscita per figurina e luce: contrasto della figurina, della resa e rapporto resa/figurina. CPM_CAMP=45,68,113 · CPM_NO667=1 · CPM_NO685=1 (window.__CPM_NO_G685) ·
   CPM_LUCI=piatta,notte · CPM_JSON=<file> · CPM_FOTO=<png> (bocca e mento: figurina · resa per luce, ingranditi). */
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { misura589 } from './misura-589.mjs';
export const RESA_NOTTE = [1.13, 0.62, 0.535];/* RESA240.partita.night (src/16) */
export const CAMP685 = [45, 68, 113];
const lab = (r, g, b) => { const f = c => { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; }, R = f(r), G = f(g), B = f(b);
  let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883; const h = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; X = h(X); Y = h(Y); Z = h(Z); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
const dec = url => PNG.sync.read(Buffer.from(url.split(',')[1], 'base64'));
const px = (img, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= img.width || y >= img.height) return null; const i = (y * img.width + x) * 4; return [img.data[i], img.data[i + 1], img.data[i + 2]]; };
const bgF = c => c[0] > 232 && c[1] > 230 && c[2] > 226 && Math.max(...c) - Math.min(...c) < 18, bgR = c => c[1] > 200 && c[0] < 90 && c[2] < 90;
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
function contrasto(img, cx, yE, yM, bg, fig) { const u = yM - yE, P = (X, Y) => [cx + X * u, yE + Y * u];
  const pel = []; for (const s of [-1, 1]) for (let Y = 0.15; Y <= 0.30; Y += 1 / u) for (let X = 0.25; X <= 0.45; X += 1 / u) { const c = px(img, ...P(s * X, Y)); if (c && !bg(c)) pel.push(lab(...c)[0]); }
  const Ls = med(pel); if (Ls === null) return null;
  const Lm = (y0, y1) => { let s = 0, n = 0; for (let y = Math.round(yE + y0 * u); y <= yE + y1 * u; y++) for (let x = Math.round(cx - 0.3 * u); x <= cx + 0.3 * u; x++) { const c = px(img, x, y); if (!c || bg(c)) continue; s += lab(...c)[0]; n++; } return n > 12 ? s / n : null; };
  const z = fig ? Lm(1.10, 1.75) : Lm(1.10, 1.48), f = fig ? Lm(1.55, 1.75) : Lm(1.36, 1.48);
  return { Ls: +Ls.toFixed(1), Z: z === null ? null : +(Ls - z).toFixed(1), F: f === null ? null : +(Ls - f).toFixed(1) }; }
/* ritaglio bocca e mento: dal naso (0,7 u) al contorno, largo 1,5 u, ingrandito a S px */
function ritaglio(img, cx, yE, yM, S, fondo) { const u = yM - yE, y0 = yE + 0.70 * u, h = (fondo + 0.15 - 0.70) * u, o = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = px(img, cx - h / 2 + x / S * h, y0 + y / S * h) || [40, 40, 40], j = (y * S + x) * 4; o[j] = c[0]; o[j + 1] = c[1]; o[j + 2] = c[2]; o[j + 3] = 255; } return o; }
export async function misura685({ no667 = false, no685 = false, luci = ['piatta', 'notte'], campione = CAMP685, foto = null, S = 220 } = {}) {
  const out = [], err = [], fogli = {}; let t667 = [], t685 = [];
  for (const luce of luci) {
    const r = await misura589({ no667, dy: -0.04, log: false, campione, luce, resa: luce === 'notte' ? RESA_NOTTE : null, grezzo: true, L: 800, win: no685 ? { __CPM_NO_G685: 1 } : null });
    err.push(...r.err); t667 = t667.concat(r.t667 || []); t685 = t685.concat(r.t685 || []);
    for (const g of r.righe) { const R = g._raw, F = dec(R.fig), V = dec(R.v0);
      const cf = contrasto(F, R.figE[0], R.figE[1], R.figM, bgF, true), cr = contrasto(V, R.e[0], R.e[1], R.mo[1], bgR, false);
      out.push({ n: g.n, luce, tipo: g.tipo, fig: cf, resa: cr, rapZ: cf && cr && cf.Z > 0.5 ? +(cr.Z / cf.Z).toFixed(3) : null, rapF: cf && cr && cf.F > 0.5 ? +(cr.F / cf.F).toFixed(3) : null, peloF1: g.resa?.F1, peloF2: g.fig?.F2 });
      if (foto) { const k = g.n; (fogli[k] = fogli[k] || {}); if (!fogli[k].fig) fogli[k].fig = ritaglio(F, R.figE[0], R.figE[1], R.figM, S, 1.85); fogli[k][luce] = ritaglio(V, R.e[0], R.e[1], R.mo[1], S, 1.62); } } }
  if (foto) { const ks = Object.keys(fogli), col = 1 + luci.length, W = col * S + (col - 1) * 6, H = ks.length * S + (ks.length - 1) * 6, sh = new PNG({ width: W, height: H }); sh.data.fill(30);
    ks.forEach((k, ri) => ['fig', ...luci].forEach((c, ci) => { const im = fogli[k][c]; if (!im) return; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, o = ((ri * (S + 6) + y) * W + ci * (S + 6) + x) * 4; sh.data[o] = im[i]; sh.data[o + 1] = im[i + 1]; sh.data[o + 2] = im[i + 2]; sh.data[o + 3] = 255; } }));
    fs.writeFileSync(foto, PNG.sync.write(sh)); }
  return { righe: out, err, t667, t685 };
}
if (process.argv[1] && process.argv[1].endsWith('misura-685.mjs')) {
  const camp = process.env.CPM_CAMP ? process.env.CPM_CAMP.split(',').map(Number) : CAMP685, luci = (process.env.CPM_LUCI || 'piatta,notte').split(',');
  const { righe, err, t667, t685 } = await misura685({ no667: process.env.CPM_NO667 === '1', no685: process.env.CPM_NO685 === '1', luci, campione: camp, foto: process.env.CPM_FOTO || null });
  if (err.length) console.log('errori di pagina:', err.slice(0, 3));
  for (const r of righe) console.log(`  ${r.n} ${r.luce.padEnd(6)} contrasto pizzetto (L* guancia − L* zona): figurina Z ${r.fig?.Z} F ${r.fig?.F} · resa Z ${r.resa?.Z} F ${r.resa?.F} · resa/figurina Z ${r.rapZ} F ${r.rapF} · guancia fig ${r.fig?.Ls} resa ${r.resa?.Ls} · pelo F1 ${r.peloF1} / F2 ${r.peloF2}`);
  console.log('testimone 667:', JSON.stringify(t667), '· 685:', JSON.stringify(t685));
  if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify({ righe, t667, t685 }, null, 1));
}
