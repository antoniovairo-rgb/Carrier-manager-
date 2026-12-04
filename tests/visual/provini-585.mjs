// [giro 585, PO-759] Provini del TUNNEL fatto da noi (copia adattata di provini-584) e della posa a gambe aperte del difensore (gambe585). Funzione e tabella si leggono DA src/12
// (STERZATA570-INIZIO..FINE e TUNNEL585-INIZIO..FINE, piu' DUR577/_fermo577): stessa sorgente del gioco. Base `dribble` (conduzione, corpo lod1) contro velo578
// destro e specchiato: 12 fotogrammi (vista da davanti) e misure nello spazio del corpo (assi dal primo fotogramma), col segno del lato:
//   piede_su_cm        quota massima del piede che fa il velo sopra la sua quota in posa ferma (idle)
//   sopra_palla_cm     quota massima di quel piede mentre sta DAVANTI al corpo e a meno di 12 cm dalla linea del bacino (sopra il pallone)
//   piede_dentro_cm    quanto il piede passa oltre il bacino verso l'altro piede (la gamba che scavalca il pallone da fuori a dentro)
//   imbardata_max      rotazione massima del bacino attorno alla verticale (change-direction ~179)
//   sotto_suolo_cm     vertici deformati sotto il suolo (oltre la base dello stesso corpo in posa ferma)
// Uso: CPM_CHROME=/opt/pw-browsers/chromium node provini-585.mjs <cartella-uscita>   (CPM_ROSSO585=1: le clip nostre non si costruiscono)
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { conPrivacy542 } from './lib/privacy-542.mjs';
const QUI = path.dirname(fileURLToPath(import.meta.url)); const REPO = path.resolve(QUI, '../..');
const OUT = path.resolve(process.argv[2] || path.join(QUI, 'out', 'provini-585')); fs.mkdirSync(OUT, { recursive: true });
const SRC = fs.readFileSync(path.join(REPO, 'src/12-three-match-view.jsx'), 'utf8');
const i0 = SRC.indexOf('/* STERZATA570-INIZIO */'), i1 = SRC.indexOf('/* STERZATA570-FINE */'), j0 = SRC.indexOf('/* TUNNEL585-INIZIO */'), j1 = SRC.indexOf('/* TUNNEL585-FINE */');
const f0 = SRC.indexOf('const DUR577='), f1 = SRC.indexOf('\n', SRC.indexOf('function _fermo577('));
if (i0 < 0 || i1 < 0 || j0 < 0 || j1 < 0 || f0 < 0 || f1 < 0) { console.log('marcatori STERZATA570/TUNNEL585/_fermo577 assenti in src/12'); process.exit(2); }
const FN = SRC.slice(i0, i1) + '\n' + SRC.slice(j0, j1) + '\n' + SRC.slice(f0, SRC.indexOf('\n', f0)) + '\n' + SRC.slice(SRC.indexOf('function _fermo577('), f1) + '\nwindow._tunnel585=_tunnel585;window._gambe585=(idle,root)=>_sterzata570(_fermo577(idle),root,1,"gambe585",CHIAVI585D);';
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
    const mk = (f, l) => rosso ? null : window[f](base, m, l);
    const idle = mix.clipAction(clip('idle')); idle.play(); mix.setTime(0.1); m.updateMatrixWorld(true); const y0 = minY();
    const _pw = n => { const q = new THREE.Vector3(); osso(n).getWorldPosition(q); return q; };
    const hf0 = { r: _pw('foot_r').y, l: _pw('foot_l').y }; idle.stop();
    const voci = [['dribble', base, 1], ['dribble~sx', base, -1]];
    { const a = mk('_tunnel585', 1), b = mk('_tunnel585', -1); if (a) voci.push(['tunnel585', a, 1]); if (b) voci.push(['tunnel585~m', b, -1]); }
    voci.push(['idle-fermo', clip('idle'), 1]); if (!rosso) { const gc = window._gambe585(clip('idle'), m); if (gc) voci.push(['gambe585', gc, 1]); }
    const res = [];
    for (const [nome, cl, lato] of voci) {
      mix.stopAllAction(); const a = mix.clipAction(cl); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.reset().play(); mix.setTime(0); m.updateMatrixWorld(true);
      const pv = osso('pelvis'), hd = osso('head'), tl = osso('thigh_l'), trr = osso('thigh_r');
      const pos = o => { const q = new THREE.Vector3(); o.getWorldPosition(q); return q; };
      const U = pos(hd).sub(pos(pv)).normalize(), Rv = pos(trr).sub(pos(tl)); Rv.addScaledVector(U, -Rv.dot(U)).normalize(); const F = new THREE.Vector3().crossVectors(U, Rv).normalize();
      /* misure col segno del lato: s = lato (+1 destro). est del piede del tocco verso il proprio esterno; busto verso destra*lato;
         imbardata = angolo fra la linea delle anche al tempo 0 e al tempo t, attorno alla verticale del mondo, positiva verso sinistra*lato */
      const piede = lato > 0 ? 'foot_r' : 'foot_l', s = lato; let sotto = 0; const fot = []; const N = 12;
      const _ank = () => { const a = pos(osso('foot_l')), b = pos(osso('foot_r')); const d = b.sub(a); return Math.abs(d.dot(Rv)) * 100; }; let gapMax = 0;
      const anche = () => { const v2 = pos(trr).sub(pos(tl)); v2.y = 0; return v2.normalize(); }; const A0 = anche();
      const ser = [];
      for (let t = 0; t <= cl.duration + 1e-6; t += 1 / 30) {
        a.reset().play(); mix.setTime(Math.min(t, cl.duration - 1e-4)); m.updateMatrixWorld(true);
        const P = pos(pv); const f = pos(osso(piede)).sub(P); const sp = pos(hd).sub(P); const A = anche();
        const yaw = Math.atan2(A0.x * A.z - A0.z * A.x, A0.x * A.x + A0.z * A.z) * 180 / Math.PI; /* + = antiorario visto dall'alto */
        const fy = (pos(osso(piede)).y - hf0[lato > 0 ? 'r' : 'l']) * 100;
        { const g = _ank(); if (t >= cl.duration * 0.3 && g > gapMax) gapMax = g; }
        const _pv = pos(osso(lato > 0 ? 'ball_r' : 'ball_l')).sub(pos(osso(piede))); const _pt = Math.atan2(_pv.dot(Rv) * s, _pv.dot(F)) * 180 / Math.PI;
        ser.push({ pt: _pt, u: t / cl.duration, est: f.dot(Rv) * s * 100, av: f.dot(F) * 100, fy, bus: Math.atan2(sp.dot(Rv), sp.dot(U)) * 180 / Math.PI * s, yaw });
        const y = minY() - y0; if (-y > sotto) sotto = -y;
      }
      /* il verso «sinistra» dell'imbardata: si misura col segno che porta la rotazione U+ della tabella (bacino a sinistra) */
      const sgn = (() => { const q = new THREE.Vector3().crossVectors(A0, new THREE.Vector3(0, 1, 0)); return Math.sign(q.dot(F)) || 1; })();
      ser.forEach(x => { x.yawS = x.yaw * sgn * s; });
      const b0 = ser[0].bus; const bmin = ser.reduce((m2, x) => x.bus - b0 < m2.bus - b0 ? x : m2, ser[0]), bmax = ser.reduce((m2, x) => x.bus - b0 > m2.bus - b0 ? x : m2, ser[0]);
      const e0 = ser[0].est;
      const sopra = ser.filter(x => x.av > 0 && Math.abs(x.est) < 12);
      const mis = { piede_su_cm: +Math.max(...ser.map(x => x.fy)).toFixed(1), sopra_palla_cm: +(sopra.length ? Math.max(...sopra.map(x => x.fy)) : 0).toFixed(1), imbardata_max: +Math.max(...ser.map(x => Math.abs(x.yaw))).toFixed(1), imbardata_dentro: +Math.max(...ser.map(x => x.yawS)).toFixed(1),
        imbardata_fuori: +Math.max(...ser.map(x => -x.yawS)).toFixed(1),
        piede_dentro_cm: +(-Math.min(...ser.map(x => x.est))).toFixed(1), piede_fuori_cm: +Math.max(...ser.map(x => x.est)).toFixed(1),
        /* [584] l'ordine dell'elastico: prima FUORI (u del massimo di est), poi DENTRO (u del minimo); e la punta in fuori/dentro */
        u_fuori: +ser.reduce((m2, x) => x.est > m2.est ? x : m2, ser[0]).u.toFixed(2), u_dentro: +ser.reduce((m2, x) => x.est < m2.est ? x : m2, ser[0]).u.toFixed(2),
        piede_avanti_cm: +Math.max(...ser.map(x => x.av)).toFixed(1), u_avanti: +ser.reduce((m2, x) => x.av > m2.av ? x : m2, ser[0]).u.toFixed(2), caviglie_cm: +gapMax.toFixed(1), punta_fuori_gradi: +ser.reduce((m2, x) => x.av > m2.av ? x : m2, ser[0]).pt.toFixed(1),
        busto_finta: +(b0 - bmin.bus).toFixed(1), u_finta: +bmin.u.toFixed(2), busto_uscita: +(bmax.bus - b0).toFixed(1), u_uscita: +bmax.u.toFixed(2) };
      for (let k = 0; k < N; k++) {
        const t = Math.min(cl.duration - 1 / 60, cl.duration * k / (N - 1)); a.reset().play(); mix.setTime(t); m.updateMatrixWorld(true);
        const pp = pos(pv); cam.position.set(pp.x + F.x * 4.4 - Rv.x * 1.2, 1.4, pp.z + F.z * 4.4 - Rv.z * 1.2); cam.lookAt(pp.x, 0.6, pp.z); R.render(sc, cam);
        const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const gg = cv.getContext('2d');
        gg.drawImage(R.domElement, 0, 0); gg.fillStyle = 'rgba(0,0,0,.55)'; gg.fillRect(0, 0, cv.width, 50); gg.fillStyle = '#fff'; gg.font = '600 28px sans-serif';
        gg.fillText(`${k + 1}/${N} · ${t.toFixed(2).replace('.', ',')} s`, 16, 35); fot.push(cv);
      }
      const o2 = document.createElement('canvas'); const pw = fot[0].width, ph = fot[0].height; o2.width = pw * 4; o2.height = ph * 3 + 60; const o = o2.getContext('2d');
      o.fillStyle = '#1d2329'; o.fillRect(0, 0, o2.width, o2.height); o.fillStyle = '#fff'; o.font = '700 34px sans-serif'; o.fillText(nome + ' — vista da davanti', 18, 44);
      fot.forEach((cv, i) => o.drawImage(cv, (i % 4) * pw, 60 + Math.floor(i / 4) * ph));
      res.push({ nome, url: o2.toDataURL('image/jpeg', 0.8), durata_s: +cl.duration.toFixed(3), ...mis, sotto_suolo_cm: +(sotto * 100).toFixed(1) });
    }
    return { res, costr: window.__CPM_G570C || null };
  }, { CORPO, rosso: !!process.env.CPM_ROSSO585 });
  for (const r of ris.res) { fs.writeFileSync(path.join(out, `${r.nome.replace('~m', '-m').replace('~', '-')}.jpg`), Buffer.from(r.url.split(',')[1], 'base64')); delete r.url; }
  await br.close();
  return { ...ris, errs };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = await provini();
  for (const x of r.res) console.log('CLIP ' + JSON.stringify(x));
  console.log('COSTRUZIONE ' + JSON.stringify(r.costr), r.errs.length ? 'ERRORI ' + r.errs.join(' | ') : '');
  fs.writeFileSync(path.join(OUT, 'misure.json'), JSON.stringify(r, null, 1) + '\n');
}
