// [giro 582, PO-758] Provini degli INTERVENTI DIFENSIVI fatti da noi. Funzioni e tabelle si leggono DA src/12 (STERZATA570-INIZIO..FINE
// e DIFESA582-INIZIO..FINE): stessa sorgente del gioco. Corpo lod1 del gioco, clip `idle`/`jog`/`tackle`/`kick` del corpo.
// Per ogni clip (le quattro nostre destre e specchiate + le due di prima: `tackle` = contrasto in piedi e `kick` = allungo), nello spazio
// del corpo (assi dal primo fotogramma, segno del lato), misure in cm:
//   avanti_cm      quanto il piede che interviene va DAVANTI al bacino (massimo)
//   traverso_cm    quanto quel piede passa oltre il bacino verso l'altro lato (massimo; il piatto che chiude)
//   punta_fuori    gradi della punta di quel piede verso l'esterno, al massimo dell'avanti
//   piede_su_cm    quota di quel piede sopra la sua quota in posa ferma, quando e' al massimo dell'avanti (raso terra = basso)
//   appoggio_cm    quota piu' alta del piede d'appoggio nel tratto centrale (0,3-0,7) sopra la sua quota in posa ferma
//   bacino_giu_cm  quanto scende il bacino (massimo) · busto_avanti  gradi di inclinazione del busto in avanti (massimo, spine_03-pelvis)
//   braccia_cm     distanza fra le due mani (massimo) · mano_su_cm  la mano piu' alta sopra la testa (massimo)
//   sotto_suolo_cm vertici deformati sotto la base della posa ferma
// Uso: CPM_CHROME=/opt/pw-browsers/chromium node provini-582.mjs <cartella-uscita>   (CPM_ROSSO582=1: le clip nostre non si costruiscono)
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { conPrivacy542 } from './lib/privacy-542.mjs';
const QUI = path.dirname(fileURLToPath(import.meta.url)); const REPO = path.resolve(QUI, '../..');
const OUT = path.resolve(process.argv[2] || path.join(QUI, 'out', 'provini-582')); fs.mkdirSync(OUT, { recursive: true });
const SRC = fs.readFileSync(path.join(REPO, 'src/12-three-match-view.jsx'), 'utf8');
const i0 = SRC.indexOf('/* STERZATA570-INIZIO */'), i1 = SRC.indexOf('/* STERZATA570-FINE */'), j0 = SRC.indexOf('/* DIFESA582-INIZIO */'), j1 = SRC.indexOf('/* DIFESA582-FINE */');
if (i0 < 0 || i1 < 0 || j0 < 0 || j1 < 0) { console.log('marcatori STERZATA570/DIFESA582 assenti in src/12'); process.exit(2); }
const FN = SRC.slice(i0, i1) + '\n' + SRC.slice(j0, j1) + '\nwindow._difesa582=_difesa582;';
const CORPO = path.join(REPO, 'assets/cgtrader-review-lod1-kit-adapter.glb');
export async function provini(out = OUT, { foto = true } = {}) {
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
  const ris = await page.evaluate(async ({ CORPO, rosso, foto }) => {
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
    const pos = o => { const q = new THREE.Vector3(); o.getWorldPosition(q); return q; };
    const idle = mix.clipAction(clip('idle')); idle.play(); mix.setTime(0); m.updateMatrixWorld(true); const y0 = minY();
    const hf0 = { r: pos(osso('foot_r')).y, l: pos(osso('foot_l')).y }; const pel0 = pos(osso('pelvis')).y; idle.stop();
    const C = rosso ? {} : window._difesa582(clip('idle'), clip('jog'), m);
    const voci = [['tackle (prima: contrasto)', clip('tackle'), 1, 'contrasto'], ['kick (prima: allungo)', clip('kick'), -1, 'allungo'], ['jog (prima: pressing e chiamata)', clip('jog'), 1, 'pressing']];
    for (const k of ['contrasto', 'allungo', 'pressing', 'chiamata']) if (C[k]) { if (C[k].R) voci.push([k + '582', C[k].R, 1, k]); if (C[k].L) voci.push([k + '582~m', C[k].L, -1, k]); }
    const res = [];
    for (const [nome, cl, lato, tipo] of voci) {
      mix.stopAllAction(); const a = mix.clipAction(cl); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.reset().play(); mix.setTime(0); m.updateMatrixWorld(true);
      const pv = osso('pelvis'), hd = osso('head'), tl = osso('thigh_l'), trr = osso('thigh_r');
      const U = pos(hd).sub(pos(pv)).normalize(), Rv = pos(trr).sub(pos(tl)); Rv.addScaledVector(U, -Rv.dot(U)).normalize(); const F = new THREE.Vector3().crossVectors(U, Rv).normalize();
      const piede = lato > 0 ? 'foot_r' : 'foot_l', app = lato > 0 ? 'foot_l' : 'foot_r', s = lato; let sotto = 0;
      const ser = [];
      for (let t = 0; t <= cl.duration + 1e-6; t += 1 / 30) {
        a.reset().play(); mix.setTime(Math.min(t, cl.duration - 1e-4)); m.updateMatrixWorld(true);
        const P = pos(pv); const f = pos(osso(piede)).sub(P); const fb = pos(osso(lato > 0 ? 'ball_r' : 'ball_l')).sub(pos(osso(piede)));
        const sp = pos(osso('spine_03')).sub(P); const hl = pos(osso('hand_l')), hr = pos(osso('hand_r'));
        ser.push({ u: t / cl.duration, av: f.dot(F) * 100, tr: -f.dot(Rv) * s * 100, fy: (pos(osso(piede)).y - hf0[lato > 0 ? 'r' : 'l']) * 100, ay: (pos(osso(app)).y - hf0[lato > 0 ? 'l' : 'r']) * 100,
          punta: Math.atan2(fb.dot(Rv) * s, fb.dot(F)) * 180 / Math.PI, giu: (pel0 - P.y) * 100, busto: Math.atan2(sp.dot(F), sp.dot(U)) * 180 / Math.PI,
          mani: hl.distanceTo(hr) * 100, manoSu: (Math.max(hl.y, hr.y) - pos(hd).y) * 100 });
        const y = minY() - y0; if (-y > sotto) sotto = -y;
      }
      const pk = ser.reduce((m2, x) => x.av > m2.av ? x : m2, ser[0]); const mid = ser.filter(x => x.u >= 0.3 && x.u <= 0.7);
      const b0 = ser[0].busto;
      const mis = { tipo, avanti_cm: +pk.av.toFixed(1), u_avanti: +pk.u.toFixed(2), traverso_cm: +Math.max(...ser.map(x => x.tr)).toFixed(1), punta_fuori: +pk.punta.toFixed(1), piede_su_cm: +pk.fy.toFixed(1),
        appoggio_cm: +Math.max(...mid.map(x => x.ay)).toFixed(1), bacino_giu_cm: +Math.max(...ser.map(x => x.giu)).toFixed(1), busto_avanti: +Math.max(...ser.map(x => x.busto - b0)).toFixed(1),
        busto_medio: +(mid.reduce((q, x) => q + x.busto, 0) / mid.length).toFixed(1),
        braccia_cm: +Math.max(...ser.map(x => x.mani)).toFixed(1), braccia_medie_cm: +(mid.reduce((q, x) => q + x.mani, 0) / mid.length).toFixed(1), mano_su_cm: +Math.max(...ser.map(x => x.manoSu)).toFixed(1),
        piedi_min_medio_cm: +(mid.reduce((q, x) => q + Math.min(x.fy, x.ay), 0) / mid.length).toFixed(1) };
      let url = null;
      if (foto) { const fot = []; const N = 8;
        for (let k = 0; k < N; k++) {
          const t = Math.min(cl.duration - 1 / 60, cl.duration * k / (N - 1)); a.reset().play(); mix.setTime(t); m.updateMatrixWorld(true);
          const pp = pos(pv); cam.position.set(pp.x + F.x * 1.6 + Rv.x * 4.0 * s, 0.9, pp.z + F.z * 1.6 + Rv.z * 4.0 * s); cam.lookAt(pp.x + F.x * 0.4, 0.6, pp.z + F.z * 0.4); R.render(sc, cam);
          const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const gg = cv.getContext('2d');
          gg.drawImage(R.domElement, 0, 0); gg.fillStyle = 'rgba(0,0,0,.55)'; gg.fillRect(0, 0, cv.width, 50); gg.fillStyle = '#fff'; gg.font = '600 28px sans-serif';
          gg.fillText(`${k + 1}/${N} · ${t.toFixed(2).replace('.', ',')} s`, 16, 35); fot.push(cv);
        }
        const o2 = document.createElement('canvas'); const pw = fot[0].width, ph = fot[0].height; o2.width = pw * 4; o2.height = ph * 2 + 60; const o = o2.getContext('2d');
        o.fillStyle = '#1d2329'; o.fillRect(0, 0, o2.width, o2.height); o.fillStyle = '#fff'; o.font = '700 34px sans-serif'; o.fillText(nome + ' — vista di lato, dal lato del piede', 18, 44);
        fot.forEach((cv, i) => o.drawImage(cv, (i % 4) * pw, 60 + Math.floor(i / 4) * ph)); url = o2.toDataURL('image/jpeg', 0.8); }
      res.push({ nome, url, durata_s: +cl.duration.toFixed(3), ...mis, sotto_suolo_cm: +(sotto * 100).toFixed(1) });
    }
    return { res, costr: window.__CPM_G582C || null };
  }, { CORPO, rosso: !!process.env.CPM_ROSSO582, foto });
  for (const r of ris.res) { if (r.url) fs.writeFileSync(path.join(out, `${r.nome.split(' ')[0].replace('~m', '-m')}.jpg`), Buffer.from(r.url.split(',')[1], 'base64')); delete r.url; }
  await br.close();
  return { ...ris, errs };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = await provini();
  for (const x of r.res) console.log('CLIP ' + JSON.stringify(x));
  console.log('COSTRUZIONE ' + JSON.stringify(r.costr), r.errs.length ? 'ERRORI ' + r.errs.join(' | ') : '');
  fs.writeFileSync(path.join(OUT, 'misure.json'), JSON.stringify(r, null, 1) + '\n');
}
