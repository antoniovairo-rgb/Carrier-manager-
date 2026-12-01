#!/usr/bin/env node
/* [giro 507 · PO-713] SONDA FOTOGRAFICA (copia di foto-502-partita, bracci 502/507, primi piani di fronte, 45° e profilo): partita VERA (412x915, corpi accesi, notte), ~20 s nelle schermate prima del fischio, poi l'ingresso
   in campo a 0 s e a 5 s. Per ogni momento: il fotogramma del gioco e i primi piani (di fronte) di 6 corpi con figurina, scelti per nome
   (stessi corpi nei due bracci). Bracci: «496» (window.__CPM_NO_G502) e «502». Escono PNG in CPM_FUORI (out/g502/foto) e un JSON coi conteggi;
   il foglio si compone con tools fuori dal gioco (python). Uso: node foto-502-partita.mjs · CPM_CPU=4 */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const FUORI = process.env.CPM_FUORI || 'out/g507/foto', ATT = +(process.env.CPM_ATTESA ?? 20), CPU = +(process.env.CPM_CPU || 1); fs.mkdirSync(FUORI, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const esito = {};
for (const br of ['502', '507']) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await p.addInitScript(([o, no]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; if (no) window.__CPM_NO_G507 = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, br === '502']);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 240000 });
  await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 240000 }); await sleep(1200);
  try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 120000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
  const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
  await p.evaluate(() => window.__CPM_CAREER.playMatch());
  for (let k = 0; k < 120; k++) { if ((await ph()) === 'matchday') break; await clic('Diplomatico|Siamo pronti|Continua'); await sleep(300); }
  await sleep(ATT * 500); for (let k = 0; k < 60; k++) { if ((await ph()) !== 'matchday') break; await clic('Vedi le formazioni|Ingresso in campo'); await sleep(400); } await sleep(ATT * 500);
  for (let k = 0; k < 200; k++) { const f = await ph(); if (f === 'walkout' && await p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer)).catch(() => false)) break; await clic('Ingresso in campo|Vedi le formazioni|Diplomatico|Siamo pronti|Continua'); await sleep(250); }
  esito[br] = {};
  for (const [nome, att] of [['5s', 5000]]) { await sleep(att);
    await p.screenshot({ path: `${FUORI}/${br}-${nome}-gioco.png` });
    const R = await p.evaluate(async () => { const T = THREE, D = window.__CPM3D, out = { pronte: 0, conTesta: 0, foto: [] };
      D.scene.traverse(o => { const u = o.userData && o.userData.testa470; if (u) { out.conTesta++; if (u.pronta && u.geo) out.pronte++; } });
      const corpi = []; D.scene.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || !c.nome) return; let vis = true; for (let x = o; x; x = x.parent) if (!x.visible) vis = false; if (!vis) return; let sm = null; o.traverse(m => { if (m.isSkinnedMesh) { const nm = (m.material.userData && m.material.userData.base225) || m.material.name; if (nm === 'Material.002' || /^KorwardNativeHair_/.test(m.material.name)) sm = m; } }); if (sm && !corpi.find(q => q.nome === c.nome)) corpi.push({ o, sm, nome: c.nome }); });
      corpi.sort((a, c) => (a.nome < c.nome ? -1 : 1)); const cam = new T.PerspectiveCamera(20, D.renderer.domElement.width / D.renderer.domElement.height, 0.05, 400);
      for (const c of corpi.slice(0, 6)) { const assi = () => { D.scene.updateMatrixWorld(true); let smv = null; c.o.traverse(m => { if (!m.isSkinnedMesh) return; const nm = (m.material.userData && m.material.userData.base225) || m.material.name; if (!(nm === 'Material.002' || /^KorwardNativeHair_/.test(m.material.name))) return; let vis = true; for (let x = m; x; x = x.parent) if (!x.visible) vis = false; if (vis) smv = m; }); const sm2 = smv || c.sm, PP = sm2.geometry.attributes.position;
          let iF = -1, iB = -1, iR = -1, iL = -1, iT = -1, vF = -9, vB = 9, vR = -9, vL = 9, vT = -9; for (let k = 0; k < PP.count; k++) { const x = PP.getX(k), y = PP.getY(k), z = PP.getZ(k); if (y < 1.56) continue; if (Math.abs(x - 0.003) < 0.012 && y < 1.62 && z > vF) { vF = z; iF = k; } if (y > 1.62 && y < 1.70 && z < vB) { vB = z; iB = k; } if (y > 1.59 && y < 1.65 && x > vR) { vR = x; iR = k; } if (y > 1.59 && y < 1.65 && x < vL) { vL = x; iL = k; } if (y > vT) { vT = y; iT = k; } } if (iF < 0 || iB < 0 || iR < 0 || iL < 0 || iT < 0) return null;
          const mondo = k => sm2.boneTransform(k, new T.Vector3()).applyMatrix4(sm2.matrixWorld), wF = mondo(iF), wB = mondo(iB), wR = mondo(iR), wL = mondo(iL), wT = mondo(iT);
          const sc = wR.distanceTo(wL) / Math.max(1e-6, PP.getX(iR) - PP.getX(iL)), dx = wR.clone().sub(wL).normalize(), av0 = wF.clone().sub(wB).normalize(), su = new T.Vector3().crossVectors(av0, dx).normalize(); if (su.dot(wT.clone().sub(wB)) < 0) su.negate(); const av = new T.Vector3().crossVectors(dx, su).normalize();
          return { centro: wR.clone().add(wL).multiplyScalar(0.5).addScaledVector(su, 0.035 * sc).addScaledVector(av, 0.012 * sc), av, su, sc }; };
        if (!assi()) continue; let u = null; for (let x = c.o; x && !u; x = x.parent) if (x.userData && x.userData.testa470) u = x.userData.testa470; if (!u) c.o.traverse(m => { if (!u && m.userData && m.userData.testa470) u = m.userData.testa470; });
        const viste = []; for (const az of [0, 45, 90]) { for (let giro = 0; giro < 3; giro++) { const { centro, av, su, sc } = assi(), d = (az ? 1.7 : 1.15) * sc, dir = av.clone().applyAxisAngle(su, az * Math.PI / 180), cen = centro.clone().addScaledVector(av, (az ? 0.035 : 0) * sc); cam.position.copy(cen).addScaledVector(dir, d).addScaledVector(su, 0.03 * sc); cam.up.copy(su); cam.lookAt(cen); cam.updateProjectionMatrix(); D.renderer.render(D.scene, cam); } viste.push(D.renderer.domElement.toDataURL('image/png')); }
        out.foto.push({ nome: c.nome, pronta: !!(u && u.pronta && u.geo), url: viste[0], viste }); }
      D.renderer.render(D.scene, D.camera); return out; });
    R.foto.forEach((f, i) => f.viste.forEach((v, j) => fs.writeFileSync(`${FUORI}/${br}-${nome}-testa${i}-${[0, 45, 90][j]}.png`, Buffer.from(v.split(',')[1], 'base64'))));
    esito[br][nome] = { pronte: R.pronte + '/' + R.conTesta, corpi: R.foto.map(f => [f.nome, f.pronta]) }; console.log(br, nome, JSON.stringify(esito[br][nome])); }
  await ctx.close(); }
await b.close(); srv.close(); fs.writeFileSync(`${FUORI}/esito.json`, JSON.stringify(esito, null, 1));
