#!/usr/bin/env node
/* [giro 507 · PO-713] GUARDIANO DEI NASI E DELLE FRONTI. Nota del PO 01/12 sulle teste online (7.999.223): «per i volti occhio ai nasi
   pronunciati ed alla fronte troppo alta». Banco teste-470.html, funzioni vere di src/16.
   N · NASO SU TUTTE LE 1.000 FIGURINE (geometria lod0: neutro 474 → forma 491/493 → sporgenza 488 → naso 507):
       N1 sporgenza della punta dalla radice (mezzeria), mediana (mm);
       N2 «becco»: angolo di profilo alla punta fra dorso (punta → 5 mm su) e columella (punta → 5 mm giu'), mediana (gradi; piu' aperto = piu' tondo);
       N3 la forma della figurina resta: larghezza delle ali dovuta alla figurina p90/p10 (come visi-493 N2, deve restare >= 1,09);
   A · ATTACCATURA SU TUTTE LE 1.000 (lettura + modello, niente cottura): dove l'attaccatura della figurina (_att507: colonna centrale, dalla cima
       in giu') finisce sulla testa 3D, contro dove la mette la scala del volto (occhi-bocca): mm in piu' (alta). A1 mediana, A2 p90, per classe.
   F · RESA FOTOGRAFATA (cottura vera, corpo acceso, luce piatta, di fronte) su 30 figurine (le sei del PO, uno stempiato, un calvo e il
       foglio del seme 491 + altre): regola INDIPENDENTE dal gioco, uguale su figurina e foto: pelle campionata sulla fronte bassa, si sale lungo
       la colonna centrale finche' il colore si stacca dalla pelle per 3 righe → attaccatura; quota (occhi → attaccatura)/(occhi → bocca).
       F1 mediana di (resa − figurina) su quella quota; F2 il peggiore; F3 stempiati/calvi: la resa non scende sotto la figurina di oltre 0,12;
       P «punte» del ciuffo: nella fascia 0-10 mm sopra l'attaccatura, p95 del passa-alto orizzontale verso lo scuro / luce media, resa/figurina
       (mediana sulle lisce S/D/W).
   Verde = codice del giro 507. Rosso = window.__CPM_NO_G507 (CPM_NO507=1, le teste del 502): deve uscire rosso su N, A, F e P.
   «Non giudicato» = rosso. Uso: node volti-507.mjs · CPM_NO507=1 · CPM_SOLO=N|A|F · CPM_K507='{"a":0.1}' (solo misura) */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
const NO = process.env.CPM_NO507 === '1', SOLO = process.env.CPM_SOLO || '', K507 = process.env.CPM_K507 || '';
const S = JSON.parse(fs.readFileSync(new URL('./volti-507-soglie.json', import.meta.url)));
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const FIG = JSON.parse(fs.readFileSync(new URL('../../assets/teste470/figurine.json', import.meta.url))).t;
const fileDi = n => '../../' + MAN.find(x => +x.id.replace(/\D/g, '') === +n).file;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
let rossi = 0, nonGiud = 0; const gruppi = {}, prova = (g, nome, val, ok, nota) => { const giud = !(val === null || val === undefined || Number.isNaN(val)); if (!giud) nonGiud++; const esito = giud && ok; if (!esito) rossi++; (gruppi[g] = gruppi[g] || []).push(esito); console.log(`  ${esito ? '·' : '✗'} ${g} ${nome}: ${giud ? val : 'non giudicato'}${nota ? ' · ' + nota : ''}`); };
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; }, pct = (a, q) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
async function pagina() { const ctx = await b.newContext({ viewport: { width: 500, height: 500 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(([no, k]) => { if (no) window.__CPM_NO_G507 = 1; if (k) window.__CPM_K507 = JSON.parse(k); }, [NO, K507]);
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  { const e = await p.evaluate(() => window.LAB_ERR); if (e) { console.log(e); process.exit(1); } }
  await p.evaluate(() => new Promise(r => _prep470(r))); return { ctx, p, err }; }

if (!SOLO || SOLO === 'N') { const { ctx, p, err } = await pagina();
  const N = await p.evaluate(async () => { const S0 = TESTE470, ss = (a, c, x) => { const t = Math.min(1, Math.max(0, (x - a) / (c - a))); return t * t * (3 - 2 * t); };
    const visi = S0.visi || await fetch(_base470() + 'assets/teste470/visi-491.json').then(r => r.json()).then(j => j.t), W = S0.visi493 || await fetch(_base470() + 'assets/teste470/visi-493.json').then(r => r.json()).then(j => j.t || j).catch(() => null);
    const on = _v507(), K = _k507(), geo = S0.geo.lod0, P0 = _neutro474(geo), n = P0.length / 3, P = new Float32Array(P0.length), out = [];
    const ali = []; for (let i = 0; i < n; i++) { const x = Math.abs(P0[i * 3] - S0.CX), y = P0[i * 3 + 1], z = P0[i * 3 + 2]; if (y > 1.588 && y < 1.602 && x > 0.012 && x < 0.022 && z > 0.095) ali.push(i); }
    const mezz = []; for (let i = 0; i < n; i++) if (Math.abs(P0[i * 3] - S0.CX) < 0.0025 && P0[i * 3 + 1] > 1.575 && P0[i * 3 + 1] < 1.66 && P0[i * 3 + 2] > 0.06) mezz.push(i);/* solo il davanti: la nuca ha la stessa x */
    for (const k of Object.keys(visi)) { const d = _forma491(visi[k], W ? (W[k] === undefined ? null : W[k]) : undefined).d;
      for (let i = 0; i < n; i++) { const e = d(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); P[i * 3] = P0[i * 3] + e[0]; P[i * 3 + 1] = P0[i * 3 + 1] + e[1]; P[i * 3 + 2] = P0[i * 3 + 2] + e[2]; }
      for (let i = 0; i < n; i++) { const y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z <= 0.098 || y < 1.583 || y > 1.648) continue; const kk = (1 - ss(0.014, 0.024, Math.abs(P[i * 3] - S0.CX))) * ss(1.583, 1.590, y) * (1 - ss(1.635, 1.648, y)); P[i * 3 + 2] = 0.098 + (z - 0.098) * (1 - 0.18 * kk); }
      if (on) for (let i = 0; i < n; i++) P[i * 3 + 2] = _naso507(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], K);
      /* profilo di mezzeria: (y, z) */ const pr = mezz.map(i => [P[i * 3 + 1], P[i * 3 + 2]]).sort((a, c) => a[0] - c[0]);
      let it = 0; for (let j = 0; j < pr.length; j++) if (pr[j][0] > 1.585 && pr[j][0] < 1.64 && pr[j][1] > pr[it][1]) it = j; if (!(pr[it][0] > 1.585)) { it = 0; for (let j = 0; j < pr.length; j++) if (pr[j][1] > pr[it][1]) it = j; }
      const zAt = yy => { for (let j = 0; j < pr.length - 1; j++) if (pr[j][0] <= yy && pr[j + 1][0] >= yy) { const t = (yy - pr[j][0]) / Math.max(1e-9, pr[j + 1][0] - pr[j][0]); return pr[j][1] + (pr[j + 1][1] - pr[j][1]) * t; } return NaN; };
      const tip = pr[it], rad = zAt(1.6475);
      /* punto a 5 mm (distanza nel piano y-z) lungo il profilo, sopra e sotto la punta */ const lungo = dir => { let j = it, ult = tip; while (j + dir >= 0 && j + dir < pr.length) { j += dir; const q = pr[j], dd = Math.hypot(q[0] - tip[0], q[1] - tip[1]); if (dd >= 0.005) { const a0 = Math.hypot(ult[0] - tip[0], ult[1] - tip[1]), t = (0.005 - a0) / Math.max(1e-9, dd - a0); return [ult[0] + (q[0] - ult[0]) * t, ult[1] + (q[1] - ult[1]) * t]; } ult = q; } return null; };
      const su = lungo(1), giu = lungo(-1); let ang = NaN; if (su && giu) { const ax = su[0] - tip[0], az = su[1] - tip[1], bx = giu[0] - tip[0], bz = giu[1] - tip[1]; ang = Math.acos((ax * bx + az * bz) / (Math.hypot(ax, az) * Math.hypot(bx, bz))) * 180 / Math.PI; }
      const d0 = _forma491(visi[k]).d; let lw = 0; for (const i of ali) { const e = d0(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); lw += Math.abs(P[i * 3] - S0.CX) / Math.abs(P0[i * 3] + e[0] - S0.CX); } lw /= Math.max(1, ali.length);
      out.push([k, (tip[1] - rad) * 1000, ang, lw]); } return out; });
  await ctx.close(); if (err.length) { console.log('errori di pagina N:', err.slice(0, 3)); rossi++; }
  const sp = N.map(r => r[1]), an = N.map(r => r[2]).filter(v => !Number.isNaN(v)), lw = N.map(r => r[3]); console.log(`N · ${N.length} figurine · le sei del PO: ` + ['439', '858', '773', '84', '560', '631'].map(k => { const r = N.find(x => x[0] === k); return r ? `${k} ${r[1].toFixed(1)} mm/${r[2].toFixed(0)}°` : k; }).join(' · '));
  prova('N1', 'sporgenza della punta dalla radice, mediana (mm)', N.length >= 990 ? +med(sp).toFixed(2) : null, med(sp) <= S.sporg, `p10 ${pct(sp, 0.1).toFixed(1)} · p90 ${pct(sp, 0.9).toFixed(1)} · soglia <= ${S.sporg}`);
  prova('N2', 'angolo di profilo alla punta, mediana (gradi)', an.length >= 990 ? +med(an).toFixed(1) : null, med(an) >= S.punta, `p10 ${pct(an, 0.1).toFixed(1)} · p90 ${pct(an, 0.9).toFixed(1)} · soglia >= ${S.punta}`);
  const rr = pct(lw, 0.9) / pct(lw, 0.1); prova('N3', 'larghezza delle ali dalla figurina, p90/p10 (resta)', N.length >= 990 ? +rr.toFixed(3) : null, rr >= S.largh, `soglia >= ${S.largh}`); }

if (!SOLO || SOLO === 'A') { const { ctx, p, err } = await pagina(); const tutte = Object.keys(FIG), R = {};
  for (let i = 0; i < tutte.length; i += 25) { const blk = tutte.slice(i, i + 25).map(n => [+n, fileDi(n)]);
    Object.assign(R, await p.evaluate(async blk => { const o = {}; for (const [n, file] of blk) { const S0 = TESTE470, riga = S0.dati.t[n + '']; if (!riga) continue;
      const Rr = await new Promise(res => _leggi470(n, file, riga, null, res)); const M = _modello470(Rr), h = _att507(Rr);
      o[n] = { cat: riga[8], cls: M.cls, h: h === null ? null : +h.toFixed(1), att: h === null ? null : +((Rr.inv(Rr.cxo, h)[1] - (S0.EY + (Rr.oy - h) / Rr.sy)) * 1000).toFixed(2), syS: +(((Rr.syS0_507 || Rr.syS)) / Rr.sy).toFixed(3) }; delete S0.rit[n + '']; } return o; }, blk)); }
  await ctx.close(); if (err.length) { console.log('errori di pagina A:', err.slice(0, 3)); rossi++; }
  const v = Object.values(R), letti = v.filter(r => r.att !== null), per = {}; letti.forEach(r => (per[r.cls] = per[r.cls] || []).push(r.att));
  console.log(`A · ${v.length} figurine · attaccatura letta su ${letti.length} (le altre: calve in cima o centro scoperto) · per classe mediana/p90 (mm): ` + Object.keys(per).sort().map(c => `${c} ${med(per[c]).toFixed(1)}/${pct(per[c], 0.9).toFixed(1)} (${per[c].length})`).join(' · '));
  console.log('    le sei del PO + controlli: ' + ['439', '858', '773', '84', '560', '631', '821'].map(k => `${k} ${R[k] ? R[k].cls + ' ' + R[k].att : '-'}`).join(' · '));
  const at = letti.map(r => r.att); prova('A1', 'attaccatura 3D sopra la figurina, mediana (mm)', letti.length >= 700 ? +med(at).toFixed(2) : null, med(at) <= S.attMed, `soglia <= ${S.attMed}`);
  prova('A2', 'attaccatura 3D sopra la figurina, p90 (mm)', letti.length >= 700 ? +pct(at, 0.9).toFixed(2) : null, pct(at, 0.9) <= S.attP90, `soglia <= ${S.attP90}`);
  const bassa = at.filter(a => a < -1.0).length; prova('A3', 'attaccature finite piu\' in basso della figurina di oltre 1 mm', letti.length >= 700 ? bassa : null, bassa <= S.attBasse, `soglia <= ${S.attBasse}`); }

if (!SOLO || SOLO === 'F') { const camp = (process.env.CPM_CAMP || '439,858,773,84,560,631,821,575,9,29,164,249,344,405,483,508,590,664,782,846,857,12,15,129,32,773').split(',').filter((x, i, a) => a.indexOf(x) === i);
  const { ctx, p, err } = await pagina(); const F = {};
  for (const n of camp) { F[n] = await p.evaluate(async ([n, file, pelle]) => { const L = 420; const qg = await (async () => { const S0 = TESTE470, r = S0.dati.t[n + ''], Rg = await new Promise(res => _leggi470(n, file, r, null, res)), hg = _att507(Rg); delete S0.rit[n + '']; const bo = (Rg.riga || r)[1]; return { q: hg === null ? null : (Rg.oy - hg) / (bo - Rg.oy), oy: Rg.oy, cx: Rg.cxo, bo }; })(); const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
      while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 30));
      const U = c.av.userData.testa470; if (!U || !U.pronta) return null; LAB.luce('piatta'); LAB.scatta('lod0', 0, 0, 0.72, L);
      /* occhi e bocca proiettati: posizione di legame della testa → mondo con l'osso della testa (la regione e' rigida sull'osso) */
      const m = c.testa, sk = m.skeleton; let bi = -1; sk.bones.forEach((bn, i) => { if (/^head$/i.test(bn.name)) bi = i; }); const T = THREE, S0 = TESTE470;
      const pj = (x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix4(m.bindMatrix).applyMatrix4(sk.boneInverses[bi]).applyMatrix4(sk.bones[bi].matrixWorld); v.project(LAB.cam); return [(v.x + 1) / 2 * L, (1 - v.y) / 2 * L]; };
      const g = LAB.renderer.getContext(), px = new Uint8Array(L * L * 4); g.readPixels(0, 0, L, L, g.RGBA, g.UNSIGNED_BYTE, px);
      const img = { L, d: Array.from({ length: L * L * 3 }, (_, i) => { const p0 = Math.floor(i / 3), x = p0 % L, y = Math.floor(p0 / L), j = ((L - 1 - y) * L + x) * 4 + (i % 3); return px[j]; }) };
      const e = pj(S0.CX, S0.EY, 0.095), mo = pj(S0.CX, S0.MY, 0.100), fr = pj(S0.CX, S0.EY + 0.030, 0.100);
      const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; const gg = cv.getContext('2d'); gg.drawImage(im, 0, 0, L, L); const dd = gg.getImageData(0, 0, L, L).data; res(Array.from({ length: L * L * 3 }, (_, i) => dd[Math.floor(i / 3) * 4 + i % 3])); }; im.src = file; });
      const r = S0.dati.t[n + '']; return { qGioco: qg.q, img: img.d, fig, L, e, mo, fr, cls: (U.rit && U.rit.mod && U.rit.mod.cls) || r[8], figE: [qg.cx * L / 1000, qg.oy * L / 1000]/* gli occhi come li trova il gioco (iridi, giro 488): il catalogo 467 sbaglia di 40 millesimi su 782 */, figM: qg.bo * L / 1000/* bocca letta dal gioco: il catalogo 467 la mette sulla base del naso su 483 */, iod: (r[0][1] - r[0][0]) * L / 1000 }; }, [+n, fileDi(n), PELLE[n] || null]); }
  await ctx.close(); if (err.length) { console.log('errori di pagina F:', err.slice(0, 3)); rossi++; }
  /* la regola: pelle = mediana di un riquadro sulla fronte bassa; si sale finche' 3 righe di fila (colonna ±w) si staccano dalla pelle */
  const lum = (A, i) => 0.3 * A[i * 3] + 0.59 * A[i * 3 + 1] + 0.11 * A[i * 3 + 2];
  const misura = (A, L, cx, yFr, yE, yM, w) => { const pel = [0, 0, 0]; let n0 = 0; for (let y = Math.round(yFr - 2); y <= Math.round(yFr + 2); y++) for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) { const i = y * L + x; pel[0] += A[i * 3]; pel[1] += A[i * 3 + 1]; pel[2] += A[i * 3 + 2]; n0++; } pel.forEach((_, k) => pel[k] /= n0);
    /* capelli = piu' scuri della pelle (luce sotto 0,78) oppure di tinta lontana (cromaticita'), media della riga; tre righe di fila. Lo sfondo
       (piatto: verde · figurina: bianco) conta come capelli: chi e' calvo in cima finisce sulla sagoma. */
    const lp = 0.3 * pel[0] + 0.59 * pel[1] + 0.11 * pel[2], cp = [pel[0] / (pel[0] + pel[1] + pel[2] + 1), pel[1] / (pel[0] + pel[1] + pel[2] + 1)];
    const capR = y => { let c = 0, n = 0; for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) { const i = y * L + x, r0 = A[i * 3], g0 = A[i * 3 + 1], b0 = A[i * 3 + 2], l = 0.3 * r0 + 0.59 * g0 + 0.11 * b0, sm = r0 + g0 + b0 + 1; if (l < 0.78 * lp || Math.hypot(r0 / sm - cp[0], g0 / sm - cp[1]) > 0.05) c++; n++; } return c / n; };
    let run = 0, hy = null; for (let y = Math.round(yFr); y > 2; y--) { if (capR(y) > 0.5) { run++; if (run >= 3) { hy = y + 2; break; } } else run = 0; }
    if (hy === null) return null; const q = (yE - hy) / (yM - yE);
    /* punte: fascia 0-10 mm sopra l'attaccatura (10 mm = 0,14 occhi-bocca circa: 0,072 m e' occhi-bocca), larga ±0,9 della fascia centrale */
    const mm = (yM - yE) / 72, y0 = Math.round(hy - 10 * mm), y1 = Math.round(hy - 1), hw = Math.round(22 * mm), r = Math.max(2, Math.round(2.5 * mm)); const neg = []; let lm = 0, nl = 0;
    for (let y = y0; y <= y1; y++) for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) { const i = y * L + x; let s = 0, k = 0; for (let a = -r; a <= r; a++) { s += lum(A, i + a); k++; } const v = lum(A, i) - s / k; neg.push(Math.max(0, -v)); lm += s / k; nl++; }
    neg.sort((a, c) => a - c); return { q, hy, punte: neg.length ? neg[Math.floor(neg.length * 0.95)] / Math.max(1, lm / nl) : null }; };
  const righe = [], fogli = []; for (const n of camp) { const f = F[n]; if (!f) { console.log(`  ${n}: non cotta`); continue; }
    const mmF = (f.figM - f.figE[1]) / 72, rF = misura(f.fig, f.L, f.figE[0], f.figE[1] - 30 * mmF, f.figE[1], f.figM, Math.max(3, Math.round(0.10 * f.iod))), mmR = (f.mo[1] - f.e[1]) / 72, rR = misura(f.img, f.L, f.e[0], f.fr[1], f.e[1], f.mo[1], Math.max(3, Math.round(6 * mmR)));
    if (process.env.CPM_FOGLIO) fogli.push({ n, f, rF, rR, mmF }); righe.push({ n, cls: f.cls, qg: f.qGioco, fq: rF && rF.q, rq: rR && rR.q, fp: rF && rF.punte, rp: rR && rR.punte }); }
  righe.forEach(r => console.log(`    ${r.n} ${r.cls}: occhi→attaccatura/occhi→bocca figurina ${r.fq === null ? '—' : r.fq.toFixed(2)} (lettura del gioco ${r.qg === null || r.qg === undefined ? '—' : r.qg.toFixed(2)}) · resa ${r.rq === null ? '—' : r.rq.toFixed(2)} · punte figurina ${r.fp === null ? '—' : r.fp.toFixed(3)} resa ${r.rp === null ? '—' : r.rp.toFixed(3)}`));
  if (process.env.CPM_FOGLIO) { const { PNG } = await import('pngjs'); const L = 420, Wd = fogli.length * 2 * (L / 2), sh = new PNG({ width: Wd, height: L / 2 });
    fogli.forEach((g, k) => [[g.f.fig, g.rF, g.f.figE[1], g.f.figM, g.f.qGioco], [g.f.img, g.rR, g.f.e[1], g.f.mo[1], null]].forEach(([A, m, yE, yM, qg], c) => { for (let y = 0; y < L / 2; y++) for (let x = 0; x < L / 2; x++) { const i = (y * 2 * L + x * 2), o = (y * Wd + (k * 2 + c) * (L / 2) + x) * 4; sh.data[o] = A[i * 3]; sh.data[o + 1] = A[i * 3 + 1]; sh.data[o + 2] = A[i * 3 + 2]; sh.data[o + 3] = 255; }
      const riga = (yy, col) => { if (yy === null || yy === undefined || !(yy > 0)) return; const y = Math.round(yy / 2); if (y < 0 || y >= L / 2) return; for (let x = 0; x < L / 2; x++) { const o = (y * Wd + (k * 2 + c) * (L / 2) + x) * 4; sh.data[o] = col[0]; sh.data[o + 1] = col[1]; sh.data[o + 2] = col[2]; } };
      riga(yE, [0, 160, 255]); riga(yM, [0, 160, 255]); riga(m && m.hy, [255, 0, 0]); if (qg !== null) riga(yE - qg * (yM - yE), [255, 230, 0]); }));
    fs.writeFileSync(process.env.CPM_FOGLIO, PNG.sync.write(sh)); console.log('foglio di controllo:', process.env.CPM_FOGLIO); }
  const ok = righe.filter(r => r.fq !== null && r.rq !== null && r.fq > 0.3 && r.fq < 2.2 && r.qg !== null && Math.abs(r.qg - r.fq) < 0.2)/* due letture indipendenti della figurina (sonda e gioco) d'accordo entro 0,2: altrimenti la figurina non e' leggibile (664: occhi fuori posto) */, dq = ok.map(r => r.rq - r.fq), sc = ok.filter(r => r.cls === 'S' || r.cls === 'R');
  prova('F1', 'attaccatura fotografata, resa − figurina, mediana (quota occhi-bocca)', ok.length >= 18 ? +med(dq).toFixed(3) : null, med(dq) <= S.fMed, `${ok.length} lette · soglia <= ${S.fMed}`);
  const wq = ok.reduce((a, r) => (r.rq - r.fq) > (a.rq - a.fq) ? r : a, ok[0]); prova('F2', 'attaccatura fotografata, il peggiore (resa − figurina)', ok.length >= 18 ? +(wq.rq - wq.fq).toFixed(3) : null, wq.rq - wq.fq <= S.fMax, `figurina ${wq && wq.n} · soglia <= ${S.fMax}`);
  const sb = sc.length ? Math.min(...sc.map(r => r.rq - r.fq)) : null; prova('F3', 'stempiati/rasati: la fronte non si accorcia oltre la figurina (min resa − figurina)', sb === null ? null : +sb.toFixed(3), sb >= -S.fStemp, `${sc.length} figurine · soglia >= −${S.fStemp}`);
  const lis = ok.filter(r => 'SDW'.includes(r.cls) && r.fp > 0 && r.rp !== null), pr = lis.map(r => r.rp / r.fp); prova('P', 'punte del ciuffo, resa/figurina, mediana sulle lisce', lis.length >= 6 ? +med(pr).toFixed(3) : null, med(pr) <= S.punte, `${lis.length} figurine · soglia <= ${S.punte}`); }

await b.close(); srv.close();
const attesi = SOLO ? Object.keys(gruppi) : ['N1', 'N2', 'N3', 'A1', 'A2', 'A3', 'F1', 'F2', 'F3', 'P'], devonoCadere = SOLO ? attesi.filter(g => !['N3', 'A3', 'F3'].includes(g)) : ['N1', 'N2', 'A1', 'A2', 'F1', 'F2', 'P'];
if (NO) { const caduti = devonoCadere.filter(g => (gruppi[g] || []).some(ok => !ok)), ok = caduti.length === devonoCadere.length && nonGiud === 0;
  console.log(`braccio ROSSO 507 (window.__CPM_NO_G507: le teste del giro 502): caduti ${caduti.join(' ') || 'nessuno'} su ${devonoCadere.join(' ')} · non giudicate ${nonGiud} → ${ok ? 'ROSSO come atteso ✅' : 'NON e\' diventato rosso come atteso ❌'}`); process.exit(ok ? 0 : 1); }
console.log(`braccio VERDE (giro 507): prove fallite ${rossi}, non giudicate ${nonGiud} → ${rossi === 0 ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(rossi === 0 ? 0 : 1);
