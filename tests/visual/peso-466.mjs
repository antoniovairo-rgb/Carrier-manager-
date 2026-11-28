#!/usr/bin/env node
/* [giro 466 · PO-700] PESO del prototipo (non guardiano): main (interruttore spento) contro teste nostre (window.__CPM_TESTE466).
   Per braccio, notte, GLB acceso: (1) all'ingresso in campo: triangoli disegnati, geometrie e trame in memoria grafica (renderer.info),
   heap JS, byte scaricati da assets/teste466; (2) fps a CPU x4 (Emulation.setCPUThrottlingRate, banco con grafica software: vale il
   CONFRONTO fra bracci, non il numero assoluto) per 8 s all'ingresso e 8 s in gioco; (3) primo piano in partita (foto414).
   Uscita: out/g466/peso.json + out/g466/serie/<tod>-<braccio>-partita-*.png */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { foto414 } from './misura-414.mjs';
import { apri466 } from './foto-466.mjs';
import fs from 'node:fs';
const D = 'out/g466'; fs.mkdirSync(D + '/serie', { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const out = {};
const info = (p) => p.evaluate(() => { const R = window.__CPM3D.renderer, I = R.info; return { tri: I.render.triangles, chiamate: I.render.calls, geometrie: I.memory.geometries, trame: I.memory.textures, programmi: (I.programs || []).length, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; });
const fps = (p, ms) => p.evaluate((ms) => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f); else r(+(n * 1000 / (performance.now() - t0)).toFixed(2)); }; requestAnimationFrame(f); }), ms);
for (const braccio of (process.env.CPM_BRACCI || 'main,466').split(',')) {
  const tod = process.env.CPM_TOD466 || 'night';
  const { ctx, p, ok } = await apri466(b, port, braccio, tod);
  if (!ok) { out[braccio] = { giudicato: false }; await ctx.close(); continue; }
  let byte = 0; const tempi = await p.evaluate(() => performance.getEntriesByType('resource').filter(e => /teste466/.test(e.name)).map(e => ({ f: e.name.split('/').pop(), b: e.transferSize || e.encodedBodySize || 0 })));
  tempi.forEach(x => byte += x.b);
  const r = { ingresso: await info(p), file466: tempi.length, kb466: Math.round(byte / 1024) };
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  r.fps_ingresso_cpu4 = await fps(p, 8000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const clic = (re) => p.evaluate((s) => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
  let fase = null; for (let k = 0; k < 80; k++) { fase = await p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null); if (fase === 'playing') break; await clic('Salta|Continua|Siamo pronti'); await sleep(700); }
  await sleep(2500); r.fase = await p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
  r.gioco = await info(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); r.fps_gioco_cpu4 = await fps(p, 8000); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  for (const n of (process.env.CPM_PARTITA466 || 'Noah Marshall,Gary Howard').split(',')) await foto414(p, n, `${D}/serie/${tod}-${braccio}-partita-${n.replace(/\W+/g, '_')}.png`, `in partita (fase ${r.fase}) · ${braccio === '466' ? 'teste nostre (prototipo 466)' : 'main 7.999.220'} · ${tod === 'night' ? 'notte' : 'giorno'}`);
  out[braccio] = r; console.log(braccio, JSON.stringify(r));
  await ctx.close();
}
fs.writeFileSync(D + '/peso.json', JSON.stringify(out, null, 1));
await b.close(); srv.close();
