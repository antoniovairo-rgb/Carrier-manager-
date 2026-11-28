#!/usr/bin/env node
/* [giro 470 · PO-700] GUARDIANO DELLE TESTE (npm run teste-470). Corpi accesi (GLB), banco tests/visual/teste-470.html col blocco VERO
   di src/16. Misura sulla testa RESA, non sul materiale:
     A · SOMIGLIANZA DAVANTI: sui punti del volto, quanto la luminosita' resa segue quella della figurina (correlazione) e quanto il
         colore le sta vicino (CIE76 medio), a luce piatta;
     B · SOMIGLIANZA DI LATO: la pelle della guancia di lato ha la carnagione della figurina; la BARBA sulla mandibola di lato c'e' se la
         figurina ha la barba e non c'e' se non ce l'ha (distanza di colore fra mandibola e guancia, di lato); i capelli della nuca hanno il colore dei capelli del ritratto;
     C · ARTEFATTI: CUCITURA (salto di luce fra i due lati della mezzeria: fronte, naso, mento, nuca — a luce piatta e con la luce in asse con la camera, lod0 e lod2);
         RIQUADRI (su chi non ha barba, la pelle fra zigomo, orecchio e mandibola e' una tinta sola: scarto fra i punti chiari e scuri);
         GRADINI (il profilo della nuca visto di lato non ha spigoli: scarto massimo dalla curva liscia).
   Verde = interruttore acceso. Rosso = interruttore spento (CPM_ROSSO=1: la testa di main deve uscire ROSSA). «Non giudicato» = rosso.
   Uso: node teste-470-guardiano.mjs · CPM_ROSSO=1 · CPM_SOLO=12,29 · CPM_STAMPA=1 */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const ROSSO = process.env.CPM_ROSSO === '1', SOLO = process.env.CPM_SOLO ? process.env.CPM_SOLO.split(',').map(Number) : null;
const SOGGETTI = [29, 3, 5, 9, 12, 15, 32, 6, 773, 273];
/* soglie fissate DOPO la misura dei due bracci (rapporto del giro 470, §guardiano) */
/* Misura dei due bracci (28/11, banco): correlazione verde 0,86-0,97 · rosso 0,01-0,60 | colore davanti 3,4-7,9 · 16,8-25 | pelle di lato
   0,9-4,6 · 4,6-22,8 | barba di lato (chi ce l'ha) 10,8-25,4 · 4,0-4,5 | (chi non ce l'ha) 0,1-0,4 · 4,0-4,5 | capelli della nuca 1,1-3,0 ·
   6,0-43,3 | riquadri 10,5-35,5 · 68,9-72,8 | cucitura 2,0-11,9 (lisci) · 3,7-6,6: la cucitura NON separa i due bracci sul lod0 (la testa
   di main sul banco non ha strati sopra); resta come tetto. Le soglie stanno a meta' strada fra i due bracci dove li separano. */
const S = { corr: 0.75, de: 12, pelleLato: 8, barbaSi: 8, barbaNo: 3, capelli: 10, cucitura: 14, riquadro: 50, gradino: 2.6 };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
if (process.env.CPM_LABFLAG) await p.addInitScript(k => { window[k] = 1; }, process.env.CPM_LABFLAG);
if (process.env.CPM_NO474 === '1') await p.addInitScript(() => { window.__CPM_NO_G474 = 1; });
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
const righe = []; let rossi = 0, nonGiud = 0;
for (const n of SOGGETTI) { if (SOLO && !SOLO.includes(n)) continue; const v = MAN.find(x => +x.id.replace(/\D/g, '') === n);
  const r = await p.evaluate(async ([n, file, pelle, acceso]) => { const T = THREE, S0 = TESTE470, L = 360, out = { n };
    const lab = c => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const r = f(c[0]), g = f(c[1]), b = f(c[2]); let x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, y = 0.2126 * r + 0.7152 * g + 0.0722 * b, z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089; const q = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; x = q(x); y = q(y); z = q(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
    const dE = (a, c) => { const A = lab(a), B = lab(c); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
    const lum = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; }, pct = (a, q) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : NaN; };
    const mediaC = L2 => L2.length ? [0, 1, 2].map(k => L2.reduce((s, c) => s + c[k], 0) / L2.length) : null;
    await new Promise(res => _prep470(res)); const riga = S0.dati.t[n + '']; const R = await new Promise(res => _leggi470('g' + n, file, riga, pelle, res)); if (!R.mod) R.mod = _modello470(R);
    /* la figurina com'e' (senza correzioni) */
    const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 512, 512); res(g.getImageData(0, 0, 512, 512).data); }; im.src = file; });
    const figC = (fx, fy) => { const x = Math.min(511, Math.max(0, Math.round(fx))), y = Math.min(511, Math.max(0, Math.round(fy))), i = (y * 512 + x) * 4; return [fig[i], fig[i + 1], fig[i + 2]]; };
    const giudica = async (lod) => { const c = await LAB.corpo(lod); LAB.mostra(lod); via470(c.av); await new Promise(r => setTimeout(r, 60));
      if (acceso) { testa470(c.av, { n, file, p: pelle }); const t0 = performance.now(); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 20000) await new Promise(r => setTimeout(r, 30)); if (!(c.av.userData.testa470 && c.av.userData.testa470.pronta)) return { errore: 'testa non pronta ' + (window.__CPM_ERR470 || '') }; }
      const gl = LAB.renderer.getContext(), leggi = () => { const w = LAB.renderer.domElement.width, h = LAB.renderer.domElement.height, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return { w, h, px }; };
      const scatta = (ora, az, el) => { LAB.luce(ora); LAB.scatta(lod, az, el, 1.05, L); LAB.cam.updateMatrixWorld(true); const I = leggi(); const V = new T.Vector3();
        I.at = (x, y, z) => { V.set(x, y, z).project(LAB.cam); const sx = Math.round((V.x * 0.5 + 0.5) * I.w), sy = Math.round((V.y * 0.5 + 0.5) * I.h); if (sx < 1 || sy < 1 || sx >= I.w - 1 || sy >= I.h - 1) return null; const i = (sy * I.w + sx) * 4; return [I.px[i], I.px[i + 1], I.px[i + 2]]; };
        I.xy = (sx, sy) => { const i = (sy * I.w + sx) * 4; return [I.px[i], I.px[i + 1], I.px[i + 2]]; }; return I; };
      const A = S0.atl, G = {}; const pe = R.pe;
      /* A · davanti, luce piatta */
      { const I = scatta('piatta', 0, 0), lr = [], lf = [], de = []; for (let a = 0; a < A.lista.length; a += 5) { const i = A.lista[a], x = A.pos[i * 3], y = A.pos[i * 3 + 1], z = A.pos[i * 3 + 2]; if (A.nor[i * 3 + 2] < 0.78 || y < 1.535 || y > 1.70 || Math.abs(x - S0.CX) > 0.05 || A.sc[i] > 0.2) continue; const cr = I.at(x, y, z + 0.0005), q = R.px(x, y); if (!cr) continue; const cf = figC(q[0], q[1]); lr.push(lum(cr)); lf.push(lum(cf)); de.push(dE(cr, cf)); }
        const m = a => a.reduce((s, v) => s + v, 0) / a.length, mr = m(lr), mf = m(lf); let sxy = 0, sxx = 0, syy = 0; for (let k = 0; k < lr.length; k++) { sxy += (lr[k] - mr) * (lf[k] - mf); sxx += (lr[k] - mr) ** 2; syy += (lf[k] - mf) ** 2; } G.punti = lr.length; G.corr = lr.length > 200 ? +(sxy / Math.sqrt(sxx * syy)).toFixed(3) : null; G.de = lr.length > 200 ? +m(de).toFixed(1) : null; }
      /* B · di lato (i due lati), luce piatta */
      { const pel = [], barb = [], tutti = []; for (const az of [90, -90]) { const I = scatta('piatta', az, 0), s = az > 0 ? 1 : -1; for (let a = 0; a < A.lista.length; a += 3) { const i = A.lista[a], x = A.pos[i * 3], y = A.pos[i * 3 + 1], z = A.pos[i * 3 + 2], nx = A.nor[i * 3]; if (nx * s < 0.72 || A.or[i] > 0.05) continue; const zz = z - S0.CZ;
            if (y > 1.598 && y < 1.626 && zz > 0.012 && zz < 0.045 && A.sc[i] < 0.1) { const cr = I.at(x + s * 0.0006, y, z); if (cr) pel.push(cr); }             /* guancia di lato, sotto lo zigomo */
            if (y > 1.556 && y < 1.578 && zz > 0.008 && zz < 0.040) { const cr = I.at(x + s * 0.0006, y, z); if (cr) barb.push(cr); }                         /* mandibola di lato */
            if (y > 1.550 && y < 1.640 && zz > 0.0 && zz < 0.050 && A.sc[i] < 0.1) { const cr = I.at(x + s * 0.0006, y, z); if (cr) tutti.push(lum(cr)); } } }
        const cp = mediaC(pel), cb = mediaC(barb); G.pelleLato = cp && pel.length > 60 ? +dE(cp, pe).toFixed(1) : null; G.barbaLato = cp && cb && barb.length > 40 ? +dE(cp, cb).toFixed(1) : null;
        G.riquadro = tutti.length > 150 ? +(pct(tutti, 0.95) - pct(tutti, 0.05)).toFixed(1) : null;
        /* capelli della nuca: colore reso al centro della nuca, appena sopra l'attaccatura */
        const I = scatta('piatta', 180, 0), nu = []; for (let a = 0; a < A.lista.length; a += 3) { const i = A.lista[a], x = A.pos[i * 3], y = A.pos[i * 3 + 1], z = A.pos[i * 3 + 2]; if (A.nor[i * 3 + 2] > -0.8 || y < 1.62 || y > 1.69 || Math.abs(x - S0.CX) > 0.035) continue; const d = Math.hypot(x - S0.CX, y - S0.CY, z - S0.CZ), k = 1 + 0.004 / d; const cr = I.at(S0.CX + (x - S0.CX) * k, S0.CY + (y - S0.CY) * k, S0.CZ + (z - S0.CZ) * k - 0.02); if (cr) nu.push(cr); }
        const cn = mediaC(nu); G.capelli = cn && nu.length > 80 ? +dE(cn, R.ca).toFixed(1) : null; G.nuca = cn ? cn.map(Math.round) : null; }
      /* C · cucitura: sullo schermo, riga per riga, il salto di luce A CAVALLO della mezzeria (±2 px) meno il piu' grande dei due salti
         accanto (stessa distanza, un lato e l'altro): cio' che avanza e' la cucitura, non il disegno del volto. Luce piatta (colore) e
         luce in asse con la camera (normali); davanti e dietro. Vale il 90° percentile delle righe. */
      { const ecc = []; const V = new T.Vector3(); for (const az of [0, 180]) for (const ora of ['piatta', az === 0 ? 'davanti' : 'dietro']) { const I = scatta(ora, az, 0); V.set(S0.CX, S0.CY, S0.CZ).project(LAB.cam); const xm = Math.round((V.x * 0.5 + 0.5) * I.w);
            const yA = (yy) => { V.set(S0.CX, yy, S0.CZ).project(LAB.cam); return Math.round((V.y * 0.5 + 0.5) * I.h); }; const r0 = yA(az === 0 ? 1.53 : 1.60), r1 = yA(1.745), sf = c => (ora === 'piatta' ? (c[1] > 200 && c[0] < 60 && c[2] < 60) : (c[0] < 20 && c[1] < 24 && c[2] < 36));
            for (let sy = Math.min(r0, r1); sy <= Math.max(r0, r1); sy++) { const P = [-6, -2, 2, 6].map(d => I.xy(xm + d, sy)); if (P.some(sf)) continue; const Lm = P.map(lum); ecc.push(Math.max(0, Math.abs(Lm[2] - Lm[1]) - Math.max(Math.abs(Lm[1] - Lm[0]), Math.abs(Lm[3] - Lm[2])))); } }
        G.cucitura = ecc.length > 80 ? +pct(ecc, 0.9).toFixed(1) : null; G.cucPunti = ecc.length; }
      /* C · gradini: profilo della nuca nella vista di lato (sfondo verde della luce piatta) */
      { const I = scatta('piatta', 90, 0), prof = []; for (let sy = Math.round(I.h * 0.30); sy < Math.round(I.h * 0.62); sy++) { let x = I.w - 1; while (x > 0 && (() => { const c = I.xy(x, sy); return c[1] > 200 && c[0] < 60 && c[2] < 60; })()) x--; prof.push(x); }
        let mx = 0; for (let k = 6; k < prof.length - 6; k++) { const liscia = (prof[k - 6] + prof[k + 6]) / 2; mx = Math.max(mx, Math.abs(prof[k] - liscia) - Math.abs(prof[k + 6] - prof[k - 6]) * 0.25); } G.gradino = prof.length > 30 ? +mx.toFixed(2) : null; }
      return G; };
    out.lod0 = await giudica('lod0'); out.lod2 = await giudica('lod2'); out.cls = riga[8]; return out; }, [n, '../../' + v.file, PELLE[n] || null, !ROSSO]);
  const barba = /barba|piena|corta/.test(v.barba) && !/rasato|nessuna|senza/.test(v.barba), nudo = /rasato|nessuna|senza|baffi/.test(v.barba), ricci = 'CMA'.includes(r.cls), rasato = r.cls === 'R';
  const prove = []; const prova = (nome, val, ok) => { if (val == null) { prove.push([nome, 'non giudicato', false]); nonGiud++; } else prove.push([nome, val, ok]); };
  for (const lod of ['lod0', 'lod2']) { const G = r[lod]; if (!G || G.errore) { prove.push([lod, G ? G.errore : 'assente', false]); nonGiud++; continue; }
    prova(lod + ' somiglianza davanti (correlazione)', G.corr, G.corr >= S.corr); prova(lod + ' colore davanti (CIE76)', G.de, G.de <= S.de);
    prova(lod + ' pelle di lato (CIE76 dalla carnagione)', G.pelleLato, G.pelleLato <= S.pelleLato);
    if (barba) prova(lod + ' barba di lato presente', G.barbaLato, G.barbaLato >= S.barbaSi); else if (nudo) prova(lod + ' niente barba di lato', G.barbaLato, G.barbaLato <= S.barbaNo);
    if (!rasato) prova(lod + ' capelli della nuca (CIE76 dal ritratto)', G.capelli, G.capelli <= S.capelli);
    if (!ricci) prova(lod + ' cucitura (salto di luce)', G.cucitura, G.cucitura <= S.cucitura);   /* ricci: la grana delle ciocche passa anche sulla mezzeria, lo strumento non la distingue da una cucitura */
    if (nudo) prova(lod + ' riquadri sulla guancia', G.riquadro, G.riquadro <= S.riquadro);
    if (!ricci && r.cls !== 'L') prova(lod + ' gradini della nuca (px)', G.gradino, G.gradino <= S.gradino); }   /* ricci: il rilievo delle ciocche e' voluto; raccolti: il nodo sta sul profilo */
  const ko = prove.filter(x => !x[2]); rossi += ko.length; righe.push({ n, capelli: v.capelli, barba: v.barba, prove });
  console.log(`${ko.length ? '❌' : '✅'} figurina ${n} (${v.capelli} · ${v.barba})` + (ko.length || process.env.CPM_STAMPA ? '\n' + (process.env.CPM_STAMPA ? prove : ko).map(x => `     ${x[2] ? '·' : '✗'} ${x[0]}: ${x[1]}`).join('\n') : '')); }
await b.close(); srv.close(); fs.mkdirSync('out/g470', { recursive: true }); fs.writeFileSync(`out/g470/guardiano-${ROSSO ? 'rosso' : 'verde'}.json`, JSON.stringify({ soglie: S, righe }, null, 1));
if (err.length) { console.log('errori di pagina:', err.slice(0, 3)); rossi++; }
if (process.env.CPM_TABELLA) for (const r of righe) console.log(r.n, r.prove.map(x => x[0].replace(/ \(.*\)/, '').replace('somiglianza davanti', 'corr').replace('colore davanti', 'dE').replace('pelle di lato', 'pelle').replace(/barba di lato presente|niente barba di lato/, 'barba').replace('capelli della nuca', 'cap').replace('riquadri sulla guancia', 'riq').replace('gradini della nuca', 'grad').replace('cucitura', 'cuc') + '=' + x[1]).join(' '));
const esito = rossi === 0;
/* VERDE ULTIMO: il braccio e il motivo */
if (ROSSO) { console.log(`braccio ROSSO (interruttore spento, testa di main): prove fallite ${rossi} (di cui non giudicate ${nonGiud}) → ${rossi > 0 && rossi > nonGiud ? 'ROSSO come atteso ✅' : 'NON e\' diventato rosso ❌'}`); process.exit(rossi > 0 && rossi > nonGiud ? 0 : 1); }
console.log(`braccio VERDE (window.__CPM_TESTE470): prove fallite ${rossi}, non giudicate ${nonGiud} → ${esito ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(esito ? 0 : 1);
