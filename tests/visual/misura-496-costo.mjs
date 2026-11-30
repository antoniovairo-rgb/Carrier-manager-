#!/usr/bin/env node
/* [giro 496 · PO-713] SONDA DEL COSTO DELL'ACCENSIONE delle teste PO-700 (giro 470-493), partita VERA, corpi accesi (GLB-ON).
   Due bracci sulla stessa partita (stesso salvataggio, stesso seme): «accese» (default dal giro 496) e «spente» (ritirata
   window.__CPM_NO_TESTE496). Per braccio misura:
     · rete: richieste e byte di assets/teste470/ (e il totale della pagina);
     · tempo: dal comando «gioca» all'ingresso in campo con TUTTE le teste pronte; compiti lunghi (>50 ms) del filo principale in quella finestra;
     · memoria: heap JS (CDP Performance.getMetrics) e renderer.info (geometrie, trame, triangoli, chiamate di disegno) all'ingresso e in gioco;
     · fotogrammi: rAF contati per 8 s all'ingresso e per 8 s in gioco fluido. ⚠️ headless = scheda grafica software: vale il CONFRONTO fra
       i bracci, non il valore assoluto (il telefono non e' misurato qui).
   CPM_CPU=4 → rallenta la CPU di 4x (CDP) per avvicinare un telefono medio. CPM_REP=2 ripetizioni alternate.
   Uso: node misura-496-costo.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const CPU = +(process.env.CPM_CPU || 1), REP = +(process.env.CPM_REP || 2);

async function braccio(b, port, accese) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage();
  const err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  const rete = { teste: 0, testeB: 0, tot: 0, totB: 0, file: {} };
  p.on('response', async r => { try { const u = r.url(); if (!u.startsWith(`http://localhost:${port}/`)) return; const buf = await r.body().catch(() => null); const n = buf ? buf.length : 0; rete.tot++; rete.totB += n; if (u.includes('/assets/teste470/')) { rete.teste++; rete.testeB += n; const f = u.split('/').pop(); rete.file[f] = n; } } catch (e) {} });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const heap = async () => { try { await cdp.send('HeapProfiler.collectGarbage'); } catch (e) {} const m = (await cdp.send('Performance.getMetrics')).metrics; const g = k => (m.find(x => x.name === k) || {}).value || 0; return +(g('JSHeapUsedSize') / 1048576).toFixed(1); };
  await p.addInitScript(([o, acc, passi]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; if (passi) window.__CPM_PASSI496 = 1; if (!acc) window.__CPM_NO_TESTE496 = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1');
    window.__LT496 = []; window.__ST496 = {}; if (window.__CPM_PASSI496) { const avv = () => { for (const f of ['_leggi470', '_modello470', '_cuoci470', '_veste470', '_prep470']) { const o = window[f]; if (typeof o !== 'function' || o.__w) continue; const w = function (...a) { const t = performance.now(); try { return o.apply(this, a); } finally { const d = performance.now() - t; const s = window.__ST496[f] = window.__ST496[f] || [0, 0, 0]; s[0]++; s[1] += d; s[2] = Math.max(s[2], d); } }; w.__w = 1; window[f] = w; } }; const iv = setInterval(() => { if (typeof window._cuoci470 === 'function') { avv(); clearInterval(iv); } }, 50); } try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__LT496.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); } catch (e) {} }, [SAVE, accese, !!process.env.CPM_PASSI]);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 180000 });
  await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 180000 }); await sleep(1200);
  try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 90000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  const reteAvvio = { ...rete, file: { ...rete.file } }; const heap0 = await heap();
  if (process.env.CPM_PROF) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
  const t0 = await p.evaluate(() => performance.now()); await p.evaluate(() => window.__CPM_CAREER.playMatch());
  const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null), pronto = () => p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false);
  const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
  let ok = false; for (let k = 0; k < 400 && !ok; k++) { const f = await ph(); if (f === 'walkout' && await pronto()) { ok = true; break; } if (f === 'playing') break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua'); await sleep(500); }
  if (!ok) { await ctx.close(); return { errore: 'ingresso in campo mai raggiunto', err }; }
  const tW = await p.evaluate(() => performance.now());
  /* linea del tempo, un campione al secondo per DUR s dall'ingresso: fase, fotogrammi, teste pronte, coda della cottura; si avanza da soli */
  await p.evaluate(() => { window.__TL496 = []; let fr = 0; const f = () => { fr++; requestAnimationFrame(f); }; requestAnimationFrame(f); let t = performance.now();
    window.__TLI496 = setInterval(() => { const n = performance.now(); let N = 0, P = 0; try { window.__CPM3D.scene.traverse(o => { const u = o.userData && o.userData.testa470; if (u) { N++; if (u.pronta && u.geo) P++; } }); } catch (e) {}
      const c = window.__CPM_COTTURA496 || {}; window.__TL496.push([Math.round(n), window.__CPM_PHASE ? window.__CPM_PHASE() : null, +(fr * 1000 / (n - t)).toFixed(1), P, N, c.inCoda == null ? null : c.inCoda, c.msMax || 0]); fr = 0; t = n; }, 1000); });
  const DUR = +(process.env.CPM_DUR || 150); const tEnd = Date.now() + DUR * 1000;
  while (Date.now() < tEnd) { const f = await ph(); if (f !== 'walkout') await clic('Salta|Continua|Inizia|Calcio d.inizio|Avanti'); await sleep(1000); }
  const TL = await p.evaluate(() => { clearInterval(window.__TLI496); return window.__TL496; }); const lt = await p.evaluate(([a]) => { const v = window.__LT496.filter(([s]) => s >= a); return { n: v.length, ms: Math.round(v.reduce((s, x) => s + x[1], 0)), max: Math.round(Math.max(0, ...v.map(x => x[1]))) }; }, [tW]);
  const passi = await p.evaluate(() => ({ ...window.__ST496, cottura: window.__CPM_COTTURA496 || null })); const hP = await heap();
  const tutte = TL.find(r => r[4] > 0 && r[3] === r[4]); const perFase = {}; for (const r of TL) { const k = r[1] || '?'; (perFase[k] = perFase[k] || []).push(r[2]); }
  const md = v => { const w = [...v].sort((x, y) => x - y); return w[(w.length - 1) >> 1]; }; const fps = {}; for (const k in perFase) fps[k] = { s: perFase[k].length, med: md(perFase[k]), min: Math.min(...perFase[k]) };
  const metaW = TL.filter(r => r[1] === 'walkout'); const conTeste = TL.filter(r => r[4] > 0 && r[3] < r[4]);
  await ctx.close();
  return { accese, msIngresso: Math.round(tW - t0), sTuttePronte: tutte ? Math.round((tutte[0] - tW) / 1000) : null, pronteAllaFine: TL.length ? TL[TL.length - 1][3] + '/' + TL[TL.length - 1][4] : null, fps, fpsMentreCuoce: conTeste.length ? md(conTeste.map(r => r[2])) : null, compitiLunghi: lt, passi,
    rete: { teste: rete.teste, testeKB: Math.round(rete.testeB / 1024), paginaKB: Math.round(rete.totB / 1024) }, heapMB: { home: heap0, fine: hP }, err, TL };
}

const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const out = [];
for (let r = 0; r < REP; r++) for (const acc of (process.env.CPM_SOLO_ACC ? [true] : (r % 2 ? [false, true] : [true, false]))) { const x = await braccio(b, port, acc); out.push(x); console.log(JSON.stringify(x)); }
await b.close(); srv.close();
fs.mkdirSync('out/g496', { recursive: true }); fs.writeFileSync(`out/g496/costo-cpu${CPU}.json`, JSON.stringify(out, null, 1));
const med = (a) => { const v = a.filter(x => typeof x === 'number').sort((x, y) => x - y); return v.length ? v[(v.length - 1) >> 1] : null; };
for (const x of out) console.log(`${x.accese ? 'ACCESE' : 'SPENTE'} cpu x${CPU}: tutte pronte dopo ${x.sTuttePronte} s (alla fine ${x.pronteAllaFine}) · asset ${x.rete.testeKB} KB · heap home ${x.heapMB.home} → fine ${x.heapMB.fine} MB · compiti lunghi dopo l'ingresso ${x.compitiLunghi.ms} ms (max ${x.compitiLunghi.max}) · fetta di cottura piu' lunga ${x.passi.cottura ? x.passi.cottura.msMax : '-'} ms · fps per fase ${JSON.stringify(x.fps)} · fps mentre cuoce ${x.fpsMentreCuoce}`);
