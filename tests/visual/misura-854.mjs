#!/usr/bin/env node
/* [giro 854 · PO-975] SONDA (non guardiano): misura la clip `sit-to-stand` sul corpo CGTrader (durata, quota dei piedi e del bacino,
   inclinazione del busto nel tempo) per tarare lo spogliatoio: dove sta il corpo seduto, a che tempo il busto e' piu' chino (posa
   «si allaccia gli scarpini»), quanto sale il bacino quando l'eroe si alza. Uso: node misura-854.mjs */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const page = await browser.newPage(); await installCdnRoutes(page);
page.on('pageerror', e => console.error('pageerror', e.message));
await page.addInitScript(() => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => typeof corpoCG23 === 'function' && typeof loadGLB === 'function', null, { timeout: 90000 });
const r = await page.evaluate(async () => {
  const T = THREE, pkg = await loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb');
  const nomi = (pkg.animations || []).map(c => c.name + ':' + c.duration.toFixed(2));
  const av = corpoCG23(pkg, { shirt: '#c00', shorts: '#fff', socks: '#c00', altezza: 1.8 });
  const sc = new T.Scene(); sc.add(av);
  const B = {}; av.traverse(o => { if (o.isBone) B[o.name] = o; });
  const mx = new T.AnimationMixer(av), v = new T.Vector3(), w = new T.Vector3();
  const misura = (clip, t) => { mx.stopAllAction(); const a = mx.clipAction(clip); a.reset(); a.play(); a.paused = false; a.time = t; mx.update(0); av.updateMatrixWorld(true);
    const y = n => B[n] ? (B[n].getWorldPosition(v), v.y) : null;
    const pel = B.pelvis ? B.pelvis.getWorldPosition(new T.Vector3()) : null, nek = B.neck_01 ? B.neck_01.getWorldPosition(new T.Vector3()) : null;
    const lean = (pel && nek) ? Math.atan2(nek.z - pel.z, nek.y - pel.y) * 180 / Math.PI : null;
    return { t: +t.toFixed(2), piedi: +Math.min(y('foot_l'), y('foot_r')).toFixed(3), bacino: +y('pelvis').toFixed(3), collo: +y('neck_01').toFixed(3), chino: lean == null ? null : +lean.toFixed(1),
      maniY: +Math.min(y('hand_l'), y('hand_r')).toFixed(3) };
  };
  const c = (pkg.animations || []).find(x => x.name === 'sit-to-stand'), id = (pkg.animations || []).find(x => x.name === 'idle');
  const out = { nomi, ossa: Object.keys(B).filter(n => /foot|ball|pelvis|neck|hand_/.test(n)), idle: id ? misura(id, 0.5) : null, sit: [] };
  if (c) for (let t = 0; t <= c.duration + 0.001; t += c.duration / 24) out.sit.push(misura(c, Math.min(t, c.duration - 0.001)));
  return out;
});
console.log(JSON.stringify(r, null, 1));
await browser.close(); srv.close();
