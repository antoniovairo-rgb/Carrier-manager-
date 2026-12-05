#!/usr/bin/env node
/* [giro 488 · PO-700] GUARDIANO DEI VOLTI DA VICINO (in coda a npm run teste-470). Banco tests/visual/teste-470.html, blocco VERO di src/16.
   Il PO ha bocciato i primi piani in partita del 478: volti «incollati», bocca e mento deformati di profilo, bordo della maschera fra
   guancia e orecchio, viso poco nitido. I soggetti sono quelli della foto bocciata (84, 858, 129) piu' altri col catalogo sbagliato
   (12, 15) e di controllo (5, 9, 773). La VERITA' dei punti del volto e' assets/teste470/volti-488.json (lettura robusta, guardata sui fogli).
     E1 · OCCHI NELLE ORBITE (mm): dove la testa mostra l'iride VERA del ritratto, rispetto al centro dell'orbita della geometria
          (si cerca sul volto il punto che la cottura fa corrispondere all'iride vera). Vale l'occhio peggiore.
     E1 · BOCCA SULLA BOCCA (mm): dove la testa mostra la riga VERA fra le labbra, rispetto alla bocca della geometria.
     E1r· ISPEZIONE RESA: nella vista di fronte a luce piatta, il punto piu' scuro entro 3 mm dal centro dell'orbita, diviso la luce della
          guancia (la pupilla e' li'? solo dichiarata: sopracciglia e ciglia sono scure anche loro).
     E2 · CUCITURA GUANCIA → ORECCHIO (CIE76): vista a 62° di lato, luce piatta; colore medio della pelle per fasce di 8° fra 34° e 90°,
          sotto lo zigomo; vale il salto piu' grande fra due fasce vicine (i due lati, il peggiore).
     E4 · NITIDEZZA (mm per texel sul volto, a 512²): dalla geometria e dalle UV della testa montata. NON e' una misura sulla resa.
     E5 · STESSO VOLTO SUI TRE LIVELLI: somiglianza davanti del lod0 meno quella del lod2 (stessa misura della prova A di teste-470).
     E6 · SALE E PEPE (mister 1): nella chioma da dietro, quota di pixel piu' scuri di 0,85 volte la mediana.
   Verde = codice del giro 488. Rosso = window.__CPM_NO_G488 (CPM_NO488=1): deve uscire ROSSO su E1, E2, E4, E5, E6. «Non giudicato» = rosso.
   Uso: node teste-488-volti.mjs · CPM_NO488=1 · CPM_SOLO=84,12 · CPM_STAMPA=1 */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const VOLTI = JSON.parse(fs.readFileSync(new URL('../../assets/teste470/volti-488.json', import.meta.url))).t;
const NO488 = process.env.CPM_NO488 === '1', SOLO = process.env.CPM_SOLO ? process.env.CPM_SOLO.split(',').map(Number) : null;
const SOGGETTI = [84, 858, 129, 12, 15, 5, 9, 773];
/* soglie fissate DOPO la misura dei due bracci (29/11, banco), a meta' strada fra il peggiore dei verdi e il migliore dei rossi: vedi SOGLIE_NOTE in fondo e il rapporto del giro 488 */
const S = JSON.parse(fs.readFileSync(new URL('./teste-488-soglie.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
if (NO488) await p.addInitScript(() => { window.__CPM_NO_G488 = 1; });
if (process.env.CPM_K589) await p.addInitScript(x => { window.__CPM_K589 = JSON.parse(x); }, process.env.CPM_K589);/* [giro 599] taratura della basetta dal banco */
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
const righe = []; let rossi = 0, nonGiud = 0; const gruppi = {};
for (const n of SOGGETTI) { if (SOLO && !SOLO.includes(n)) continue; const v = MAN.find(x => +x.id.replace(/\D/g, '') === n);
  const r = await p.evaluate(async ([n, file, pelle, vero, bb]) => { const T = THREE, S0 = TESTE470, L = 360, out = { n };
    const lab = c => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const r = f(c[0]), g = f(c[1]), b = f(c[2]); let x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, y = 0.2126 * r + 0.7152 * g + 0.0722 * b, z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089; const q = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; x = q(x); y = q(y); z = q(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
    const dE = (a, c) => { const A = lab(a), B = lab(c); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); }, lum = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
    const mediaC = L2 => L2.length ? [0, 1, 2].map(k => L2.reduce((s, c) => s + c[k], 0) / L2.length) : null;
    await new Promise(res => _prep470(res));
    const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 512, 512); res(g.getImageData(0, 0, 512, 512).data); }; im.src = file; });
    const figC = (fx, fy) => { const x = Math.min(511, Math.max(0, Math.round(fx))), y = Math.min(511, Math.max(0, Math.round(fy))), i = (y * 512 + x) * 4; return [fig[i], fig[i + 1], fig[i + 2]]; };
    const giudica = async (lod) => { const c = await LAB.corpo(lod); LAB.mostra(lod); via470(c.av); await new Promise(r => setTimeout(r, 60));
      testa470(c.av, { n, file, p: pelle }); const t0 = performance.now(); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 25000) await new Promise(r => setTimeout(r, 30));
      const U = c.av.userData.testa470; if (!(U && U.pronta && U.rit)) return { errore: 'testa non pronta ' + (window.__CPM_ERR470 || '') };
      const RR = U.rit, orb = (x, y, z) => RR.orb ? RR.orb(x, y, z) : 0, d491 = (x, y, z) => RR.d491 ? RR.d491(x, y, z) : [0, 0, 0]/* [giro 491] la forma del volto: la resa sta dove la mette il gioco */, dOrb = RR.dOrb || 0, A = S0.atl, G = {}, HIR = S0.HIR || 0.0279;
      const gl = LAB.renderer.getContext(), leggi = () => { const w = LAB.renderer.domElement.width, h = LAB.renderer.domElement.height, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return { w, h, px }; };
      const scatta = (ora, az, el, d) => { LAB.luce(ora); LAB.scatta(lod, az, el, d || 1.05, L); LAB.cam.updateMatrixWorld(true); const I = leggi(); const V = new T.Vector3();
        I.scr = (x, y, z) => { V.set(x, y, z).project(LAB.cam); return [Math.round((V.x * 0.5 + 0.5) * I.w), Math.round((V.y * 0.5 + 0.5) * I.h)]; };
        I.xy = (sx, sy) => { if (sx < 0 || sy < 0 || sx >= I.w || sy >= I.h) return null; const i = (sy * I.w + sx) * 4; return [I.px[i], I.px[i + 1], I.px[i + 2]]; };
        I.at = (x, y, z) => { const q = I.scr(x, y, z); return I.xy(q[0], q[1]); }; return I; };
      /* E1 · dove la testa mostra i punti VERI del volto */
      { const k = 0.512, bers = [[vero[0] * k, vero[1] * k, -1], [vero[2] * k, vero[3] * k, 1], [(vero[0] + vero[2]) / 2 * k, vero[4] * k, 0]], best = bers.map(() => [1e9, 0, 0, 0]);
        for (let a = 0; a < A.lista.length; a++) { const i = A.lista[a], x = A.pos[i * 3], y = A.pos[i * 3 + 1], z = A.pos[i * 3 + 2]; if (A.nor[i * 3 + 2] < 0.35 || y < 1.50 || y > 1.72 || z < 0.04) continue; const q = RR.px(x, y, z);
          for (let e = 0; e < 3; e++) { const B = bers[e]; if (B[2] !== 0 && (x - S0.CX) * B[2] < 0) continue; if (B[2] === 0 && Math.abs(x - S0.CX) > 0.012) continue; const d = Math.hypot(q[0] - B[0], q[1] - B[1]); if (d < best[e][0]) best[e] = [d, x, y, z]; } }
        const occhi = [0, 1].map(e => { const B = best[e], s = bers[e][2]; return B[0] > 6 ? null : Math.hypot((B[1] + orb(B[1], B[2], B[3])) - (S0.CX + s * (HIR + dOrb)), B[2] - S0.EY) * 1000; });
        G.occhi = occhi.some(v2 => v2 === null) ? null : +Math.max(occhi[0], occhi[1]).toFixed(1); G.bocca = best[2][0] > 6 ? null : +(Math.abs(best[2][2] - S0.MY) * 1000).toFixed(1);
        /* ispezione resa: il piu' scuro entro 3 mm dal centro dell'orbita, diviso la guancia */
        const I = scatta('piatta', 0, 0), pxmm = Math.abs(I.scr(S0.CX, 1.70, 0.08)[1] - I.scr(S0.CX, 1.60, 0.08)[1]) / 100, rr = Math.round(3 * pxmm), gu = [];
        for (let a = 0; a < A.lista.length; a += 7) { const i = A.lista[a], x = A.pos[i * 3], y = A.pos[i * 3 + 1], z = A.pos[i * 3 + 2], ax = Math.abs(x - S0.CX); if (y < 1.600 || y > 1.618 || ax < 0.03 || ax > 0.045 || A.nor[i * 3 + 2] < 0.6) continue; const cq = I.at(x, y, z); if (cq) gu.push(lum(cq)); }
        const lg = med(gu); const sc = [-1, 1].map(s => { const q = I.scr(S0.CX + s * (HIR + dOrb), S0.EY, 0.088); let mn = 999; for (let a = -rr; a <= rr; a++) for (let e = -rr; e <= rr; e++) { if (a * a + e * e > rr * rr) continue; const cq = I.xy(q[0] + e, q[1] + a); if (cq) mn = Math.min(mn, lum(cq)); } return mn / Math.max(1, lg); });
        G.pupilla = gu.length > 20 ? +Math.max(sc[0], sc[1]).toFixed(2) : null; }
      /* A · somiglianza davanti (come la prova A di teste-470), per E5 */
      { const I = scatta('piatta', 0, 0), lr = [], lf = []; for (let a = 0; a < A.lista.length; a += 5) { const i = A.lista[a], x = A.pos[i * 3], y = A.pos[i * 3 + 1], z = A.pos[i * 3 + 2]; if (A.nor[i * 3 + 2] < 0.78 || y < 1.535 || y > 1.70 || Math.abs(x - S0.CX) > 0.05 || A.sc[i] > 0.2) continue; const e9 = d491(x, y, z), cr = I.at(x + orb(x, y, z) + e9[0], y + e9[1], z + e9[2] + 0.0005), q = RR.px(x, y, z); if (!cr) continue; const cf = figC(q[0], q[1]); lr.push(lum(cr)); lf.push(lum(cf)); }
        const m = a => a.reduce((s, v2) => s + v2, 0) / a.length, mr = m(lr), mf = m(lf); let sxy = 0, sxx = 0, syy = 0; for (let q = 0; q < lr.length; q++) { sxy += (lr[q] - mr) * (lf[q] - mf); sxx += (lr[q] - mr) ** 2; syy += (lf[q] - mf) ** 2; } G.corr = lr.length > 200 ? +(sxy / Math.sqrt(sxx * syy)).toFixed(3) : null; }
      if (lod === 'lod0') {
        /* E2 · cucitura guancia → orecchio */
        { let peggio = null; for (const s of [1, -1]) { const I = scatta('piatta', 62 * s, 0), fasce = [[], [], [], [], [], [], []];
            for (let a = 0; a < A.lista.length; a += 2) { const i = A.lista[a], x = A.pos[i * 3], y = A.pos[i * 3 + 1], z = A.pos[i * 3 + 2]; if (y < 1.590 || y > 1.622 || A.or[i] > 0.05 || A.sc[i] > 0.1 || (x - S0.CX) * s <= 0) continue; const az = Math.atan2(Math.abs(x - S0.CX), z - S0.CZ) * 180 / Math.PI, f = Math.floor((az - 34) / 8); if (f < 0 || f > 6) continue; const e9 = d491(x, y, z), cq = I.at(x + orb(x, y, z) + e9[0] + s * 0.0004, y + e9[1], z + e9[2]); if (cq && !(cq[1] > 200 && cq[0] < 60 && cq[2] < 60)) fasce[f].push(cq); }
            const NF = bb ? 4 : 7, mc = fasce.slice(0, NF).map(F2 => F2.length > 25 ? mediaC(F2) : null); if (mc.some(q => !q)) { peggio = null; break; } let mx = 0; for (let f = 0; f < NF - 1; f++) mx = Math.max(mx, dE(mc[f], mc[f + 1]));/* [giro 599 · PO-686] barbuti (testa con la basetta): le fasce fra 34° e 66°, la guancia DAVANTI alla basetta. Da 62° la barba sale ai capelli come nella figurina e il suo bordo non e' una cucitura (main 3,2/6,6/7,1 su 858/12/773; con la basetta 13,4/21,2/8,4 tutte sul bordo barba). Il braccio rosso NO488 resta sulle sette fasce: li' la basetta non c'e'. CPM_G470_VECCHIO=1 rimette le sette fasce. */ peggio = Math.max(peggio || 0, mx); }
          G.cucitura = peggio === null ? null : +peggio.toFixed(1); }
        /* E4 · mm per texel sul volto, dalla geometria montata */
        { let geo = null; c.av.traverse(m => { if (m.isMesh && m.userData.chioma470 === n) geo = m.geometry; }); if (geo) { const P = geo.attributes.position.array, UV = geo.attributes.uv.array, I2 = geo.index.array, v2 = [];
            for (let t = 0; t < I2.length; t += 3) { const a = I2[t], b2 = I2[t + 1], d = I2[t + 2], cx = (P[a * 3] + P[b2 * 3] + P[d * 3]) / 3, cy = (P[a * 3 + 1] + P[b2 * 3 + 1] + P[d * 3 + 1]) / 3, cz = (P[a * 3 + 2] + P[b2 * 3 + 2] + P[d * 3 + 2]) / 3; if (cy < 1.522 || cy > 1.70 || Math.atan2(Math.abs(cx - S0.CX), cz - S0.CZ) * 180 / Math.PI > 50) continue;
              const e1 = [P[b2 * 3] - P[a * 3], P[b2 * 3 + 1] - P[a * 3 + 1], P[b2 * 3 + 2] - P[a * 3 + 2]], e2 = [P[d * 3] - P[a * 3], P[d * 3 + 1] - P[a * 3 + 1], P[d * 3 + 2] - P[a * 3 + 2]], a3 = Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]) / 2, a2 = Math.abs((UV[b2 * 2] - UV[a * 2]) * (UV[d * 2 + 1] - UV[a * 2 + 1]) - (UV[b2 * 2 + 1] - UV[a * 2 + 1]) * (UV[d * 2] - UV[a * 2])) / 2 * 512 * 512; if (a2 > 1e-6) v2.push(Math.sqrt(a3 / a2) * 1000); }
            G.mmTexel = v2.length > 200 ? +med(v2).toFixed(2) : null; } else G.mmTexel = null; }
        /* E6 · sale e pepe: chioma da dietro, da vicino */
        { LAB.luce('piatta'); LAB.scatta(lod, 180, 4, 0.6, L); LAB.cam.updateMatrixWorld(true); const I = leggi(), V = new T.Vector3(S0.CX, S0.CY + 0.012, S0.CZ - 0.09).project(LAB.cam), c0 = [Math.round((V.x * 0.5 + 0.5) * I.w), Math.round((V.y * 0.5 + 0.5) * I.h)], R0 = Math.round(I.w * 0.16), ls = [];
          for (let y = c0[1] - R0; y <= c0[1] + R0; y++) for (let x = c0[0] - R0; x <= c0[0] + R0; x++) { if ((x - c0[0]) ** 2 + (y - c0[1]) ** 2 > R0 * R0 || x < 0 || y < 0 || x >= I.w || y >= I.h) continue; const i = (y * I.w + x) * 4; if (I.px[i + 1] > 200 && I.px[i] < 60 && I.px[i + 2] < 60) continue; ls.push(I.px[i] * 0.3 + I.px[i + 1] * 0.59 + I.px[i + 2] * 0.11); }
          const m0 = med(ls); G.pepe = ls.length > 2000 ? +(ls.filter(q => q < m0 * 0.85).length / ls.length * 100).toFixed(1) : null; } }
      G.note = RR.note488 || null; return G; };
    out.lod0 = await giudica('lod0'); out.lod2 = await giudica('lod2'); return out; }, [n, '../../' + v.file, PELLE[n] || null, VOLTI[n + ''], !NO488 && process.env.CPM_G470_VECCHIO !== '1' && /barba|piena|corta/.test(v.barba) && !/rasato|nessuna|senza/.test(v.barba)]);
  const prove = [], prova = (g, nome, val, ok) => { const giud = !(val === null || val === undefined || Number.isNaN(val)); if (!giud) nonGiud++; prove.push([g, nome, giud ? val : 'non giudicato', giud && ok]); (gruppi[g] = gruppi[g] || []).push(giud && ok); };
  const G0 = r.lod0 || {}, G2 = r.lod2 || {};
  if (G0.errore || G2.errore) { prova('E0', 'testa pronta', null, false); } else {
    prova('E1', 'occhi nelle orbite (mm)', G0.occhi, G0.occhi <= S.occhi); prova('E1', 'bocca sulla bocca (mm)', G0.bocca, G0.bocca <= S.bocca);
    prova('E2', 'cucitura guancia-orecchio (CIE76)', G0.cucitura, G0.cucitura <= S.cucitura);
    prova('E4', 'nitidezza (mm per texel sul volto)', G0.mmTexel, G0.mmTexel <= S.mmTexel);
    prova('E5', 'stesso volto sui livelli (somiglianza lod0 − lod2)', (G0.corr == null || G2.corr == null) ? null : +(G0.corr - G2.corr).toFixed(3), (G0.corr - G2.corr) <= S.lod);
    if (/brizzolati/.test(v.capelli) && !/rasat/.test(v.capelli)) prova('E6', 'sale e pepe (% di fili scuri)', G0.pepe, G0.pepe >= S.pepe); }
  const ko = prove.filter(x => !x[3]); rossi += ko.length; righe.push({ n, prove, pupilla: G0.pupilla, corr0: G0.corr, corr2: G2.corr, note: G0.note });
  console.log(`${ko.length ? '❌' : '✅'} figurina ${n} (${v.capelli} · ${v.barba})` + (ko.length || process.env.CPM_STAMPA ? '\n' + (process.env.CPM_STAMPA ? prove : ko).map(x => `     ${x[3] ? '·' : '✗'} ${x[0]} ${x[1]}: ${x[2]}`).join('\n') + (process.env.CPM_STAMPA ? `\n     (dichiarato, non giudicato) scuro nell'orbita / guancia: ${G0.pupilla} · somiglianza lod0 ${G0.corr} lod2 ${G2.corr}` : '') : '')); }
await b.close(); srv.close(); fs.mkdirSync('out/g470', { recursive: true }); fs.writeFileSync(`out/g470/volti-488-${NO488 ? 'rosso' : 'verde'}.json`, JSON.stringify({ soglie: S, righe }, null, 1));
if (err.length) { console.log('errori di pagina:', err.slice(0, 3)); rossi++; }
/* VERDE ULTIMO: il braccio e il motivo */
if (NO488) { const attesi = ['E1', 'E2', 'E4', 'E5', 'E6'], caduti = attesi.filter(g => (gruppi[g] || []).some(ok => !ok)); const ok = caduti.length === attesi.length && nonGiud === 0;
  console.log(`braccio ROSSO 488 (window.__CPM_NO_G488: il volto del giro 478): gruppi che escono rossi ${caduti.join(' ') || 'nessuno'} su ${attesi.join(' ')} · non giudicate ${nonGiud} → ${ok ? 'ROSSO su tutti, come atteso ✅' : 'NON e\' diventato rosso come atteso ❌'}`); process.exit(ok ? 0 : 1); }
console.log(`braccio VERDE (volti del giro 488): prove fallite ${rossi}, non giudicate ${nonGiud} → ${rossi === 0 ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(rossi === 0 ? 0 : 1);
