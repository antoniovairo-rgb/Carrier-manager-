#!/usr/bin/env node
/* [giro 520 · PO-736] GUARDIANO volti-difesa-520: LA DIFESA DELLE TESTE CONTRO BUFFER E TRAME PERSI.
   Percorso vero (carriera → prepartita → «Ingresso in campo»), 412x915, corpi accesi, __CPM_PRESENT=1, notte. A CPM_ATT ms dall'ingresso
   (teste cotte) si fotografano i PRIMI PIANI di ogni maglia della testa (stessa misura di misura-515: luminanza media della sagoma sul
   fondo blu) = riferimento per maglia. Poi due bracci, che SIMULANO cio' che il banco (SwiftShader) non fa da solo:
   · M (buffer condivisi): un aggancio della sonda su deleteBuffer AZZERA il buffer prima di cancellarlo (come un driver che riusa davvero
     la memoria; SwiftShader la tiene viva finche' un VAO la usa) e si fa 'dispose' della geometria della chioma di UN corpo per livello,
     a scena viva. Con gli attributi condivisi (rosso) le chiome degli altri corpi dello stesso livello perdono uv e pesi: teste sparite
     o nere. Con gli attributi propri (verde, giro 520) solo il corpo toccato ricarica i suoi.
   · T (trama/tela persa): la sonda svuota le tele sorgente delle teste cotte e dell'atlante dei ricci (come una tela 2D persa) e chiede il
     ricaricamento della trama. Senza difesa (rosso) le teste diventano nere; con difesa520 tornano native e si ricuociono.
   Una maglia «cade» se nel riferimento era giudicata (sagoma > 50 px, L >= 10) e dopo il braccio ha sagoma <= 50 px o L < 10.
   Verde: CPM_BRACCI=MT, 0 cadute in entrambi i bracci (>= 20 maglie di riferimento, altrimenti NON GIUDICATO = rosso). Rosso:
   __CPM_NO_G520 (CPM_ROSSO520=1), un braccio per corsa (CPM_BRACCI=M o T): servono >= 10 cadute. In coda al verde: il testimone del
   taccuino (testimone520) e gli interruttori da indirizzo (?no508=…&teste=0&no520=1). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE0 = JSON.parse(fs.readFileSync(new URL('./fixtures/' + (process.env.CPM_SAVE || 'save-c177-s5w20') + '.json', import.meta.url)));
const SAVE = SAVE0['cpm-v3'] ? (typeof SAVE0['cpm-v3'] === 'string' ? JSON.parse(SAVE0['cpm-v3']) : SAVE0['cpm-v3']) : SAVE0;
const ROSSO = !!process.env.CPM_ROSSO520, BRACCI = (process.env.CPM_BRACCI || 'MT').toUpperCase(), ATT = +(process.env.CPM_ATT || 15000), ATT_T = +(process.env.CPM_ATT_T || 30000);
const FUORI = 'out/g520'; fs.mkdirSync(FUORI, { recursive: true });
const TAG = (ROSSO ? 'rosso' : 'verde') + '-' + BRACCI;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
await p.addInitScript(([o, rosso]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; if (rosso) window.__CPM_NO_G520 = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1');
  /* aggancio della sonda: con window.__Z520 acceso, un buffer cancellato viene prima azzerato (bufferData a zeri, a VAO staccato) */
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) { if (!C) continue; const P = C.prototype, o0 = P.deleteBuffer; P.deleteBuffer = function (bf) { if (window.__Z520 && bf) { try { const gl = this; while (gl.getError()) {} const w2 = !!gl.bindVertexArray, vao = w2 ? gl.getParameter(gl.VERTEX_ARRAY_BINDING) : null, ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING); if (w2) gl.bindVertexArray(null);
      for (const tg of [gl.ARRAY_BUFFER, gl.ELEMENT_ARRAY_BUFFER]) { gl.bindBuffer(tg, bf); if (gl.getError()) continue; const sz = gl.getBufferParameter(tg, gl.BUFFER_SIZE); if (sz > 0) gl.bufferData(tg, new Uint8Array(sz), gl.STATIC_DRAW); gl.bindBuffer(tg, null); window.__Z520n = (window.__Z520n | 0) + 1; break; }
      if (w2) gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, ab); } catch (e) {} } return o0.call(this, bf); }; } }, [SAVE, ROSSO]);
await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 240000 });
await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 240000 }); await sleep(1200);
try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 120000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
console.log('playMatch →', await p.evaluate(() => { try { return JSON.stringify(window.__CPM_CAREER.playMatch()); } catch (e) { return 'err ' + e.message; } }));
for (let k = 0; k < 240; k++) { if ((await ph()) === 'matchday' && k > 3) break; if (k % 20 === 19) await p.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.playMatch(); } catch (e) {} }); await clic('Diplomatico|Siamo pronti|Continua|Chiudi'); await sleep(300); }
await sleep(8000); for (let k = 0; k < 60; k++) { if ((await ph()) !== 'matchday') break; await clic('Vedi le formazioni|Ingresso in campo'); await sleep(400); } await sleep(6000);
for (let k = 0; k < 200; k++) { const f = await ph(); if (f === 'walkout' && await p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer)).catch(() => false)) break; await clic('Ingresso in campo|Vedi le formazioni|Diplomatico|Siamo pronti|Continua'); await sleep(250); }
console.log('fase', await ph()); await sleep(ATT);
/* primi piani di ogni maglia della testa (come misura-515), per uuid della maglia; ESC = uuid dei corpi da escludere */
const primi = (esc) => p.evaluate((esc) => { const T = THREE, D = window.__CPM3D, rn = D.renderer, sc = D.scene, cv = rn.domElement, W = cv.width, H = cv.height, gl = rn.getContext(); const out = {}; const heads = [];
  sc.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || !c.nome || esc.indexOf(o.uuid) >= 0) return; o.traverse(m => { if (!m.isSkinnedMesh) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; const key = mt.customProgramCacheKey ? mt.customProgramCacheKey() : ''; const nm = (mt.userData && mt.userData.base225) || mt.name; if (!/t470/.test(key) && nm !== 'Material.002' && !/^KorwardNativeHair_/.test(mt.name)) return; heads.push({ o, m, key }); }); });
  const all = []; sc.traverse(o => all.push([o, o.visible])); const cam = new T.PerspectiveCamera(25, W / H, 0.05, 100);
  for (const h of heads.slice(0, 120)) { all.forEach(([o]) => { if (!o.isLight && !o.isScene) o.visible = false; }); for (let x = h.m; x; x = x.parent) x.visible = true; h.m.traverse(x => x.visible = true);
    const ob = h.m.skeleton.bones.find(x => /^head$/i.test(x.name)); if (ob) { for (let x = ob; x; x = x.parent) x.visible = true; ob.children.filter(c => c.userData && (c.userData.ricci478 || c.userData.nodo470)).forEach(c => c.traverse(y => y.visible = true)); }
    sc.updateMatrixWorld(true); const bo = ob || h.m.skeleton.bones.find(x => /head/i.test(x.name)); if (!bo) continue; const hp = new T.Vector3(); bo.getWorldPosition(hp); const top = bo.children.find(x => x.isBone); const ht = new T.Vector3(); if (top) top.getWorldPosition(ht); else ht.copy(hp).add(new T.Vector3(0, .2, 0)); const c0 = hp.clone().lerp(ht, 0.5);
    const fw = new T.Vector3(0, 0, 1).applyQuaternion(h.o.getWorldQuaternion(new T.Quaternion())); fw.y = 0; fw.normalize(); cam.position.copy(c0).addScaledVector(fw, 1.1); cam.lookAt(c0); cam.updateProjectionMatrix();
    const bg = sc.background; sc.background = new T.Color(0x3060ff); rn.render(sc, cam); sc.background = bg; const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let n = 0, s0 = 0, s1 = 0, s2 = 0; const r = W * 0.45; for (let y = Math.floor(H / 2 - r); y < H / 2 + r; y++) for (let x = Math.floor(W / 2 - r); x < W / 2 + r; x++) { if ((x - W / 2) ** 2 + (y - H / 2) ** 2 > r * r) continue; const i = (y * W + x) * 4; if (px[i + 2] > 200 && px[i] < 80) continue; n++; s0 += px[i]; s1 += px[i + 1]; s2 += px[i + 2]; }
    out[h.m.uuid] = { n, L: n ? Math.round(0.2126 * s0 / n + 0.7152 * s1 / n + 0.0722 * s2 / n) : null, nv: h.m.geometry.attributes.position.count, k: /t470/.test(h.key) ? 'nuova' : 'nativa', corpo: h.o.uuid }; }
  all.forEach(([o, v]) => o.visible = v); rn.render(sc, D.camera); return out; }, esc);
const giudicate = R => Object.entries(R).filter(([, v]) => v.n > 50 && v.L !== null && v.L >= 10);
const cadute = (R0, R1) => giudicate(R0).filter(([u]) => { const v = R1[u]; return !v || v.n <= 50 || v.L === null || v.L < 10; }).map(([u, v]) => ({ nv: v.nv, prima: v.L, dopo: R1[u] ? R1[u].L : null, px: R1[u] ? R1[u].n : 0 }));
const esito = { tag: TAG, bracci: {} }; let ko = false;
const info = await p.evaluate(() => { const S = TESTE470, D = window.__CPM3D, rn = D.renderer; let ch = 0, prop = 0, cond = 0, byte = 0; D.scene.traverse(m => { const g = m.geometry; if (!m.isSkinnedMesh || !g || !g.userData || g.userData.mosso470 == null) return; ch++; if (g.userData.propria520) { prop++; ['uv', 'skinIndex', 'skinWeight'].forEach(k => byte += g.attributes[k].array.byteLength); byte += g.index.array.byteLength; }
    for (const l of ['lod0', 'lod1', 'lod2']) { const s = S.geo[l]; if (s && s.isBufferGeometry && (g.index === s.index || g.attributes.uv === s.attributes.uv)) cond++; } });
  const asc = {}; for (const l of ['lod0', 'lod1', 'lod2']) { const s = S.geo[l]; asc[l] = s && s._listeners && s._listeners.dispose ? s._listeners.dispose.length : 0; }
  return { chiome: ch, proprie: ch ? prop : 0, condivise: cond, mbPropri: +(byte / 1048576).toFixed(2), ascoltatoriDisposeSorgente: asc, gl2: !!rn.capabilities.isWebGL2 }; });
console.log('CHIOME', JSON.stringify(info)); esito.info = info;
if (!ROSSO && (info.condivise > 0 || info.proprie !== info.chiome)) { console.log('❌ con la difesa una chioma condivide ancora gli attributi della sorgente'); ko = true; }
if (ROSSO && info.condivise === 0) { console.log('❌ rosso: nessuna chioma condivisa (il rosso non riporta il comportamento di prima)'); ko = true; }
if (!ROSSO) { /* subito dopo l'ingresso: piu' tardi l'ingresso finisce e il campo torna 2D (nessuna testa 3D in quadro) */
  const t = await p.evaluate(() => window.__CPM_TESTE520 && window.__CPM_TESTE520()); fs.writeFileSync(`${FUORI}/testimone.json`, JSON.stringify(t, null, 1));
  const okT = t && t.gpu && Array.isArray(t.teste) && t.teste.length > 0 && t.teste.every(x => x.buf && 'lod' in x) && t.teste.some(x => x.tr && 'gl' in x.tr && x.tr.px) && 'glErr' in t;
  console.log(`TESTIMONE: ${okT ? 'ok' : 'INCOMPLETO'} · gpu ${t && t.gpu} · in quadro ${t && t.inQuadro} · righe ${t && t.teste && t.teste.length} · ${JSON.stringify(t && t.teste && t.teste[0])} · lunghezza ${JSON.stringify(t).length}`);
  if (!okT) { ko = true; console.log('  diagnosi', await p.evaluate(() => { const T = THREE, D = window.__CPM3D, out = { U: 0, Uvis: 0, mesh: 0, meshTesta: 0, proi: [] }; D.scene.traverse(o => { const U = o.userData && o.userData.testa470; if (!U) return; out.U++; let v = true; for (let x = o; x; x = x.parent) if (!x.visible) v = false; if (v) out.Uvis++;
      o.traverse(m => { if (!m.isSkinnedMesh) return; out.mesh++; const mt = Array.isArray(m.material) ? m.material[0] : m.material; const key = mt.customProgramCacheKey ? mt.customProgramCacheKey() : ''; if (/t470/.test(key) || mt.name === 'Material.002') { out.meshTesta++; const ob = m.skeleton && m.skeleton.bones.find(b => /^head$/i.test(b.name)); const q = new T.Vector3(); (ob || m).getWorldPosition(q); q.project(D.camera); if (out.proi.length < 6) out.proi.push([v ? 1 : 0, +q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(3)]); } }); }); return JSON.stringify(out); })); }
}
if (BRACCI.includes('M')) {
  const R0 = await primi([]); const g0 = giudicate(R0).length;
  const esc = await p.evaluate(() => { const D = window.__CPM3D, presi = {}, esc = []; window.__Z520 = 1; window.__Z520n = 0;
    D.scene.traverse(o => { const U = o.userData && o.userData.testa470; if (!U || esc.indexOf(o.uuid) >= 0) return; o.traverse(m => { const g = m.geometry; if (!m.isSkinnedMesh || !g || !g.userData || g.userData.mosso470 == null) return; const nv = m.userData.geo0_470 ? m.userData.geo0_470.attributes.position.count : 0; if (presi[nv]) return; let w = false; for (let x = m; x; x = x.parent) if (!x.visible) w = true; presi[nv] = 1; esc.push(o.uuid); g.dispose(); }); });
    return esc; });
  await sleep(3000); const zero = await p.evaluate(() => { window.__Z520 = 0; return window.__Z520n | 0; });
  const R1 = await primi(esc); const c = cadute(Object.fromEntries(Object.entries(R0).filter(([, v]) => esc.indexOf(v.corpo) < 0)), R1);
  console.log(`[M] corpi toccati ${esc.length} · buffer azzerati dall'aggancio ${zero} · maglie di riferimento ${g0} · cadute ${c.length} ${JSON.stringify(c.slice(0, 6))}`);
  esito.bracci.M = { toccati: esc.length, zero, rif: g0, cadute: c.length };
  if (g0 < 20 || zero === 0) { console.log('❌ [M] NON GIUDICATO'); ko = true; } else if (ROSSO ? c.length < 10 : c.length > 0) ko = true;
}
if (BRACCI.includes('T')) {
  const R0 = await primi([]); const g0 = giudicate(R0).length;
  const sv = await p.evaluate(() => { const S = TESTE470, D = window.__CPM3D, viste = new Set(); let n = 0; D.scene.traverse(o => { const U = o.userData && o.userData.testa470; if (!U || !U.tex || viste.has(U.tex)) return; viste.add(U.tex); const c = U.tex.image; if (c && c.getContext) { c.getContext('2d').clearRect(0, 0, c.width, c.height); U.tex.needsUpdate = true; n++; } });
    if (S.cv478 && S.atl478) { S.cv478.getContext('2d').clearRect(0, 0, S.cv478.width, S.cv478.height); S.atl478.needsUpdate = true; n++; } return n; });
  await sleep(ATT_T); const dif = await p.evaluate(() => JSON.stringify(window.__CPM_DIF520 ? { giri: __CPM_DIF520.giri, perse: __CPM_DIF520.perse, ricotte: __CPM_DIF520.ricotte, rinunce: __CPM_DIF520.rinunce, atl: __CPM_DIF520.atl, motivi: __CPM_DIF520.motivi } : null));
  const R1 = await primi([]); const c = cadute(R0, R1);
  console.log(`[T] tele svuotate ${sv} · difesa ${dif} · maglie di riferimento ${g0} · cadute ${c.length} ${JSON.stringify(c.slice(0, 6))}`);
  esito.bracci.T = { svuotate: sv, rif: g0, cadute: c.length, dif };
  if (g0 < 20 || sv < 5) { console.log('❌ [T] NON GIUDICATO'); ko = true; } else if (ROSSO ? c.length < 10 : c.length > 0) ko = true;
}
await p.screenshot({ path: `${FUORI}/${TAG}-gioco.png` });
if (!ROSSO) {
  const p2 = await ctx.newPage(); await p2.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&no508=M2,C1,C2&teste=0&no520=1`, { waitUntil: 'load', timeout: 240000 });
  await p2.waitForFunction(() => Array.isArray(window.__CPM_URL520), null, { timeout: 240000 });
  const u = await p2.evaluate(() => ({ url: window.__CPM_URL520, f: [window.__CPM_NO_G508, window.__CPM_NO_G508C, window.__CPM_NO_G508B, window.__CPM_NO_TESTE496, window.__CPM_NO_G520].map(x => x ? 1 : 0), ls: Object.keys(localStorage).filter(k => /508|520|teste/.test(k)) }));
  const okU = u.f.every(x => x === 1) && u.url.length === 5 && u.ls.length === 0; console.log(`INTERRUTTORI DA INDIRIZZO: ${okU ? 'ok' : 'KO'} ${JSON.stringify(u)}`); if (!okU) ko = true;
}
console.log('pageerror', errs.length, errs.slice(0, 3)); if (errs.length) ko = true;
fs.writeFileSync(`${FUORI}/${TAG}.json`, JSON.stringify(esito, null, 1));
await b.close(); srv.close();
console.log(`${ko ? '❌' : '✅'} ${ROSSO ? (ko ? 'il rosso NON si vede (guardiano cieco)' : 'ROSSO visto') : (ko ? 'FAIL volti-difesa-520' : 'PASS volti-difesa-520')} [${BRACCI}]`);
process.exit(ko ? 1 : 0);
