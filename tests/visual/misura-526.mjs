#!/usr/bin/env node
/* [giro 526 · PO-678] SONDA dell'ATTACCATURA sulle TESTE NUOVE (giri 470/502/507: testa cotta per figurina, accesa di default).
   Il guardiano del giro 414 (misura-414) fotografa all'ingresso in campo appena i capelli NATIVI sono applicati: misurato il 03/12 su main,
   in quel momento 1 testa nuova su 22 (le altre si cuociono ~80-95 s sul banco) e la sua etichetta dei capelli e' la calotta delle texture
   HEAD_hair_* nelle UV del pacchetto, che sulla testa nuova (trama cotta nelle UV della testa 470) non vale.
   Qui: si aspetta che TUTTI i corpi con nome portino la testa nuova (chiave di programma «t470»), poi per ogni corpo tre primi piani
   (fronte, tre quarti a destra e a sinistra, come misura-414) e un passaggio di ETICHETTE con la COPERTURA DELLA CHIOMA cotta (cov8, la stessa
   che il gioco usa per il velo del giro 496): capelli dove cov8 > 0,5, pelle altrove. Analisi identica a misura-414 (analizza):
   ECCESSO = quota di pixel chiari (L* > mediana pelle interna + 15) entro R px dai capelli MENO la stessa quota nella pelle lontana.
   Uso: node misura-526.mjs [--rosso] · CPM_TOD=night|day · CPM_JSON=file · CPM_FOTO=dir · CPM_SCENA=partita (default) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { ANG414 } from './misura-414.mjs';
import fs from 'node:fs';
import path from 'node:path';

const srgb2lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const Lstar = (r, g, b) => { const Y = 0.2126 * srgb2lin(r) + 0.7152 * srgb2lin(g) + 0.0722 * srgb2lin(b); return Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y; };
/* ANALISI (giro 526). Come analizza() di misura-414 (stesse etichette, stesso R = 3% del lato del viso, stesso «chiaro» = L* oltre la mediana
   della pelle interna + 15), ma il confronto e' LOCALE: ECCESSO = quota di chiari nel CONFINE (pelle entro R dai capelli) MENO la quota di
   chiari nell'ANELLO subito dopo (pelle fra 2R e 4R dai capelli: la stessa fronte, la stessa luce). Perche': misurato il 03/12 sulle teste
   nuove, con la luce di lato la fronte intera e' chiara (Oscar Hayes, tre quarti a destra: 39% di chiari al confine e 29% nella pelle
   lontana, che comprende guance e barba in ombra): il confronto con tutto il viso dava 10 punti a una fronte senza nessuna fascia (foto
   controllate). Una fascia, invece, sta nel confine e non nell'anello. Si stampa anche il confronto di misura-414 (eccesso414). */
export function analizza526(s, DL = 15) {
  const { W, H } = s; const V = Buffer.from(s.viso, 'base64'), Lb = Buffer.from(s.lab, 'base64'); const n = W * H; const cls = new Uint8Array(n);
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let i = 0; i < n; i++) { const r = Lb[i * 4], g = Lb[i * 4 + 1], b = Lb[i * 4 + 2]; if (r > 160 && g < 90 && b < 90) cls[i] = 1; else if (g > 160 && r < 90 && b < 90) cls[i] = 2; if (cls[i]) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  const lato = Math.max(1, Math.min(x1 - x0, y1 - y0)); const R = Math.max(2, Math.round(lato * 0.03));
  const INF = 1e9, d = new Float32Array(n).fill(INF); for (let i = 0; i < n; i++) if (cls[i] === 1) d[i] = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let v = d[i]; if (x > 0) v = Math.min(v, d[i - 1] + 1); if (y > 0) { v = Math.min(v, d[i - W] + 1); if (x > 0) v = Math.min(v, d[i - W - 1] + 1); if (x < W - 1) v = Math.min(v, d[i - W + 1] + 1); } d[i] = v; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let v = d[i]; if (x < W - 1) v = Math.min(v, d[i + 1] + 1); if (y < H - 1) { v = Math.min(v, d[i + W] + 1); if (x < W - 1) v = Math.min(v, d[i + W + 1] + 1); if (x > 0) v = Math.min(v, d[i + W - 1] + 1); } d[i] = v; }
  const int = [], conf = [], anello = []; let nCap = 0;
  for (let i = 0; i < n; i++) { if (cls[i] === 1) nCap++; if (cls[i] !== 2) continue; const L = Lstar(V[i * 4], V[i * 4 + 1], V[i * 4 + 2]); if (d[i] > 0 && d[i] <= R) conf.push(L); else if (d[i] > 2 * R) { int.push(L); if (d[i] <= 4 * R) anello.push(L); } }
  if (int.length < 200 || conf.length < 50 || anello.length < 50 || nCap < 200) return { giudicato: false, R, nInt: int.length, nConf: conf.length, nAn: anello.length, nCap };
  const si = [...int].sort((a, b) => a - b), med = si[si.length >> 1], q = A => A.filter(L => L > med + DL).length / A.length, cm = [...conf].sort((a, b) => a - b);
  const quota = q(conf), quotaAn = q(anello), quotaInt = q(int);
  return { giudicato: true, R, Lpelle: +med.toFixed(1), Lconf50: +cm[cm.length >> 1].toFixed(1), Lconf95: +cm[Math.floor(cm.length * 0.95)].toFixed(1), nConf: conf.length, nAn: anello.length,
    quota: +quota.toFixed(4), quotaAn: +quotaAn.toFixed(4), quotaInt: +quotaInt.toFixed(4), eccesso: +(quota - quotaAn).toFixed(4), eccesso414: +(quota - quotaInt).toFixed(4) };
}

const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
/* come apriIngresso (misura-412), ma resta nella SCHEDA DEL PREPARTITA finche' la cottura delle teste (giro 502) non e' finita:
   cosi' all'ingresso in campo i corpi indossano tutti la testa nuova (come nel gioco vero, dove il prepartita dura ~29 s su CPU x1) */
export async function apriIngresso526(b, port, flags, tod) {
  const ctx = await b.newContext({ viewport: { width: 800, height: 450 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  await p.addInitScript(([o, f, tod]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = tod; for (const k of f) window[k] = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, flags, tod]);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 120000 });
  await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
  try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200);
  try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await p.evaluate(() => window.__CPM_CAREER.playMatch());
  const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
  const clic = (re) => p.evaluate((s) => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
  for (let k = 0; k < 120; k++) { if (await ph() === 'matchday') break; await clic('Diplomatico|Siamo pronti|Continua'); await sleep(300); }
  /* evento: la coda delle cotture vuota e il numero di ritratti cotti fermo per tre letture (6 s), tetto 400 s di parete */
  const t0 = Date.now(); let cotte = 0, stabili = 0;
  for (;;) { const s = await p.evaluate(() => { try { const q = (typeof _CODA496 !== 'undefined' && _CODA496.q) ? _CODA496.q.length : -1; const n = Object.values(TESTE470.rit || {}).filter(r => r && r.cotta).length; return { q, n }; } catch (e) { return { q: -1, n: 0 }; } }).catch(() => ({ q: -1, n: 0 }));
    stabili = (s.q === 0 && s.n > 0 && s.n === cotte) ? stabili + 1 : 0; cotte = s.n; if (stabili >= 3 || Date.now() - t0 > 400000) break; await sleep(2000); }
  const sPre = Math.round((Date.now() - t0) / 1000);
  const pronto = () => p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false);
  let ok = false;
  for (let k = 0; k < 140; k++) { const f = await ph(); if (f === 'walkout' && await pronto()) { ok = true; break; } if (f === 'playing') break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua'); await sleep(700); }
  return { ctx, p, err, ok, cotte, sPre };
}

/* in pagina: quante teste nuove e quanti corpi con nome */
export async function statoTeste(p, dove) {
  return p.evaluate((dove) => { const X = dove === 'serata' ? window.__CPM_PRES142 : window.__CPM3D, S = X && X.scene; if (!S) return { n: 0, nuove: 0 }; let n = 0, nuove = 0;
    S.traverseVisible(x => { const c = x.userData && x.userData.chi240; if (!c || !c.nome) return; n++; let t = false;
      x.traverse(m => { if (m.isSkinnedMesh && m.visible && m.material) { const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (mt.customProgramCacheKey && /t470/.test(mt.customProgramCacheKey()) && x.userData.testa470 && x.userData.testa470.rit && x.userData.testa470.rit.cotta) t = true; } });
      if (t) nuove++; }); return { n, nuove }; }, dove || 'partita');
}

/* in pagina: primo piano + etichette dalla copertura cotta. Ritorna null se il corpo non ha la testa nuova */
export async function scatta526(p, nome, ang, dove) {
  return p.evaluate(([nome, ang, dove]) => {
    const T = THREE, D = dove === 'serata' ? window.__CPM_PRES142 : window.__CPM3D, S = D.scene, R = D.renderer; let o = null;
    S.traverseVisible(x => { if (!o && x.userData && x.userData.chi240 && x.userData.chi240.nome === nome) o = x; }); if (!o) return null;
    const U = o.userData.testa470; if (!U || !U.rit || !U.rit.cotta || !U.rit.cotta.cov8) return { senza: 1 };
    const N = TESTE470.S, C8 = U.rit.cotta.cov8, lab = new Uint8Array(N * N * 4);
    for (let i = 0; i < N * N; i++) { const cap = C8[i] > 127; lab[i * 4] = cap ? 255 : 0; lab[i * 4 + 1] = cap ? 0 : 255; lab[i * 4 + 2] = 0; lab[i * 4 + 3] = 255; }
    const labT = new T.DataTexture(lab, N, N, T.RGBAFormat, T.UnsignedByteType); labT.flipY = false; labT.magFilter = T.NearestFilter; labT.minFilter = T.NearestFilter; labT.generateMipmaps = false; labT.needsUpdate = true;
    /* BRACCIO ROSSO (window.__CPM_NO_G526, solo sonda: il gioco non ha piu' il difetto, vedi rapporto 526). Sulla trama cotta della testa si
       dipinge la fascia del giro 412: i texel di pelle fino a 6 texel (su 512) dai capelli prendono un chiaro di pelle grezza (235,214,196),
       con bordo frastagliato (un texel su tre resta com'era). Serve a provare che la misura VEDREBBE la fascia sulle teste nuove. */
    const mats = []; o.traverse(m => { if (m.isMesh && m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { if (mt && mt.map && mt.customProgramCacheKey && /t470/.test(mt.customProgramCacheKey())) mats.push(mt); }); });
    const mapsPrima = mats.map(mt => mt.map);
    if (window.__CPM_NO_G526 && mats.length) { const C = window.__G526ROSSO || (window.__G526ROSSO = new Map()); let tf = C.get(U);
      if (!tf) { const img = mats[0].map.image, cv = document.createElement('canvas'); cv.width = N; cv.height = N; const g = cv.getContext('2d');
        if (img && img.data && img.width) { const id = g.createImageData(img.width, img.height); for (let i = 0; i < img.width * img.height; i++) { id.data[i * 4] = img.data[i * 4]; id.data[i * 4 + 1] = img.data[i * 4 + 1]; id.data[i * 4 + 2] = img.data[i * 4 + 2]; id.data[i * 4 + 3] = 255; } const c2 = document.createElement('canvas'); c2.width = img.width; c2.height = img.height; c2.getContext('2d').putImageData(id, 0, 0); g.drawImage(c2, 0, 0, N, N); } else g.drawImage(img, 0, 0, N, N);
        const P = g.getImageData(0, 0, N, N); let m = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) m[i] = C8[i] > 127 ? 1 : 0; const cap = m.slice();
        for (let k = 0; k < 6; k++) { const m2 = m.slice(); for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (!m[i] && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) m2[i] = 1; } m = m2; }
        for (let i = 0; i < N * N; i++) if (m[i] && !cap[i] && ((i * 2654435761) >>> 0) % 3) { P.data[i * 4] = 235; P.data[i * 4 + 1] = 214; P.data[i * 4 + 2] = 196; }
        g.putImageData(P, 0, 0); tf = new T.CanvasTexture(cv); tf.flipY = mats[0].map.flipY; tf.wrapS = tf.wrapT = T.ClampToEdgeWrapping; tf.encoding = mats[0].map.encoding; tf.needsUpdate = true; C.set(U, tf); }
      mats.forEach(mt => mt.map = tf); }
    S.updateMatrixWorld(true);
    let head = null; o.traverse(b => { if (b.isBone && /^head$/i.test(b.name) && !head) head = b.getWorldPosition(new T.Vector3()); }); if (!head) { mats.forEach((mt, i) => mt.map = mapsPrima[i]); return null; }
    const root = o.parent || o, ry = root.rotation.y + ang, fw = new T.Vector3(Math.sin(ry), 0, Math.cos(ry));
    const hp = head.clone(); hp.y += 0.07;
    const gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const cam = new T.PerspectiveCamera(16, W / H, 0.8, 60); cam.position.copy(hp).addScaledVector(fw, 1.0); cam.position.y += 0.05; cam.lookAt(hp); cam.updateMatrixWorld(true);
    const mie = new Set(); o.traverse(x => mie.add(x));
    /* la sfera di ritaglio di un corpo con la pelle si calcola sulla posa di riposo: se la cerimonia sposta le ossa e non la radice, il corpo verrebbe scartato. Per lo scatto niente ritaglio */
    const fc = []; o.traverse(x => { if (x.isMesh) { fc.push([x, x.frustumCulled]); x.frustumCulled = false; } });
    const nascosti = []; S.traverseVisible(x => { if (x.isSkinnedMesh && !mie.has(x)) nascosti.push(x); });
    const rc = new T.Raycaster(); rc.camera = cam; const cand = []; S.traverseVisible(x => { if (x.isMesh && !x.isSkinnedMesh && !mie.has(x)) cand.push(x); }); const dir = hp.clone().sub(cam.position); const dist = dir.length(); dir.normalize();
    for (let k = 0; k < 6; k++) { rc.set(cam.position, dir); rc.far = dist - 0.15; let hits = []; for (const c of cand) { if (!c.visible) continue; try { hits.push(...rc.intersectObject(c, false)); } catch (e) {} } hits.sort((a, b) => a.distance - b.distance); const hit = hits.find(h => h.object.visible && !mie.has(h.object)); if (!hit) break; nascosti.push(hit.object); hit.object.visible = false; }
    S.traverseVisible(x => { if (x.isMesh && !mie.has(x) && x.material && !Array.isArray(x.material) && x.material.depthTest === false) nascosti.push(x); });
    nascosti.forEach(x => x.visible = false);
    /* le cerimonie disegnano con scissor/viewport propri o su un bersaglio: per lo scatto il disegno va a tutta tela, poi si rimette com'era */
    const rt0 = R.getRenderTarget(), sc0 = R.getScissorTest(), vp0 = new T.Vector4(); R.getViewport(vp0); const ac0 = R.autoClear; R.setRenderTarget(null); R.setScissorTest(false); R.autoClear = true; { const pr = R.getPixelRatio(); R.setViewport(0, 0, W / pr, H / pr); }
    const leggi = () => { R.render(S, cam); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const viso = leggi(); const png = R.domElement.toDataURL('image/png'); mats.forEach((mt, i) => mt.map = mapsPrima[i]);
    const bg = S.background, fog = S.fog; S.background = new T.Color(0, 0, 1); S.fog = null; const scambi = [];
    const altriVis = []; S.traverseVisible(x => { if ((x.isMesh || x.isSprite || x.isPoints || x.isLine) && !mie.has(x)) altriVis.push(x); }); altriVis.forEach(x => x.visible = false);
    o.traverse(m => { if (!m.isMesh || !m.material) return; const L = Array.isArray(m.material) ? m.material : [m.material];
      const nx = L.map(mt => { const testa = mt && mt.customProgramCacheKey && /t470/.test(mt.customProgramCacheKey()); const b = new T.MeshBasicMaterial({ color: testa ? 0xffffff : 0x000000, map: testa ? labT : null, fog: false, toneMapped: false }); b.skinning = !!m.isSkinnedMesh; b.side = mt ? mt.side : T.FrontSide; return b; });
      scambi.push([m, m.material]); m.material = Array.isArray(m.material) ? nx : nx[0]; });
    const enc = R.outputEncoding, tm = R.toneMapping; R.outputEncoding = T.LinearEncoding; R.toneMapping = T.NoToneMapping;
    const labPx = leggi();
    R.outputEncoding = enc; R.toneMapping = tm; scambi.forEach(([m, mt]) => { const L = Array.isArray(m.material) ? m.material : [m.material]; L.forEach(x => x.dispose()); m.material = mt; });
    altriVis.forEach(x => x.visible = true); S.background = bg; S.fog = fog; nascosti.forEach(x => x.visible = true); labT.dispose();
    fc.forEach(([x, v]) => x.frustumCulled = v); R.setViewport(vp0); R.setScissorTest(sc0); R.setRenderTarget(rt0); R.autoClear = ac0;
    const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    return { W, H, viso: b64(viso), lab: b64(labPx), png };
  }, [nome, ang, dove || 'partita']);
}

/* un giro di scatti su tutti i corpi con nome visibili nella scena (dove = partita|serata) */
async function giro526(p, scena, dove, tod, fotoDir) {
  /* nelle cerimonie forzate (festa, premiazione) i corpi della partita che la cerimonia non usa restano nella scena ma FUORI dall'inquadratura
     del gioco (misurato: il primo piano da 1 m e' tutto nero, nessun pixel del corpo). Si fotografa solo chi la camera del gioco vede */
  const corpi = await p.evaluate(([dove, filtra]) => { const X = dove === 'serata' ? window.__CPM_PRES142 : window.__CPM3D, S = X.scene, cam = X.camera || X.cam, o = [], visti = new Set(); S.updateMatrixWorld(true); if (cam) cam.updateMatrixWorld(true);
    S.traverseVisible(x => { const c = x.userData && x.userData.chi240; if (c && c.nome && !visti.has(c.nome)) { visti.add(c.nome); let fg = null; try { fg = aspettoFigurina225(c.nome); } catch (e) {}
      let hp = null; x.traverse(b => { if (b.isBone && /^head$/i.test(b.name) && !hp) hp = b.getWorldPosition(new THREE.Vector3()); });
      let dentro = true; if (filtra && cam && hp) { const q = hp.clone().project(cam); dentro = q.z < 1 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1; }
      o.push({ nome: c.nome, ruolo: c.ruolo, h: fg ? fg.h : null, p: fg ? fg.p : null, dentro, testa: hp ? [+hp.x.toFixed(1), +hp.y.toFixed(1), +hp.z.toFixed(1)] : null }); } }); return o; }, [dove, false]);
  const righe = [];
  for (const c of corpi.filter(x => !x.dentro)) righe.push({ scena, ...c, ang: null, giudicato: false, fuoriQuadro: true });
  for (const c of corpi.filter(x => x.dentro)) for (const a of ANG414) {
    const s = await scatta526(p, c.nome, a, dove); if (!s || s.senza) { righe.push({ scena, ...c, ang: a, giudicato: false, senzaTestaNuova: !!(s && s.senza) }); continue; }
    const m = analizza526(s); righe.push({ scena, ...c, ang: a, ...m });
    if (fotoDir) fs.writeFileSync(path.join(fotoDir, `${tod}-${scena}-${c.nome.replace(/\W+/g, '_')}${a ? (a > 0 ? '-dx' : '-sx') : ''}.png`), Buffer.from(s.png.split(',')[1], 'base64'));
  }
  return righe;
}
const attendiTeste = async (p, dove, min, tetto) => { const t0 = Date.now(); let st = await statoTeste(p, dove);
  while (!(st.n >= min && st.nuove >= st.n) && Date.now() - t0 < tetto) { await sleep(1000); st = await statoTeste(p, dove); }
  await sleep(1500); return { ...st, s: Math.round((Date.now() - t0) / 1000) }; };

/* SCENE: ingresso in campo (22 corpi) · festa e premiazione forzate dal gioco (stessi corpi, luci della cerimonia) · serata di presentazione
   (scena e renderer propri, window.__CPM_PRES142). Ogni scena dichiara quante teste nuove portava quando e' stata fotografata. */
export async function misuraTutti526(b, port, flags, tod, fotoDir, sceneChieste) {
  const SC = sceneChieste || ['ingresso', 'festa', 'premiazione', 'serata']; process.env.CPM_TOD = tod;
  const righe = [], teste = {}; let err = [], cotte = null, sPre = null;
  if (SC.some(x => x !== 'serata')) {
    const o = await apriIngresso526(b, port, flags, tod); cotte = o.cotte; sPre = o.sPre; const p = o.p; err = err.concat(o.err);
    if (!o.ok) { await o.ctx.close(); return { giudicato: false, motivo: 'ingresso non raggiunto', err }; }
    /* evento: tutte le teste nuove indossate (tetto 60 s: le teste sono gia' cotte nel prepartita) */
    teste.ingresso = await attendiTeste(p, 'partita', 22, 60000);
    if (SC.includes('ingresso')) righe.push(...await giro526(p, 'ingresso', 'partita', tod, fotoDir));
    if (SC.includes('festa') || SC.includes('premiazione')) {
      const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
      const clic = (re) => p.evaluate((s) => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
      for (let k = 0; k < 80; k++) { if (await ph() === 'playing') break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua|Salta'); await sleep(700); }
      await sleep(2500);
      for (const [sc, arg] of [['festa', { name: 'FESTA', kind: 'league', light: true }], ['premiazione', { name: 'COPPA NAZIONALE', kind: 'cup' }]]) { if (!SC.includes(sc)) continue;
        try { await p.evaluate((a) => window.__CPM_FORCE_CEREMONY(a), arg); await sleep(5000); teste[sc] = await attendiTeste(p, 'partita', 1, 15000); righe.push(...await giro526(p, sc, 'partita', tod, fotoDir)); } catch (e) { teste[sc] = { errore: String(e && e.message || e).slice(0, 160) }; } }
    }
    await o.ctx.close();
  }
  if (SC.includes('serata')) {
    const ctx = await b.newContext({ viewport: { width: 800, height: 450 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage(); p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
    try {
      await p.addInitScript(([o, f, tod]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = tod; for (const k of f) window[k] = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, flags, tod]);
      await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 120000 });
      await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
      try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
      await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200);
      try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
      await p.evaluate(() => window.__CPM_CAREER.apriPresentazione(1));
      await p.waitForFunction(() => window.__CPM_PRES142 && window.__CPM_PRES142.men && window.__CPM_PRES142.men.length >= 2 && window.__CPM_PRES142.renderer, null, { timeout: 90000 });
      /* evento: tutte le teste nuove della serata indossate (qui la cottura parte all'apertura: tetto 300 s) */
      teste.serata = await attendiTeste(p, 'serata', 2, 300000);
      righe.push(...await giro526(p, 'serata', 'serata', tod, fotoDir));
    } catch (e) { teste.serata = { errore: String(e && e.message || e).slice(0, 160) }; }
    await ctx.close();
  }
  return { giudicato: true, righe, err, teste, cotte, sPre };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ROSSO = process.argv.includes('--rosso'), TOD = process.env.CPM_TOD || 'night';
  fs.mkdirSync('out/g526', { recursive: true }); const fd = process.env.CPM_FOTO || null; if (fd) fs.mkdirSync(fd, { recursive: true });
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const flags = (process.env.CPM_FLAGS || '').split(',').filter(Boolean).concat(ROSSO ? ['__CPM_NO_G526'] : []);
  const r = await misuraTutti526(b, port, flags, TOD, fd, process.env.CPM_SCENE ? process.env.CPM_SCENE.split(',') : null);
  await b.close(); srv.close();
  if (!r.giudicato) { console.log('NON GIUDICATO:', r.motivo); process.exit(1); }
  const J = process.env.CPM_JSON || `out/g526/misura-526-${TOD}-${ROSSO ? 'rosso' : 'verde'}.json`; fs.writeFileSync(J, JSON.stringify(r, null, 1));
  const G = r.righe.filter(x => x.giudicato); const ecc = G.map(x => x.quota - x.quotaInt).sort((a, b) => a - b);
  console.log(`${ROSSO ? 'ROSSO' : 'VERDE'} · ora ${TOD} · ritratti cotti nel prepartita ${r.cotte} in ${r.sPre} s · teste per scena ${JSON.stringify(r.teste)}`);
  console.log('scena | nome | capelli | pelle | ang | L* pelle | L* confine 50/95 | chiari confine | chiari anello | eccesso | eccesso alla 414');
  G.forEach(x => console.log([x.scena, x.nome, x.h, x.p, x.ang, x.Lpelle, `${x.Lconf50}/${x.Lconf95}`, (x.quota * 100).toFixed(1) + '%', (x.quotaAn * 100).toFixed(1) + '%', (x.eccesso * 100).toFixed(1), (x.eccesso414 * 100).toFixed(1)].join(' | ')));
  for (const sc of [...new Set(r.righe.map(x => x.scena))]) { const e = G.filter(x => x.scena === sc).map(x => x.eccesso).sort((a, b) => a - b), tot = r.righe.filter(x => x.scena === sc && !x.fuoriQuadro).length, fq = r.righe.filter(x => x.scena === sc && x.fuoriQuadro).length, calvi = r.righe.filter(x => x.scena === sc && !x.giudicato && !x.fuoriQuadro && x.nCap < 200 && x.nInt >= 200).length;
    console.log(`${sc}: scatti giudicati ${e.length}/${tot} (senza capelli: ${calvi} · corpi fuori dall'inquadratura del gioco: ${fq}) · eccesso mediana ${e.length ? (e[e.length >> 1] * 100).toFixed(1) : '-'} · massimo ${e.length ? (e[e.length - 1] * 100).toFixed(1) : '-'} punti · oltre 5 punti: ${e.filter(v => v > 0.05).length}`); }
  if (r.err && r.err.length) console.log('errori di pagina', r.err);
}
