#!/usr/bin/env node
/* [giro 624 · PO-776] GUARDIANO dei capelli lunghi e dei caschetti (banco teste-470.html, corpi accesi, cottura vera, luce piatta, camera di fronte
   quasi ortografica come misura-568). Unita' u = occhi→bocca. Striscia ai lati: |X| fra 1,22 e 1,65 u dall'asse (fuori dalle orecchie,
   che in 3D arrivano a 1,19 u). «Fondo» = la riga piu' bassa sotto gli occhi con capelli nella striscia (non sfondo e lontano dalla pelle
   della figurina: piu' scuro di 0,8 volte la sua luce o a piu' di 45 di colore), partendo entro 0,3 u dagli occhi e scendendo senza buchi
   di piu' di 0,15 u, fino a 1,9 u (sotto c'e' la maglia).
   L · classe F (12 figurine): |fondo resa − fondo figurina|, mediana <= lungMax u.
   C · classe F: quante hanno la tenda (capelli 3D sotto gli occhi) >= tendeMin.
   K · controlli di altre classi (8): nessuna tenda, nessun pixel nella striscia sotto 0,3 u.
   Verde = giro 624 · PO-776. Rosso = window.__CPM_NO_G624 (CPM_NO624=1): devono cadere L e C e restare verde K («non giudicato» = rosso).
   Uso: npm run teste-624 · CPM_FOGLIO=<png> foto (figurina · di fronte · tre quarti · dietro) */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs';
const NO = process.env.CPM_NO624 === '1', SG = JSON.parse(fs.readFileSync(new URL('./teste-624-soglie.json', import.meta.url)));
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const man = n => MAN.find(x => +x.id.replace(/\D/g, '') === +n);
export const F12 = [8, 116, 130, 230, 416, 444, 516, 630, 716, 844, 918, 936], CONTR = [28, 2, 3, 10, 4, 21, 13, 1];
const L = 400, X0 = 1.22, X1 = 1.65, YMAX = 1.9, BUCO = 0.15;
const dec = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64'));
const at = (img, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= img.width || y >= img.height) return null; const i = (y * img.width + x) * 4; return [img.data[i], img.data[i + 1], img.data[i + 2]]; };
const bgF = c => c[0] > 232 && c[1] > 230 && c[2] > 226 && Math.max(...c) - Math.min(...c) < 18, bgR = c => c[1] > 200 && c[0] < 90 && c[2] < 90;
function fondo(img, cx, yE, u, ok) { let ult = null, buco = 0; for (let Y = 0; Y <= YMAX; Y += 1 / u) { let ha = false; for (const s of [-1, 1]) for (let X = X0; X <= X1 && !ha; X += 1 / u) { const c = at(img, cx + s * X * u, yE + Y * u); if (c && ok(c)) ha = true; }
    if (ha) { ult = Y; buco = 0; } else if (ult === null && Y > 0.3) return null; else if (ult !== null && (buco += 1 / u) > BUCO) break; } return ult; }
export async function misura(camp, no, foto) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: 500, height: 500 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(no => { if (no) window.__CPM_NO_G624 = 1; }, no);
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  await p.evaluate(() => new Promise(r => _prep470(r))); const out = {};
  for (const n of camp) { const mm = man(n); if (!mm) continue;
    const r = await p.evaluate(async ([n, file, pelle, L, foto]) => { const S0 = TESTE470, riga = S0.dati.t[n + ''];
      const Rg = await new Promise(res => _leggi470(n, file, riga, null, res)); const fE = [Rg.cxo * L / 1000, Rg.oy * L / 1000], fM = (Rg.riga || riga)[1] * L / 1000, pe = Rg.pe; delete S0.rit[n + ''];
      const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
      while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 30));
      const U = c.av.userData.testa470; if (!U || !U.pronta) return null; LAB.luce('piatta');
      const m = c.testa, sk = m.skeleton; let bi = -1; sk.bones.forEach((bn, i) => { if (/^head$/i.test(bn.name)) bi = i; }); const T = THREE;
      LAB.cam.fov = 4; LAB.cam.updateProjectionMatrix(); const img = LAB.scatta('lod0', 0, 0, 0.72 * Math.tan(10 * Math.PI / 180) / Math.tan(2 * Math.PI / 180), L);
      const pj = (x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix4(m.bindMatrix).applyMatrix4(sk.boneInverses[bi]).applyMatrix4(sk.bones[bi].matrixWorld); v.project(LAB.cam); return [(v.x + 1) / 2 * L, (1 - v.y) / 2 * L]; };
      const e = pj(S0.CX, S0.EY, 0.095), mo = pj(S0.CX, S0.MY, 0.100); LAB.cam.fov = 20; LAB.cam.updateProjectionMatrix();
      const tq = foto ? LAB.scatta('lod0', 40, 0, 0.72, L) : null, dietro = foto ? LAB.scatta('lod0', 180, 0, 0.72, L) : null;
      const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; cv.getContext('2d').drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
      return { fig, fE, fM, pe, img, e, mo, tq, dietro, cls: (U.mod && U.mod.cls) || riga[8], tenda: U.tenda || null }; }, [n, '../../' + mm.file, PELLE[n] || null, L, !!foto]);
    if (!r) { out[n] = null; continue; }
    const F = dec(r.fig), uF = r.fM - r.fE[1], lp = (r.pe[0] * 299 + r.pe[1] * 587 + r.pe[2] * 114) / 1000, peloF = c => !bgF(c) && !bgR(c) && ((c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 < lp * 0.8 || Math.hypot(c[0] - r.pe[0], c[1] - r.pe[1], c[2] - r.pe[2]) > 45);
    const I = dec(r.img), uR = r.mo[1] - r.e[1];
    out[n] = { cls: r.cls, gr: mm.capelli, tenda: r.tenda, fig: fondo(F, r.fE[0], r.fE[1], uF, peloF), resa: fondo(I, r.e[0], r.e[1], uR, c => !bgR(c) && peloF(c)), png: foto ? [r.fig, r.img, r.tq, r.dietro] : null }; }
  await ctx.close(); await b.close(); srv.close(); if (err.length) console.log('errori di pagina:', err.slice(0, 3)); return out; }
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
if (import.meta.url === `file://${process.argv[1]}`) {
  let rossi = 0, nonGiud = 0; const esiti = {};
  const prova = (g, nome, val, ok, nota) => { const giud = val !== null && val !== undefined && !Number.isNaN(val); if (!giud) nonGiud++; const e = giud && ok; if (!e) rossi++; esiti[g] = e; console.log(`  ${e ? '·' : '✗'} ${g} ${nome}: ${giud ? val : 'non giudicato'}${nota ? ' · ' + nota : ''}`); };
  const O = await misura([...F12, ...CONTR], NO, !!process.env.CPM_FOGLIO), f = v => v === null || v === undefined ? '-' : (+v).toFixed(2);
  for (const n of [...F12, ...CONTR]) { const o = O[n]; console.log(o ? `  ${n} ${o.cls} «${o.gr}» · fondo ai lati (u sotto gli occhi) figurina ${f(o.fig)} resa ${f(o.resa)} · tenda ${o.tenda ? o.tenda.tri + ' tri' : 'no'}` : `  ${n}: non misurata`); }
  const fF = F12.map(n => O[n]).filter(Boolean), dd = fF.map(o => o.fig === null ? null : Math.abs((o.resa === null ? 0 : o.resa) - o.fig)).filter(v => v !== null);
  prova('L', 'classe F, |fondo resa − figurina|, mediana (u)', dd.length >= 10 ? +med(dd).toFixed(2) : null, med(dd) <= SG.lungMax, `${dd.length} teste · soglia <= ${SG.lungMax}`);
  const nt = fF.filter(o => o.tenda).length; prova('C', 'classe F con la tenda', fF.length >= 11 ? nt : null, nt >= SG.tendeMin, `${fF.length} misurate · soglia >= ${SG.tendeMin}`);
  const cK = CONTR.map(n => O[n]).filter(Boolean), kk = cK.filter(o => o.tenda || (o.resa !== null && o.resa > 0.3)).length;
  prova('K', 'controlli con tenda o capelli 3D sotto 0,3 u', cK.length >= 7 ? kk : null, kk === 0, `${cK.length} misurati`);
  if (process.env.CPM_FOGLIO) { const S = 200, G = 6, rr = F12.filter(n => O[n] && O[n].png), sh = new PNG({ width: 4 * S + 3 * G, height: rr.length * S + (rr.length - 1) * G }); sh.data.fill(40);
    rr.forEach((n, k) => O[n].png.forEach((u, c) => { const im = dec(u); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (Math.floor(y * im.height / S) * im.width + Math.floor(x * im.width / S)) * 4, o = ((k * (S + G) + y) * sh.width + c * (S + G) + x) * 4; sh.data[o] = im.data[i]; sh.data[o + 1] = im.data[i + 1]; sh.data[o + 2] = im.data[i + 2]; sh.data[o + 3] = 255; } }));
    fs.writeFileSync(process.env.CPM_FOGLIO, PNG.sync.write(sh)); console.log('foto:', process.env.CPM_FOGLIO); }
  if (NO) { const ok = esiti.L === false && esiti.C === false && esiti.K && nonGiud === 0; console.log(`braccio ROSSO 624 (window.__CPM_NO_G624): ${ok ? 'cadono L e C, K verde → ROSSO come atteso ✅' : 'NON e\' rosso come atteso ❌'}`); process.exit(ok ? 0 : 1); }
  console.log(`braccio VERDE (giro 624 · PO-776): prove fallite ${rossi}, non giudicate ${nonGiud} → ${rossi === 0 ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(rossi === 0 ? 0 : 1); }
