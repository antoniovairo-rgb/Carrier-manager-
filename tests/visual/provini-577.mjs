// [giro 577, PO-757] Provini delle ESULTANZE fatte da noi (stesso impianto di provini-576).
// Funzioni e tabelle si leggono DA src/12 (da _sterzata570 a ESULTANZE577-FINE): stessa sorgente del gioco.
// Base: `idle` del corpo lod1 (la posa ferma del gioco). «Prima»: mx-victory-jump, mx-victory, mx-fist-pump da cgtrader-clip-mixamo.glb.
// Per ogni clip 12 fotogrammi (vista di 3/4 davanti) e misure nello spazio del corpo (assi dal primo fotogramma della base),
// sull'ULTIMO fotogramma (la posa che l'esultanza tiene) e su tutta la clip:
//   manoL / manoR     posizione delle mani rispetto al bacino [avanti, destra, su] in cm (posa tenuta)
//   mani_testa_cm     quota della mano piu' alta rispetto alla testa (+ = sopra)
//   mano_orecchio_cm  distanza media mano-testa (per «fammi sentire»)
//   mano_petto_cm     distanza della mano destra dal petto sinistro (spine_03 spostato a sinistra) per «batte lo stemma»
//   ritmo_cm          quanto si muove la mano piu' mobile fra 0,3 e 0,9 della clip (ampiezza del ritmo)
//   piedi_su_cm       quanto si alza il piede piu' alto rispetto alla base nello stesso istante (le gambe sono di idle)
//   sotto_suolo_cm    vertici sotto il suolo oltre la posa ferma
//   gomito_gradi      angolo massimo fra omero e avambraccio fuori dal piano della cerniera (proxy: piega del gomito fuori 0-165)
// Uso: CPM_CHROME=/opt/pw-browsers/chromium node provini-577.mjs <cartella-uscita>   (CPM_ROSSO577=1: le clip nostre non si costruiscono)
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { conPrivacy542 } from './lib/privacy-542.mjs';
const QUI = path.dirname(fileURLToPath(import.meta.url)); const REPO = path.resolve(QUI, '../..');
const OUT = path.resolve(process.argv[2] || path.join(QUI, 'out', 'provini-577')); fs.mkdirSync(OUT, { recursive: true });
const SRC = fs.readFileSync(path.join(REPO, 'src/12-three-match-view.jsx'), 'utf8');
const i0 = SRC.indexOf('const CHIAVI570='), i1 = SRC.indexOf('/* STERZATA570-FINE */'), j0 = SRC.indexOf('/* ESULTANZE577-INIZIO */'), j1 = SRC.indexOf('/* ESULTANZE577-FINE */');
if (i0 < 0 || i1 < 0 || j0 < 0 || j1 < 0) { console.log('marcatori STERZATA570/ESULTANZE577 assenti in src/12'); process.exit(2); }
const FN = SRC.slice(i0, i1) + '\n' + SRC.slice(j0, j1) + '\nwindow._esulta577=_esulta577;window.CHIAVI577=CHIAVI577;window.EROE577=EROE577;window.COMPAGNI577=COMPAGNI577;';
const CORPO = path.join(REPO, 'assets/cgtrader-review-lod1-kit-adapter.glb'), MIXAMO = path.join(REPO, 'assets/cgtrader-clip-mixamo.glb'), PO = path.join(REPO, 'assets/cgtrader-clip-po.glb'), PO2 = path.join(REPO, 'assets/cgtrader-clip-po2.glb');
export async function provini(out = OUT, foto = true) {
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
  const ris = await page.evaluate(async ({ CORPO, MIXAMO, PO, PO2, rosso, solo, foto }) => {
    const L = new THREE.GLTFLoader(); const ld = f => new Promise((ok, ko) => L.load('http://cpm.local/f/' + f, ok, null, ko));
    const g = await ld(CORPO), gm = { animations: [] }; for (const f of [MIXAMO, PO, PO2]) { try { gm.animations.push(...(await ld(f)).animations); } catch (e) {} }
    const m = g.scene; const W = 320, H = 400;
    const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H); R.setPixelRatio(2); R.outputEncoding = THREE.sRGBEncoding;
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x8a8f96);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x555555, 0.9)); const dl = new THREE.DirectionalLight(0xffffff, 0.8); dl.position.set(2, 4, 3); sc.add(dl);
    const suolo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshLambertMaterial({ color: 0x6f9a62 })); suolo.rotation.x = -Math.PI / 2; sc.add(suolo);
    sc.add(m); const cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 80); const mix = new THREE.AnimationMixer(m);
    const osso = n => { let o; m.traverse(x => { if (x.isBone && x.name === n && !o) o = x; }); return o; };
    const pelli = []; m.traverse(o => { if (o.isSkinnedMesh) { pelli.push(o); o.frustumCulled = false; } });
    const v = new THREE.Vector3();
    const minY = () => { let y = 1e9; m.updateMatrixWorld(true); for (const s of pelli) { const pos = s.geometry.attributes.position; s.skeleton.update();
      for (let i = 0; i < pos.count; i += 7) { v.fromBufferAttribute(pos, i); s.boneTransform(i, v); v.applyMatrix4(s.matrixWorld); if (v.y < y) y = v.y; } } return y; };
    const idleC = g.animations.find(c => c.name === 'idle');
    const pos = o => { const q = new THREE.Vector3(); o.getWorldPosition(q); return q; };
    const at = (cl, t) => { mix.stopAllAction(); const a = mix.clipAction(cl); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.reset().play(); mix.setTime(Math.min(t, cl.duration - 1e-4)); m.updateMatrixWorld(true); };
    at(idleC, 0); const y0 = minY();
    const pv = osso('pelvis'), hd = osso('head'), tl = osso('thigh_l'), trr = osso('thigh_r'), sp3 = osso('spine_03');
    const U = pos(hd).sub(pos(pv)).normalize(), Rv = pos(trr).sub(pos(tl)); Rv.addScaledVector(U, -Rv.dot(U)).normalize(); const F = new THREE.Vector3().crossVectors(U, Rv).normalize();
    const loc = p => { const d = p.clone().sub(pos(pv)); return [+(d.dot(F) * 100).toFixed(1), +(d.dot(Rv) * 100).toFixed(1), +(d.dot(U) * 100).toFixed(1)]; };
    const piedi = () => Math.max(pos(osso('foot_l')).y, pos(osso('foot_r')).y);
    const voci = [['mx-victory-jump', gm.animations.find(c => c.name === 'mx-victory-jump')], ['mx-victory', gm.animations.find(c => c.name === 'mx-victory')], ['mx-fist-pump', gm.animations.find(c => c.name === 'mx-fist-pump')]];
    if (!rosso) for (const n of Object.keys(window.CHIAVI577)) voci.push([n, window._esulta577(idleC, m, n)]);
    const res = [];
    for (const [nome, cl] of voci) {
      if (!cl) { res.push({ nome, mancante: true }); continue; }
      if (solo && !new RegExp(solo).test(nome)) continue;
      const D = cl.duration; let sotto = 0, piediSu = 0; const mani = [];
      const nostra = /577$/.test(nome);
      for (let t = 0; t <= D + 1e-6; t += 1 / 30) {
        let fb = 0; if (nostra) { at(idleC, t); fb = piedi(); }
        at(cl, t); if (nostra) piediSu = Math.max(piediSu, piedi() - fb);
        const y = minY() - y0; if (-y > sotto) sotto = -y;
        mani.push({ u: t / D, L: pos(osso('hand_l')), R: pos(osso('hand_r')) });
      }
      const rit = mani.filter(x => x.u >= 0.3 && x.u <= 0.9); let ritmo = 0;
      for (const k of ['L', 'R']) { let mx = 0; for (const a of rit) for (const b of rit) mx = Math.max(mx, a[k].distanceTo(b[k])); ritmo = Math.max(ritmo, mx); }
      /* posa tenuta: per le nostre l'ultimo fotogramma; per le clip del pacchetto il 45% (dove il gioco le congela) */
      at(cl, nostra ? D - 1e-3 : D * 0.45);
      const H = pos(hd), hL = pos(osso('hand_l')), hR = pos(osso('hand_r'));
      const petto = pos(sp3).addScaledVector(Rv, -0.10).addScaledVector(F, 0.10);
      const gom = s => { const a = pos(osso('upperarm_' + s)), b = pos(osso('lowerarm_' + s)), c = pos(osso('hand_' + s)); return +(b.clone().sub(a).angleTo(c.clone().sub(b)) * 180 / Math.PI).toFixed(1); };
      const mis = { durata_s: +D.toFixed(3), manoL: loc(hL), manoR: loc(hR), mani_testa_cm: +((Math.max(hL.y, hR.y) - H.y) * 100).toFixed(1),
        mano_orecchio_cm: +((hL.distanceTo(H) + hR.distanceTo(H)) * 50).toFixed(1), mano_petto_cm: +(hR.distanceTo(petto) * 100).toFixed(1),
        gomitoL: gom('l'), gomitoR: gom('r'), ritmo_cm: +(ritmo * 100).toFixed(1), piedi_su_cm: +(piediSu * 100).toFixed(1), sotto_suolo_cm: +(sotto * 100).toFixed(1) };
      if (foto) {
        const fot = []; const N = 12;
        for (let k = 0; k < N; k++) {
          const t = (nostra ? D : D * 0.45) * k / (N - 1); at(cl, Math.min(t, D - 1e-3));
          const pp = pos(pv); cam.position.set(pp.x + F.x * 3.6 + Rv.x * 1.6, 1.35, pp.z + F.z * 3.6 + Rv.z * 1.6); cam.lookAt(pp.x, 0.95, pp.z); R.render(sc, cam);
          const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2 || 800; cv.height = 800; const gg = cv.getContext('2d');
          gg.drawImage(R.domElement, 0, 0); gg.fillStyle = 'rgba(0,0,0,.55)'; gg.fillRect(0, 0, cv.width, 50); gg.fillStyle = '#fff'; gg.font = '600 28px sans-serif';
          gg.fillText(`${k + 1}/${N} · ${t.toFixed(2).replace('.', ',')} s${k === N - 1 ? ' · posa tenuta' : ''}`, 16, 35); fot.push(cv);
        }
        const o2 = document.createElement('canvas'); const pw = fot[0].width, ph = fot[0].height; o2.width = pw * 4; o2.height = ph * 3 + 60; const o = o2.getContext('2d');
        o.fillStyle = '#1d2329'; o.fillRect(0, 0, o2.width, o2.height); o.fillStyle = '#fff'; o.font = '700 34px sans-serif'; o.fillText(nome + (nostra ? ' — fatta da noi (base idle)' : ' — pacchetto, fino al 45% dove il gioco la congela'), 18, 44);
        fot.forEach((cv, i) => o.drawImage(cv, (i % 4) * pw, 60 + Math.floor(i / 4) * ph));
        mis.url = o2.toDataURL('image/jpeg', 0.8);
      }
      res.push({ nome, ...mis });
    }
    return { res, idle: +idleC.duration.toFixed(3), costr: window.__CPM_G570C || null };
  }, { CORPO, MIXAMO, PO, PO2, rosso: !!process.env.CPM_ROSSO577, solo: process.env.CPM_SOLO577 || null, foto });
  for (const r of ris.res) { if (r.url) fs.writeFileSync(path.join(out, `${r.nome}.jpg`), Buffer.from(r.url.split(',')[1], 'base64')); delete r.url; }
  await br.close();
  return { ...ris, errs };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = await provini();
  console.log('idle durata', r.idle);
  for (const x of r.res) console.log('CLIP ' + JSON.stringify(x));
  console.log(r.errs.length ? 'ERRORI ' + r.errs.join(' | ') : 'nessun errore');
  fs.writeFileSync(path.join(OUT, 'misure.json'), JSON.stringify(r, null, 1) + '\n');
}
