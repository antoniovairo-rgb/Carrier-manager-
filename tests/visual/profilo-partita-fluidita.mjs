#!/usr/bin/env node
/* [fluidita' 12/12] Profilo CPU di una partita vera (telefono 412x915, GLB acceso): tempo PROPRIO per funzione, sommato, su CPM_SEC secondi
   di partita con l'autoplay. Serve a trovare i punti caldi del ciclo. I tempi assoluti sul banco (grafica software) non sono quelli del
   telefono: si guardano le PROPORZIONI. Uso: node profilo-partita-fluidita.mjs  ·  CPM_ROSSO=__CPM_NO_X per confrontare un braccio. */
import { chromium } from 'playwright';
import { startServer, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { conPrivacy542 } from './lib/privacy-542.mjs';
const SEC = +(process.env.CPM_SEC || 60), ROSSO = process.env.CPM_ROSSO || '';
const srv = await startServer(); const port = srv.address().port;
const opts = { headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] };
if (process.env.CPM_CHROME) opts.executablePath = process.env.CPM_CHROME;
const b = await chromium.launch(conPrivacy542(opts));
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); await installCdnRoutes(ctx);
const page = await ctx.newPage();
await page.addInitScript(([r]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; if (r) r.split('+').forEach(k => window[k] = 1);
  window.__LT = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__LT.push(e.duration); }).observe({ type: 'longtask', buffered: true }); } catch (e) {} }, [ROSSO]);
await openMatch(page, port, { skipLoadAll: true, name: 'Fluidita' });
await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 777, policy: 'seeded', tickMs: 300 }));
await sleep(8000);
const cdp = await ctx.newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
await page.evaluate(() => { window.__LT = []; window.__FR = []; let t = performance.now(); const f = () => { const n = performance.now(); window.__FR.push(n - t); t = n; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await cdp.send('Profiler.start'); await sleep(SEC * 1000); const { profile } = await cdp.send('Profiler.stop');
const st = await page.evaluate(() => { const fr = window.__FR.slice().sort((a, b) => a - b), q = p => +fr[Math.floor(p * (fr.length - 1))].toFixed(1); const lt = window.__LT;
  return { fotogrammi: fr.length, p50: q(0.5), p90: q(0.9), p99: q(0.99), longtask: lt.length, longtaskMs: Math.round(lt.reduce((a, b) => a + b, 0)), fase: window.__CPM_PHASE && window.__CPM_PHASE(), testeCotte: (() => { try { return Object.values(TESTE470.rit).filter(R => R && R.tex).length; } catch (e) { return null; } })(), cottura: window.__CPM_COTTURA496 ? { fette: window.__CPM_COTTURA496.fette, ms: window.__CPM_COTTURA496.ms } : null }; });
const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n])); const dt = new Map();
for (let i = 0; i < profile.samples.length; i++) dt.set(i, profile.timeDeltas[i] || 0);
const tot = new Map(); profile.samples.forEach((id, i) => tot.set(id, (tot.get(id) || 0) + (profile.timeDeltas[i + 1] || 0)));
let somma = 0; for (const [id, us] of tot) { const n = byId.get(id); const cf = n.callFrame; const k = `${cf.functionName || '(anonima)'} ${cf.url.split('/').pop().slice(0, 30)}:${cf.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + us); somma += us; }
console.log('fotogrammi', JSON.stringify(st));
console.log(`CPU campionata ${(somma / 1e6).toFixed(1)} s su ${SEC} s`);
for (const [k, us] of [...self].sort((a, b) => b[1] - a[1]).slice(0, +(process.env.CPM_RIGHE || 30))) console.log(`${(100 * us / somma).toFixed(1).padStart(5)}%  ${(us / 1e3).toFixed(0).padStart(6)} ms  ${k}`);
if (process.env.CPM_CHI) { /* chi chiama queste funzioni (genitore diretto, tempo proprio della funzione) */
  const par = new Map(); for (const n of profile.nodes) for (const c of (n.children || [])) par.set(c, n);
  for (const nome of process.env.CPM_CHI.split(',')) { const m = new Map(); let t = 0;
    for (const [id, us] of tot) { const n = byId.get(id); if (n.callFrame.functionName !== nome) continue; let p = par.get(id); let k = '?'; for (let j = 0; j < 3 && p; j++, p = par.get(p.id)) { const cf = p.callFrame; k = (j ? k + ' < ' : '') + `${cf.functionName || '(anonima)'}:${cf.lineNumber + 1}`; } m.set(k, (m.get(k) || 0) + us); t += us; }
    console.log(`\n${nome}: ${(t / 1e3).toFixed(0)} ms`); for (const [k, us] of [...m].sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log(`  ${(us / 1e3).toFixed(0).padStart(6)} ms  ${k}`); } }
await b.close(); srv.close();
