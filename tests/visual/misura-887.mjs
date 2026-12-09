#!/usr/bin/env node
/* [giro 887] sonda: il gavettone a tempi di scena fermi (__CPM_FERMA854). Stampa secchio, mani, testa del marcatore; CPM_FOTO=1 scatta.
   Uso: node misura-887.mjs [eroe|compagno] · CPM_ROSSO=1 (__CPM_NO_G887) · CPM_TEMPI=0.8,2.5,... */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const EROE = process.argv[2] !== 'compagno', FOTO = process.env.CPM_FOTO, DIR = process.env.CPM_DIR || '/tmp/g887/';
const TEMPI = (process.env.CPM_TEMPI || '0.8,2.0,2.5,2.95,3.3,3.6,4.0,4.4,4.75,5.3').split(',').map(Number);
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const HERO = 'Giro Prova';
const festa = { io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: EROE, marcNome: EROE ? HERO : 'Simone Leone', marcNum: EROE ? null : 8, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'Il secchio stasera lo pago io!', avv: 'AC Lombarda', seme: 1 };
const props = { club: CLUB, avatarId: 2, heroNum: 9, heroName: HERO, compagni: COMP, tipo: 'festa', festa, mister: { name: 'Carlo Bruni', style: 'Offensivo' } };
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.addInitScript((r) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (r) window.__CPM_NO_G887 = 1; }, !!process.env.CPM_ROSSO);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
await page.evaluate(p => { window.__CPM_FERMA854 = 0.01; window.__CPM_APRI854(p); }, props);
await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 120000 });
fs.mkdirSync(DIR, { recursive: true });
for (const t of TEMPI) {
  await page.evaluate(t => { window.__CPM_FERMA854 = t; }, t);
  await page.waitForFunction(t => window.__CPM_G854 && window.__CPM_G854.tScena >= t - 0.001, t, { timeout: 120000 });
  const f0 = await page.evaluate(() => window.__CPM_G854.fot); await page.waitForFunction(f => window.__CPM_G854.fot >= f + 3, f0, { timeout: 60000 });
  const m = await page.evaluate(() => { const D = window.__CPM_G854_DBG, S = D.S, V = new THREE.Vector3(), p = (o) => { o.getWorldPosition(V); return [+V.x.toFixed(2), +V.y.toFixed(2), +V.z.toFixed(2)]; };
    const B = (u, n) => { let b = null; u.av.traverse(x => { if (x.isBone && x.name === n) b = x; }); return b; };
    const u = S.secchio, mk = S.marc; return { s: window.__CPM_G854.tScena, sec: S.sg.visible ? [+S.sg.position.x.toFixed(2), +S.sg.position.y.toFixed(2), +S.sg.position.z.toFixed(2), +S.sg.rotation.x.toFixed(2)] : 'nascosto',
      hl: p(B(u, 'hand_l')), hr: p(B(u, 'hand_r')), spl: p(B(u, 'upperarm_l')), testaC: p(B(u, 'head')), testaM: p(B(mk, 'head')), maniM: [p(B(mk, 'hand_l')), p(B(mk, 'hand_r'))], clipM: mk.cur && mk.cur.getClip().name, clipC: u.cur && u.cur.getClip().name, piediC: [p(B(u, 'foot_l')), p(B(u, 'foot_r')), p(B(u, 'calf_l')), p(B(u, 'calf_r'))], tC: u.cur && +u.cur.time.toFixed(2) };
  });
  console.log(JSON.stringify(m));
  if (FOTO) await page.screenshot({ path: `${DIR}887-${EROE ? 'tu' : 'comp'}${process.env.CPM_ROSSO ? '-rosso' : ''}-${t}.jpg`, type: 'jpeg', quality: 80 });
}
await page.evaluate(() => { window.__CPM_FERMA854 = null; });
await page.waitForFunction(() => window.__CPM_G854 && window.__CPM_G854.fine, null, { timeout: 120000 }).catch(() => {});
console.log(JSON.stringify(await page.evaluate(() => { const G = window.__CPM_G854; return { g887: G.gav887 && { ...G.gav887, campioni: G.gav887.campioni.length }, gav: G.gav, piedi: G.piedi, spalle: G.spalle, fine: G.fine && G.fine.come }; })));
console.log('errori', errs);
await browser.close(); srv.close(); process.exit(0);
