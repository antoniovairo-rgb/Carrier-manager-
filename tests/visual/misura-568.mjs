#!/usr/bin/env node
/* [giro 568 · PO-753 b] LARGHEZZA DELLA TESTA: figurina contro resa DI FRONTE, banco teste-470.html (corpo CGTrader vero + blocco TESTE470).
   Il 554 misurava la larghezza a 0,9 u sopra gli occhi con la camera del banco (fov 20°, 0,72 m): a quella distanza i lati della testa
   (~10 cm dietro il piano degli occhi) escono rimpiccioliti dalla prospettiva rispetto a occhi e bocca, che fanno l'unita'. Qui la stessa
   resa si fa con due camere: quella del banco e una quasi ortografica (fov 4°, stessa inquadratura), cosi' si separa lo strumento dalla forma.
   Unita': u = occhi→bocca (come il 554) e IOD = distanza fra le iridi (figurina: iridi lette dal gioco; resa: iridi del modello proiettate).
   Quote: Y = 0 (occhi), 0,5, 0,9, 1,3 u sopra gli occhi; larghezza = estensione della sagoma non-sfondo su quella riga.
   Uso: node misura-568.mjs · CPM_CAMP=4,21,72 · CPM_NO568=1 (window.__CPM_NO_G568) · CPM_K597 / CPM_NO597=1 (giro 597) · CPM_JSON=<file> */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
import { PNG } from 'pngjs';
const NO = process.env.CPM_NO568 === '1';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const man = n => MAN.find(x => +x.id.replace(/\D/g, '') === +n);
export const CAMPIONE_568 = [4, 21, 72, 273, 9, 29, 63, 14, 1, 28, 32, 2, 13, 3, 7, 230, 5, 12];
const L = 400, QUOTE = [0, 0.5, 0.9, 1.3];

export async function larghezze(camp, no) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: 500, height: 500 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(([no, k, x, k597, no597]) => { if (k597) window.__CPM_K597 = JSON.parse(k597); if (no597) window.__CPM_NO_G597 = 1; if (no) window.__CPM_NO_G568 = 1; if (k) window.__CPM_K568 = JSON.parse(k); if (x) window.__CPM_X568 = x; }, [no, process.env.CPM_K568 || '', process.env.CPM_X568 || '', process.env.CPM_K597 || '', process.env.CPM_NO597 === '1']);
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  { const e = await p.evaluate(() => window.LAB_ERR); if (e) throw new Error(e); }
  await p.evaluate(() => new Promise(r => _prep470(r)));
  const dec = url => PNG.sync.read(Buffer.from(url.split(',')[1], 'base64'));
  const out = {};
  for (const n of camp) { const mm = man(n); if (!mm) continue;
    const r = await p.evaluate(async ([n, file, pelle, L]) => { const S0 = TESTE470, riga = S0.dati.t[n + ''];
      const Rg = await new Promise(res => _leggi470(n, file, riga, null, res)); const fE = [Rg.cxo * L / 1000, Rg.oy * L / 1000], fM = (Rg.riga || riga)[1] * L / 1000, fI = Rg.iod * L / 1000; delete S0.rit[n + ''];
      const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
      while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 30));
      const U = c.av.userData.testa470; if (!U || !U.pronta) return null; LAB.luce('piatta');
      const m = c.testa, sk = m.skeleton; let bi = -1; sk.bones.forEach((bn, i) => { if (/^head$/i.test(bn.name)) bi = i; }); const T = THREE;
      const scatto = (fov, d) => { LAB.cam.fov = fov; LAB.cam.updateProjectionMatrix(); const img = LAB.scatta('lod0', 0, 0, d, L);
        const pj = (x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix4(m.bindMatrix).applyMatrix4(sk.boneInverses[bi]).applyMatrix4(sk.bones[bi].matrixWorld); v.project(LAB.cam); return [(v.x + 1) / 2 * L, (1 - v.y) / 2 * L]; };
        const e = pj(S0.CX, S0.EY, 0.095), mo = pj(S0.CX, S0.MY, 0.100), es = pj(S0.CX - S0.IOD / 2, S0.EY, 0.090), ed = pj(S0.CX + S0.IOD / 2, S0.EY, 0.090);
        return { img, e, mo, iod: Math.hypot(ed[0] - es[0], ed[1] - es[1]) }; };
      const banco = scatto(20, 0.72), orto = scatto(4, 0.72 * Math.tan(10 * Math.PI / 180) / Math.tan(2 * Math.PI / 180)); LAB.cam.fov = 20; LAB.cam.updateProjectionMatrix();
      const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; const gg = cv.getContext('2d'); gg.drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
      return { fig, fE, fM, fI, banco, orto, cls: (U.rit && U.rit.mod && U.rit.mod.cls) || riga[8], k568: U.k568 || null }; }, [n, '../../' + mm.file, PELLE[n] || null, L]);
    if (!r) { out[n] = null; continue; }
    const bgF = c => c[0] > 232 && c[1] > 230 && c[2] > 226 && Math.max(...c) - Math.min(...c) < 18, bgR = c => c[1] > 200 && c[0] < 90 && c[2] < 90;
    const larg = (img, cx, yE, u, bg) => QUOTE.map(Y => { const y = Math.round(yE - Y * u); let x0 = null, x1 = null; for (let x = 0; x < img.width; x++) { const i = (y * img.width + x) * 4, c = [img.data[i], img.data[i + 1], img.data[i + 2]]; if (!bg(c)) { if (x0 === null) x0 = x; x1 = x; } } return x0 === null ? null : (x1 - x0) / u; });
    const F = dec(r.fig), uF = r.fM - r.fE[1], fig = larg(F, r.fE[0], r.fE[1], uF, bgF);
    const res = k => { const s = r[k], u = s.mo[1] - s.e[1]; return { u: larg(dec(s.img), s.e[0], s.e[1], u, bgR), iodU: s.iod / u }; };
    out[n] = { cls: r.cls, gr: mm.capelli, fig, figIodU: r.fI / uF, banco: res('banco'), orto: res('orto'), k568: r.k568, img: process.env.CPM_FOGLIO ? [r.fig, r.banco.img, r.orto.img] : null }; }
  await ctx.close(); await b.close(); srv.close(); if (err.length) console.log('errori di pagina:', err.slice(0, 3)); return out; }

const med = a => { const s = a.filter(v => v !== null && Number.isFinite(v)).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
export function riassunto(O) { const rap = (k, q) => med(Object.values(O).filter(Boolean).map(o => o[k].u[q] && o.fig[q] ? o[k].u[q] / o.fig[q] : null));
  const rasati = Object.values(O).filter(o => o && o.cls === 'R');
  return { banco: QUOTE.map((_, q) => rap('banco', q)), orto: QUOTE.map((_, q) => rap('orto', q)),
    rasatiOrto: QUOTE.map((_, q) => med(rasati.map(o => o.orto.u[q] && o.fig[q] ? o.orto.u[q] / o.fig[q] : null))),
    iod: { fig: med(Object.values(O).filter(Boolean).map(o => o.figIodU)), banco: med(Object.values(O).filter(Boolean).map(o => o.banco.iodU)), orto: med(Object.values(O).filter(Boolean).map(o => o.orto.iodU)) } }; }

if (import.meta.url === `file://${process.argv[1]}`) {
  const camp = process.env.CPM_CAMP ? process.env.CPM_CAMP.split(',').map(Number) : CAMPIONE_568; const O = await larghezze(camp, NO); const f = v => v === null ? '-' : v.toFixed(2);
  for (const n of camp) { const o = O[n]; if (!o) { console.log(`${n}: non cotta`); continue; }
    console.log(`${n} ${o.cls} «${o.gr}» · IOD/u fig ${f(o.figIodU)} banco ${f(o.banco.iodU)} orto ${f(o.orto.iodU)} · larghezza (u) a ${QUOTE.join('/')}: fig ${o.fig.map(f).join('/')} · banco ${o.banco.u.map(f).join('/')} · orto ${o.orto.u.map(f).join('/')}`); }
  const R = riassunto(O); console.log(`MEDIANE resa/figurina a ${QUOTE.join('/')} u: banco ${R.banco.map(f).join('/')} · orto ${R.orto.map(f).join('/')} · rasati orto ${R.rasatiOrto.map(f).join('/')} · IOD/u fig ${f(R.iod.fig)} banco ${f(R.iod.banco)} orto ${f(R.iod.orto)}`);
  if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(O, null, 1));
  if (process.env.CPM_FOGLIO) { /* foto affiancate senza nomi: figurina · resa con la camera del banco · resa quasi ortografica */
    const dec = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64')), S = 200, G = 8, rr = camp.filter(n => O[n] && O[n].img), sh = new PNG({ width: 3 * S + 2 * G, height: rr.length * S + (rr.length - 1) * G }); sh.data.fill(40);
    rr.forEach((n, k) => O[n].img.forEach((u, c) => { const im = dec(u); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (Math.floor(y * im.height / S) * im.width + Math.floor(x * im.width / S)) * 4, o = ((k * (S + G) + y) * sh.width + c * (S + G) + x) * 4; sh.data[o] = im.data[i]; sh.data[o + 1] = im.data[i + 1]; sh.data[o + 2] = im.data[i + 2]; sh.data[o + 3] = 255; } }));
    fs.writeFileSync(process.env.CPM_FOGLIO, PNG.sync.write(sh)); console.log('foto affiancate:', process.env.CPM_FOGLIO); } }
