// [giro 570, PO-525] Provini della STERZATA fatta da noi sul corpo del gioco (CGTrader LOD1), con three r128 come nel gioco, in una
// pagina vuota. La funzione e la tabella delle chiavi si leggono DA src/12 (fra i marcatori STERZATA570-INIZIO/FINE): stessa sorgente
// del gioco. Per ogni clip (base `dribble`, `change-direction` che la sterzata montava prima, sterzata destra e sinistra):
// 8 fotogrammi visti da dietro + misure sul corpo nello spazio del corpo (assi dal primo fotogramma):
//   lat_max_cm   piede che tocca (destro; sinistro per lo specchio): massimo spostamento di lato del piede rispetto al bacino, verso il lato del tocco
//   busto_gradi  inclinazione massima del busto verso il lato del tocco
//   imbardata    rotazione massima del bacino verso il lato del tocco
//   sotto_suolo_cm  vertici deformati sotto il suolo (oltre la base dello stesso corpo in posa ferma)
// Uso: CPM_CHROME=/opt/pw-browsers/chromium node provini-570.mjs <cartella-uscita>
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { conPrivacy542 } from './lib/privacy-542.mjs';
const QUI = path.dirname(fileURLToPath(import.meta.url)); const REPO = path.resolve(QUI, '../..');
const OUT = path.resolve(process.argv[2] || path.join(QUI, 'out', 'provini-570')); fs.mkdirSync(OUT, { recursive: true });
const SRC = fs.readFileSync(path.join(REPO, 'src/12-three-match-view.jsx'), 'utf8');
const i0 = SRC.indexOf('/* STERZATA570-INIZIO */'), i1 = SRC.indexOf('/* STERZATA570-FINE */');
if (i0 < 0 || i1 < 0) { console.log('marcatori STERZATA570 assenti in src/12'); process.exit(2); }
const FN = SRC.slice(i0, i1) + '\nwindow._sterzata570=_sterzata570;window.CHIAVI570=CHIAVI570;';
const CORPO = path.join(REPO, 'assets/cgtrader-review-lod1-kit-adapter.glb');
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
  const ris = await page.evaluate(async ({ CORPO, rosso }) => {
    const L = new THREE.GLTFLoader(); const g = await new Promise((ok, ko) => L.load('http://cpm.local/f/' + CORPO, ok, null, ko));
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
    const base = clip('dribble');
    const st = rosso ? null : window._sterzata570(base, m, 1, 'sterzata570'), stm = rosso ? null : window._sterzata570(base, m, -1, 'sterzata570~m');
    const idle = mix.clipAction(clip('idle')); idle.play(); mix.setTime(0.1); const y0 = minY(); idle.stop();
    const voci = [['dribble', base, 1], ['change-direction', clip('change-direction'), 1]]; if (st) voci.push(['sterzata570', st, 1]); if (stm) voci.push(['sterzata570~m', stm, -1]);
    const res = [];
    for (const [nome, cl, lato] of voci) {
      mix.stopAllAction(); const a = mix.clipAction(cl); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.reset().play(); mix.setTime(0); m.updateMatrixWorld(true);
      const pv = osso('pelvis'), hd = osso('head'), tl = osso('thigh_l'), trr = osso('thigh_r');
      const pos = o => { const q = new THREE.Vector3(); o.getWorldPosition(q); return q; };
      const U = pos(hd).sub(pos(pv)).normalize(), Rv = pos(trr).sub(pos(tl)); Rv.addScaledVector(U, -Rv.dot(U)).normalize(); const F = new THREE.Vector3().crossVectors(U, Rv).normalize();
      const piede = osso(lato > 0 ? 'foot_r' : 'foot_l'), punta = osso(lato > 0 ? 'ball_r' : 'ball_l');
      let r0 = null, lat = -1e9, rin = -1e9, bus = -1e9, imb = -1e9, sotto = 0; const lat0 = []; const fot = [];
      const N = 8;
      for (let t = 0, k = 0; t <= cl.duration + 1e-6; t += 1 / 30, k++) {
        a.reset().play(); mix.setTime(Math.min(t, cl.duration - 1e-4)); m.updateMatrixWorld(true);
        const P = pos(pv), Fp = pos(piede).sub(P), Pt = pos(punta).sub(pos(piede));
        const l = Fp.dot(Rv) * lato; lat0.push(l); if (l > lat) lat = l;
        const pf = Pt.clone().addScaledVector(U, -Pt.dot(U)); if (pf.length() > 1e-3) { pf.normalize(); let r = Math.atan2(-pf.dot(Rv) * lato, pf.dot(F)) * 180 / Math.PI; if (r0 == null) r0 = r; r = ((r - r0 + 540) % 360) - 180; if (r > rin) rin = r; }
        const sp = pos(hd).sub(P); const b = Math.atan2(sp.dot(Rv) * lato, sp.dot(U)) * 180 / Math.PI; if (b > bus) bus = b;
        const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(pv.getWorldQuaternion(new THREE.Quaternion()));
        const y = minY() - y0; if (-y > sotto) sotto = -y;
        void fwd;
      }
      // imbardata del bacino: direzione «avanti» delle anche (perpendicolare alla retta fra le cosce) contro F
      for (let t = 0; t <= cl.duration + 1e-6; t += 1 / 30) { a.reset().play(); mix.setTime(Math.min(t, cl.duration - 1e-4)); m.updateMatrixWorld(true);
        const hr = pos(trr).sub(pos(tl)); hr.addScaledVector(U, -hr.dot(U)).normalize(); const yaw = Math.atan2(-hr.dot(F), hr.dot(Rv)) * 180 / Math.PI * lato; if (yaw > imb) imb = yaw; }
      for (let k = 0; k < N; k++) {
        const t = Math.min(cl.duration - 1 / 60, cl.duration * k / (N - 1)); a.reset().play(); mix.setTime(t); m.updateMatrixWorld(true);
        const pp = pos(pv); cam.position.set(pp.x - F.x * 4.4 + U.x * 0.9, 1.5, pp.z - F.z * 4.4); cam.lookAt(pp.x, 0.6, pp.z); R.render(sc, cam);
        const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const gg = cv.getContext('2d');
        gg.drawImage(R.domElement, 0, 0); gg.fillStyle = 'rgba(0,0,0,.55)'; gg.fillRect(0, 0, cv.width, 50); gg.fillStyle = '#fff'; gg.font = '600 28px sans-serif';
        gg.fillText(`${k + 1}/${N} · ${t.toFixed(2).replace('.', ',')} s`, 16, 35); fot.push(cv);
      }
      const o2 = document.createElement('canvas'); const pw = fot[0].width, ph = fot[0].height; o2.width = pw * 4; o2.height = ph * 2 + 60; const o = o2.getContext('2d');
      o.fillStyle = '#1d2329'; o.fillRect(0, 0, o2.width, o2.height); o.fillStyle = '#fff'; o.font = '700 34px sans-serif'; o.fillText(nome + ' — vista da dietro', 18, 44);
      fot.forEach((cv, i) => o.drawImage(cv, (i % 4) * pw, 60 + Math.floor(i / 4) * ph));
      res.push({ nome, url: o2.toDataURL('image/jpeg', 0.8), durata_s: +cl.duration.toFixed(3), lat_max_cm: +(lat * 100).toFixed(1), lat_escursione_cm: +((lat - Math.min(...lat0)) * 100).toFixed(1),
        busto_gradi: +bus.toFixed(1), imbardata_gradi: +imb.toFixed(1), sotto_suolo_cm: +(sotto * 100).toFixed(1) });
    }
    return { res, costr: window.__CPM_G570C || null };
  }, { CORPO, rosso: !!process.env.CPM_ROSSO570 });
  for (const r of ris.res) { fs.writeFileSync(path.join(out, `${r.nome.replace('~', '-m')}.jpg`), Buffer.from(r.url.split(',')[1], 'base64')); delete r.url; }
  await br.close();
  return { ...ris, errs };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = await provini();
  for (const x of r.res) console.log('CLIP ' + JSON.stringify(x));
  console.log('COSTRUZIONE ' + JSON.stringify(r.costr), r.errs.length ? 'ERRORI ' + r.errs.join(' | ') : '');
  fs.writeFileSync(path.join(OUT, 'misure.json'), JSON.stringify(r, null, 1) + '\n');
}
