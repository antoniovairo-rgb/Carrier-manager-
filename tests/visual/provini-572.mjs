// [giro 572, PO-505] Provini del DOPPIO PASSO fatto da noi (copia adattata di provini-570, giro 570 PO-525: provini della STERZATA fatta da noi sul corpo del gioco (CGTrader LOD1), con three r128 come nel gioco, in una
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
const OUT = path.resolve(process.argv[2] || path.join(QUI, 'out', 'provini-572')); fs.mkdirSync(OUT, { recursive: true });
const SRC = fs.readFileSync(path.join(REPO, 'src/12-three-match-view.jsx'), 'utf8');
const i0 = SRC.indexOf('/* STERZATA570-INIZIO */'), i1 = SRC.indexOf('/* DOPPIOPASSO572-FINE */');
if (i0 < 0 || i1 < 0) { console.log('marcatori STERZATA570/DOPPIOPASSO572 assenti in src/12'); process.exit(2); }
const FN = SRC.slice(i0, i1) + '\nwindow._doppio572=_doppio572;';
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
    const st = rosso ? null : window._doppio572(base, m, 1), stm = rosso ? null : window._doppio572(base, m, -1);
    const idle = mix.clipAction(clip('idle')); idle.play(); mix.setTime(0.1); m.updateMatrixWorld(true); const y0 = minY();
    const _pw = n => { const q = new THREE.Vector3(); osso(n).getWorldPosition(q); return q; };
    const hf0 = { r: _pw('foot_r').y, l: _pw('foot_l').y }; idle.stop();
    const voci = [['dribble', base, 1], ['change-direction', clip('change-direction'), 1]]; if (st) voci.push(['doppio572', st, 1]); if (stm) voci.push(['doppio572~m', stm, -1]);
    const res = [];
    for (const [nome, cl, lato] of voci) {
      mix.stopAllAction(); const a = mix.clipAction(cl); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.reset().play(); mix.setTime(0); m.updateMatrixWorld(true);
      const pv = osso('pelvis'), hd = osso('head'), tl = osso('thigh_l'), trr = osso('thigh_r');
      const pos = o => { const q = new THREE.Vector3(); o.getWorldPosition(q); return q; };
      const U = pos(hd).sub(pos(pv)).normalize(), Rv = pos(trr).sub(pos(tl)); Rv.addScaledVector(U, -Rv.dot(U)).normalize(); const F = new THREE.Vector3().crossVectors(U, Rv).normalize();
      /* per ogni piede, nell'ordine del gesto (lato +1: prima il destro), la serie nel tempo di: lato verso il proprio esterno (cm, rispetto al
         bacino), avanti (cm), quota sopra la quota del piede fermo (cm). Un «giro sopra il pallone» = il piede passa DENTRO (verso l'altro piede,
         oltre la linea del bacino) e poi FUORI, alzato, nella propria meta' del gesto. */
      const PIEDI = lato > 0 ? [['foot_r', 1, 'r'], ['foot_l', -1, 'l']] : [['foot_l', -1, 'l'], ['foot_r', 1, 'r']];
      const serie = PIEDI.map(() => []); let bus = [], sotto = 0; const fot = []; const N = 12;
      for (let t = 0; t <= cl.duration + 1e-6; t += 1 / 30) {
        a.reset().play(); mix.setTime(Math.min(t, cl.duration - 1e-4)); m.updateMatrixWorld(true);
        const P = pos(pv);
        PIEDI.forEach(([n, s, k], i) => { const f = pos(osso(n)); const d = f.clone().sub(P); serie[i].push({ t, est: d.dot(Rv) * s * 100, av: d.dot(F) * 100, su: (f.y - hf0[k]) * 100 }); });
        const sp = pos(hd).sub(P); bus.push(Math.atan2(sp.dot(Rv), sp.dot(U)) * 180 / Math.PI);
        const y = minY() - y0; if (-y > sotto) sotto = -y;
      }
      const D = cl.duration, meta = [[0, 0.5], [0.5, 1]];
      const giri = PIEDI.map(([n], i) => { const [u0, u1] = meta[i]; const ss = serie[i].filter(x => x.t >= u0 * D && x.t <= u1 * D);
        let dentro = 1e9, iD = -1; ss.forEach((x, j) => { if (x.est < dentro) { dentro = x.est; iD = j; } });
        const dopo = ss.slice(iD); const fuori = Math.max(...dopo.map(x => x.est)); const su = Math.max(...ss.map(x => x.su));
        return { piede: n, dentro_cm: +(-dentro).toFixed(1), fuori_cm: +fuori.toFixed(1), escursione_cm: +(fuori - dentro).toFixed(1), alzato_cm: +su.toFixed(1) }; });
      const b0 = bus[0]; const busD = Math.max(...bus.map(x => x - b0)), busS = Math.max(...bus.map(x => b0 - x));
      for (let k = 0; k < N; k++) {
        const t = Math.min(cl.duration - 1 / 60, cl.duration * k / (N - 1)); a.reset().play(); mix.setTime(t); m.updateMatrixWorld(true);
        const pp = pos(pv); cam.position.set(pp.x + F.x * 4.4 - Rv.x * 1.2, 1.4, pp.z + F.z * 4.4 - Rv.z * 1.2); cam.lookAt(pp.x, 0.6, pp.z); R.render(sc, cam);
        const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const gg = cv.getContext('2d');
        gg.drawImage(R.domElement, 0, 0); gg.fillStyle = 'rgba(0,0,0,.55)'; gg.fillRect(0, 0, cv.width, 50); gg.fillStyle = '#fff'; gg.font = '600 28px sans-serif';
        gg.fillText(`${k + 1}/${N} · ${t.toFixed(2).replace('.', ',')} s`, 16, 35); fot.push(cv);
      }
      const o2 = document.createElement('canvas'); const pw = fot[0].width, ph = fot[0].height; o2.width = pw * 4; o2.height = ph * 3 + 60; const o = o2.getContext('2d');
      o.fillStyle = '#1d2329'; o.fillRect(0, 0, o2.width, o2.height); o.fillStyle = '#fff'; o.font = '700 34px sans-serif'; o.fillText(nome + ' — vista da davanti (lato del difensore)', 18, 44);
      fot.forEach((cv, i) => o.drawImage(cv, (i % 4) * pw, 60 + Math.floor(i / 4) * ph));
      res.push({ nome, url: o2.toDataURL('image/jpeg', 0.8), durata_s: +cl.duration.toFixed(3), giri, busto_destra_gradi: +busD.toFixed(1), busto_sinistra_gradi: +busS.toFixed(1), sotto_suolo_cm: +(sotto * 100).toFixed(1) });
    }
    return { res, costr: window.__CPM_G570C || null };
  }, { CORPO, rosso: !!process.env.CPM_ROSSO572 });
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
