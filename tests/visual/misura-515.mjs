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
const FUORI = process.env.CPM_FUORI || 'out/g515', TOD = process.env.CPM_TOD || 'night', PARTITE = +(process.env.CPM_PARTITE || 1), ATTS = (process.env.CPM_ATT || '30000').split(',').map(Number);
const SOGLIA_L = +(process.env.CPM_SOGLIA515 || 10), VERD = [];
const FLAG = (process.env.CPM_FLAG || '').split('+').filter(Boolean), TAG = process.env.CPM_TAG || 'verde';
fs.mkdirSync(FUORI, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const MOB = !!process.env.CPM_MOBILE, CPU = +(process.env.CPM_CPU || 1);
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block', ...(MOB ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2.625, screen: { width: 412, height: 915 } } : {}) }); await installCdnRoutes(ctx); const p = await ctx.newPage();
if (CPU > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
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
  let gia = 0; for (const ATT of ATTS) { await sleep(ATT - gia); gia = ATT; const fz = await ph(); if (process.env.CPM_RILASCIA_VIVA && ATT === ATTS[ATTS.length - 1]) { console.log('rilascia470() a scena viva →', await p.evaluate(() => rilascia470())); await sleep(4000); }
  console.log('rilascia470:', await p.evaluate(() => JSON.stringify(window.__RIL515)), '· montaggi scena:', await p.evaluate(() => JSON.stringify(window.__MON515)), '· smontaggi 219:', await p.evaluate(() => window.__CPM_SMONTATO219 | 0));
  await p.screenshot({ path: `${FUORI}/${TAG}-${TOD}-p${g}-${ATT / 1000}s-gioco.png` }); if (process.env.CPM_SOLOFOTO) { console.log('foto', ATT, fz, await p.evaluate(() => { const c = window.__CPM3D.camera.position; return [c.x, c.y, c.z].map(v => +v.toFixed(1)).join(','); })); continue; }
  const R = await p.evaluate(() => { const T = THREE, D = window.__CPM3D, rn = D.renderer, sc = D.scene, cam = D.camera, cv = rn.domElement, W = cv.width, H = cv.height, gl = rn.getContext();
    const teste = []; sc.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || !c.nome) return; let vis = true; for (let x = o; x; x = x.parent) if (!x.visible) vis = false; if (!vis) return;
      o.traverse(m => { if (!m.isSkinnedMesh) return; let v = true; for (let x = m; x; x = x.parent) if (!x.visible) v = false; if (!v) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; const nm = (mt.userData && mt.userData.base225) || mt.name; if (nm === 'Material.002' || /^KorwardNativeHair_|t470/.test(nm + '|' + (mt.customProgramCacheKey ? mt.customProgramCacheKey() : ''))) teste.push({ o, m, mt, nome: c.nome }); }); });
    const leggi = () => { const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    rn.render(sc, cam); const base = leggi(); let nb = 0; for (let i = 0; i < W * H; i++) if (base[i * 4] + base[i * 4 + 1] > 30) nb++; window.__D515 = { nb, W, H, at: rn.getRenderTarget() ? 1 : 0, cams: cam.layers.mask };
    const out = [];
    const tutti = []; sc.traverse(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) tutti.push([o, o.visible]); });
    const bianco = new T.MeshBasicMaterial({ color: 0xffffff }); bianco.skinning = true; const prev = sc.background, pf = sc.fog; sc.background = new T.Color(0); sc.fog = null;
    for (const t of teste) { const bo = t.m.skeleton && t.m.skeleton.bones.find(x => /^head$/i.test(x.name)) || (t.m.skeleton && t.m.skeleton.bones.find(x => /head/i.test(x.name)));
      let n = 0, sr = 0, sg = 0, sb = 0, rpx = 0, cx = -1, cy = -1;
      if (bo) { const h = new T.Vector3(); bo.getWorldPosition(h); const top = bo.children.find(x => x.isBone) ; const ht = new T.Vector3(); if (top) top.getWorldPosition(ht); else ht.copy(h).add(new T.Vector3(0, 0.2, 0)); const c0 = h.clone().lerp(ht, 0.5); const rad = Math.max(0.05, h.distanceTo(ht) * 0.5); const q = c0.clone().project(cam); const up = c0.clone().add(new T.Vector3(0, rad, 0)).project(cam);
        cx = (q.x + 1) / 2 * W; cy = (q.y + 1) / 2 * H; rpx = Math.abs(up.y - q.y) / 2 * H; const r = Math.max(1, rpx * 0.8);
        if (q.z < 1 && cx > 0 && cx < W && cy > 0 && cy < H) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { if ((x - cx) ** 2 + (y - cy) ** 2 > r * r || x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; n++; sr += base[i * 4]; sg += base[i * 4 + 1]; sb += base[i * 4 + 2]; } }
      const wp = new T.Vector3(); t.m.getWorldPosition(wp); const map = t.mt.map; const pr = map ? rn.properties.get(map) : null;
      const gu = t.m.geometry; const gpr = rn.properties.get(gu);
      out.push({ nome: t.nome, px: n, rpx: +rpx.toFixed(1), cx: Math.round(cx), cy: Math.round(H - cy), rgb: n ? [Math.round(sr / n), Math.round(sg / n), Math.round(sb / n)] : null, d: +cam.position.distanceTo(wp).toFixed(1), lod: (t.m.userData && (t.m.userData.lod470 || t.m.userData.lod)) || t.m.name, mat: t.mt.type, key: (t.mt.customProgramCacheKey ? t.mt.customProgramCacheKey() : '').slice(-30), map: map ? { img: map.image ? (map.image.width + 'x' + map.image.height + ':' + (map.image.constructor && map.image.constructor.name)) : null, ver: map.version, gl: !!(pr && pr.__webglTexture), pv: pr && pr.__version } : null, geoVer: gu.uuid.slice(0, 6), pronta: !!(t.o.userData.testa470 && t.o.userData.testa470.pronta) }); }
    sc.background = prev; sc.fog = pf; rn.render(sc, cam); out.push({ dbg: window.__D515, mlayers: teste.slice(0, 2).map(t => [t.m.layers.mask, t.m.frustumCulled, t.m.isSkinnedMesh, t.o.type]) }); return out; });
  console.log(JSON.stringify(R.pop()));
  /* coerenza geometria↔materiale di ogni maglia della testa: chioma (geometria derivata, userData.mosso470) col materiale della testa (t470),
     e viceversa; per ogni incoerente: livello, visibilita', materiale e sua trama */
  const CO = await p.evaluate(() => { const T = THREE, D = window.__CPM3D, rn = D.renderer, out = { tot: 0, ok: 0, chiomaSenzaT470: [], t470SenzaChioma: [], nativa: 0 };
    D.scene.traverse(m => { if (!m.isSkinnedMesh || !m.material) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; const key = mt.customProgramCacheKey ? mt.customProgramCacheKey() : ''; const chioma = !!(m.geometry.userData && m.geometry.userData.mosso470); const t470 = /t470/.test(key); const nm = (mt.userData && mt.userData.base225) || mt.name;
      if (!chioma && !t470 && nm !== 'Material.002' && !/^KorwardNativeHair_/.test(mt.name)) return; out.tot++; if (/^KorwardNativeHair_/.test(mt.name)) out.nativa++; if (!t470 && mt.name === 'Material.002') { let v3 = true; for (let x = m; x; x = x.parent) if (!x.visible) v3 = false; let vr = null; for (let x = m; x; x = x.parent) if (x.userData && x.userData.cpmNativeHair) { vr = x.userData.cpmNativeHair; break; } let chi2 = null; for (let x = m; x && !chi2; x = x.parent) if (x.userData && x.userData.chi240) chi2 = x.userData.chi240; (out.grezzi = out.grezzi || []).push({ vis: v3, chi: chi2 && (chi2.nome + '/' + chi2.ruolo), nv: m.geometry.attributes.position.count, nativa: vr, tex: mt.map && mt.map.image ? mt.map.image.width + (mt.map.name ? ' ' + mt.map.name : '') : null }); }
      if (!t470) { let v2 = true; for (let x = m; x; x = x.parent) if (!x.visible) v2 = false; if (v2) (out.svestiti = out.svestiti || []).push(((mt.name || '') + ' ' + (mt.map ? (mt.map.image ? mt.map.image.width : 'noimg') : 'nomap') + ' c' + (mt.color ? mt.color.getHexString() : '')).slice(0, 60)); }
      let vis = true; for (let x = m; x; x = x.parent) if (!x.visible) vis = false; let chi = null; for (let x = m; x && !chi; x = x.parent) if (x.userData && x.userData.chi240) chi = x.userData.chi240.nome;
      const mp = mt.map, info = { chi, vis, nv: m.geometry.attributes.position.count, key: key.slice(-26), mat: mt.name, map: mp ? (mp.name || '') + (mp.image ? ' ' + mp.image.width + 'x' + mp.image.height : ' senza immagine') : null, geo0: !!m.userData.geo0_470, chioma470: m.userData.chioma470 };
      if (chioma && !t470) out.chiomaSenzaT470.push(info); else if (t470 && !chioma) out.t470SenzaChioma.push(info); else out.ok++; });
    return out; });
  if (process.env.CPM_GREZZO) { const u = await p.evaluate(() => { const T = THREE, D = window.__CPM3D, rn = D.renderer, sc = D.scene; let m0 = null; sc.traverse(m => { if (!m0 && m.isSkinnedMesh && m.material && !Array.isArray(m.material) && m.material.name === 'Material.002') m0 = m; }); if (!m0) return null;
      let root = m0; while (root.parent && root.parent !== sc) root = root.parent; const all = []; sc.traverse(o => all.push([o, o.visible])); all.forEach(([o]) => { if (!o.isLight && !o.isScene) o.visible = false; }); for (let x = m0; x; x = x.parent) x.visible = true; root.traverse(x => { if (x.isMesh || x.isBone || x.isGroup || x.isObject3D) x.visible = true; });
      sc.updateMatrixWorld(true); const bo = m0.skeleton.bones.find(x => /head/i.test(x.name)); const hp = new T.Vector3(); bo.getWorldPosition(hp); const cam = new T.PerspectiveCamera(25, 410 / 810, 0.05, 100); const fw = new T.Vector3(0, 0, 1).applyQuaternion(root.getWorldQuaternion(new T.Quaternion())); fw.y = 0; fw.normalize(); const s = new T.Vector3(); root.getWorldScale(s); cam.position.copy(hp).addScaledVector(fw, 2.2 * Math.max(0.3, s.y)); cam.position.y += 0.1; cam.lookAt(hp); cam.updateProjectionMatrix(); const bg = sc.background; sc.background = new T.Color(0x3060ff); rn.render(sc, cam); sc.background = bg; const url = rn.domElement.toDataURL('image/png'); all.forEach(([o, v]) => o.visible = v); return { url, nome: root.name, mat: m0.material.name, map: m0.material.map && m0.material.map.image && m0.material.map.image.width }; });
    if (u) { fs.writeFileSync(`${FUORI}/${TAG}-grezzo.png`, Buffer.from(u.url.split(',')[1], 'base64')); console.log('grezzo', u.nome, u.mat, u.map); } }
  console.log(`  COERENZA teste: ${CO.tot} maglie · ok ${CO.ok} · chioma senza materiale della testa ${CO.chiomaSenzaT470.length} · materiale della testa senza chioma ${CO.t470SenzaChioma.length} · capelli nativi ${CO.nativa} · visibili senza testa nuova ${(CO.svestiti || []).length} ${JSON.stringify((CO.svestiti || []).slice(0, 4))}`);
  (CO.grezzi || []).forEach(x => console.log('    GREZZO Material.002', JSON.stringify(x)));
  CO.chiomaSenzaT470.slice(0, 6).forEach(x => console.log('    !chioma/materiale', JSON.stringify(x))); CO.t470SenzaChioma.slice(0, 6).forEach(x => console.log('    !t470/geometria', JSON.stringify(x)));
  /* primi piani di OGNI testa di ogni livello di dettaglio (anche quelli nascosti in questo fotogramma): si accende solo la catena del
     corpo (luci comprese), camera a 0,9 m davanti al viso; luminanza media del disco centrale del viso */
  if (process.env.CPM_ROSSO515) console.log('ROSSO 515: trame delle teste annerite dalla sonda →', await p.evaluate(() => { const T = THREE, nero = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, T.RGBAFormat); nero.needsUpdate = true; let n = 0; window.__CPM3D.scene.traverse(m => { if (!m.isMesh || !m.material || Array.isArray(m.material)) return; const k = m.material.customProgramCacheKey ? m.material.customProgramCacheKey() : ''; if (/t470|r478/.test(k) && m.material.map) { m.material.map = nero; n++; } }); return n; }));
  const PP = await p.evaluate(() => { const T = THREE, D = window.__CPM3D, rn = D.renderer, sc = D.scene, cv = rn.domElement, W = cv.width, H = cv.height, gl = rn.getContext(); const out = [];
    const heads = []; sc.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || !c.nome) return; o.traverse(m => { if (!m.isSkinnedMesh) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; const key = mt.customProgramCacheKey ? mt.customProgramCacheKey() : ''; const nm = (mt.userData && mt.userData.base225) || mt.name; if (!/t470/.test(key) && nm !== 'Material.002' && !/^KorwardNativeHair_/.test(mt.name)) return; let vis = true; for (let x = m; x; x = x.parent) if (!x.visible) vis = false; heads.push({ o, m, mt, key: /t470/.test(key) ? key : 'NATIVA:' + mt.name, nome: c.nome, vis }); }); });
    const all = []; sc.traverse(o => all.push([o, o.visible])); const cam = new T.PerspectiveCamera(25, W / H, 0.05, 100);
    for (const h of heads.slice(0, 120)) { all.forEach(([o]) => { if (!o.isLight && !o.isScene) o.visible = false; }); for (let x = h.m; x; x = x.parent) x.visible = true; h.m.traverse(x => x.visible = true);
      const ob = h.m.skeleton.bones.find(x => /^head$/i.test(x.name)); const ric = ob ? ob.children.filter(c => c.userData && (c.userData.ricci478 || c.userData.nodo470)) : []; if (ob) { for (let x = ob; x; x = x.parent) x.visible = true; ric.forEach(c => c.traverse(y => y.visible = true)); }
      const ricInfo = ric.map(c => { const mt = c.material, mp = mt && mt.map, pr = mp ? rn.properties.get(mp) : null, col = c.geometry.attributes.color; let cm = null; if (col) { let a = 0; const N = Math.min(col.count, 3000); for (let i = 0; i < N; i++) a += col.getX(i) + col.getY(i) + col.getZ(i); cm = +(a / N / 3).toFixed(3); } return { tipo: c.userData.ricci478 ? 'ricci' : 'nodo', vis: c.visible, n: c.geometry.attributes.position.count, col: cm, map: mp ? { img: mp.image ? mp.image.width + 'x' + mp.image.height : null, gl: !!(pr && pr.__webglTexture), ver: mp.version, pv: pr && pr.__version } : null, at: mt && mt.alphaTest, key: mt && mt.customProgramCacheKey ? mt.customProgramCacheKey().slice(-20) : '' }; });
      sc.updateMatrixWorld(true); const bo = h.m.skeleton.bones.find(x => /^head$/i.test(x.name)) || h.m.skeleton.bones.find(x => /head/i.test(x.name)); const hp = new T.Vector3(); bo.getWorldPosition(hp); const top = bo.children.find(x => x.isBone); const ht = new T.Vector3(); if (top) top.getWorldPosition(ht); else ht.copy(hp).add(new T.Vector3(0, .2, 0)); const c0 = hp.clone().lerp(ht, 0.5);
      const fw = new T.Vector3(0, 0, 1).applyQuaternion(h.o.getWorldQuaternion(new T.Quaternion())); fw.y = 0; fw.normalize(); cam.position.copy(c0).addScaledVector(fw, 1.1); cam.lookAt(c0); cam.updateProjectionMatrix();
      const bg = sc.background, fg = sc.fog; sc.background = new T.Color(0x3060ff); rn.render(sc, cam); sc.background = bg; const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let n = 0, s0 = 0, s1 = 0, s2 = 0; const r = W * 0.45; for (let y = Math.floor(H / 2 - r); y < H / 2 + r; y++) for (let x = Math.floor(W / 2 - r); x < W / 2 + r; x++) { if ((x - W / 2) ** 2 + (y - H / 2) ** 2 > r * r) continue; const i = (y * W + x) * 4; if (px[i + 2] > 200 && px[i] < 80) continue; n++; s0 += px[i]; s1 += px[i + 1]; s2 += px[i + 2]; }
      const map = h.mt.map, pr = map ? rn.properties.get(map) : null; let foto = null; if (out.length < 70) foto = cv.toDataURL('image/png');
      out.push({ nome: h.nome, vis: h.vis, nv: h.m.geometry.attributes.position.count, key: h.key.slice(-40), n, rgb: n ? [s0 / n | 0, s1 / n | 0, s2 / n | 0] : null, map: map ? { img: map.image ? map.image.width + 'x' + map.image.height : null, gl: !!(pr && pr.__webglTexture) } : null, ric: ricInfo, foto }); }
    all.forEach(([o, v]) => o.visible = v); rn.render(sc, D.camera); return out; });
  PP.forEach(r => r.L = r.rgb ? Math.round(0.2126 * r.rgb[0] + 0.7152 * r.rgb[1] + 0.0722 * r.rgb[2]) : null);
  console.log('disco502 dopo', await p.evaluate(() => typeof _DB502 !== 'undefined' ? JSON.stringify(Object.fromEntries(Object.entries(_DB502).filter(([k, v]) => typeof v === 'number'))) : 'n/d').catch(e => 'err'));
  console.log(`  PRIMI PIANI: ${PP.length} teste (tutti i livelli). L per numero di vertici:`); const per = {}; PP.forEach(r => { const k = r.nv + (/NATIVA/.test(r.key) ? ' ' + r.key.replace(/KorwardNativeHair_.*/, 'KorwardNativeHair') : ' nuova'); (per[k] = per[k] || []).push(r.L); }); Object.entries(per).forEach(([k, v]) => console.log(`    nv ${k}: n ${v.length} L min ${Math.min(...v)} mediana ${v.slice().sort((a, b) => a - b)[v.length >> 1]} scure(<25) ${v.filter(x => x < 25).length}`));
  PP.filter(r => r.ric && r.ric.length).slice(0, 8).forEach(r => console.log('    ricci/nodo', r.nome, 'nv', r.nv, 'L', r.L, JSON.stringify(r.ric)));
  PP.forEach((r, i) => { if (r.foto) { fs.writeFileSync(`${FUORI}/${TAG}-${TOD}-p${g}-${ATT / 1000}s-pp${i}-nv${r.nv}${/NATIVA:Material/.test(r.key) ? '-grezzo' : (/NATIVA/.test(r.key) ? '-nat' : '')}-L${r.L}.png`, Buffer.from(r.foto.split(',')[1], 'base64')); delete r.foto; } });
  R.sort((a, c) => a.d - c.d);
  const lum = r => r.rgb ? Math.round(0.2126 * r.rgb[0] + 0.7152 * r.rgb[1] + 0.0722 * r.rgb[2]) : null;
  R.forEach(r => r.L = lum(r));
  const vis = R.filter(r => r.px >= 12);
  console.log(`[${TAG} ${TOD} partita ${g} a ${ATT / 1000}s fase ${fz}] teste ${R.length}, visibili ≥20px ${vis.length}`);
  vis.forEach(r => console.log(`  d ${r.d} px ${r.px} L ${r.L} rgb ${r.rgb} ${r.mat} ${r.key} map ${JSON.stringify(r.map)} ${r.nome}`));
  const nere = PP.filter(r => r.n > 50 && r.L !== null && r.L < SOGLIA_L);
  const giudicate = PP.filter(r => r.n > 50 && r.L !== null).length;
  console.log(`  VERDETTO partita ${g} a ${ATT / 1000}s: teste giudicate ${giudicate} · nere (L<${SOGLIA_L}) ${nere.length}${nere.length ? ' → ' + JSON.stringify(nere.slice(0, 6).map(r => ({ nv: r.nv, L: r.L, k: r.key.slice(-14) }))) : ''}`);
  VERD.push({ g, t: ATT, giudicate, nere: nere.length });
  esito.partite.push({ g, t: ATT, fase: fz, teste: R, primi: PP, coerenza: CO }); }
  if (g < PARTITE && process.env.CPM_RICARICA) { await p.evaluate(() => { window.name = 'ric515'; }); await p.reload({ waitUntil: 'load', timeout: 240000 }); await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 240000 }); await sleep(1200); try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {} console.log('disco502', await p.evaluate(() => typeof _DB502 !== 'undefined' ? JSON.stringify({ letti: _DB502.letti }) : 'n/d').catch(e => 'err')); }
  else if (g < PARTITE) { await p.evaluate(s => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), 555);
    await clic('Salta ingresso');
    const t0 = Date.now(); while (Date.now() - t0 < 480000) { await sleep(1500); const f = await ph(); if (f === 'ended' || f === 'ceremony') break; if (!f) break; }
    for (let k = 0; k < 40; k++) { await sleep(1500); await clic('Chiudi|Continua|Torna|Avanti|Prosegui|Fine|Salta'); }
    await p.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} });
  }
}
console.log('pageerror', errs.length, errs.slice(0, 3));
fs.writeFileSync(`${FUORI}/${TAG}-${TOD}.json`, JSON.stringify(esito, null, 1));
await b.close(); srv.close();
if (process.argv.includes('--guardiano')) {
  const rosso = !!process.env.CPM_ROSSO515, tot = VERD.reduce((a, v) => a + v.nere, 0), giud = VERD.reduce((a, v) => a + v.giudicate, 0), partiteViste = new Set(VERD.map(v => v.g)).size;
  if (partiteViste < PARTITE || VERD.some(v => v.giudicate < 20)) { console.log(`❌ NON GIUDICATO (= rosso): partite misurate ${partiteViste}/${PARTITE}, teste giudicate ${VERD.map(v => v.giudicate).join('/')} (servono almeno 20 per momento)`); process.exit(2); }
  if (errs.length) { console.log('❌ pageerror', errs.slice(0, 2)); process.exit(1); }
  const ok = rosso ? tot >= 20 : tot === 0;
  console.log(`${ok ? '✅' : '❌'} ${rosso ? (ok ? 'ROSSO visto' : 'il rosso NON si vede (guardiano cieco)') : (ok ? 'PASS volti-neri-515' : 'FAIL volti-neri-515')} [${TOD}]: ${partiteViste} partite, ${giud} teste giudicate, nere ${tot}`);
  process.exit(ok ? 0 : 1);
}
