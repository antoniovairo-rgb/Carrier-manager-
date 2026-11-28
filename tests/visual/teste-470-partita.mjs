#!/usr/bin/env node
/* [giro 470 · PO-700] LA TESTA DEFINITIVA NELLA PARTITA VERA (ingresso in campo, corpi accesi), a confronto con main: stessa partita,
   stessi giocatori, braccio «main» (interruttore spento) e braccio «470» (window.__CPM_TESTE470). Per i primi corpi con figurina scatta
   il primo piano (davanti · lato · dietro) con le luci della scena, piu' il fotogramma del gioco. Misura triangoli, chiamate di disegno,
   texture, byte scaricati per le teste e — con CPM_CPU=4 (banco «CPU ×4») — i fotogrammi al secondo dei due bracci.
   Uso: node teste-470-partita.mjs  · CPM_TOD=day|night · CPM_CPU=4 · CPM_QUANTI=4 */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs'; import { PNG } from 'pngjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const TOD = process.env.CPM_TOD || 'night', CPU = +(process.env.CPM_CPU || 1), FUORI = process.env.CPM_FUORI || new URL('../../docs/collaudo-po', import.meta.url).pathname, QUANTI = +(process.env.CPM_QUANTI || 3), L = 300;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
/* [giro 474] CPM_PRIMA=470: il braccio di confronto non e' main ma il codice del giro 470 (interruttore acceso + window.__CPM_NO_G474); CPM_PREF: prefisso dei file */
const PRIMA470 = process.env.CPM_PRIMA === '470', PREF = process.env.CPM_PREF || '470', NA = PRIMA470 ? '470' : 'main', NB = PRIMA470 ? PREF : '470';
async function braccio(acceso, no474) { const ctx = await b.newContext({ viewport: { width: 800, height: 450 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; let scaricati = 0, file470 = 0; p.on('response', async r => { try { if (/assets\/teste470\//.test(r.url())) { file470++; scaricati += (await r.body()).length; } } catch (e) {} }); p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  await p.addInitScript(([o, tod, on, no]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = tod; if (on) window.__CPM_TESTE470 = 1; if (no) window.__CPM_NO_G474 = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, TOD, acceso, !!no474]);
  if (CPU > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 180000 });
  await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 180000 }); await sleep(1200);
  try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 90000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await p.evaluate(() => window.__CPM_CAREER.playMatch());
  const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null), pronto = () => p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false);
  const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
  let ok = false; for (let k = 0; k < 400 && !ok; k++) { const f = await ph(); if (f === 'walkout' && await pronto()) { ok = true; break; } if (f === 'playing') break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua'); await sleep(700); }
  if (!ok) { await ctx.close(); return { errore: 'ingresso in campo mai raggiunto coi corpi pronti', err }; }
  await sleep(3000);
  if (acceso) await p.waitForFunction(() => { let n = 0, pr = 0; window.__CPM3D.scene.traverse(o => { const u = o.userData && o.userData.testa470; if (u) { n++; if (u.pronta && u.geo) pr++; } }); return n > 0 && pr === n; }, null, { timeout: 60000 }).catch(() => {});
  await sleep(1500); const scena = await p.screenshot();
  const R = await p.evaluate(async ([QUANTI, acceso]) => { const T = THREE, D = window.__CPM3D, out = { corpi: [], conTesta: 0, pronte: 0, err470: window.__CPM_ERR470 || null };
    D.scene.traverse(o => { const u = o.userData && o.userData.testa470; if (u) { out.conTesta++; if (u.pronta) out.pronte++; } });
    const corpi = []; D.scene.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || !c.nome) return; let vis = true; for (let x = o; x; x = x.parent) if (!x.visible) vis = false; if (!vis) return; let sm = null, tri = 0; o.traverse(m => { if (m.isSkinnedMesh) { const nm = (m.material.userData && m.material.userData.base225) || m.material.name; if (nm === 'Material.002' || /^KorwardNativeHair_/.test(m.material.name)) sm = m; tri += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; } }); if (sm) corpi.push({ o, sm, nome: c.nome, tri }); });
    corpi.sort((a, c) => c.tri - a.tri || (a.nome < c.nome ? -1 : 1)); out.visibili = corpi.length;
    const cam = new T.PerspectiveCamera(20, D.renderer.domElement.width / D.renderer.domElement.height, 0.05, 400);
    for (const c of corpi.slice(0, QUANTI)) { const i = c.sm.skeleton.bones.findIndex(q => /^head$/i.test(q.name)); if (i < 0) continue; const osso = c.sm.skeleton.bones[i]; D.scene.updateMatrixWorld(true);
      const M = new T.Matrix4().multiplyMatrices(osso.matrixWorld, c.sm.skeleton.boneInverses[i]); const pt = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(M);
      const centro = pt(0.003, 1.655, 0), av = pt(0.003, 1.655, 1).sub(centro).normalize(), su = pt(0.003, 2.655, 0).sub(centro).normalize(), dx = new T.Vector3().crossVectors(su, av).normalize(); const sc = pt(0.003, 2.655, 0).distanceTo(centro);
      const fg = window.__CPM_FIG240 ? window.__CPM_FIG240(c.nome) : null; const foto = []; let figUrl = null; if (fg && fg.file) figUrl = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 300; cv.getContext('2d').drawImage(im, 0, 0, 300, 300); res(cv.toDataURL('image/png')); }; im.onerror = () => res(null); im.src = fg.file; });
      for (const az of [0, 90, 180]) { const a = az * Math.PI / 180, d = 1.15 * sc; cam.position.copy(centro).addScaledVector(av, Math.cos(a) * d).addScaledVector(dx, Math.sin(a) * d).addScaledVector(su, 0.03 * sc); cam.up.copy(su); cam.lookAt(centro); cam.updateProjectionMatrix(); D.renderer.render(D.scene, cam); foto.push(D.renderer.domElement.toDataURL('image/png')); }
      out.corpi.push({ nome: c.nome, tri: c.tri, fig: fg ? { n: fg.n, file: fg.file } : null, figUrl, foto }); }
    D.renderer.render(D.scene, D.camera); const inf = D.renderer.info; out.heap = performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null; out.info = { tri: inf.render.triangles, calls: inf.render.calls, tex: inf.memory.textures, geo: inf.memory.geometries, prog: inf.programs ? inf.programs.length : null };
    /* fotogrammi al secondo: 4 s di scena */
    out.fps = await new Promise(res => { let n = 0; const t0 = performance.now(); const g = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(g); else res(+(n / ((performance.now() - t0) / 1000)).toFixed(1)); }; requestAnimationFrame(g); });
    return out; }, [QUANTI, acceso]);
  R.scena = scena; R.err = err.slice(0, 3); R.scaricati = scaricati; R.file470 = file470; await ctx.close(); return R; }
const A = await braccio(PRIMA470, PRIMA470), B = await braccio(true); await b.close(); srv.close();
for (const [n, R] of [[NA, A], [NB, B]]) console.log(n, R.errore ? 'NON GIUDICATO: ' + R.errore : `corpi visibili con figurina ${R.visibili} · teste 470: ${R.pronte}/${R.conTesta} · triangoli ${R.info.tri} · chiamate ${R.info.calls} · texture ${R.info.tex} · programmi ${R.info.prog} · fps ${R.fps}${CPU > 1 ? ' (CPU ×' + CPU + ')' : ''} · scaricati per le teste ${R.file470} file, ${Math.round(R.scaricati / 1024)} KB · heap JS ${R.heap} MB`, R.err && R.err.length ? R.err : '', R.err470 || '');
if (A.errore || B.errore) process.exit(1);
const ora = TOD === 'night' ? 'notte' : 'giorno'; fs.writeFileSync(`${FUORI}/${PREF}-partita-${ora}-${NA}.png`, A.scena); fs.writeFileSync(`${FUORI}/${PREF}-partita-${ora}-${NB}.png`, B.scena);
const png = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64'));
const ritaglio = (im) => { const s = Math.min(im.width, im.height), o = new PNG({ width: L, height: L }); const x0 = (im.width - s) >> 1, y0 = (im.height - s) >> 1; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const sx = x0 + Math.floor(x * s / L), sy = y0 + Math.floor(y * s / L), i = (sy * im.width + sx) * 4, j = (y * L + x) * 4; o.data[j] = im.data[i]; o.data[j + 1] = im.data[i + 1]; o.data[j + 2] = im.data[i + 2]; o.data[j + 3] = 255; } return o; };
const nomi = A.corpi.map(c => c.nome).filter(n => B.corpi.find(c => c.nome === n)); const W = 20 + 7 * (L + 10), H = 10 + nomi.length * (L + 14), sh = new PNG({ width: W, height: H }); for (let i = 0; i < W * H; i++) { sh.data[i * 4] = 17; sh.data[i * 4 + 1] = 17; sh.data[i * 4 + 2] = 17; sh.data[i * 4 + 3] = 255; }
nomi.forEach((n, r) => { const a = A.corpi.find(c => c.nome === n), c = B.corpi.find(x => x.nome === n); const y0 = 10 + r * (L + 14); if (a.figUrl) PNG.bitblt(png(a.figUrl), sh, 0, 0, L, L, 10, y0);
  [...a.foto, ...c.foto].forEach((u, k) => { PNG.bitblt(ritaglio(png(u)), sh, 0, 0, L, L, 10 + (k + 1) * (L + 10), y0); }); console.log(`  riga ${r + 1}: ${n} · figurina ${a.fig ? a.fig.n : '?'} · triangoli del corpo ${a.tri}`); });
fs.writeFileSync(`${FUORI}/${PREF}-partita-${ora}-primi-piani.png`, PNG.sync.write(sh)); fs.writeFileSync(`out/teste-${PREF}-partita-${ora}.json`, JSON.stringify({ main: { ...A, scena: undefined, corpi: A.corpi.map(c => ({ nome: c.nome, tri: c.tri, fig: c.fig })) }, t470: { ...B, scena: undefined, corpi: B.corpi.map(c => ({ nome: c.nome, tri: c.tri, fig: c.fig })) } }, null, 1));
console.log('foto in', FUORI, `(colonne dei primi piani: figurina · ${NA} davanti/lato/dietro · ${NB} davanti/lato/dietro)`);
