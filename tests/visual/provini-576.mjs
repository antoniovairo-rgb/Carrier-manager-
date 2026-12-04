// [giro 576, PO-756] Provini di PASSAGGIO CORTO, LANCIO, CROSS e TACCO fatti da noi (stesso impianto di provini-575, giro 575).
// Funzioni e tabelle si leggono DA src/12 (da _specchiaClip23 a PASSAGGI576-FINE, piu' _tiro34Prep): stessa sorgente del gioco.
// Basi: `pass` (sinistro) e `pass~m` (destro, specchio come nel gioco) dal corpo lod1; il tiro in corsa `mx-strike-foward-jog`
// (destro) e il suo specchio da cgtrader-clip-mixamo.glb, preparati con _tiro34Prep come nel gioco.
// Per ogni clip, 12 fotogrammi (vista di 3/4 dal lato del piede che calcia) e misure nello spazio del corpo (assi dal primo
// fotogramma), col segno del piede che calcia (s = +1 destro, -1 sinistro), al CONTATTO della base (uc):
//   apertura_piede   gradi di cui la punta del piede che calcia e' girata in FUORI rispetto all'avanti del corpo (piatto)
//   carica_cm        quanto il piede che calcia va DIETRO il bacino prima del contatto (caricamento)
//   busto_indietro   inclinazione del busto all'indietro al contatto (gradi; + = indietro)
//   busto_lontano    inclinazione laterale del busto LONTANO dal piede che calcia al contatto (gradi)
//   braccio_largo_cm distanza laterale della mano opposta dal bacino al contatto
//   piede_avanti_cm  posizione del piede che calcia lungo l'avanti al contatto (negativa = dietro il corpo: tacco)
//   incrocio_cm      quanto il piede che calcia passa oltre il bacino verso l'altro lato dopo il contatto (accompagnamento)
//   piede_su_cm      quota massima del piede che calcia rispetto al bacino DOPO il contatto (la gamba che sale nel lancio)
//   appoggio_su_cm   quanto sale il piede d'appoggio rispetto al primo fotogramma, fino al contatto (il bacino delle basi e' inchiodato: piegare il
//                    ginocchio d'appoggio alza il piede, giro 366)
//   sotto_suolo_cm   vertici deformati sotto il suolo (oltre la base dello stesso corpo in posa ferma)
// Uso: CPM_CHROME=/opt/pw-browsers/chromium node provini-576.mjs <cartella-uscita>   (CPM_ROSSO576=1: le clip nostre non si costruiscono)
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { conPrivacy542 } from './lib/privacy-542.mjs';
const QUI = path.dirname(fileURLToPath(import.meta.url)); const REPO = path.resolve(QUI, '../..');
const OUT = path.resolve(process.argv[2] || path.join(QUI, 'out', 'provini-576')); fs.mkdirSync(OUT, { recursive: true });
const SRC = fs.readFileSync(path.join(REPO, 'src/12-three-match-view.jsx'), 'utf8');
const i0 = SRC.indexOf('function _specchiaClip23('), i1 = SRC.indexOf('/* PASSAGGI576-FINE */');
const j0 = SRC.indexOf('function _tiro34Prep('), j1 = SRC.indexOf('function _tiro34D(');
if (i0 < 0 || i1 < 0 || j0 < 0 || j1 < 0) { console.log('marcatori _specchiaClip23/PASSAGGI576/_tiro34Prep assenti in src/12'); process.exit(2); }
const FN = SRC.slice(i0, i1) + '\n' + SRC.slice(j0, j1) + '\nwindow._passo576=_passo576;window._specchiaClip23=_specchiaClip23;window._tiro34Prep=_tiro34Prep;window.PASSI576=PASSI576;window.UC576=UC576;';
const CORPO = path.join(REPO, 'assets/cgtrader-review-lod1-kit-adapter.glb'), MIXAMO = path.join(REPO, 'assets/cgtrader-clip-mixamo.glb');
export async function provini(out = OUT) {
  fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(conPrivacy542({ executablePath: process.env.CPM_CHROME || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }));
  const page = await br.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route('http://cpm.local/**', r => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname);
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0;background:#8a8f96"></body>' });
    r.fulfill({ body: fs.readFileSync(p.slice(3)), contentType: 'application/octet-stream' });
  });
  await page.goto('http://cpm.local/');
  await page.addScriptTag({ path: path.join(QUI, 'node_modules/three/build/three.min.js') });
  await page.addScriptTag({ path: path.join(QUI, 'node_modules/three/examples/js/loaders/GLTFLoader.js') });
  await page.addScriptTag({ content: FN });
  const ris = await page.evaluate(async ({ CORPO, MIXAMO, rosso, solo }) => {
    const L = new THREE.GLTFLoader(); const ld = f => new Promise((ok, ko) => L.load('http://cpm.local/f/' + f, ok, null, ko));
    const g = await ld(CORPO), gm = await ld(MIXAMO);
    const m = g.scene; const W = 320, H = 400;
    const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H); R.setPixelRatio(2); R.outputEncoding = THREE.sRGBEncoding;
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x8a8f96);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x555555, 0.9)); const dl = new THREE.DirectionalLight(0xffffff, 0.8); dl.position.set(2, 4, 3); sc.add(dl);
    const suolo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshLambertMaterial({ color: 0x6f9a62 })); suolo.rotation.x = -Math.PI / 2; sc.add(suolo);
    const griglia = new THREE.GridHelper(30, 30, 0x4d6e44, 0x5f8655); griglia.position.y = 0.002; sc.add(griglia);
    sc.add(m); const cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 80); const mix = new THREE.AnimationMixer(m);
    const osso = n => { let o; m.traverse(x => { if (x.isBone && x.name === n && !o) o = x; }); return o; };
    const pelli = []; m.traverse(o => { if (o.isSkinnedMesh) { pelli.push(o); o.frustumCulled = false; } });
    const v = new THREE.Vector3();
    const minY = () => { let y = 1e9; m.updateMatrixWorld(true); for (const s of pelli) { const pos = s.geometry.attributes.position; s.skeleton.update();
      for (let i = 0; i < pos.count; i += 7) { v.fromBufferAttribute(pos, i); s.boneTransform(i, v); v.applyMatrix4(s.matrixWorld); if (v.y < y) y = v.y; } } return y; };
    const clip = n => g.animations.find(c => c.name === n);
    const pass = clip('pass'), passM = window._specchiaClip23(pass, m, 'pass~m');
    window._tiro34Prep(gm.animations); const strike = gm.animations.find(c => c.name === 'mx-strike-foward-jog');
    const strikeM = window._specchiaClip23(strike, m, 'mx-strike-foward-jog~m'); if (strikeM) strikeM._root34 = strike._root34;
    const idle = mix.clipAction(clip('idle')); idle.play(); mix.setTime(0.1); m.updateMatrixWorld(true); const y0 = minY(); idle.stop();
    /* [nome, clip, piede che calcia (+1 destro), contatto u] */
    const voci = [['pass', pass, -1, UC576.pass], ['pass~m', passM, 1, UC576.pass], ['mx-strike-foward-jog', strike, 1, UC576.strike]];
    if (!rosso) for (const k in PASSI576) { const [n, K] = PASSI576[k];
      voci.push([n + '~m', window._passo576(passM, m, 1, n + '~m', K, UC576.pass), 1, UC576.pass], [n, window._passo576(pass, m, -1, n, K, UC576.pass), -1, UC576.pass]);
      if (k === 'cross' || k === 'longPass') voci.push([n + '-corsa', window._passo576(strike, m, 1, n + '-corsa', K, UC576.strike), 1, UC576.strike], [n + '-corsa~m', window._passo576(strikeM, m, -1, n + '-corsa~m', K, UC576.strike), -1, UC576.strike]); }
    const res = [];
    for (const [nome, cl, s, uc] of voci) {
      if (!cl) { res.push({ nome, mancante: true }); continue; }
      if (solo && !new RegExp(solo).test(nome)) continue;
      mix.stopAllAction(); const a = mix.clipAction(cl); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.reset().play(); mix.setTime(0); m.updateMatrixWorld(true);
      const pv = osso('pelvis'), hd = osso('head'), tl = osso('thigh_l'), trr = osso('thigh_r');
      const pos = o => { const q = new THREE.Vector3(); o.getWorldPosition(q); return q; };
      const U = pos(hd).sub(pos(pv)).normalize(), Rv = pos(trr).sub(pos(tl)); Rv.addScaledVector(U, -Rv.dot(U)).normalize(); const F = new THREE.Vector3().crossVectors(U, Rv).normalize();
      const pi = s > 0 ? 'r' : 'l', po = s > 0 ? 'l' : 'r';
      const at = t => { a.reset().play(); mix.setTime(Math.min(t, cl.duration - 1e-4)); m.updateMatrixWorld(true); };
      const tc = uc * cl.duration; let sotto = 0, carica = 0, incrocio = -1e9, appoggio = 0, piedeSu = -1e9; const ser = []; at(0); const ya0 = pos(osso('foot_' + po)).y;
      for (let t = 0; t <= cl.duration + 1e-6; t += 1 / 60) { at(t); const P = pos(pv); const f = pos(osso('foot_' + pi)).sub(P);
        if (t <= tc) { carica = Math.max(carica, -f.dot(F) * 100); appoggio = Math.max(appoggio, pos(osso('foot_' + po)).y - ya0); } else { incrocio = Math.max(incrocio, -f.dot(Rv) * s * 100); piedeSu = Math.max(piedeSu, f.y * 100); }
        const y = minY() - y0; if (-y > sotto) sotto = -y; ser.push(t); }
      at(tc); const P = pos(pv); const f = pos(osso('foot_' + pi)), toe = pos(osso('ball_' + pi)).sub(f); const sp = pos(hd).sub(P);
      const td = new THREE.Vector2(toe.dot(F), toe.dot(Rv) * s);
      const mano = pos(osso('hand_' + po)).sub(P);
      const mis = { durata_s: +cl.duration.toFixed(3), uc,
        apertura_piede: +(Math.atan2(td.y, td.x) * 180 / Math.PI).toFixed(1), carica_cm: +carica.toFixed(1),
        busto_indietro: +(Math.atan2(-sp.dot(F), sp.dot(U)) * 180 / Math.PI).toFixed(1), busto_lontano: +(Math.atan2(-sp.dot(Rv) * s, sp.dot(U)) * 180 / Math.PI).toFixed(1),
        braccio_largo_cm: +(-mano.dot(Rv) * s * 100).toFixed(1), piede_avanti_cm: +(f.clone().sub(P).dot(F) * 100).toFixed(1),
        incrocio_cm: +(incrocio > -1e8 ? incrocio : 0).toFixed(1), sotto_suolo_cm: +(sotto * 100).toFixed(1), appoggio_su_cm: +(appoggio * 100).toFixed(1), piede_su_cm: +(piedeSu > -1e8 ? piedeSu : 0).toFixed(1) };
      const fot = []; const N = 12;
      for (let k = 0; k < N; k++) {
        const t = Math.min(cl.duration - 1 / 60, cl.duration * k / (N - 1)); at(t);
        const pp = pos(pv); cam.position.set(pp.x + F.x * 3.2 + Rv.x * 3.0 * s, 1.3, pp.z + F.z * 3.2 + Rv.z * 3.0 * s); cam.lookAt(pp.x, 0.6, pp.z); R.render(sc, cam);
        const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const gg = cv.getContext('2d');
        gg.drawImage(R.domElement, 0, 0); gg.fillStyle = Math.abs(t - tc) < cl.duration / (N - 1) / 2 ? 'rgba(160,40,20,.75)' : 'rgba(0,0,0,.55)'; gg.fillRect(0, 0, cv.width, 50); gg.fillStyle = '#fff'; gg.font = '600 28px sans-serif';
        gg.fillText(`${k + 1}/${N} · ${t.toFixed(2).replace('.', ',')} s${Math.abs(t - tc) < cl.duration / (N - 1) / 2 ? ' · contatto' : ''}`, 16, 35); fot.push(cv);
      }
      const o2 = document.createElement('canvas'); const pw = fot[0].width, ph = fot[0].height; o2.width = pw * 4; o2.height = ph * 3 + 60; const o = o2.getContext('2d');
      o.fillStyle = '#1d2329'; o.fillRect(0, 0, o2.width, o2.height); o.fillStyle = '#fff'; o.font = '700 34px sans-serif'; o.fillText(nome + ' — vista di 3/4 dal lato del piede che calcia', 18, 44);
      fot.forEach((cv, i) => o.drawImage(cv, (i % 4) * pw, 60 + Math.floor(i / 4) * ph));
      res.push({ nome, url: o2.toDataURL('image/jpeg', 0.8), ...mis });
    }
    return { res, costr: window.__CPM_G570C || null };
  }, { CORPO, MIXAMO, rosso: !!process.env.CPM_ROSSO576, solo: process.env.CPM_SOLO576 || null });
  for (const r of ris.res) { if (r.url) fs.writeFileSync(path.join(out, `${r.nome.replace('~m', '-m')}.jpg`), Buffer.from(r.url.split(',')[1], 'base64')); delete r.url; }
  await br.close();
  return { ...ris, errs };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = await provini();
  for (const x of r.res) console.log('CLIP ' + JSON.stringify(x));
  console.log(r.errs.length ? 'ERRORI ' + r.errs.join(' | ') : 'nessun errore');
  fs.writeFileSync(path.join(OUT, 'misure.json'), JSON.stringify(r, null, 1) + '\n');
}
