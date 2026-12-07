#!/usr/bin/env node
/* SONDA del giro 701 (PO-905/910/911/912, scene del ritiro «soldati · si muovono sul posto · passeggiano senza senso · tifosi pupazzi»).
   Non e' un guardiano (il guardiano e' ritiro-701.mjs). Apre il ritiro (scena «mister» forzata, corpi accesi) e misura le CLIP candidate
   per chi sta fermo ad ascoltare: per ogni clip, sul corpo vero, salto del bacino (escursione verticale), deriva del bacino in pianta,
   piedi alzati da terra, apertura dei piedi. CPM_CLIP=a,b,c sceglie le clip; CPM_FOTO=<file> fa un provino con le clip affiancate. */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta } from './misura-489.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const CLIP = (process.env.CPM_CLIP || 'idle,look-over-shoulder,mx-offensive-idle,mx-goalkeeper-idle,rohr-clapping-and-agree,rohr-standing-clapping,rohr-swaying-arms,mx-transition,opening,sit-clap').split(',');
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const { ctx, page, err } = await apriRitiro(b, port, { __CPM_GLB: true, __CPM_TOD: 'day', __CPM_R518_FORZA: ['mister'] }, { viewport: { width: 412, height: 838 }, deviceScaleFactor: 2 });
await attendiPronta(page); await sleep(3000);
const R = await page.evaluate(async (CLIP) => {
  const D = window.__CPM_R481_DBG; const T = THREE;
  const pk = [];
  for (const u of ['./assets/cgtrader-review-lod1-kit-adapter.glb', './assets/cgtrader-clip-mixamo.glb', './assets/cgtrader-clip-po.glb', './assets/cgtrader-clip-rohr.glb']) { try { pk.push(await loadGLB(u)); } catch (e) {} }
  const tutte = pk.flatMap(p => (p && p.animations) || []);
  const u = D.uomini[3]; const av = u.av; const mx = new T.AnimationMixer(av); u.mx.stopAllAction();
  const ossa = {}; av.traverse(o => { if (o.isBone) { if (o.name === 'pelvis') ossa.hips = o; if (o.name === 'foot_l') ossa.lf = o; if (o.name === 'foot_r') ossa.rf = o; if (o.name === 'head') ossa.hd = o; } });
  const out = { ossa: Object.fromEntries(Object.entries(ossa).map(([k, v]) => [k, v.name])) }; const v = new T.Vector3();
  for (const nome of CLIP) { const c = tutte.find(x => x.name === nome); if (!c) { out[nome] = 'manca'; continue; }
    mx.stopAllAction(); const a = mx.clipAction(c); a.reset(); a.play(); const N = 48; let hy = [], hx = [], hz = [], ly = [], ry = [], sep = [];
    let lx = [], lz = [], rx = [], rz = [], hd = [], fyA = [], hyA = [];
    for (let i = 0; i <= N; i++) { a.time = c.duration * i / N; mx.update(0); av.updateMatrixWorld(true);
      ossa.hips.getWorldPosition(v); const L = ossa.lf.getWorldPosition(new T.Vector3()), Rr = ossa.rf.getWorldPosition(new T.Vector3()), H = ossa.hd.getWorldPosition(new T.Vector3());
      const fy = Math.min(L.y, Rr.y), fx = (L.x + Rr.x) / 2, fz = (L.z + Rr.z) / 2;
      hy.push(v.y - fy); fyA.push(fy); hyA.push(v.y); hx.push(v.x - fx); hz.push(v.z - fz); hd.push(H.y - fy); ly.push(L.y - fy); ry.push(Rr.y - fy); lx.push(L.x); lz.push(L.z); rx.push(Rr.x); rz.push(Rr.z); sep.push(Math.hypot(L.x - Rr.x, L.z - Rr.z)); }
    const rg = a => Math.max(...a) - Math.min(...a); const al = av.userData.alt489 || 1.8;
    out[nome] = { dur: +c.duration.toFixed(2), saltoBacino: +(rg(hy) / al * 100).toFixed(1), derivaBacino: +(Math.hypot(rg(hx), rg(hz)) / al * 100).toFixed(1), piedeSu: +(Math.max(rg(ly), rg(ry)) / al * 100).toFixed(1), passi: +(Math.max(Math.hypot(rg(lx), rg(lz)), Math.hypot(rg(rx), rg(rz))) / al * 100).toFixed(1), testa: +(rg(hd) / al * 100).toFixed(1), suola: +(Math.min(...fyA) * 100).toFixed(1), bacinoAss: +(Math.max(...hyA) * 100).toFixed(1), apertura: +(sep.reduce((s, x) => s + x, 0) / sep.length / al * 100).toFixed(1) };
    a.stop(); }
  return out; }, CLIP);
console.log('ossa', JSON.stringify(R.ossa)); delete R.ossa;
console.log('clip (valori in % della statura): saltoBacino = escursione verticale del bacino · derivaBacino = spostamento in pianta · piedeSu = piede che si alza · apertura = distanza media fra i piedi');
for (const [k, x] of Object.entries(R)) console.log(' ', k.padEnd(26), typeof x === 'string' ? x : `dur ${x.dur}s · salto bacino ${x.saltoBacino}% · deriva ${x.derivaBacino}% · piede su ${x.piedeSu}% · apertura ${x.apertura}% · piedi in pianta ${x.passi}% · testa su/giu ${x.testa}% · suola min ${x.suola}cm · bacino max ${x.bacinoAss}cm`);
if (process.env.CPM_FOTO) {/* provino: per ogni clip cinque corpi a cinque istanti della clip (0, 1/5 … 4/5 della durata), una foto per clip */
  await page.evaluate(async () => { const D = window.__CPM_R481_DBG; const pk = []; for (const u of ['./assets/cgtrader-clip-mixamo.glb', './assets/cgtrader-clip-po.glb', './assets/cgtrader-clip-rohr.glb']) { try { pk.push(await loadGLB(u)); } catch (e) {} }
    window.__P701 = (D.uomini[0].mx.getRoot().userData.__x, null); window.__T701 = pk.flatMap(p => (p && p.animations) || []).concat(window.__T701 || []); });
  for (const nome of CLIP) {
    await page.evaluate((nome) => { const D = window.__CPM_R481_DBG; D.S.sc = null; const pk = (window.__T701 || []);
      D.uomini.forEach((u, i) => { u.av.visible = i < 5; u.om.visible = false; if (i >= 5) return; u.mx.stopAllAction();
        let c = pk.find(x => x.name === nome); if (!c) { const a0 = D.uomini[0].mx._actions.find(a => a.getClip().name === nome); c = a0 && a0.getClip(); }
        if (!c) { const a1 = D.uomini.flatMap(v => v.mx._actions).find(a => a.getClip().name === nome); c = a1 && a1.getClip(); }
        if (c) { const a = u.mx.clipAction(c); a.reset(); a.play(); a.time = c.duration * i / 5; a.paused = true; }
        u.av.position.set((i - 2) * 1.05, 0, 15); u.av.rotation.y = Math.PI; });
      D.cam.position.set(0, 1.1, 9.4); D.S.guarda.set(0, 0.95, 15); }, nome);
    await sleep(1800); await page.screenshot({ path: process.env.CPM_FOTO.replace('.png', '-' + nome + '.png'), clip: { x: 0, y: 140, width: 412, height: 290 } }); }
}
console.log('errori', JSON.stringify(err));
await ctx.close(); await b.close(); srv.close();
