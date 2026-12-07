#!/usr/bin/env node
/* [giro 589 · PO-686] BARBA E TAGLIO DALLA FIGURINA: la testa 3D corrisponde alla SUA figurina, per tipo di barba e per taglio?
   Banco teste-470.html (corpo CGTrader vero + blocco TESTE470 vero di src/16), cottura vera, luce piatta, corpi accesi (lod0).
   Campione deterministico: per ogni (tipo di barba del manifest × classe del taglio) la prima figurina del manifest → ~45 teste.
   Regola INDIPENDENTE dal gioco, uguale per figurina e resa: «pelo» = 16 L* piu' scuro della pelle di riferimento o 16 di tinta lontano.
   Misure (quota di pelo, 0..1):
     DAVANTI (figurina e resa nella stessa scala, origine fra gli occhi, u = occhi→bocca, come misura-554):
       G guance basse · M mento · B baffi
     DI PROFILO (resa a ±90°, zone nello spazio della testa proiettate dall'osso, pelle di riferimento = zigomo):
       J mandibola di lato (fra il bordo del viso e l'orecchio, sotto la bocca) · P basetta (davanti all'orecchio, quota degli occhi)
     TAGLIO: spessore della chioma sopra il cranio liscio in cima (mm, dalla sagoma di profilo) contro la classe.
   Uscita: tabella per figurina + riassunto per tipo di barba e per classe. CPM_JSON=<file> · CPM_FOGLIO=<png> (figurina · davanti · profilo dx · sx)
   CPM_CAMP=1,2,... · CPM_NO589=1 (window.__CPM_NO_G589) · CPM_ROSSO496=1 (teste di prima, __CPM_NO_TESTE496: tagli e barba generici) */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
import { PNG } from 'pngjs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const FIG = JSON.parse(fs.readFileSync(new URL('../../assets/teste470/figurine.json', import.meta.url))).t;
const man = n => MAN.find(x => +x.id.replace(/\D/g, '') === +n);
const PZ589 = process.env.CPM_P589 ? process.env.CPM_P589.split(',').map(Number) : [0.014, 0.030, 0.004, 0.030];/* [giro 599] quota z della zona basetta (prova) */
const CZ599 = (process.env.CPM_C599 || '0.012,0.014,0.016,0.018,0.020,0.022').split(',').map(Number);/* [giro 599] colonne della striscia */
export const tipoBarba = b => /piena/.test(b) ? 'piena' : /corta/.test(b) ? 'corta' : /pizzetto/.test(b) ? 'pizzetto' : /baffi/.test(b) ? 'baffi' : 'rasato';
export const CAMPIONE = (() => { const vis = new Set(), out = [];
  for (const m of MAN) { const n = +m.id.replace(/\D/g, ''); const r = FIG[n + '']; if (!r || m.categoria !== 'giocatore') continue; const k = tipoBarba(m.barba) + '|' + r[8]; if (vis.has(k)) continue; vis.add(k); out.push(n); }
  return out; })();
const CAMP0 = process.env.CPM_CAMP ? process.env.CPM_CAMP.split(',').map(Number) : CAMPIONE;
const L0 = +process.env.CPM_L589 || 400;

export async function misura589({ no589 = false, no620 = false, rosso496 = false, foglio = null, log = true, dy = null, no667 = false, campione = null, luce = 'piatta', resa = null, grezzo = false, L = L0, win = null } = {}) {/* [giro 685] luce del banco ('piatta' | 'notte': in notte lo sfondo resta verde) · resa: compensazione RESA240 sulla testa (uResa240, come in partita) · grezzo: le righe portano immagini e punti */
  const camp = campione || CAMP0;
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: 500, height: 500 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  if (win) await p.addInitScript(x => { Object.assign(window, JSON.parse(x)); }, JSON.stringify(win));/* [giro 685] interruttori dal chiamante (rosso __CPM_NO_G685) */
  if (process.env.CPM_WIN589) await p.addInitScript(x => { Object.assign(window, JSON.parse(x)); }, process.env.CPM_WIN589);/* [giro 685] variabili di finestra dal banco (attribuzione: __CPM_X493, manopole) */
  if (process.env.CPM_K589) await p.addInitScript(x => { window.__CPM_K589 = JSON.parse(x); }, process.env.CPM_K589);/* [giro 599] taratura della basetta dal banco */
  /* [giro 667] dy: la camera guarda piu' in basso (window.__LAB_DY), cosi' di fronte il mento 3D sta tutto nel quadro (a 0 il quadro finisce a ~1,4 u sotto gli occhi, sopra il contorno del mento) · no667: rosso del pizzetto */
  if (dy !== null || process.env.CPM_DY589) await p.addInitScript(v => { window.__LAB_DY = v; }, dy !== null ? dy : +process.env.CPM_DY589);
  if (no667 || process.env.CPM_NO667 === '1') await p.addInitScript(() => { window.__CPM_NO_G667 = 1; });
  if (no620 || process.env.CPM_NO620 === '1') await p.addInitScript(() => { window.__CPM_NO_G620 = 1; });/* [giro 620] basetta senza schiaritura */
  await p.addInitScript(([no, r4]) => { window.__CPM_T589 = []; window.__CPM_T667 = []; window.__CPM_T685 = []; if (no) window.__CPM_NO_G589 = 1; if (r4) window.__CPM_NO_TESTE496 = 1; }, [no589, rosso496]);
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  { const e = await p.evaluate(() => window.LAB_ERR); if (e) throw new Error(e); }
  await p.evaluate(() => new Promise(r => _prep470(r)));
  const dec = url => PNG.sync.read(Buffer.from(url.split(',')[1], 'base64'));
  const lab = (r, g, b) => { const f = c => { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; }, R = f(r), G = f(g), B = f(b);
    let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883; const h = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; X = h(X); Y = h(Y); Z = h(Z); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
  const medv = a => { if (!a.length) return null; const o = []; for (let k = 0; k < a[0].length; k++) { const s = a.map(v => v[k]).sort((x, y) => x - y); o.push(s[s.length >> 1]); } return o; };
  const px = (img, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= img.width || y >= img.height) return null; const i = (y * img.width + x) * 4; return [img.data[i], img.data[i + 1], img.data[i + 2]]; };
  const peloDi = sk => { const lk = lab(...sk); return c => { const q = lab(...c); return lk[0] - q[0] > 16 || Math.hypot(q[1] - lk[1], q[2] - lk[2]) > 16; }; };
  const bgF = c => c[0] > 232 && c[1] > 230 && c[2] > 226 && Math.max(...c) - Math.min(...c) < 18, bgR = c => c[1] > 200 && c[0] < 90 && c[2] < 90;
  /* quota di pelo in un poligono di punti immagine (bbox dei punti proiettati), pixel non sfondo */
  const quota = (img, pts, pelo, bg) => { const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); let n = 0, h = 0; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) for (let x = Math.min(...xs); x <= Math.max(...xs); x++) { const c = px(img, x, y); if (!c || bg(c)) continue; n++; if (pelo(c)) h++; } return n > 12 ? h / n : null; };
  const righe = [], fogli = [];
  for (const n of camp) { const mm = man(n); if (!mm) continue;
    const r = await p.evaluate(async ([n, file, pelle, L, PZ, CZ599, LUCE, RS]) => { const S0 = TESTE470, riga = S0.dati.t[n + ''];
      const Rg = await new Promise(res => _leggi470(n, file, riga, null, res)); const figE = [Rg.cxo * L / 1000, Rg.oy * L / 1000], figM = (Rg.riga || riga)[1] * L / 1000; delete S0.rit[n + ''];
      const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av); if (RS) { const v = new THREE.Vector3(RS[0], RS[1], RS[2]); c.mat0.onBeforeCompile = sh => { sh.uniforms.uResa240 = { value: v }; }; c.mat0.customProgramCacheKey = () => 'resa685'; } else if (c.mat0.onBeforeCompile && c.mat0.customProgramCacheKey && c.mat0.customProgramCacheKey() === 'resa685') { c.mat0.onBeforeCompile = () => {}; c.mat0.customProgramCacheKey = () => ''; } const vivo = !!(window.__CPM_NO_TESTE496 ? false : true); if (vivo) testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
      if (vivo) while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 30));
      const U = c.av.userData.testa470; if (vivo && (!U || !U.pronta)) return null; LAB.luce(LUCE); if (LUCE !== 'piatta') LAB.renderer.setClearColor(0x00ff00);
      const m = c.testa, sk = m.skeleton; let bi = -1; sk.bones.forEach((bn, i) => { if (/^head$/i.test(bn.name)) bi = i; }); const T = THREE;
      const out = { figE, figM, cls: riga[8], mand: riga[10], viste: {} };
      for (const az of [0, 90, -90]) { const url = LAB.scatta('lod0', az, 0, 0.72, L); LAB.cam.updateMatrixWorld(true); m.updateMatrixWorld(true);
        const pj = (x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix4(m.bindMatrix).applyMatrix4(sk.boneInverses[bi]).applyMatrix4(sk.bones[bi].matrixWorld); v.project(LAB.cam); return [(v.x + 1) / 2 * L, (1 - v.y) / 2 * L]; };
        const s = az > 0 ? 1 : -1, X = S0.CX + s * 0.068;
        out.viste[az] = { url, e: pj(S0.CX, S0.EY, 0.095), mo: pj(S0.CX, S0.MY, 0.100),
          /* mandibola di lato: fra il bordo del viso e l'orecchio, dalla bocca al mento */ J: [pj(X, S0.MY - 0.004, 0.058), pj(X, S0.MENTO + 0.016, 0.058), pj(X, S0.MY - 0.004, 0.022), pj(X, S0.MENTO + 0.016, 0.022)],
          /* basetta: davanti all'orecchio, dalla quota degli occhi in giu' */ P: [pj(X, S0.EY - PZ[2], PZ[1]), pj(X, S0.EY - PZ[3], PZ[1]), pj(X, S0.EY - PZ[2], PZ[0]), pj(X, S0.EY - PZ[3], PZ[0])],
          /* zigomo di lato (sotto l'occhio, davanti alla basetta): la pelle di riferimento */ C: [pj(S0.CX + s * 0.062, S0.EY - 0.008, 0.072), pj(S0.CX + s * 0.062, S0.EY - 0.018, 0.072), pj(S0.CX + s * 0.062, S0.EY - 0.008, 0.048), pj(S0.CX + s * 0.062, S0.EY - 0.018, 0.048)],
          /* [giro 620] guancia di lato davanti alla basetta, stessa quota */ G2: [pj(X, S0.MY + 0.006, 0.048), pj(X, S0.EY - 0.012, 0.048), pj(X, S0.MY + 0.006, 0.028), pj(X, S0.EY - 0.012, 0.028)],
          /* [giro 620] fascia della basetta */ Bb: [pj(X, S0.MY + 0.006, 0.024), pj(X, S0.EY - 0.012, 0.024), pj(X, S0.MY + 0.006, 0.012), pj(X, S0.EY - 0.012, 0.012)],
          cima: pj(S0.CX, S0.CIMA, -0.004), occhio: pj(S0.CX, S0.EY, 0.0),
          /* [giro 599] finestre da disegnare (CPM_SALVA599): guancia di lato del 470 (zz 12-45 mm, y 1,598-1,626) e guancia dei barbuti dopo la ritaratura (zz 44-72 mm, y 1,618-1,632) */ box: { g470: [pj(X, 1.598, S0.CZ + 0.012), pj(X, 1.626, S0.CZ + 0.045)], g599: [pj(X, 1.618, S0.CZ + 0.044), pj(X, 1.632, S0.CZ + 0.072)] },
          /* [giro 599] colonne verticali davanti all'orecchio (z 12-22 mm, ~68-76 gradi), dal mento a sopra gli occhi, un punto per mm: la striscia di pelle fra barba e capelli */ col: CZ599.map(z => { const a = []; for (let y = S0.MENTO + 0.016; y <= S0.EY + 0.06; y += 0.001) a.push(pj(X, y, z)); return a; }) }; }
      out.fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; const gg = cv.getContext('2d'); gg.drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
      out.chioma = U && U.mod ? { cls: U.mod.cls } : null; return out; }, [n, '../../' + mm.file, PELLE[n] || null, L, PZ589, CZ599, luce, resa]);
    if (!r) { if (log) console.log(`  ${n}: non cotta`); continue; }
    const F = dec(r.fig), V0 = dec(r.viste[0].url), Vd = dec(r.viste[90].url), Vs = dec(r.viste[-90].url);
    if (process.env.CPM_SALVA599) { fs.mkdirSync(process.env.CPM_SALVA599, { recursive: true }); for (const az of [90, -90]) fs.writeFileSync(`${process.env.CPM_SALVA599}/${n}-${az}.png`, Buffer.from(r.viste[az].url.split(',')[1], 'base64')); fs.writeFileSync(`${process.env.CPM_SALVA599}/${n}-fig.png`, Buffer.from(r.fig.split(',')[1], 'base64')); fs.writeFileSync(`${process.env.CPM_SALVA599}/${n}.json`, JSON.stringify({ box90: r.viste[90].box, boxm90: r.viste[-90].box, col90: r.viste[90].col.map(c => [c[0], c[c.length - 1]]), Bb: r.viste[90].Bb, J: r.viste[90].J, G2: r.viste[90].G2, e: r.viste[0].e })); }
    /* DAVANTI: guance, mento, baffi, figurina e resa con la stessa regola (pelle = guancia alta) */
    const davanti = (img, cx, yE, yM, bg) => { const u = yM - yE, P = (X, Y) => [cx + X * u, yE - Y * u]; const pel = []; for (const s of [-1, 1]) for (let Y = -0.30; Y <= -0.15; Y += 1 / u) for (let X = 0.25; X <= 0.45; X += 1 / u) { const c = px(img, ...P(s * X, Y)); if (c && !bg(c)) pel.push(c); }
      const sk = medv(pel); if (!sk) return null; const pelo = peloDi(sk), q = (x0, x1, y0, y1) => quota(img, [P(x0, y0), P(x1, y1)], pelo, bg);
      const G = [q(-0.75, -0.45, -0.55, -1.05), q(0.45, 0.75, -0.55, -1.05)].filter(v => v !== null);
      /* [giro 667] F1/F2: il FONDO del mento, sopra il contorno — della testa 3D (1,36-1,48 u sotto gli occhi, contorno a ~1,52) e della figurina (1,55-1,75, contorno a ~1,7-1,8) */
      return { G: G.length ? G.reduce((a, c) => a + c, 0) / G.length : null, M: q(-0.3, 0.3, -1.25, -1.5), B: q(-0.3, 0.3, -0.76, -0.88), F1: q(-0.3, 0.3, -1.36, -1.48), F2: q(-0.3, 0.3, -1.55, -1.75) }; };
    const df = davanti(F, r.figE[0], r.figE[1], r.figM, bgF), dr = davanti(V0, r.viste[0].e[0], r.viste[0].e[1], r.viste[0].mo[1], bgR);
    /* PROFILO: mandibola e basetta contro lo zigomo */
    const lato = (img, v) => { const cs = []; { const xs = v.C.map(q => q[0]), ys = v.C.map(q => q[1]); for (let y = Math.min(...ys); y <= Math.max(...ys); y++) for (let x = Math.min(...xs); x <= Math.max(...xs); x++) { const c = px(img, x, y); if (c && !bgR(c)) cs.push(c); } }
      const sk = medv(cs); if (!sk) return null; const pelo = peloDi(sk); return { J: quota(img, v.J, pelo, bgR), P: quota(img, v.P, pelo, bgR), S: striscia(img, v.col, pelo), dL: scarto(img, v) }; };
    /* [giro 620 · PO-773] SCARTO DI LUMINOSITA' guancia − basetta: L* MEDIO di tutti i pixel (non sfondo) della fascia della basetta (Bb: davanti
       all'orecchio, z 12-24 mm, dalla quota della bocca a 12 mm sotto gli occhi) contro quello della guancia barbuta subito davanti, alla stessa
       quota (G2: z 28-48 mm). Media e non mediana dei soli pixel di pelo: l'occhio vede densita' e colore insieme. Positivo = basetta piu' SCURA
       della barba che ha accanto. Escono anche Lb, Lg, Lj (mandibola di lato), Lc (zigomo). */
    function scarto(img, v) { const Lm = pts => { const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); let s = 0, n = 0; for (let y = Math.round(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.round(Math.min(...xs)); x <= Math.max(...xs); x++) { const c = px(img, x, y); if (c && !bgR(c)) { s += lab(...c)[0]; n++; } } return n > 12 ? s / n : null; };
      const lb = Lm(v.Bb), lj = Lm(v.J), lg = Lm(v.G2), lc = Lm(v.C); return lb === null || lg === null ? null : { dG: lg - lb, dJ: lj === null ? null : lj - lb, Lb: lb, Lg: lg, Lj: lj, Lc: lc }; }
    /* [giro 599] STRISCIA: per colonna, dalla barba (prima corsa di pelo di 3 mm dal basso) ai capelli (corsa di pelo di 3 mm sopra la pelle), quanti mm di pelle.
       Mediana delle colonne giudicate (barba sotto e capelli sopra); null se nessuna colonna ha entrambi. */
    function striscia(img, cols, pelo) { const g = []; for (const c of cols) { const v = c.map(q => { const k = px(img, q[0], q[1]); return !k || bgR(k) ? -1 : pelo(k) ? 1 : 0; });
        let i = 0, run = 0; for (; i < v.length; i++) { run = v[i] === 1 ? run + 1 : 0; if (run >= 3) break; } if (i >= v.length) continue; while (i < v.length && v[i] === 1) i++;
        let pel = 0, j = i; run = 0; for (; j < v.length; j++) { if (v[j] === 1) { run++; if (run >= 3) break; } else { if (v[j] === 0) pel += 1 + run; run = 0; } } if (j >= v.length) continue; g.push(pel); }
      return g.length ? g.sort((a, b) => a - b)[g.length >> 1] : null; }
    const ld = lato(Vd, r.viste[90]), ls = lato(Vs, r.viste[-90]); if (process.env.CPM_DBG) console.log(JSON.stringify({J: r.viste[90].J, P: r.viste[90].P, C: r.viste[90].C, e: r.viste[90].e}), ld, ls);
    const avg = (a, b) => (a === null || a === undefined) ? b : (b === null || b === undefined) ? a : (a + b) / 2;
    /* TAGLIO: cima della sagoma di profilo sopra il cranio liscio (mm) — px per metro dalla distanza occhi→cima del cranio proiettata */
    const cimaMm = (img, v) => { const ppm = (v.occhio[1] - v.cima[1]) / (1.7525 - 1.6385); let top = null; for (let y = 0; y < img.height && top === null; y++) for (let x = 0; x < img.width; x++) { const c = px(img, x, y); if (c && !bgR(c)) { top = y; break; } } return top === null ? null : (v.cima[1] - top) / ppm * 1000; };
    const t = tipoBarba(mm.barba);
    const riga = { n, capelli: mm.capelli, barba: mm.barba, tipo: t, cls: r.cls, mand: r.mand, fig: df && { G: +df.G?.toFixed(3), M: +df.M?.toFixed(3), B: +df.B?.toFixed(3), F1: +df.F1?.toFixed(3), F2: +df.F2?.toFixed(3) }, resa: dr && { G: +dr.G?.toFixed(3), M: +dr.M?.toFixed(3), B: +dr.B?.toFixed(3), F1: +dr.F1?.toFixed(3), F2: +dr.F2?.toFixed(3) },
      J: +(avg(ld && ld.J, ls && ls.J) ?? NaN).toFixed(3), P: +(avg(ld && ld.P, ls && ls.P) ?? NaN).toFixed(3), S: +(avg(ld && ld.S, ls && ls.S) ?? NaN).toFixed(1), dL: +(avg(ld && ld.dL && ld.dL.dG, ls && ls.dL && ls.dL.dG) ?? NaN).toFixed(1), dLs: { d: ld && ld.dL, s: ls && ls.dL }, cima: +(avg(cimaMm(Vd, r.viste[90]), cimaMm(Vs, r.viste[-90])) ?? NaN).toFixed(1) };
    if (grezzo) riga._raw = { fig: r.fig, v0: r.viste[0].url, figE: r.figE, figM: r.figM, e: r.viste[0].e, mo: r.viste[0].mo };
    righe.push(riga);
    if (log) console.log(`  ${n} ${r.cls} «${mm.capelli} · ${mm.barba}» → davanti fig G${riga.fig?.G} M${riga.fig?.M} B${riga.fig?.B} · resa G${riga.resa?.G} M${riga.resa?.M} B${riga.resa?.B} · profilo mandibola ${riga.J} basetta ${riga.P} striscia ${riga.S} mm · basetta piu' scura della guancia ${riga.dL} L* · cima +${riga.cima} mm`);
    if (foglio) { const S = +process.env.CPM_S589 || 150, cut = (img, cx, cy, lato) => { const o = new Uint8Array(S * S * 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = px(img, cx - lato / 2 + x / S * lato, cy - lato * 0.5 + y / S * lato) || [40, 40, 40], j = (y * S + x) * 4; o[j] = c[0]; o[j + 1] = c[1]; o[j + 2] = c[2]; o[j + 3] = 255; } return o; };
      const uF = r.figM - r.figE[1], uR = r.viste[0].mo[1] - r.viste[0].e[1];
      fogli.push([cut(F, r.figE[0], r.figE[1] - 0.2 * uF, 3.6 * uF), cut(V0, r.viste[0].e[0], r.viste[0].e[1] - 0.2 * uR, 3.6 * uR), cut(Vd, L / 2, r.viste[0].e[1] - 0.2 * uR, 3.6 * uR), cut(Vs, L / 2, r.viste[0].e[1] - 0.2 * uR, 3.6 * uR)]); }
  }
  const t589 = await p.evaluate(() => window.__CPM_T589 || []), t667 = await p.evaluate(() => window.__CPM_T667 || []), t685 = await p.evaluate(() => window.__CPM_T685 || []); if (process.env.CPM_DBG) console.log(JSON.stringify(t589));
  await ctx.close(); await b.close(); srv.close();
  if (foglio && fogli.length) { const S = +process.env.CPM_S589 || 150, per = 4, col = Math.min(3, fogli.length), rows = Math.ceil(fogli.length / col), W = col * per * S + (col - 1) * 10, H = rows * S + (rows - 1) * 6, sh = new PNG({ width: W, height: H }); sh.data.fill(30);
    fogli.forEach((f, k) => { const ox = (k % col) * (per * S + 10), oy = Math.floor(k / col) * (S + 6); f.forEach((im, c) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, o = ((oy + y) * W + ox + c * S + x) * 4; sh.data[o] = im[i]; sh.data[o + 1] = im[i + 1]; sh.data[o + 2] = im[i + 2]; sh.data[o + 3] = 255; } }); });
    fs.writeFileSync(foglio, PNG.sync.write(sh)); if (log) console.log('foto affiancate:', foglio); }
  return { righe, err, t589, t667, t685 };
}

export function riassunto(righe) { const med = a => { const s = a.filter(v => v !== null && v !== undefined && !Number.isNaN(v)).sort((x, y) => x - y); return s.length ? +s[s.length >> 1].toFixed(3) : null; };
  const perTipo = {}, perCls = {};
  for (const t of ['rasato', 'baffi', 'pizzetto', 'corta', 'piena']) { const rs = righe.filter(r => r.tipo === t); perTipo[t] = { n: rs.length, dL: med(rs.map(r => r.dL)), J: med(rs.map(r => r.J)), P: med(rs.map(r => r.P)), figG: med(rs.map(r => r.fig?.G)), resaG: med(rs.map(r => r.resa?.G)), figM: med(rs.map(r => r.fig?.M)), resaM: med(rs.map(r => r.resa?.M)), figB: med(rs.map(r => r.fig?.B)), resaB: med(rs.map(r => r.resa?.B)) }; }
  for (const c of 'RSDWCMALFK') { const rs = righe.filter(r => r.cls === c); if (rs.length) perCls[c] = { n: rs.length, cima: med(rs.map(r => r.cima)) }; }
  return { perTipo, perCls }; }

if (process.argv[1] && process.argv[1].endsWith('misura-589.mjs')) {
  const { righe, err } = await misura589({ no589: process.env.CPM_NO589 === '1', rosso496: process.env.CPM_ROSSO496 === '1', foglio: process.env.CPM_FOGLIO || null });
  if (err.length) console.log('errori di pagina:', err.slice(0, 3));
  const R = riassunto(righe); console.log('per tipo di barba:'); for (const [t, v] of Object.entries(R.perTipo)) console.log(`  ${t.padEnd(8)} n${v.n} · scarto basetta ${v.dL} L* · profilo mandibola ${v.J} basetta ${v.P} · guance fig ${v.figG} resa ${v.resaG} · mento fig ${v.figM} resa ${v.resaM} · baffi fig ${v.figB} resa ${v.resaB}`);
  console.log('per taglio (cima sopra il cranio liscio, mm):', Object.entries(R.perCls).map(([c, v]) => `${c} ${v.cima} (n${v.n})`).join(' · '));
  if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(righe, null, 1));
}
