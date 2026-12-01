#!/usr/bin/env node
/* [giro 496 · PO-713] SONDA: colore dei capelli resi contro la figurina (banco, corpi accesi). Per ogni figurina:
   · figurina: pixel della chioma fra la cima della sagoma e 1/3 della strada verso la riga degli occhi, colonne centrali (±0,6 iod), fondo escluso;
   · resa: vista di fronte, stessa fascia (dalla cima della sagoma al 1/3 verso gli occhi), stesse colonne in proporzione;
   misura MEDIANA di luminanza (Rec.601) e di «calore» (R-B), in sRGB. Rapporto resa/figurina = 1 → stesso colore.
   Luci: CPM_ORE=giorno,notte (stessa luce delle foto). CPM_NO496=1 → braccio rosso (window.__CPM_NO_G496: la testa del 493).
   Uso: node misura-496-capelli.mjs · F=858,84 */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import { PNG } from 'pngjs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const FIG = (process.env.F || '858,84,129,405,164,575,846,664,344,483,782,631,439,508,560,249').split(',').map(Number), ORE = (process.env.CPM_ORE || 'giorno').split(','), NO = process.env.CPM_NO496 === '1';
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b, med = v => { const w = [...v].sort((a, b) => a - b); return w[w.length >> 1]; };
function grana(img, W, isBg, y0, y1, x0, x1, iod) { /* finezza = energia fine (scarto dalla media su 0,04 iod) / energia grossa (fra 0,04 e 0,14 iod) */
  const w = x1 - x0 + 1, h = y1 - y0, Lg = new Float32Array(w * h), ok = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * W + x + x0) * 4; Lg[y * w + x] = lum(img[i], img[i + 1], img[i + 2]); ok[y * w + x] = isBg(img[i], img[i + 1], img[i + 2]) ? 0 : 1; }
  const box = (A, r) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let b = Math.max(0, y - r); b <= Math.min(h - 1, y + r); b++) for (let a = Math.max(0, x - r); a <= Math.min(w - 1, x + r); a++) if (ok[b * w + a]) { s += A[b * w + a]; n++; } o[y * w + x] = n ? s / n : 0; } return o; };
  const r1 = Math.max(1, Math.round(0.04 * iod)), r2 = Math.max(r1 + 1, Math.round(0.14 * iod)), B1 = box(Lg, r1), B2 = box(B1, r2); let f = 0, c = 0, n = 0;
  for (let y = r2; y < h - r2; y++) for (let x = r2; x < w - r2; x++) { const j = y * w + x; if (!ok[j]) continue; f += Math.abs(Lg[j] - B1[j]); c += Math.abs(B1[j] - B2[j]); n++; } return n > 50 ? +(f / Math.max(1e-6, c)).toFixed(3) : null; }
function fascia(img, W, H, isBg, eyeY, cx, half, iod) { let top = -1; for (let y = 0; y < H && top < 0; y++) for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { const i = (y * W + x) * 4; if (!isBg(img[i], img[i + 1], img[i + 2])) { top = y; break; } }
  if (top < 0) return null; const y1 = Math.round(top + (eyeY - top) / 3); const L = [], C = [];
  for (let y = top + 2; y < y1; y++) for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { const i = (y * W + x) * 4; if (isBg(img[i], img[i + 1], img[i + 2])) continue; L.push(lum(img[i], img[i + 1], img[i + 2])); C.push(img[i] - img[i + 2]); }
  return L.length > 30 ? { l: med(L), c: med(C), n: L.length, top, g: iod ? grana(img, W, isBg, top + 2, y1, Math.round(cx - half), Math.round(cx + half), iod) : null } : null; }
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 520, height: 520 } }); await installCdnRoutes(ctx); const p = await ctx.newPage();
if (NO) await p.addInitScript(() => { window.__CPM_NO_G496 = 1; }); if (process.env.CPM_X496) await p.addInitScript(x => { window.__CPM_X496 = x; }, process.env.CPM_X496);
if (process.env.CPM_X507) await p.addInitScript(x => { window.__CPM_X507 = x; }, process.env.CPM_X507);/* [giro 507] */ if (process.env.CPM_X502) await p.addInitScript(x => { window.__CPM_X502 = x; }, process.env.CPM_X502); if (process.env.CPM_X493) await p.addInitScript(x => { window.__CPM_X493 = x; }, process.env.CPM_X493); if (process.env.CPM_K502) await p.addInitScript(x => { window.__CPM_K502 = JSON.parse(x); }, process.env.CPM_K502); await p.addInitScript(() => { window.__CPM_GR502 = {}; }); await p.addInitScript(() => { window.__CPM_GR502 = {}; }); /* [giro 502] attribuzione e prove dei capelli lisci */
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
const out = [];
for (const n of FIG) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n); if (!v) continue;
  const r = await p.evaluate(async ([n, file, pelle, ORE]) => { const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
    while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta) && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 20));
    const o = {}; for (const ora of ORE) { LAB.luce(ora); o[ora] = LAB.scatta('lod0', 0, 2, 1.05, 340); }
    const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); res({ u: cv.toDataURL('image/png'), w: im.width }); }; im.src = file; });
    /* occhi nella resa: proiezione del punto degli occhi della testa (EY) sul quadro */
    const T = THREE, h = new T.Vector3(); c.head.getWorldPosition(h); const e = new T.Vector3(h.x + TESTE470.CX, TESTE470.EY, h.z + 0.08); /* quota degli occhi in coordinate della testa: il corpo sta all'origine */
    const pr = e.clone().project(LAB.cam), e1 = new T.Vector3(h.x + TESTE470.CX - TESTE470.IOD / 2, TESTE470.EY, h.z + 0.08).project(LAB.cam), e2 = new T.Vector3(h.x + TESTE470.CX + TESTE470.IOD / 2, TESTE470.EY, h.z + 0.08).project(LAB.cam); return { o, fig, ey: (1 - pr.y) / 2, cx: (pr.x + 1) / 2, iod: Math.abs(e2.x - e1.x) / 2 }; }, [n, '../../' + v.file, PELLE[n] || null, ORE]);
  const riga = await p.evaluate(n => TESTE470.dati.t[n], n); const gr502 = await p.evaluate(n => (window.__CPM_GR502 || {})[n] ?? null, n);
  const F = PNG.sync.read(Buffer.from(r.fig.u.split(',')[1], 'base64')); const k = F.width / 1000, o = riga[0], iod = (o[1] - o[0]) * k;
  const fFig = fascia(F.data, F.width, F.height, (R, G, B) => R > 225 && G > 225 && B > 225, o[2] * k, (o[0] + o[1]) / 2 * k, 0.6 * iod, iod);
  const row = { n, cls: riga[8], gr502 }; row.fig = fFig;
  for (const ora of ORE) { const I = PNG.sync.read(Buffer.from(r.o[ora].split(',')[1], 'base64')); const bg = [I.data[0], I.data[1], I.data[2]];
    const wR = I.width; row[ora] = fascia(I.data, wR, I.height, (R, G, B) => Math.abs(R - bg[0]) + Math.abs(G - bg[1]) + Math.abs(B - bg[2]) < 12, r.ey * I.height, r.cx * wR, 0.6 * r.iod * wR, r.iod * wR); }
  /* altezza della chioma: (riga degli occhi − cima della sagoma) / distanza fra le iridi, resa contro figurina */
  if (fFig) row.hFig = +((o[2] * k - fFig.top) / iod).toFixed(3); for (const ora of ORE) if (row[ora]) { const H = 340; row[ora].h = +((r.ey * H - row[ora].top) / (r.iod * H)).toFixed(3); }
  out.push(row); console.log(n, riga[8], 'figurina', JSON.stringify(fFig), ORE.map(ora => `${ora} ${JSON.stringify(row[ora])} lum ×${row[ora] && fFig ? (row[ora].l / fFig.l).toFixed(2) : '-'} calore ${row[ora] && fFig ? (row[ora].c - fFig.c) : '-'} altezza ×${row[ora] && row.hFig ? (row[ora].h / row.hFig).toFixed(2) : '-'} grana fig ${fFig && fFig.g} resa ${row[ora] && row[ora].g}`).join(' · ')); }
await b.close(); srv.close(); fs.mkdirSync('out/g496', { recursive: true }); fs.writeFileSync(process.env.CPM_OUT || `out/g496/capelli${NO ? '-rosso' : ''}.json`, JSON.stringify(out, null, 1));
for (const ora of ORE) { const v = out.filter(x => x.fig && x[ora]); { const hv = v.filter(x => x.hFig && x[ora].h).map(x => [x.n, +(x[ora].h / x.hFig).toFixed(2)]); console.log(`${NO ? 'ROSSO' : 'VERDE'} ${ora}: altezza della chioma resa/figurina ${JSON.stringify(hv)}`); } console.log(`${NO ? 'ROSSO' : 'VERDE'} ${ora}: luminanza resa/figurina mediana ×${med(v.map(x => x[ora].l / x.fig.l)).toFixed(2)} · calore (R-B) resa−figurina mediana ${med(v.map(x => x[ora].c - x.fig.c))} · n ${v.length}`); }
