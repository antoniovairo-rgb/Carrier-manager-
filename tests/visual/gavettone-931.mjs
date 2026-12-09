#!/usr/bin/env node
/* [giro 931 · PO-1128] guardiano: nel gavettone si vede la COLONNA D'ACQUA sopra la testa del marcatore.
   Tempi di scena fermi nel versamento (3,35 · 3,5 · 3,65 s), GLB acceso, 412x915, misure sulle ossa e dalla camera disegnata (D.cam).
   PUNTE    chi porta il secchio sta sulle punte: caviglia alzata >= 0,05 m (testimone Q.punte931) e la suola resta a terra (vertici piu' bassi fra -0,02 e 0,03 m)
   COLONNA  gocce in volo, non ancora sulla testa, sopra la cima del cranio (+0,05 m, entro 0,45 m in pianta): in media >= 20 per fotogramma
            e la piu' alta, sullo schermo, >= 2 raggi della testa sopra la cima
   ERRORI   nessun pageerror
   Due aperture per braccio (tu · compagno marcatore). Rosso window.__CPM_NO_G931 (= il giro 930): deve uscire rosso su PUNTE e COLONNA. */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes } = await import('./lib/harness.mjs');
const TEMPI = [3.35, 3.5, 3.65];
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const HERO = 'Giro Prova';
const props = (EROE) => ({ club: CLUB, avatarId: 2, heroNum: 9, heroName: HERO, compagni: COMP, tipo: 'festa', mister: { name: 'Carlo Bruni', style: 'Offensivo' },
  festa: { io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: EROE, marcNome: EROE ? HERO : 'Simone Leone', marcNum: EROE ? null : 8, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'Il secchio stasera lo pago io!', avv: 'AC Lombarda', seme: 1 } });
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const apri = async (EROE, rosso) => {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
  await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript((r) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (r) window.__CPM_NO_G931 = 1; }, rosso);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await page.evaluate(p => { window.__CPM_FERMA854 = 0.01; window.__CPM_APRI854(p); }, props(EROE));
  await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 120000 });
  const out = [];
  for (const t of TEMPI) {
    await page.evaluate(t => { window.__CPM_FERMA854 = t; }, t);
    await page.waitForFunction(t => window.__CPM_G854 && window.__CPM_G854.tScena >= t - 0.001, t, { timeout: 120000 });
    const f0 = await page.evaluate(() => window.__CPM_G854.fot); await page.waitForFunction(f => window.__CPM_G854.fot >= f + 3, f0, { timeout: 60000 });
    const r = await page.evaluate(() => {
    const D = window.__CPM_G854_DBG, S = D.S, cam = D.cam, A = S.acqua, V = () => new THREE.Vector3();
    cam.updateMatrixWorld(true); const W = D.renderer.domElement.clientWidth, H = D.renderer.domElement.clientHeight;
    const scr = (p) => { const q = p.clone().project(cam); return [q.x * W / 2, q.y * H / 2]; };
    const m = S.marc; m.av.updateMatrixWorld(true); const hb = m.B.head.getWorldPosition(V()), nk = m.B.neck_01.getWorldPosition(V());
    const u = hb.clone().sub(nk).normalize(), cima = hb.clone().addScaledVector(u, 0.22), cc = hb.clone().addScaledVector(u, 0.11);
    const sg = S.sg; sg.updateMatrixWorld(true); const bo = sg.localToWorld(new THREE.Vector3(0, 0.14, 0));
    let bb = null; for (let i = 0; i < 24; i++) { const th = i * Math.PI / 12, p = sg.localToWorld(new THREE.Vector3(0.17 * Math.cos(th), 0.14, 0.17 * Math.sin(th))); if (!bb || p.y < bb.y) bb = p; }
    const rp = (scr(cc.clone().addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), 0.13))[0] - scr(cc)[0]);
    const sc = scr(cima), sb = scr(bo), sbb = scr(bb);
    /* gocce della colonna: in volo, sopra la cima e sotto il bordo piu' basso della bocca, entro 0,25 m in pianta dalla retta bocca->cima */
    let col = 0, vol = 0; const n = A ? A.nate : 0;
    for (let i = 0; i < n; i++) { const y = A.pos[3 * i + 1]; if (y <= 0.021) continue; vol++; if (A.testa && A.testa[i]) continue;
      if (y > cima.y + 0.02 && y < bb.y) { const f = (y - cima.y) / Math.max(0.01, bo.y - cima.y), lx = cima.x + (bo.x - cima.x) * f, lz = cima.z + (bo.z - cima.z) * f; if (Math.hypot(A.pos[3 * i] - lx, A.pos[3 * i + 2] - lz) < 0.25) col++; } }
    return { s: +window.__CPM_G854.tScena.toFixed(2), bocca: [+bo.x.toFixed(2), +bo.y.toFixed(3), +bo.z.toFixed(2)], bordoBasso: +bb.y.toFixed(3), cima: [+cima.x.toFixed(2), +cima.y.toFixed(3), +cima.z.toFixed(2)],
      gapM: +(bb.y - cima.y).toFixed(3), gapBoccaM: +(bo.y - cima.y).toFixed(3), pianta: +Math.hypot(bo.x - cima.x, bo.z - cima.z).toFixed(3),
      gapSchermoR: +((sbb[1] - sc[1]) / rp).toFixed(2), boccaSchermoR: [+((sb[0] - sc[0]) / rp).toFixed(2), +((sb[1] - sc[1]) / rp).toFixed(2)], rpx: Math.round(rp),
      inVolo: vol, colonna: col, sopra: (() => { let k = 0, hmax = 0; for (let i = 0; i < n; i++) { const y = A.pos[3 * i + 1]; if (y <= 0.021 || (A.testa && A.testa[i])) continue; const p = new THREE.Vector3(A.pos[3 * i], y, A.pos[3 * i + 2]);
        if (y > cima.y + 0.05 && Math.hypot(p.x - cima.x, p.z - cima.z) < 0.45) { k++; const q = scr(p); const h = (q[1] - sc[1]) / rp; if (h > hmax) hmax = h; } } return { n: k, altR: +hmax.toFixed(2) }; })(),
      piedi: (() => { const b = S.secchio.B, w = (o) => o ? +o.getWorldPosition(V()).y.toFixed(3) : null; const fl = b.foot_l.getWorldPosition(V()); let mn = 9, nTerra = 0, nTot = 0; const t = V(); S.secchio.av.traverse(o => { if (!o.isSkinnedMesh || !o.visible) return; const pa = o.geometry.attributes.position; for (let k = 0; k < pa.count; k += 2) { t.fromBufferAttribute(pa, k); o.boneTransform(k, t); o.localToWorld(t); if (t.y < 0.25 && Math.hypot(t.x - fl.x, t.z - fl.z) < 0.35) { nTot++; if (t.y < mn) mn = t.y; } } });
        return { foot: [w(b.foot_l), w(b.foot_r)], suolaMin: +mn.toFixed(3), punte: +(S.secchio.punte931 || 0).toFixed(3), figli: b.foot_l.children.map(c => c.name) }; })(), gav887: (() => { const q = window.__CPM_G854.gav887; return q ? { Rb: q.Rb, yAlto: q.yAlto, vicinoTesta: q.vicinoTesta, viso895: q.viso895, muro: q.muro895, presa: q.presa } : null; })(),
      corpi: (() => { const P = S.secchio, b = P.B, w = (o) => o ? o.getWorldPosition(V()) : null; const sh = w(b.upperarm_l), sr = w(b.upperarm_r), hl = w(b.hand_l), hr = w(b.hand_r), ph = w(b.head);
        return { altSec: P.alt, altMarc: m.alt, spalleY: sh && +((sh.y + sr.y) / 2).toFixed(3), maniY: hl && +((hl.y + hr.y) / 2).toFixed(3), testaSecY: ph && +ph.y.toFixed(3), testaMarcY: +hb.y.toFixed(3), distPianta: +Math.hypot(P.av.position.x - m.av.position.x, P.av.position.z - m.av.position.z).toFixed(3), maniPianta: hl && +Math.hypot((hl.x + hr.x) / 2 - hb.x, (hl.z + hr.z) / 2 - hb.z).toFixed(3) }; })(),
      g931: window.__CPM_G854.g931 || null, sopraTesta: window.__CPM_G854.gav && window.__CPM_G854.gav.sopraTesta };
  });
    out.push(r);
  }
  const q = await page.evaluate(() => window.__CPM_G854.gav887 || {});
  await ctx.close(); return { out, punte: q.punte931 || 0, errs };
};
let esito = true;
for (const rosso of [false, true]) for (const EROE of [true, false]) {
  const g = await apri(EROE, rosso), o = g.out;
  const nCol = o.reduce((a, r) => a + r.sopra.n, 0) / o.length, alt = Math.max(...o.map(r => r.sopra.altR)), suola = o.map(r => r.piedi.suolaMin);
  const ok = { PUNTE: g.punte >= 0.05 && suola.every(v => v >= -0.02 && v <= 0.03), COLONNA: nCol >= 20 && alt >= 2, ERRORI: g.errs.length === 0 };
  const bene = rosso ? (!ok.PUNTE && !ok.COLONNA && ok.ERRORI) : Object.values(ok).every(Boolean);
  if (!bene) esito = false;
  console.log(`${rosso ? 'ROSSO' : 'verde'} ${EROE ? 'tu      ' : 'compagno'} · PUNTE ${g.punte.toFixed(3)} suola [${suola.join(',')}]${ok.PUNTE ? '' : ' ✗'} · COLONNA ${nCol.toFixed(1)} gocce, ${alt} raggi${ok.COLONNA ? '' : ' ✗'} · bocca-cima ${o.map(r => r.gapBoccaM).join(',')} m${g.errs.length ? ' · pageerror ' + g.errs[0] : ''}${bene ? '' : '  <-- NON ATTESO'}`);
}
console.log(esito ? 'PASS (verde VERDE su PUNTE/COLONNA · rosso ROSSO su PUNTE e COLONNA)' : 'FAIL');
await browser.close(); srv.close(); process.exit(esito ? 0 : 1);
