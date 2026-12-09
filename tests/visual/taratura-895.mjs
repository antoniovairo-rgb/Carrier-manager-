#!/usr/bin/env node
/* [giro 895] sonda di taratura: per ogni terna di archi (__CPM_P895) misura, a tempi di scena fermi fra 2,0 e 4,6 s, la distanza minima fra la superficie del
   secchio e il centro della testa di chi lo porta (viso) e del marcatore (testa). Uso: node taratura-895.mjs [eroe|compagno] 'fu,lu,fg,lg;...' */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes } = await import('./lib/harness.mjs');
const EROE = process.argv[2] !== 'compagno', SET = (process.argv[3] || '0.55,0,0,0.55').split(';').map(x => x.split(',').map(Number));
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const festa = { io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: EROE, marcNome: EROE ? 'Giro Prova' : 'Simone Leone', marcNum: EROE ? null : 8, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'x', avv: 'AC Lombarda', seme: 1 };
const props = { club: CLUB, avatarId: 2, heroNum: 9, heroName: 'Giro Prova', compagni: COMP, tipo: 'festa', festa, mister: { name: 'Carlo Bruni', style: 'Offensivo' } };
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 } })).newPage(); await installCdnRoutes(page);
await page.addInitScript(() => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => document.getElementById('root')?.children.length > 0, null, { timeout: 90000 });
await page.evaluate(p => { window.__CPM_FERMA854 = 1.9; window.__CPM_APRI854(p); }, props);
await page.waitForFunction(() => window.__CPM_G854?.pronta && window.__CPM_G854.tScena >= 1.899, null, { timeout: 180000 });
const TEMPI = []; for (let t = 2.0; t <= 3.0; t += 0.1) TEMPI.push(+t.toFixed(2)); for (let t = 3.75; t <= 4.6; t += 0.08) TEMPI.push(+t.toFixed(2));
const misura = () => page.evaluate(() => { const D = window.__CPM_G854_DBG, S = D.S, sg = S.sg, V = new THREE.Vector3(), A = new THREE.Vector3(), Bc = new THREE.Vector3();
  const bone = (u, n) => { let b = null; u.av.traverse(x => { if (x.isBone && x.name === n) b = x; }); return b; };
  bone(S.secchio, 'head').getWorldPosition(A); bone(S.marc, 'head').getWorldPosition(Bc); sg.updateMatrixWorld(true); if (!sg.visible) return null; let mv = 9, mt = 9;
  for (let j = 0; j <= 4; j++) { const y = -0.14 + 0.07 * j, r = 0.13 + 0.04 * (j / 4); for (let i = 0; i < 16; i++) { const th = i * Math.PI / 8; V.set(r * Math.cos(th), y, r * Math.sin(th)); sg.localToWorld(V); mv = Math.min(mv, V.distanceTo(A)); mt = Math.min(mt, V.distanceTo(Bc)); } }
  return [+mv.toFixed(3), +mt.toFixed(3)]; });
for (const [fu, lu, fg, lg, ag = 1, dg = 0.2] of SET) {
  await page.evaluate(p => { window.__CPM_P895 = p; }, { fu, lu, fg, lg, ag, dg }); let wv = [9, 0], wt = [9, 0];
  for (const t of TEMPI) { await page.evaluate(t => { window.__CPM_FERMA854 = t; }, t);
    await page.waitForFunction(t => window.__CPM_G854.tScena >= t - 0.001, t, { timeout: 60000 }); const f0 = await page.evaluate(() => window.__CPM_G854.fot); await page.waitForFunction(f => window.__CPM_G854.fot >= f + 2, f0, { timeout: 60000 });
    const m = await misura(); if (!m) continue; if (m[0] < wv[0]) wv = [m[0], t]; if (m[1] < wt[0]) wt = [m[1], t]; }
  console.log(JSON.stringify({ fu, lu, fg, lg, ag, dg, viso: wv, testa: wt }));
  await page.evaluate(() => { window.__CPM_FERMA854 = 1.9; }); }
await browser.close(); srv.close(); process.exit(0);
