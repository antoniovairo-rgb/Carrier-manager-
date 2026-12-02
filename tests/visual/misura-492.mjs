#!/usr/bin/env node
/* [giro 492 · PO-715] SONDA della serata di presentazione (club FC Augsburg/«Augusta», stagione 3, notte, GLB acceso):
   1) PORTE: dove stanno i pali rispetto alla linea di fondo DIPINTA sul prato della serata (scarto in metri e in pixel a schermo)
      e quanto e' ruotata la porta (angolo della retta palo-palo rispetto alla linea di fondo).
   2) RIFLETTORI: tipo di torre, quante teste, altezza e larghezza APPARENTE della testa (frazione dell'altezza del quadro) e
      larghezza apparente del palo, aloni notturni.
   Uso: node misura-492.mjs [pc|tel] · CPM_NO=__CPM_NO_G492 per il braccio rosso · CPM_FOTO=<file.png> per la foto. */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
export const CLUB492 = { id: 'aug', n: 'FC Augsburg', a: 'AUG', p: 66, c: '#15803d', c2: '#dc2626', nat: '🇩🇪', lg: 'Deutsche Liga' };
export const SAVE492 = { phase: 'career', player: { name: 'Presenta Probe', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: 1, age: 19, ovr: 66,
  tutorialDone: true, campDone: true, jerseyNum: 9, jerseyNumSeason: 3, presidentModalSeason: 3, drawSeen: 3, mercatoSeen: 3, coachPactSeason: 3, presentedClub: CLUB492.id, presentSeason: 3,
  seasonPledge: { season: 3, tone: 'equilibrato' }, squadRole: 'titolare', club: CLUB492,
  stats: { 'velocità': 66, tecnica: 66, fisico: 66, 'mentalità': 66, tiro: 66, passaggio: 66, dribbling: 66, posizionamento: 66 },
  form: 70, morale: 70, fatigue: 20, coachTrust: 60, teamChemistry: 60, popularity: 10, bankBalance: 1000, goals: 0, assists: 0, matches: 0, totalMatches: 0, totalGoals: 0, matchHistory: [],
  contract: { duration: 3, wage: 1000, expiresAtSeason: 6 } } };
export const VISTE492 = { pc: { width: 1440, height: 670 }, tel: { width: 412, height: 915 } };

export async function misura492(browser, port, vista, NO, foto) {
  const ctx = await browser.newContext({ viewport: VISTE492[vista], deviceScaleFactor: foto ? 2 : 1 }), page = await ctx.newPage();
  await installCdnRoutes(page);
  await page.addInitScript(([o, no]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; for (const k of no) window[k] = 1;
    localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE492, NO]);
  let out;
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1500);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1000);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.apriPresentazione(0));
    await page.waitForFunction(() => window.__CPM_PRES_SCENE && window.__CPM_PRES142 && window.__CPM_PRES142.men && window.__CPM_PRES142.men.length >= 2, null, { timeout: 90000 });
    await page.waitForFunction(() => window.__CPM_PRES142.el > 1.5, null, { timeout: 60000 }).catch(() => {});
    await sleep(600);
    out = await page.evaluate(() => {
      const S = window.__CPM_PRES_SCENE, P = window.__CPM_PRES142, cam = P.cam, R = P.renderer; cam.updateMatrixWorld(true);
      const el = R.domElement, Wp = el.clientWidth, Hp = el.clientHeight;
      const px = v => { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * Wp, y: (1 - p.y) / 2 * Hp, z: p.z }; };
      const prato = window.__CPM_PRATO492 || { glx: 51, tlz: 33, fonte: 'costante della trama prima del giro 492' };
      /* pali anteriori: cilindri r 0,15 h 2,44 non ruotati */
      const pali = []; S.updateMatrixWorld(true);
      S.traverse(o => { const g = o.geometry; if (!o.isMesh || !g || g.type !== 'CylinderGeometry') return; const q = g.parameters;
        if (Math.abs(q.radiusTop - 0.15) < 1e-3 && Math.abs(q.height - 2.44) < 1e-3 && Math.abs(o.rotation.x) < 1e-3 && Math.abs(o.rotation.z) < 1e-3) { const w = new THREE.Vector3(); o.getWorldPosition(w); pali.push(w); } });
      const porte = [-1, 1].map(s => { const pp = pali.filter(w => Math.sign(w.x) === s); if (pp.length < 2) return { lato: s, errore: 'pali ' + pp.length };
        pp.sort((a, b) => a.z - b.z); const a = pp[0], b = pp[pp.length - 1];
        const xm = (a.x + b.x) / 2, zm = (a.z + b.z) / 2, rot = Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI;
        const L = s * prato.glx; let dpx = 0;
        for (const w of [a, b]) { const p1 = px(new THREE.Vector3(w.x, 0, w.z)), p2 = px(new THREE.Vector3(L, 0, w.z)); dpx = Math.max(dpx, Math.hypot(p1.x - p2.x, p1.y - p2.y)); }
        return { lato: s, x: +xm.toFixed(2), z: +zm.toFixed(2), scartoM: +(Math.abs(xm) - prato.glx).toFixed(2), scartoPx: +dpx.toFixed(1), rotGradi: +rot.toFixed(2), larghezza: +(b.z - a.z).toFixed(2) }; });
      /* riflettori */
      const fari = window.__CPM_FARI206 || {}; const teste = [], pal = [];
      S.traverse(o => { if (!o.isMesh && !o.isInstancedMesh) return; const u = o.userData || {};
        if (u.faro492 === 'testa') teste.push(o); else if (u.faro492 === 'palo') pal.push(o);
        else if (!u.faro492 && o.isMesh && o.geometry && o.geometry.type === 'BoxGeometry' && o.material && o.material.color && o.material.color.getHex() === 0xfffff0 && o.position.y > 8) teste.push(o); });
      const bb = o => { const b = new THREE.Box3().setFromObject(o); const c = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) c.push(px(new THREE.Vector3(x, y, z)));
        if (c.some(p => p.z > 1)) return null; const xs = c.map(p => p.x), ys = c.map(p => p.y); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
      const inQ = r => r && r.x1 > 0 && r.x0 < Wp && r.y1 > 0 && r.y0 < Hp;
      const tb = teste.map(bb).filter(inQ), pb = pal.map(bb).filter(inQ);
      const med = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
      let aloni = 0; S.traverse(o => { if (o.isSprite && o.userData && o.userData.alone206) aloni++; });
      const vol = teste.filter(o => o.geometry && o.geometry.parameters && Math.min(o.geometry.parameters.width || 9, o.geometry.parameters.height || 9, o.geometry.parameters.depth || 9) >= 0.8).length;
      return { quadro: [Wp, Hp], prato, porte, fari: { tipo: fari.tipo, notte: fari.notte, teste: teste.length, testeInQuadro: tb.length, testaAltQ: tb.length ? +(med(tb.map(r => (r.y1 - r.y0) / Hp))).toFixed(4) : null,
        testaLargQ: tb.length ? +(med(tb.map(r => (r.x1 - r.x0) / Hp))).toFixed(4) : null, paliInQuadro: pb.length, paloLargPx: pb.length ? +(med(pb.map(r => r.x1 - r.x0))).toFixed(1) : null, aloni } };
    });
    if (foto) await page.screenshot({ path: foto });
  } catch (e) { out = { errore: String(e.message || e).slice(0, 220) }; }
  await ctx.close();
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const vista = process.argv[2] || 'pc', NO = process.env.CPM_NO ? process.env.CPM_NO.split(',') : [];
  const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
  const r = await misura492(browser, port, vista, NO, process.env.CPM_FOTO || null);
  await browser.close(); srv.close();
  console.log(JSON.stringify(r, null, 1));
}
