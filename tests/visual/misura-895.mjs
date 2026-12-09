#!/usr/bin/env node
/* [giro 895 · PO-1104] sonda: la posa di chi porta il secchio, misurata sulle ossa a tempi di scena fermi (__CPM_FERMA854).
   Stampa per ogni tempo: gomiti (angolo), polsi (piega fra avambraccio e mano), spalle (quota sopra la base del collo), mani rispetto al secchio,
   distanza secchio-viso di chi lo porta, suola. CPM_FOTO=1 scatta anche di lato e di fronte (camera spostata solo per lo scatto).
   Uso: node misura-895.mjs [eroe|compagno] · CPM_ROSSO=1 (__CPM_NO_G895) · CPM_TEMPI=... */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes } = await import('./lib/harness.mjs');
const EROE = process.argv[2] !== 'compagno', FOTO = process.env.CPM_FOTO, DIR = process.env.CPM_DIR || '/tmp/g895/';
const TEMPI = (process.env.CPM_TEMPI || '1.0,2.5,2.95,3.2,3.42,3.8,4.4').split(',').map(Number);
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const HERO = 'Giro Prova';
const festa = { io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: EROE, marcNome: EROE ? HERO : 'Simone Leone', marcNum: EROE ? null : 8, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'Il secchio stasera lo pago io!', avv: 'AC Lombarda', seme: 1 };
const props = { club: CLUB, avatarId: 2, heroNum: 9, heroName: HERO, compagni: COMP, tipo: 'festa', festa, mister: { name: 'Carlo Bruni', style: 'Offensivo' } };
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.addInitScript((r) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (r) window.__CPM_NO_G895 = 1; }, !!process.env.CPM_ROSSO);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
await page.evaluate(p => { window.__CPM_FERMA854 = 0.01; window.__CPM_APRI854(p); }, props);
await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 120000 });
fs.mkdirSync(DIR, { recursive: true });
const tag = (EROE ? 'tu' : 'comp') + (process.env.CPM_ROSSO ? '-rosso' : '');
for (const t of TEMPI) {
  await page.evaluate(t => { window.__CPM_FERMA854 = t; }, t);
  await page.waitForFunction(t => window.__CPM_G854 && window.__CPM_G854.tScena >= t - 0.001, t, { timeout: 120000 });
  const f0 = await page.evaluate(() => window.__CPM_G854.fot); await page.waitForFunction(f => window.__CPM_G854.fot >= f + 3, f0, { timeout: 60000 });
  const r = await page.evaluate(({ foto }) => {
    const D = window.__CPM_G854_DBG, S = D.S, u = S.secchio, sg = S.sg, V = () => new THREE.Vector3();
    const B = (n) => { let b = null; u.av.traverse(x => { if (x.isBone && x.name === n) b = x; }); return b; };
    const w = (b) => b.getWorldPosition(V()); u.av.updateMatrixWorld(true); sg.updateMatrixWorld(true);
    const ry = u.av.rotation.y, fw = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), rt = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
    const out = { s: window.__CPM_G854.tScena };
    const neck = w(B('neck_01')), head = w(B('head')), pel = w(B('pelvis'));
    const lato = (L) => { const S1 = w(B('upperarm_' + L)), E = w(B('lowerarm_' + L)), H = w(B('hand_' + L)), C = w(B('clavicle_' + L));
      const m = B('middle_01_' + L) || B('index_01_' + L); const Fi = m ? w(m) : null;
      const a = S1.clone().sub(E).normalize(), b = H.clone().sub(E).normalize(); const gom = Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) * 180 / Math.PI;
      let polso = null; if (Fi) { const f = H.clone().sub(E).normalize(), h = Fi.clone().sub(H).normalize(); polso = +(Math.acos(Math.max(-1, Math.min(1, f.dot(h)))) * 180 / Math.PI).toFixed(0); }
      const rel = (P) => { const d = P.clone().sub(pel); return [+d.dot(rt).toFixed(2), +(P.y).toFixed(2), +d.dot(fw).toFixed(2)]; };
      /* la mano rispetto al secchio: coordinate locali del secchio (asse y = asse del secchio; raggio del bordo 0,17·sc) */
      const hl = sg.worldToLocal(H.clone()); const fl = Fi ? sg.worldToLocal(Fi.clone()) : null;
      return { gomito: +gom.toFixed(0), polso, spalla: +(S1.y - neck.y).toFixed(3), spallaR: rel(S1), gomitoR: rel(E), manoR: rel(H), dita: Fi ? rel(Fi) : null,
        manoSec: [+Math.hypot(hl.x, hl.z).toFixed(3), +hl.y.toFixed(3)], ditaSec: fl ? [+Math.hypot(fl.x, fl.z).toFixed(3), +fl.y.toFixed(3)] : null };
    };
    out.l = lato('l'); out.r = lato('r');
    out.collo = +(neck.y).toFixed(2); out.testaR = [+head.clone().sub(pel).dot(rt).toFixed(2), +head.y.toFixed(2), +head.clone().sub(pel).dot(fw).toFixed(2)];
    /* il secchio rispetto al viso di chi lo porta */
    const sc = sg.getWorldPosition(V()); out.secR = [+sc.clone().sub(pel).dot(rt).toFixed(2), +sc.y.toFixed(2), +sc.clone().sub(pel).dot(fw).toFixed(2)];
    out.secViso = +sc.distanceTo(head).toFixed(2);
    const fl = w(B('foot_l')), fr = w(B('foot_r')); out.piedi = [+fl.y.toFixed(3), +fr.y.toFixed(3)];
    const tilt = (a, b) => { const d = w(B(b)).sub(w(B(a))); return +(Math.atan2(d.dot(fw), d.y) * 180 / Math.PI).toFixed(0); };/* gradi in avanti (+) o indietro (-) dalla verticale */
    out.incl = { bacino: tilt('pelvis', 'spine_03'), petto: tilt('spine_03', 'neck_01'), collo: tilt('neck_01', 'head') };
    out.clip = u.cur && u.cur.getClip().name;
    if (foto) { const cam = D.cam, p0 = cam.position.clone(), q0 = cam.quaternion.clone(), shots = {};
      const shoot = (k, pos, tg) => { cam.position.copy(pos); cam.lookAt(tg); cam.updateMatrixWorld(true); D.renderer.render(D.scene, cam); shots[k] = D.renderer.domElement.toDataURL('image/jpeg', 0.8); };
      const c = new THREE.Vector3(pel.x, 1.45, pel.z);
      shoot('fronte', c.clone().addScaledVector(fw, 2.6).add(new THREE.Vector3(0, 0.15, 0)), c);
      shoot('lato', c.clone().addScaledVector(rt, 1.8).add(new THREE.Vector3(0, 0.1, 0)), c);
      shoot('retro', c.clone().addScaledVector(fw, -1.6).addScaledVector(rt, 0.6).add(new THREE.Vector3(0, 0.3, 0)), c);
      cam.position.copy(p0); cam.quaternion.copy(q0); out.shots = shots; }
    return out; }, { foto: !!FOTO });
  if (r.shots) { for (const [k, v] of Object.entries(r.shots)) fs.writeFileSync(`${DIR}895-${tag}-${t}-${k}.jpg`, Buffer.from(v.split(',')[1], 'base64')); delete r.shots;
    await page.screenshot({ path: `${DIR}895-${tag}-${t}-scena.jpg`, type: 'jpeg', quality: 80 }); }
  console.log(JSON.stringify(r));
}
console.log('errori', errs);
await browser.close(); srv.close(); process.exit(0);
