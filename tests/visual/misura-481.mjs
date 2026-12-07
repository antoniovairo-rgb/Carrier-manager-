#!/usr/bin/env node
/* SONDA del giro 481 (PO-708, idee 3D per il ritiro) — non e' un guardiano.
   CPM_481=oggi  → fotografa il ritiro com'e' oggi (wizard + ogni battuta del racconto), telefono 390x844 @2.
   CPM_481=bozza → accende window.__CPM_RITIRO481 e fotografa le due bozze 3D (corpi accesi), di giorno e di sera.
   Le foto vanno in docs/collaudo-po/481-*.png. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { contaSalvataggi543, attendiSalvataggio543 } from './lib/attese-543.mjs';/* [giro 689 PO-749] si aspetta il salvataggio, mai un tempo fisso */
import fs from 'node:fs';
const MODO = process.env.CPM_481 || 'oggi';
const DOVE = '../../docs/collaudo-po/';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const save = { phase: 'career', player: { name: 'Probe Uno', nation: 'Italia', avatarId: 3, proStatus: 'pro', season: 6, week: 1, weekLived: false, age: 24, ovr: 78, tutorialDone: true,
  position: 'Attaccante', campDone: false, mercatoSeen: 6, presidentModalSeason: 6, jerseyNumSeason: 6, presentSeason: 6, drawSeen: 6, jerseyNum: 9,
  squadRole: 'titolare', coachTrust: 80, value: 30, popularity: 55, goals: 0, assists: 0, matches: 0, matchHistory: [],
  seasonObjectives: [{ t: 'Segna 20 gol', n: 20, v: 0 }],
  club: { id: 'sal', n: 'FC Salernum', a: 'SAL', p: 55, c: '#6c1f2e', c2: '#f5f5f4', nat: '🇮🇹', lg: 'Lega A' },
  stats: { 'velocità': 78, tecnica: 77, fisico: 76, 'mentalità': 78, tiro: 80, passaggio: 77, dribbling: 79, posizionamento: 78 },
  form: 75, morale: 70, fatigue: 5, contract: { duration: 3, wage: 20000, expiresAtSeason: 9 } } };
async function apri(init) {
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await installCdnRoutes(page);
  page.on('pageerror', e => console.log('PE', String(e.message).slice(0, 200)));
  await page.addInitScript(o => { localStorage.setItem('cpm-v3', JSON.stringify(o.s)); Object.assign(window, o.w || {}); }, { s: save, w: init || {} });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(2500);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 3000 }); } catch (e) {}
  await sleep(1500);
  if (await clicca(page, '^Non ora$')) await sleep(900);
  return page;
}
const clicca = (page, re) => page.evaluate((src) => {
  const re = new RegExp(src, 'i');
  const cand = [...document.querySelectorAll('button,[role=button],div,a')].filter(x => re.test(x.textContent || ''));
  const clic = cand.filter(x => x.tagName === 'BUTTON' || x.getAttribute('role') === 'button' || getComputedStyle(x).cursor === 'pointer');
  const t = clic.length ? clic[clic.length - 1] : null; if (!t) return false; t.click(); return true;
}, re);
const cta = async (page) => { const r = await page.evaluate(() => { const B = [...document.querySelectorAll('button')].filter(x => /Vivi la Settimana|Avvia Stagione|AVVIA/i.test(x.textContent || '') && !/prima avvia/i.test(x.textContent || '')); if (!B.length) return [...document.querySelectorAll('button')].map(x => (x.textContent || '').trim().slice(0, 30)).join(' | '); B[0].click(); return 'ok ' + B[0].textContent.trim().slice(0, 40); }); return r; };
const foto = async (page, nome) => { await page.screenshot({ path: DOVE + nome }); console.log('foto', nome); };

if (MODO === 'oggi') {
  const page = await apri();
  await foto(page, '481-oggi-1-home.png');
  console.log('CTA', await cta(page)); await sleep(1500);
  await foto(page, '481-oggi-2-wizard.png');
  console.log('parti', await clicca(page, 'Parti per il ritiro')); await sleep(1200);
  let n = 3;
  for (let k = 0; k < 12; k++) {
    const t = await page.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 160));
    console.log('  battuta', k, '→', t);
    await foto(page, `481-oggi-${n++}-battuta${k + 1}.png`);
    if (!(await clicca(page, '^Avanti →$'))) break; await sleep(700);
  }
  await attendiSalvataggio543(page, { motivo: 'prima di «Testa bassa»' });
  const prima = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('cpm-v3')).player; } catch (e) { return null; } });
  const n0 = await contaSalvataggi543(page);
  if (await clicca(page, 'Testa bassa')) await attendiSalvataggio543(page, { dopo: n0, motivo: 'scelta «Testa bassa»' });/* [giro 689] era sleep(1500) */
  const dopo = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('cpm-v3')).player; } catch (e) { return null; } });
  const K = ['form', 'morale', 'fatigue', 'coachTrust', 'teamChemistry', 'campDone'];
  console.log('EFFETTI (scelta «Testa bassa»):', K.map(k => `${k} ${prima && prima[k]}→${dopo && dopo[k]}`).join(' · '));
  await foto(page, `481-oggi-${n}-dopo.png`);
  await page.close();
} else {
  for (const ora of (process.env.CPM_ORE || 'day,dusk').split(',')) for (const idea of (process.env.CPM_IDEE || 'tiri,foto').split(',')) {
    const page = await apri({ __CPM_RITIRO481: 1, __CPM_GLB: true, __CPM_TOD: ora, __CPM_R481_SOLO: idea, __CPM_R481_ESITO: process.env.CPM_ESITO || '' });
    await cta(page); await sleep(1500);
    await clicca(page, 'Parti per il ritiro'); await sleep(1000);
    const st = async (ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await page.evaluate(() => window.__CPM_R481 || null); if (s && s.pronta) return s; await sleep(500); } return await page.evaluate(() => window.__CPM_R481 || null); };
    let s = await st(60000); console.log(ora, idea, 'stato', JSON.stringify(s));
    await sleep(2500); await foto(page, `481-idea-${idea}-${ora}-1.png`);
    if (idea === 'tiri') {
      await clicca(page, process.env.CPM_TIRO || 'Incrocio'); 
      for (const [i, ms] of [[2, 800], [3, 500], [4, 500], [5, 1800]]) { await sleep(ms); await foto(page, `481-idea-tiri${(process.env.CPM_TIRO || process.env.CPM_ESITO) ? '-' + (process.env.CPM_ESITO || process.env.CPM_TIRO).toLowerCase().replace(/\W+/g, '') : ''}-${ora}-${i}.png`); }
      console.log('  dopo il tiro', JSON.stringify(await page.evaluate(() => window.__CPM_R481)));
    } else {
      await clicca(page, 'Scatta'); await sleep(350); await foto(page, `481-idea-foto-${ora}-2.png`);
      await sleep(1800); await foto(page, `481-idea-foto-${ora}-3.png`);
    }
    await page.close();
  }
}
await b.close(); srv.close();
