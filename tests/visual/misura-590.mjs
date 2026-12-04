#!/usr/bin/env node
/* [giro 515 · PO-736] SONDA E GUARDIANO volti-neri-515: VOLTI NERI DA VICINO ALL'INGRESSO IN CAMPO. Percorso vero (carriera →
   prepartita → «Ingresso in campo»), 412x915, corpi accesi, __CPM_PRESENT=1, ora congelata (CPM_TOD). CPM_PARTITE=2: la prima partita si
   gioca fino al fischio (autoplay) e la seconda si apre nella STESSA pagina (smontaggio della prima = rilascia470 del giro 508).
   Misura, a CPM_ATT ms dall'ingresso: (1) PRIMI PIANI di ogni maglia della testa di ogni corpo con figurina, di OGNI livello di dettaglio
   (anche quelli nascosti in quel fotogramma; ricci e nodo compresi): si accende solo la catena di quel corpo, camera a 1,1 m davanti, e si
   prende la luminanza media della sagoma (sfondo blu escluso); (2) coerenza geometria della chioma ↔ materiale della testa; (3) chiamate a
   rilascia470 e montaggi della scena. Guardiano (--guardiano): una testa con L < CPM_SOGLIA515 (10) e' «nera» → rosso; servono >= 20 teste
   giudicate per momento, altrimenti NON GIUDICATO. Braccio rosso: CPM_ROSSO515=1 (la sonda annerisce le trame delle teste: e' l'aspetto
   della foto del PO). Altre manopole: CPM_FLAG=__CPM_X+__CPM_Y=val (bandiere prima del caricamento) · CPM_MOBILE=1 · CPM_CPU=4 ·
   CPM_SAVE · CPM_RICARICA=1 (seconda partita dopo una ricarica: memoria su disco 502) · CPM_SOLOFOTO=1 · CPM_RILASCIA_VIVA=1 ·
   CPM_GREZZO=1. ⚠️ Sul banco (SwiftShader) il difetto della foto 226 NON si riproduce: vedi docs/sviluppo/RAPPORTO-giro515.md. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE0 = JSON.parse(fs.readFileSync(new URL('./fixtures/' + (process.env.CPM_SAVE || 'save-190-s12-ovr93') + '.json', import.meta.url)));
const SAVE = SAVE0['cpm-v3'] ? (typeof SAVE0['cpm-v3'] === 'string' ? JSON.parse(SAVE0['cpm-v3']) : SAVE0['cpm-v3']) : SAVE0;
const FUORI = process.env.CPM_FUORI || 'out/g590', TOD = process.env.CPM_TOD || 'night', PARTITE = +(process.env.CPM_PARTITE || 1), ATTS = (process.env.CPM_ATT || '30000').split(',').map(Number);
const SOGLIA_L = +(process.env.CPM_SOGLIA515 || 10), VERD = [];
const FLAG = (process.env.CPM_FLAG || '').split('+').filter(Boolean), TAG = process.env.CPM_TAG || 'verde';
fs.mkdirSync(FUORI, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const MOB = !!process.env.CPM_MOBILE, CPU = +(process.env.CPM_CPU || 1);
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block', ...(MOB ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2.625, screen: { width: 412, height: 915 } } : {}) }); await installCdnRoutes(ctx); const p = await ctx.newPage();
if (CPU > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
if (process.env.CPM_GL1) await p.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, a) { if (t === 'webgl2') return null; return o.call(this, t, a); }; });
const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
await p.addInitScript(([o, tod, fl]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = tod; fl.forEach(k => { const [a, v] = k.split('='); window[a] = v === undefined ? 1 : v; }); if (!sessionStorage.getItem('s515') || window.name === 'ric515') { window.name = ''; localStorage.setItem('cpm-v3', JSON.stringify(o)); sessionStorage.setItem('s515', '1'); } localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, TOD, FLAG]);
await p.addInitScript(() => { window.__RIL515 = []; window.__MON515 = []; let k = 0; const iv = setInterval(() => { try { if (typeof rilascia470 === 'function' && !rilascia470.__w515) { const o = rilascia470; const w = function () { const n = o.apply(this, arguments); window.__RIL515.push({ t: Math.round(performance.now()), fase: window.__CPM_PHASE && window.__CPM_PHASE(), n, scena: window.__CPM3D && window.__CPM3D.scene ? window.__CPM3D.scene.uuid.slice(0, 6) : null }); return n; }; w.__w515 = 1; window.rilascia470 = w; } const sc = window.__CPM3D && window.__CPM3D.scene; if (sc && sc.uuid !== window.__SC515) { window.__SC515 = sc.uuid; window.__MON515.push({ t: Math.round(performance.now()), fase: window.__CPM_PHASE && window.__CPM_PHASE(), scena: sc.uuid.slice(0, 6) }); } } catch (e) {} }, 50); });
await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 240000 });
await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 240000 }); await sleep(1200);
try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 120000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
const cal0 = JSON.stringify(SAVE.player.calendar);
const esito = { tag: TAG, tod: TOD, flag: FLAG, partite: [] };
for (let g = 1; g <= PARTITE; g++) {
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 120000 }); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  if (g > 1 && !process.env.CPM_RICARICA) { for (let k = 0; k < 12; k++) { const md = await p.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} const m = window.__CPM_CAREER.thisWeekMd(); return m && !m.played ? JSON.stringify(m) : null; }).catch(() => null); if (md) { console.log('giornata', md); break; } console.log('step →', await p.evaluate(() => { try { return JSON.stringify(window.__CPM_CAREER.step()); } catch (e) { return 'err ' + e.message; } })); await sleep(2500); await clic('Chiudi|Continua|Avanti|Prosegui'); } }
  const mount0 = await p.evaluate(() => window.__CPM_SMONTATO219 | 0);
  console.log('playMatch →', await p.evaluate(() => { try { return JSON.stringify(window.__CPM_CAREER.playMatch()); } catch (e) { return 'err ' + e.message; } }), 'settimana', await p.evaluate(() => JSON.stringify(window.__CPM_CAREER.thisWeekMd())));
  for (let k = 0; k < 240; k++) { if ((await ph()) === 'matchday' && k > 3) break; if (k % 20 === 19) console.log('  riprovo playMatch →', await p.evaluate(() => { try { window.__CPM_CAREER.dismiss(); return JSON.stringify(window.__CPM_CAREER.playMatch()) + ' fase ' + (window.__CPM_PHASE && window.__CPM_PHASE()); } catch (e) { return 'err'; } })); await clic('Diplomatico|Siamo pronti|Continua|Chiudi'); await sleep(300); }
  console.log('partita', g, 'prepartita; smontaggi completati prima:', mount0, 'ora', await p.evaluate(() => window.__CPM_SMONTATO219 | 0));
  await sleep(8000); for (let k = 0; k < 60; k++) { if ((await ph()) !== 'matchday') break; await clic('Vedi le formazioni|Ingresso in campo'); await sleep(400); } await sleep(6000);
  for (let k = 0; k < 200; k++) { const f = await ph(); if (f === 'walkout' && await p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer)).catch(() => false)) break; await clic('Ingresso in campo|Vedi le formazioni|Diplomatico|Siamo pronti|Continua'); await sleep(250); }

  await sleep(+(process.env.CPM_ATT590 || 15000));
  const window_esito = []; globalThis.__E590 = window_esito;
  const BR = (process.env.CPM_BRACCI || 'stato,gpunero,dopo').split(',');
  for (const br of BR) {
    if (br === 'costo') { console.log('COSTO590', await p.evaluate(() => { const D = window.__CPM3D, rn = D.renderer, tex = []; D.scene.traverse(o => { const U = o.userData && o.userData.testa470; if (U && U.tex && U.pronta && tex.indexOf(U.tex) < 0) tex.push(U.tex); }); const ms = []; for (let r = 0; r < 5; r++) tex.forEach(t => { const a = performance.now(); window.__CPM_GPU590(rn, t); ms.push(performance.now() - a); }); ms.sort((a, b) => a - b); return JSON.stringify({ n: ms.length, mediana: +ms[ms.length >> 1].toFixed(2), p95: +ms[(ms.length * 0.95) | 0].toFixed(2), max: +ms[ms.length - 1].toFixed(2) }); })); continue; }
    if (br === 'gpunero' || br === 'stato' || br === 'dopo') {
      if (br === 'gpunero') console.log('azzero sulla scheda →', await p.evaluate(() => { const D = window.__CPM3D, rn = D.renderer, gl = rn.getContext(), S = TESTE470; const tex = []; D.scene.traverse(o => { const U = o.userData && o.userData.testa470; if (U && U.tex && U.pronta && tex.indexOf(U.tex) < 0) tex.push(U.tex); }); if (S.atl478) tex.push(S.atl478);
        const at = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const b0 = gl.getParameter(gl.TEXTURE_BINDING_2D); let n = 0;
        tex.forEach(t => { const pr = rn.properties.get(t); if (!pr || !pr.__webglTexture || !t.image) return; const W = t.image.width, H = t.image.height, z = new Uint8Array(W * H * 4); for (let i = 3; i < z.length; i += 4) z[i] = 255; gl.bindTexture(gl.TEXTURE_2D, pr.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, z); gl.generateMipmap(gl.TEXTURE_2D); n++; });
        gl.bindTexture(gl.TEXTURE_2D, b0); gl.activeTexture(at); window.__N590 = tex.length; return n + ' trame su ' + tex.length; }));
      if (br !== 'gpunero') {
      await sleep(+(process.env.CPM_ATTESA590 || 14000));
      const st = await p.evaluate(() => { const D = window.__CPM3D, rn = D.renderer, S = TESTE470; const tex = []; D.scene.traverse(o => { const U = o.userData && o.userData.testa470; if (U && U.tex && U.pronta && tex.indexOf(U.tex) < 0) tex.push(U.tex); }); let nere = 0, giud = 0; tex.forEach(t => { const r = window.__CPM_GPU590 && window.__CPM_GPU590(rn, t); if (!r) return; giud++; if (r.persa) nere++; }); const ra = S.atl478 && window.__CPM_GPU590 ? window.__CPM_GPU590(rn, S.atl478) : null; const d = window.__CPM_DIF520; return { trame: tex.length, giud, nere, atlPersa: ra ? !!ra.persa : null, dif: d ? { giri: d.giri, perse: d.perse, ricotte: d.ricotte, native: d.native, gpuC: d.gpuC, gpuR: d.gpuR, motivi: d.motivi } : null, fase: window.__CPM_PHASE && window.__CPM_PHASE() }; });
      console.log('STATO590', br, JSON.stringify(st)); window_esito.push({ br, ...st });
      }
    }
    const r = await p.evaluate((br) => { const T = THREE, D = window.__CPM3D, rn = D.renderer, sc = D.scene, cv = rn.domElement;
      const corpi = []; sc.traverse(o => { const c = o.userData && o.userData.chi240; if (c && c.nome) { let v = true; for (let x = o; x; x = x.parent) if (!x.visible) v = false; if (v) corpi.push(o); } });
      const S = TESTE470; const info = { corpi: corpi.length, ricci: 0, nodi: 0 };
      sc.traverse(o => { if (o.userData && o.userData.ricci478) info.ricci++; if (o.userData && o.userData.nodo470) info.nodi++; });
      // bracci
      const sv = window.__S590 = window.__S590 || {};
      if (br === 'ricciopachi' && S.cv478) { if (!sv.cv) { sv.cv = document.createElement('canvas'); sv.cv.width = sv.cv.height = 256; sv.cv.getContext('2d').drawImage(S.cv478, 0, 0); } const g = S.cv478.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.restore(); S.atl478.needsUpdate = true; }
      if (br !== 'ricciopachi' && sv.cv && S.cv478) { const g = S.cv478.getContext('2d'); g.clearRect(0, 0, 256, 256); g.drawImage(sv.cv, 0, 0); S.atl478.needsUpdate = true; }
      sc.traverse(o => { if (o.userData && o.userData.ricci478) o.visible = br !== 'ricciassenti'; });
      if (br === 'incompleta') { const inc = new T.DataTexture(new Uint8Array(16).fill(200), 2, 2, T.RGBAFormat); inc.minFilter = T.LinearMipmapLinearFilter; inc.generateMipmaps = false; inc.needsUpdate = true; sc.traverse(m => { if (!m.isMesh || !m.material || Array.isArray(m.material)) return; const k = m.material.customProgramCacheKey ? m.material.customProgramCacheKey() : ''; if (/t470|r478/.test(k) && m.material.map) { m.material.userData.m590 = m.material.userData.m590 || m.material.map; m.material.map = inc; } }); }
      else if (br === 'testanera') { const nero = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, T.RGBAFormat); nero.needsUpdate = true; sc.traverse(m => { if (!m.isMesh || !m.material || Array.isArray(m.material)) return; const k = m.material.customProgramCacheKey ? m.material.customProgramCacheKey() : ''; if (/t470/.test(k) && !/r478/.test(k) && m.material.map) { m.material.userData.m590 = m.material.userData.m590 || m.material.map; m.material.map = nero; } }); }
      else sc.traverse(m => { if (m.material && !Array.isArray(m.material) && m.material.userData && m.material.userData.m590) { m.material.map = m.material.userData.m590; delete m.material.userData.m590; } });
      // camera: gruppo di corpi, piu' vicino al centro della fila
      sc.updateMatrixWorld(true); const pos = corpi.map(o => o.getWorldPosition(new T.Vector3())); const c = pos.reduce((a, v) => a.add(v), new T.Vector3()).multiplyScalar(1 / Math.max(1, pos.length));
      pos.sort((a, b) => a.distanceTo(c) - b.distanceTo(c)); const rp = []; sc.traverse(o => { if (o.userData && o.userData.ricci478) rp.push(o.getWorldPosition(new T.Vector3())); }); if (window.__RIC590 && rp.length) { pos.length = 0; pos.push(...rp); }
      const g0 = pos.slice(0, 8).reduce((a, v) => a.add(v), new T.Vector3()).multiplyScalar(1 / Math.min(8, pos.length));
      const cam = D.camera.clone(); const dir = new T.Vector3(0, 0, 1); const dist = +(window.__DIST590 || 9); cam.position.set(g0.x + dir.x * dist * 0.7, g0.y + dist * 0.45, g0.z + dist); cam.lookAt(g0.x, g0.y + 1, g0.z); cam.updateProjectionMatrix();
      rn.render(sc, cam); const url = cv.toDataURL('image/png'); rn.render(sc, D.camera);
      info.gl2 = rn.capabilities.isWebGL2; info.err = rn.getContext().getError(); return { info, url, W: cv.width, H: cv.height }; }, br);
    fs.writeFileSync(`${FUORI}/${TAG}-${TOD}-${br}.png`, Buffer.from(r.url.split(',')[1], 'base64')); console.log(br, JSON.stringify(r.info), r.W + 'x' + r.H);
  }
  break;
}
console.log('pageerror', errs.length, errs.slice(0, 3));
await b.close(); srv.close();
if (process.argv.includes('--guardiano')) {
  const E = globalThis.__E590 || [], st = E.find(x => x.br === 'stato'), gn = E.find(x => x.br === 'dopo'), rosso = FLAG.some(f => /__CPM_NO_G590/.test(f));
  if (!st || !gn || st.giud < 10 || gn.giud < 10) { console.log('❌ NON GIUDICATO (= rosso): trame lette dalla scheda', st && st.giud, gn && gn.giud, '(ne servono almeno 10)'); process.exit(2); }
  if (errs.length) { console.log('❌ pageerror', errs.slice(0, 2)); process.exit(1); }
  const fp = st.nere + ((st.dif && st.dif.gpuR) | 0);
  const ok = rosso ? (gn.nere >= Math.ceil(gn.giud / 2) && gn.atlPersa) : (fp === 0 && gn.nere === 0 && !gn.atlPersa);
  console.log(`${ok ? '✅' : '❌'} ${rosso ? (ok ? 'ROSSO visto' : 'il rosso NON si vede (guardiano cieco)') : (ok ? 'PASS volti-gpu-590' : 'FAIL volti-gpu-590')}: prima ${st.nere}/${st.giud} nere, ricariche a vuoto ${(st.dif && st.dif.gpuR) | 0} · dopo la perdita sulla scheda ${gn.nere}/${gn.giud} nere, atlante dei ricci ${gn.atlPersa ? 'perso' : 'sano'} · difesa ${JSON.stringify(gn.dif)}`);
  process.exit(ok ? 0 : 1);
}
