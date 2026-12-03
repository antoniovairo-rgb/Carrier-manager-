#!/usr/bin/env node
/* [giro 515 · PO-736] SONDA: quanto chiede alla scheda grafica ogni programma della scena d'ingresso (unita' di trama = sampler attivi,
   vettori uniform del frammento e del vertice), e quante luci ci sono. Un telefono ha MAX_TEXTURE_IMAGE_UNITS 16 e
   MAX_FRAGMENT_UNIFORM_VECTORS 224-1024: oltre, la trama letta e' nera o il programma non si collega. Il banco (SwiftShader) e' piu' largo.
   Uso: node misura-515-gpu.mjs [cartella dell'albero] · CPM_FLAG */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const FLAG = (process.env.CPM_FLAG || '').split('+').filter(Boolean), ATT = +(process.env.CPM_ATT || 30000);
const srv = await startServer(process.argv[2] || undefined); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage();
await p.addInitScript(([o, fl]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; fl.forEach(k => { const [a, v] = k.split('='); window[a] = v === undefined ? 1 : v; }); localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, FLAG]);
await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 240000 });
await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 240000 }); await sleep(1200);
try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 120000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
await p.evaluate(() => window.__CPM_CAREER.playMatch());
for (let k = 0; k < 120; k++) { if ((await ph()) === 'matchday') break; await clic('Diplomatico|Siamo pronti|Continua'); await sleep(300); }
await sleep(6000); for (let k = 0; k < 60; k++) { if ((await ph()) !== 'matchday') break; await clic('Vedi le formazioni|Ingresso in campo'); await sleep(400); } await sleep(4000);
for (let k = 0; k < 200; k++) { const f = await ph(); if (f === 'walkout' && await p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer)).catch(() => false)) break; await clic('Ingresso in campo|Vedi le formazioni|Diplomatico|Siamo pronti|Continua'); await sleep(250); }
await sleep(ATT);
const R = await p.evaluate(() => { const D = window.__CPM3D, rn = D.renderer, gl = rn.getContext(), sc = D.scene;
  const luci = {}; sc.traverse(o => { if (o.isLight) { const k = o.type + (o.castShadow ? '+ombra' : ''); luci[k] = (luci[k] || 0) + 1; } });
  const T = { [gl.FLOAT]: 1, [gl.FLOAT_VEC2]: 1, [gl.FLOAT_VEC3]: 1, [gl.FLOAT_VEC4]: 1, [gl.INT]: 1, [gl.BOOL]: 1, [gl.FLOAT_MAT3]: 3, [gl.FLOAT_MAT4]: 4, [gl.FLOAT_MAT2]: 2 };
  const progs = rn.info.programs.map(pr => { const P = pr.program, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); let samp = 0, vec = 0; const nomi = [];
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(P, i); if (/SAMPLER/.test(Object.keys(WebGL2RenderingContext).find(k => WebGL2RenderingContext[k] === u.type && /SAMPLER/.test(k)) || '')) { samp += u.size; nomi.push(u.name); } else vec += (T[u.type] || 1) * u.size; }
    return { nome: pr.name, chiave: (pr.cacheKey || '').slice(0, 0), samp, vec, nomi, link: gl.getProgramParameter(P, gl.LINK_STATUS) }; });
  const testa = []; sc.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material)) { const k = o.material.customProgramCacheKey ? o.material.customProgramCacheKey() : ''; if (/t470|r478/.test(k)) { const pp = rn.properties.get(o.material); const prog = pp && pp.currentProgram; testa.push({ k: k.slice(-24), lod: o.geometry.attributes.position.count, prog: prog ? prog.name + '#' + prog.id : null, vis: o.visible }); } } });
  const per = {}; testa.forEach(t => { per[t.k + ' ' + t.prog] = (per[t.k + ' ' + t.prog] || 0) + 1; });
  return { luci, max: { tex: gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS), fvec: gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS), vvec: gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS), vtex: gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) }, progs: progs.sort((a, b) => b.samp - a.samp).slice(0, 12), testa: per, nprog: progs.length };
});
console.log(JSON.stringify(R, null, 1));
await b.close(); srv.close();
