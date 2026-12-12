#!/usr/bin/env node
/* [teste rapide 12/12] Misura della preparazione delle teste 3D (lettura del ritratto + cottura), sul banco del laboratorio 470:
   tempo per fase e IMPRONTA di tutto cio' che esce (trama cotta, coperture, e ogni array della lettura). Due corse con impronte uguali =
   teste identiche bit per bit. Uso: node teste-rapide-misura.mjs [--json out.json] · CPM_GIRI=2 (cotture ripetute per il tempo) */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const SOGGETTI = [29, 3, 5, 9, 12, 15, 32, 6, 773, 273], GIRI = +(process.env.CPM_GIRI || 2);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage();
const err = []; p.on('pageerror', e => err.push(e.message));
if (process.env.CPM_ROSSO) await p.addInitScript(k => { k.split('+').forEach(x => window[x] = 1); }, process.env.CPM_ROSSO);
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
const out = []; let tL = 0, tC = 0; const cdp = process.env.CPM_PROF ? await ctx.newCDPSession(p) : null; if (cdp) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
for (const n of SOGGETTI) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n); if (!v) continue;
  const r = await p.evaluate(async ([n, file, pelle, giri, coda, process_rosso]) => {
    const imp = (h, a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619) >>> 0; return h; };
    await new Promise(res => _prep470(res)); const riga = TESTE470.dati.t[n + ''];
    const t0 = performance.now(); const R = await new Promise(res => _leggi470('m' + n, file, riga, pelle, res)); const tl = performance.now() - t0;
    let hR = 2166136261; const chiavi = []; for (const k of Object.keys(R).sort()) { const a = R[k]; if (ArrayBuffer.isView(a)) { hR = imp(hR, a); chiavi.push(k); } }
    for (const k of ['val', 'val2', 'cap', 'cap0', 'ps', 'volto', 'bg', 'd']) { const a = R[k]; if (ArrayBuffer.isView(a) && !chiavi.includes(k)) { hR = imp(hR, a); chiavi.push(k); } }
    const M = R.mod || _modello470(R); let tc = 0, hC = 0;
    const ab = { v: 0, r: 0 }, abH = {}; for (let g = 0; g < giri; g++) { const t1 = performance.now(); let C; const braccio = (g & 1) ? 'r' : 'v'; if (coda === 'ab') window[process_rosso] = braccio === 'r' ? 1 : 0; const mAB = (window.__CPM_COTTURA496 || { ms: 0 }).ms; if (coda) { const m0 = (window.__CPM_COTTURA496 || { ms: 0 }).ms; C = await new Promise(res => _cotto496(M, pelle, res)); tc += window.__CPM_COTTURA496.ms - m0; } else { C = _cuoci470(M, pelle); tc += performance.now() - t1; }
      const id = C.cv.getContext('2d').getImageData(0, 0, C.cv.width, C.cv.height).data; let h = imp(2166136261, id); h = imp(h, C.cov8); if (C.den8) h = imp(h, C.den8);
      h = imp(h, new Float64Array([].concat(C.bc || [], [C.bMento || 0]))); hC = h; if (coda === 'ab') { ab[braccio] += window.__CPM_COTTURA496.ms - mAB; abH[braccio] = h; } }
    if (coda === 'ab') window[process_rosso] = 0;
    delete TESTE470.rit['m' + n]; return { n, lettura: Math.round(tl), cottura: Math.round(tc / giri), impLettura: hR.toString(16), impCottura: hC.toString(16), chiavi: chiavi.length, ab, abUguali: abH.v === abH.r };
  }, [n, '../../' + v.file, PELLE[n] || null, GIRI, process.env.CPM_CODA || '', process.env.CPM_AB_ROSSO || '__CPM_NO_G937']);
  tL += r.lettura; tC += r.cottura; out.push(r); console.log(JSON.stringify(r)); }
if (cdp) { const { profile } = await cdp.send('Profiler.stop'); const by = new Map(profile.nodes.map(n => [n.id, n])), m = new Map(); let tot = 0; profile.samples.forEach((id, i) => { const us = profile.timeDeltas[i + 1] || 0, cf = by.get(id).callFrame, k = `${cf.functionName || '(anonima)'}:${cf.lineNumber + 1}`; m.set(k, (m.get(k) || 0) + us); tot += us; });
  if (process.env.CPM_CHI) { const par = new Map(); for (const n of profile.nodes) for (const c of (n.children || [])) par.set(c, n); const mm = new Map();
    profile.samples.forEach((id, i) => { const n = by.get(id); if (n.callFrame.functionName !== process.env.CPM_CHI) return; const q = par.get(id), k = q ? `${q.callFrame.functionName}:${q.callFrame.lineNumber + 1}` : '?'; mm.set(k, (mm.get(k) || 0) + (profile.timeDeltas[i + 1] || 0)); });
    for (const [k, us] of [...mm].sort((a, c) => c[1] - a[1]).slice(0, 8)) console.log(`  chi ${process.env.CPM_CHI} <- ${k} ${(us / 1e3).toFixed(0)} ms`); }
  if (process.env.CPM_RIGHE) { const lt = new Map(); for (const n of profile.nodes) if (n.callFrame.functionName === process.env.CPM_RIGHE && n.positionTicks) for (const t of n.positionTicks) lt.set(t.line, (lt.get(t.line) || 0) + t.ticks);
    const nd = profile.nodes.find(n => n.callFrame.functionName === process.env.CPM_RIGHE); await cdp.send('Debugger.enable'); const src = (await cdp.send('Debugger.getScriptSource', { scriptId: nd.callFrame.scriptId })).scriptSource.split('\n');
    for (const [l, k] of [...lt].sort((a, c) => c[1] - a[1]).slice(0, 14)) console.log(`  ${k} tick · riga ${l}: ${src[l - 1].trim().slice(0, 170)}`); }
  for (const [k, us] of [...m].sort((a, c) => c[1] - a[1]).slice(0, 25)) console.log(`${(100 * us / tot).toFixed(1).padStart(5)}%  ${(us / 1e3).toFixed(0).padStart(6)} ms  ${k}`); }
console.log(`TOTALE lettura ${tL} ms · cottura ${tC} ms · errori pagina ${err.length}${err.length ? ' ' + err[0] : ''}`);
const i = process.argv.indexOf('--json'); if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify({ tL, tC, out }, null, 1));
await b.close(); srv.close();
