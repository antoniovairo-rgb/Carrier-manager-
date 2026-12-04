#!/usr/bin/env node
/* [giro 554 · PO-693 + PO-696] SOMIGLIANZA BARBA E CAPELLI: figurina contro primo piano 3D, a corpi accesi.
   Banco teste-470.html (corpo CGTrader vero + blocco TESTE470 vero di src/16), cottura vera, luce piatta.
   Per ogni figurina del campione: ritratto e resa DI FRONTE portati nella stessa scala (origine = punto fra gli occhi, unita' u = occhi→bocca;
   occhi e bocca della figurina letti dal gioco, quelli della resa proiettati dall'osso della testa, come volti-507 F).
   Regola INDIPENDENTE dal gioco, uguale sulle due immagini: pelle = mediana sulla guancia alta; «pelo» = piu' scuro della pelle (luce < 0,78)
   o di tinta lontana; sfondo (figurina: bianco · resa: verde) a parte.
     AC  attaccatura al centro (|X| < 0,12 u): prima quota, salendo da 0,45 u, con tre righe di pelo di fila (u sopra gli occhi);
     AT  attaccatura alle tempie (0,38 < |X| < 0,58 u, i due lati): stessa regola; SR = AT − AC (stempiatura: positivo = tempie scoperte);
     COL colore della chioma: (Lab capelli − Lab pelle) resa contro figurina, distanza CIE76; capelli = pelo nella fascia sopra l'attaccatura;
     DEN densita': quota di pelo nella fascia da 0,6 u alla cima (|X| < 0,8 u), resa − figurina;
     BG/BM/BB barba: quota di pelo su guance, mento, baffi, resa − figurina;
     CIMA/LARG sagoma: cima della testa al centro (u sopra gli occhi) e larghezza a 0,9 u (u).
   Uscita: tabella per figurina + riassunto per gruppo; CPM_FOGLIO=<png> foto affiancate (figurina · resa davanti · tre quarti dx · sx, senza nomi).
   Uso: node misura-554.mjs · CPM_CAMP=29,145,... · CPM_NO554=1 (window.__CPM_NO_G554) · CPM_JSON=<file> */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
import { PNG } from 'pngjs';
const NO = process.env.CPM_NO554 === '1', K554 = process.env.CPM_K554 || '';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const FIG = JSON.parse(fs.readFileSync(new URL('../../assets/teste470/figurine.json', import.meta.url))).t;
const man = n => MAN.find(x => +x.id.replace(/\D/g, '') === +n);
export const CAMPIONE = (() => { /* deterministico: per ogni gruppo di capelli i primi del manifest, con barbe diverse */
  const quanti = { stempiati: 14, rasati: 3, 'corti lisci': 3, 'corti mossi': 3, 'ricci corti': 3, 'ricci medi': 3, afro: 3, 'lunghi raccolti': 3, brizzolati: 3 }, out = [], barbe = {};
  for (const m of MAN) { const n = +m.id.replace(/\D/g, ''); if (!FIG[n + '']) continue; const g = Object.keys(quanti).find(k => m.capelli.includes(k)); if (!g || !quanti[g]) continue;
    const kb = g + '|' + m.barba; if ((barbe[kb] || 0) >= (g === 'stempiati' ? 3 : 1)) continue; barbe[kb] = (barbe[kb] || 0) + 1; quanti[g]--; out.push(n); }
  return out; })();
const camp = (process.env.CPM_CAMP ? process.env.CPM_CAMP.split(',').map(Number) : CAMPIONE);
const L = 400, AZ = (process.env.CPM_AZ || '0,35,-35').split(',').map(Number);

const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 500, height: 500 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
await p.addInitScript(([no, k, k8, x8, n8]) => { if (no) window.__CPM_NO_G554 = 1; if (k) window.__CPM_K554 = JSON.parse(k); /* [giro 568] */ if (k8) window.__CPM_K568 = JSON.parse(k8); if (x8) window.__CPM_X568 = x8; if (n8) window.__CPM_NO_G568 = 1; }, [NO, K554, process.env.CPM_K568 || '', process.env.CPM_X568 || '', process.env.CPM_NO568 === '1']);
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
{ const e = await p.evaluate(() => window.LAB_ERR); if (e) { console.log(e); process.exit(1); } }
await p.evaluate(() => new Promise(r => _prep470(r)));

const dec = url => PNG.sync.read(Buffer.from(url.split(',')[1], 'base64'));
const lab = (r, g, b) => { const f = c => { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; }, R = f(r), G = f(g), B = f(b);
  let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883; const h = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; X = h(X); Y = h(Y); Z = h(Z); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
const medv = a => { if (!a.length) return null; const o = []; for (let k = 0; k < a[0].length; k++) { const s = a.map(v => v[k]).sort((x, y) => x - y); o.push(s[s.length >> 1]); } return o; };

/* la regola, uguale sulle due immagini. bgF: funzione sfondo. Ritorna le misure in u. */
function misura(img, cx, yE, yM, bgF) { const W = img.width, H = img.height, d = img.data, u = yM - yE, px = (X, Y) => [Math.round(cx + X * u), Math.round(yE - Y * u)];
  const at = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return null; const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const box = (x0, x1, y0, y1, f) => { for (let Y = y0; Y <= y1 + 1e-9; Y += 1 / u) for (let X = x0; X <= x1 + 1e-9; X += 1 / u) { const [x, y] = px(X, Y), c = at(x, y); if (c) f(c, X, Y); } };
  const pel = []; for (const s of [-1, 1]) box(s > 0 ? 0.25 : -0.45, s > 0 ? 0.45 : -0.25, -0.30, -0.15, c => { if (!bgF(c)) pel.push(c); }); const sk = medv(pel); if (!sk) return null;
  const lp = 0.3 * sk[0] + 0.59 * sk[1] + 0.11 * sk[2], sm0 = sk[0] + sk[1] + sk[2] + 1, cp = [sk[0] / sm0, sk[1] / sm0];
  const lk = lab(sk[0], sk[1], sk[2]), pelo = c => { const q = lab(c[0], c[1], c[2]); return lk[0] - q[0] > 16 || Math.hypot(q[1] - lk[1], q[2] - lk[2]) > 16; };
  const quota = (x0, x1) => { /* sale da 0,45 u; ritorna la quota della prima di tre righe di pelo (quota di pelo > 0,5 sui pixel non sfondo); sfondo prevalente = fine testa */
    let run = 0, prima = null; for (let Y = 0.45; Y < 2.6; Y += 1 / u) { let n = 0, h = 0, bgn = 0; for (let X = x0; X <= x1; X += 1 / u) { const [x, y] = px(X, Y), c = at(x, y); if (!c) continue; if (bgF(c)) { bgn++; continue; } n++; if (pelo(c)) h++; }
      if (bgn > n) return { y: Y, cima: true }; if (n && h / n > 0.5) { if (!run) prima = Y; run++; if (run >= 3) return { y: prima, cima: false }; } else run = 0; } return null; };
  const AC = quota(-0.12, 0.12), ATd = quota(0.38, 0.58), ATs = quota(-0.58, -0.38);
  const frac = (x0, x1, y0, y1) => { let n = 0, h = 0; box(x0, x1, y0, y1, c => { if (bgF(c)) return; n++; if (pelo(c)) h++; }); return n > 10 ? h / n : null; };
  /* cima e larghezza */ let cima = null; for (let Y = 2.6; Y > 0; Y -= 1 / u) { let nb = 0, n = 0; for (let X = -0.1; X <= 0.1; X += 1 / u) { const [x, y] = px(X, Y), c = at(x, y); if (!c) continue; n++; if (!bgF(c)) nb++; } if (n && nb / n > 0.5) { cima = Y; break; } }
  let larg = null; { const Y = 0.9, xs = []; for (let X = -1.6; X <= 1.6; X += 1 / u) { const [x, y] = px(X, Y), c = at(x, y); if (c && !bgF(c)) xs.push(X); } if (xs.length) larg = xs[xs.length - 1] - xs[0]; }
  return { sk, pelo, AC, ATd, ATs, cima, larg, frac, box, lab: lab(sk[0], sk[1], sk[2]) };
}
function colore(m, y0) { const hs = []; m.box(-0.7, 0.7, y0 + 0.06, y0 + 0.45, (c) => { if (!m.bgF(c) && m.pelo(c)) hs.push(c); }); if (hs.length < 30) return null; const md = medv(hs); return lab(md[0], md[1], md[2]); }

const righe = [], fogli = [];
for (const n of camp) { const mm = man(n); if (!mm) continue;
  const r = await p.evaluate(async ([n, file, pelle, L, AZ]) => { const S0 = TESTE470, riga = S0.dati.t[n + ''];
    const Rg = await new Promise(res => _leggi470(n, file, riga, null, res)); const figE = [Rg.cxo * L / 1000, Rg.oy * L / 1000], figM = (Rg.riga || riga)[1] * L / 1000; delete S0.rit[n + ''];
    const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
    while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 30));
    const U = c.av.userData.testa470; if (!U || !U.pronta) return null; LAB.luce('piatta'); const rend = AZ.map(az => LAB.scatta('lod0', az, 0, 0.72, L));
    LAB.scatta('lod0', 0, 0, 0.72, L); const m = c.testa, sk = m.skeleton; let bi = -1; sk.bones.forEach((bn, i) => { if (/^head$/i.test(bn.name)) bi = i; }); const T = THREE;
    const pj = (x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix4(m.bindMatrix).applyMatrix4(sk.boneInverses[bi]).applyMatrix4(sk.bones[bi].matrixWorld); v.project(LAB.cam); return [(v.x + 1) / 2 * L, (1 - v.y) / 2 * L]; };
    const e = pj(S0.CX, S0.EY, 0.095), mo = pj(S0.CX, S0.MY, 0.100);
    const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; const gg = cv.getContext('2d'); gg.drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
    return { fig, rend, e, mo, figE, figM, cls: (U.rit && U.rit.mod && U.rit.mod.cls) || riga[8], t554: U.t554 || null }; }, [n, '../../' + mm.file, PELLE[n] || null, L, AZ]);
  if (!r) { console.log(`  ${n}: non cotta`); continue; }
  const F = dec(r.fig), R0 = dec(r.rend[0]);
  const bgF = c => c[0] > 232 && c[1] > 230 && c[2] > 226 && Math.max(...c) - Math.min(...c) < 18, bgR = c => c[1] > 200 && c[0] < 90 && c[2] < 90;
  const mf = misura(F, r.figE[0], r.figE[1], r.figM, bgF), mr = misura(R0, r.e[0], r.e[1], r.mo[1], bgR); if (!mf || !mr) { console.log(`  ${n}: non leggibile`); continue; }
  mf.bgF = bgF; mr.bgF = bgR;
  const ATm = m => (m.ATd && m.ATs) ? (m.ATd.y + m.ATs.y) / 2 : null, yRef = mf.AC ? mf.AC.y : (ATm(mf) || 1.0);
  const cf = colore(mf, yRef), cr = colore(mr, yRef);
  const dCol = cf && cr ? Math.hypot(...[0, 1, 2].map(k => (cr[k] - mr.lab[k]) - (cf[k] - mf.lab[k]))) : null;
  const zone = { G: [[-0.75, -0.45, -1.05, -0.55], [0.45, 0.75, -1.05, -0.55]], M: [[-0.3, 0.3, -1.5, -1.25]], B: [[-0.3, 0.3, -0.88, -0.76]] }, fr = (m, z) => { const v = zone[z].map(q => m.frac(...q)).filter(x => x !== null); return v.length ? v.reduce((a, c) => a + c, 0) / v.length : null; };
  const den = m => m.frac(-0.8, 0.8, 0.6, 2.4);
  const riga = { n, gr: mm.capelli, barba: mm.barba, cls: r.cls, ACf: mf.AC && +mf.AC.y.toFixed(3), ACr: mr.AC && +mr.AC.y.toFixed(3), ACcf: mf.AC && mf.AC.cima, ACcr: mr.AC && mr.AC.cima,
    SRf: (ATm(mf) !== null && mf.AC) ? +(ATm(mf) - mf.AC.y).toFixed(3) : null, SRr: (ATm(mr) !== null && mr.AC) ? +(ATm(mr) - mr.AC.y).toFixed(3) : null, ATf: ATm(mf), ATr: ATm(mr),
    col: dCol === null ? null : +dCol.toFixed(1), dL: cf && cr ? +((cr[0] - mr.lab[0]) - (cf[0] - mf.lab[0])).toFixed(1) : null, den: [den(mf), den(mr)].map(v => v === null ? null : +v.toFixed(3)),
    G: [fr(mf, 'G'), fr(mr, 'G')].map(v => v === null ? null : +v.toFixed(3)), M: [fr(mf, 'M'), fr(mr, 'M')].map(v => v === null ? null : +v.toFixed(3)), B: [fr(mf, 'B'), fr(mr, 'B')].map(v => v === null ? null : +v.toFixed(3)),
    cima: [mf.cima, mr.cima].map(v => v === null ? null : +v.toFixed(3)), larg: [mf.larg, mr.larg].map(v => v === null ? null : +v.toFixed(3)), t554: r.t554 };
  { /* NUCA (giro 554): colore della chioma vista da dietro contro il pelo della figurina sopra gli occhi (lati e cima, regola del pelo) */
    const k = AZ.indexOf(180); if (k >= 0) { const B = dec(r.rend[k]), xs = [], ys = []; for (let y = 0; y < B.height; y++) for (let x = 0; x < B.width; x++) { const i = (y * B.width + x) * 4; if (!bgR([B.data[i], B.data[i + 1], B.data[i + 2]])) { xs.push(x); ys.push(y); } }
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), hh = r.e[1] - y0, cs = []; for (let y = Math.round(y0 + 0.15 * hh); y < y0 + 0.75 * hh; y++) for (let x = Math.round(x0 + 0.3 * (x1 - x0)); x < x0 + 0.7 * (x1 - x0); x++) { const i = (y * B.width + x) * 4, c = [B.data[i], B.data[i + 1], B.data[i + 2]]; if (!bgR(c)) cs.push(c); }
      const fp = []; mf.box(-1.2, 1.2, 0.2, 2.4, c => { if (!bgF(c) && mf.pelo(c)) fp.push(c); }); const a = medv(cs), f = medv(fp);
      if (a && f && fp.length > 40) { const la = lab(...a), lf = lab(...f); riga.nuca = { dE: +Math.hypot(la[0] - lf[0], la[1] - lf[1], la[2] - lf[2]).toFixed(1), dL: +(la[0] - lf[0]).toFixed(1), fig: lf.map(v => +v.toFixed(1)), resa: la.map(v => +v.toFixed(1)) }; } } }
  righe.push(riga);
  console.log(`  ${n} ${r.cls} «${mm.capelli} · ${mm.barba}» · att. centro fig ${riga.ACf}${riga.ACcf ? '(cima)' : ''} resa ${riga.ACr}${riga.ACcr ? '(cima)' : ''} · stempiatura fig ${riga.SRf} resa ${riga.SRr} · colore ΔE ${riga.col} (dL ${riga.dL}) · dens ${riga.den} · guance ${riga.G} mento ${riga.M} baffi ${riga.B} · cima ${riga.cima} · larg ${riga.larg}${riga.nuca ? ` · nuca ΔE ${riga.nuca.dE} dL ${riga.nuca.dL}` : ''}`);
  if (process.env.CPM_FOGLIO) { /* ritaglio: quadrato centrato sugli occhi, lato 3,6 u */ const cut = (img, cx, yE, u) => { const S = +(process.env.CPM_S || 150), o = new Uint8Array(S * S * 4), lato = 3.6 * u; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const sx = Math.round(cx - lato / 2 + x / S * lato), sy = Math.round(yE - lato * 0.55 + y / S * lato), j = (y * S + x) * 4; if (sx < 0 || sy < 0 || sx >= img.width || sy >= img.height) { o[j + 3] = 255; continue; } const i = (sy * img.width + sx) * 4; o[j] = img.data[i]; o[j + 1] = img.data[i + 1]; o[j + 2] = img.data[i + 2]; o[j + 3] = 255; } return o; };
    const uF = r.figM - r.figE[1], uR = r.mo[1] - r.e[1]; fogli.push([cut(F, r.figE[0], r.figE[1], uF), cut(R0, r.e[0], r.e[1], uR), cut(dec(r.rend[1]), L / 2, r.e[1], uR), cut(dec(r.rend[2]), L / 2, r.e[1], uR)]); }
}
await ctx.close(); await b.close(); srv.close();
if (err.length) console.log('errori di pagina:', err.slice(0, 3));
const med = a => { const s = a.filter(v => v !== null && !Number.isNaN(v)).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
const gruppo = r => /stempiat/.test(r.gr) ? 'stempiati' : 'altri';
for (const g of ['stempiati', 'altri']) { const rs = righe.filter(r => gruppo(r) === g);
  const dAC = rs.filter(r => r.ACf !== null && r.ACr !== null).map(r => r.ACr - r.ACf), dSR = rs.filter(r => r.SRf !== null && r.SRr !== null).map(r => r.SRr - r.SRf);
  console.log(`${g} (${rs.length}): att. centro resa−fig mediana ${med(dAC)?.toFixed(3)} · |.| mediana ${med(dAC.map(Math.abs))?.toFixed(3)} · stempiatura resa−fig mediana ${med(dSR)?.toFixed(3)} (fig ${med(rs.map(r => r.SRf))?.toFixed(3)} resa ${med(rs.map(r => r.SRr))?.toFixed(3)}) · colore ΔE mediana ${med(rs.map(r => r.col))} · dens resa−fig ${med(rs.map(r => r.den[0] !== null && r.den[1] !== null ? r.den[1] - r.den[0] : null))?.toFixed(3)} · guance ${med(rs.map(r => r.G[0] !== null && r.G[1] !== null ? r.G[1] - r.G[0] : null))?.toFixed(3)} mento ${med(rs.map(r => r.M[0] !== null && r.M[1] !== null ? r.M[1] - r.M[0] : null))?.toFixed(3)} baffi ${med(rs.map(r => r.B[0] !== null && r.B[1] !== null ? r.B[1] - r.B[0] : null))?.toFixed(3)} · cima ${med(rs.map(r => r.cima[1] - r.cima[0]))?.toFixed(3)} · larg ${med(rs.map(r => r.larg[1] / r.larg[0]))?.toFixed(3)} · nuca ΔE ${med(rs.map(r => r.nuca ? r.nuca.dE : null))} dL ${med(rs.map(r => r.nuca ? r.nuca.dL : null))}`); }
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(righe, null, 1));
if (process.env.CPM_FOGLIO && fogli.length) { const S = +(process.env.CPM_S || 150), per = 4, col = Math.min(+(process.env.CPM_COL || 4), fogli.length), rows = Math.ceil(fogli.length / col), W = col * per * S + (col - 1) * 8, H = rows * S + (rows - 1) * 8, sh = new PNG({ width: W, height: H }); sh.data.fill(40);
  fogli.forEach((f, k) => { const ox = (k % col) * (per * S + 8), oy = Math.floor(k / col) * (S + 8); f.forEach((im, c) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, o = ((oy + y) * W + ox + c * S + x) * 4; sh.data[o] = im[i]; sh.data[o + 1] = im[i + 1]; sh.data[o + 2] = im[i + 2]; sh.data[o + 3] = 255; } }); });
  fs.writeFileSync(process.env.CPM_FOGLIO, PNG.sync.write(sh)); console.log('foto affiancate:', process.env.CPM_FOGLIO); }
