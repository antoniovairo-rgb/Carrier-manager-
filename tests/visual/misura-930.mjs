#!/usr/bin/env node
/* [giro 930 · PO-1109] sonda: il getto del gavettone visto dalla CAMERA DISEGNATA della festa (D.cam, la stessa passata a renderer.render).
   Per ogni tempo fermo nella finestra del versamento misura, sulle gocce in volo: quante sono nascoste dalla testa del marcatore (raggio dalla
   camera che entra nella sfera della testa prima della goccia), da che parte della testa arrivano in profondita' (+ = dietro la testa vista dalla
   camera), e dove sta la bocca del secchio rispetto alla testa sullo schermo. CPM_FOTO=1 salva lo schermo vero (page.screenshot).
   Uso: node misura-930.mjs [eroe|compagno] · CPM_ROSSO=1 (__CPM_NO_G930) · CPM_TEMPI=... */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes } = await import('./lib/harness.mjs');
const EROE = process.argv[2] !== 'compagno', FOTO = process.env.CPM_FOTO, DIR = process.env.CPM_DIR || '/tmp/g930/';
const TEMPI = (process.env.CPM_TEMPI || '3.0,3.3,3.45,3.6,3.8,4.0').split(',').map(Number);
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const HERO = 'Giro Prova';
const festa = { io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: EROE, marcNome: EROE ? HERO : 'Simone Leone', marcNum: EROE ? null : 8, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'Il secchio stasera lo pago io!', avv: 'AC Lombarda', seme: 1 };
const props = { club: CLUB, avatarId: 2, heroNum: 9, heroName: HERO, compagni: COMP, tipo: 'festa', festa, mister: { name: 'Carlo Bruni', style: 'Offensivo' } };
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.addInitScript(([r, c]) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (r) window.__CPM_NO_G930 = 1; if (c) window.__CPM_CAM930 = c; }, [!!process.env.CPM_ROSSO, process.env.CPM_CAM ? JSON.parse(process.env.CPM_CAM) : null]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
await page.evaluate(p => { window.__CPM_FERMA854 = 0.01; window.__CPM_APRI854(p); }, props);
await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 120000 });
fs.mkdirSync(DIR, { recursive: true });
const tag = (EROE ? 'tu' : 'comp') + (process.env.CPM_ROSSO ? '-rosso' : '') + (process.env.CPM_TAG || '');
for (const t of TEMPI) {
  await page.evaluate(t => { window.__CPM_FERMA854 = t; }, t);
  await page.waitForFunction(t => window.__CPM_G854 && window.__CPM_G854.tScena >= t - 0.001, t, { timeout: 120000 });
  const f0 = await page.evaluate(() => window.__CPM_G854.fot); await page.waitForFunction(f => window.__CPM_G854.fot >= f + 4, f0, { timeout: 60000 });
  const r = await page.evaluate(() => {
    const D = window.__CPM_G854_DBG, S = D.S, cam = D.cam, A = S.acqua, V = () => new THREE.Vector3();
    cam.updateMatrixWorld(true); const W = D.renderer.domElement.clientWidth, H = D.renderer.domElement.clientHeight;
    const scr = (p) => { const q = p.clone().project(cam); return [q.x * W / 2, q.y * H / 2]; };
    const m = S.marc; m.av.updateMatrixWorld(true); const hc = m.B.head.getWorldPosition(V()).add(new THREE.Vector3(0, 0.08, 0));/* centro del cranio */
    const cd = cam.getWorldDirection(V()), dep = (p) => p.clone().sub(cam.position).dot(cd);
    const R = 0.12, n = A ? A.nate : 0; let vol = 0, nasc = 0, dietro = 0, davanti = 0, sx = 0, sy = 0, vicine = 0, dz = 0;
    for (let i = 0; i < n; i++) { const p = new THREE.Vector3(A.pos[3 * i], A.pos[3 * i + 1], A.pos[3 * i + 2]); if (p.y <= 0.021) continue; vol++;
      /* nascosta se il raggio camera->goccia passa entro R dal centro della testa PRIMA della goccia */
      const d = p.clone().sub(cam.position), L = d.length(); d.normalize(); const tt = hc.clone().sub(cam.position).dot(d);
      if (tt > 0 && tt < L) { const cl = cam.position.clone().addScaledVector(d, tt); if (cl.distanceTo(hc) < R) nasc++; }
      if (p.distanceTo(hc) < 0.35) { vicine++; const z = dep(p) - dep(hc); dz += z; if (z > 0.05) dietro++; else if (z < -0.05) davanti++; const s = scr(p), s0 = scr(hc); sx += s[0] - s0[0]; sy += s[1] - s0[1]; } }
    const sg = S.sg; sg.updateMatrixWorld(true); const bo = new THREE.Vector3(0, 0.14, 0); sg.localToWorld(bo);
    const pr = scr(hc), pb = scr(bo), rpx = (scr(hc.clone().addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), R))[0] - pr[0]);
    return { s: window.__CPM_G854.tScena, beat: window.__CPM_G854.beat, cam: cam.position.toArray().map(v => +v.toFixed(2)), testaPx: pr.map(v => Math.round(v)), raggioTestaPx: Math.round(rpx),
      boccaPx: pb.map(v => Math.round(v)), boccaDietro: +(dep(bo) - dep(hc)).toFixed(2), inVolo: vol, nascoste: nasc, quotaNascoste: vol ? +(nasc / vol).toFixed(2) : null,
      vicine, vicineDietro: dietro, vicineDavanti: davanti, profVicine: vicine ? +(dz / vicine).toFixed(2) : null, offVicinePx: vicine ? [Math.round(sx / vicine), Math.round(sy / vicine)] : null,
      sullaTesta: window.__CPM_G854.gav && window.__CPM_G854.gav.sullaTesta, hy: +m.B.head.getWorldPosition(V()).y.toFixed(3), alt: m.alt, top: (()=>{ const hb=m.B.head.getWorldPosition(V()); let mx=-9, mxx=null; const t=V(); m.av.traverse(o=>{ if(!o.isSkinnedMesh||!o.visible)return; const pa=o.geometry.attributes.position; for(let k=0;k<pa.count;k+=3){ t.fromBufferAttribute(pa,k); o.boneTransform(k,t); o.localToWorld(t); if(t.distanceTo(hb)<0.4&&t.y>mx){mx=t.y;mxx=t.clone();} } }); return mxx?[+mx.toFixed(3), +(mxx.x-hb.x).toFixed(3), +(mxx.z-hb.z).toFixed(3)]:null; })(), cam930: window.__CPM_G854.gav && window.__CPM_G854.gav.cam930, c930: window.__CPM_G854.c930, dbg: (()=>{ const c=new THREE.Vector3(A.c930x,A.c930y,A.c930z), c0=scr(c); const out={tL:0,tR:0,iL:0,iR:0,tBelow:0,ex:[]}; const rr=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion); for(let i=0;i<n;i++){ const p=new THREE.Vector3(A.pos[3*i],A.pos[3*i+1],A.pos[3*i+2]); if(p.y<=0.021)continue; const q=scr(p), dx=q[0]-c0[0]; const t=A.testa&&A.testa[i]; if(t){ if(dx<0)out.tL++; else out.tR++; if(out.ex.length<8) out.ex.push([+(p.clone().sub(c).dot(rr)).toFixed(2), +(p.y-c.y).toFixed(2), +A.vel[3*i].toFixed(2), +A.vel[3*i+2].toFixed(2)]);} else { if(dx<0)out.iL++; else out.iR++; } } out.headPx=c0.map(Math.round); return out; })() };
  });
  if (FOTO) await page.screenshot({ path: `${DIR}930-${tag}-${t}.jpg`, type: 'jpeg', quality: 82 });
  console.log(JSON.stringify(r));
}
console.log('errori', errs);
await browser.close(); srv.close(); process.exit(0);
