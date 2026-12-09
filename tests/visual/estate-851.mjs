#!/usr/bin/env node
/* GUARDIANO giro 851 (PO-955) — «LA TUA ESTATE» NEL WIZARD D'APERTURA.
   Idea accettata da Antonio il 07/12 «Sì, ma più piccola»: fra l'ultima giornata e il ritiro una scelta fra quattro
   (vacanza · preparazione privata · scuola calcio · tournée senza amichevoli giocabili), e ogni estate resta nel diario.
   COSA GIUDICA (verde): carriera alla W1 di una stagione >=2 con l'estate aperta dal rollover (`estate955` = stagione) →
   «Avvia Stagione» apre il wizard, il PRIMO passo e' «La tua estate» con quattro scelte; scelta «Preparazione privata» →
   fisico e velocita' +1, stanchezza +12, `estateSeason955` = stagione, una voce nel diario, e il passo non torna.
   Controllo di non invasione: lo stesso salvataggio SENZA `estate955` (come i ~75 salvataggi sintetici delle sonde) non ha
   il passo. ROSSO (window.__CPM_NO_G851): il passo non compare → il guardiano deve dirlo. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from '/home/user/Carrier-manager-/tests/visual/lib/harness.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/estate851', { recursive: true });
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const mk = (conEstate) => ({ phase: 'career', player: { name: 'Probe Uno', nation: 'Italia', avatarId: 3, proStatus: 'pro', season: 6, week: 1, weekLived: false, age: 24, ovr: 78, tutorialDone: true,
  campDone: true, mercatoSeen: 6, presidentModalSeason: 6, jerseyNumSeason: 6, presentSeason: 6, drawSeen: 6, seasonPledge: { season: 6, tone: 'equilibrato' },
  ...(conEstate ? { estate955: 6 } : {}),
  squadRole: 'titolare', coachTrust: 80, value: 30, popularity: 55, goals: 0, assists: 0, matches: 0, matchHistory: [], diary: [],
  seasonObjectives: [{ t: 'Segna 20 gol', n: 20, v: 0 }],
  club: { id: 'sal', n: 'FC Salernum', a: 'SAL', p: 55, c: '#6c1f2e', c2: '#f5f5f4', nat: '🇮🇹', lg: 'Lega A' },
  stats: { 'velocità': 78, tecnica: 77, fisico: 76, 'mentalità': 78, tiro: 80, passaggio: 77, dribbling: 79, posizionamento: 78 },
  form: 75, morale: 70, fatigue: 5, contract: { duration: 3, wage: 20000, expiresAtSeason: 9 } } });
async function giro({ conEstate, rosso, foto, rollover }) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  await installCdnRoutes(page);
  page.on('pageerror', e => console.log('PE', String(e.message).slice(0, 120)));
  await page.addInitScript(o => { localStorage.setItem('cpm-v3', JSON.stringify(o.s)); if (o.r) window.__CPM_NO_G851 = 1; }, { s: rollover ? { ...mk(false), player: { ...mk(false).player, season: 5, week: 38, weekLived: true } } : mk(conEstate), r: rosso });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(2500);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 3000 }); } catch (e) {}
  await sleep(1500);
  if (rollover) {
    const ok = await page.evaluate(() => window.__CPM_CAREER.startNewSeason());
    await sleep(2500);
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem('cpm-v3')).player);
    const pend = await page.evaluate(() => window.__CPM_CAREER.openingPending());
    await page.close();
    return { ok, season: p.season, week: p.week, estate955: p.estate955, pend };
  }
  const pend = await page.evaluate(() => window.__CPM_CAREER && window.__CPM_CAREER.openingPending());
  await page.evaluate(() => {
    const tit = x => ((x.querySelector('[data-p263=titolo]') || x).textContent || '');
    const c = [...document.querySelectorAll('button,[role=button],div,a')].filter(x => /Vivi la Settimana|Avvia Stagione/i.test(tit(x)))
      .filter(x => (x.tagName === 'BUTTON' || x.getAttribute('role') === 'button' || getComputedStyle(x).cursor === 'pointer') && !x.disabled);
    if (c.length) c[c.length - 1].click();
  });
  await sleep(1800);
  const vista = await page.evaluate(() => ({ passo: !!document.querySelector('[data-cpm=estate851]'), scelte: document.querySelectorAll('[data-estate851]').length,
    titolo: /La tua estate/i.test(document.body.innerText || '') }));
  const r = { pend, ...vista };
  if (foto && vista.passo) await page.screenshot({ path: `out/estate851/${foto}.png` });
  if (vista.passo && !rosso) {
    const prima = await page.evaluate(() => JSON.parse(localStorage.getItem('cpm-v3')).player);
    await page.click('[data-estate851=preparazione]');
    await sleep(1500);
    const dopo = await page.evaluate(() => JSON.parse(localStorage.getItem('cpm-v3')).player);
    r.fis = (dopo.stats.fisico - prima.stats.fisico); r.vel = (dopo.stats['velocità'] - prima.stats['velocità']); r.fat = (dopo.fatigue - prima.fatigue);
    r.seas = dopo.estateSeason955; r.diario = (dopo.diary || []).filter(d => d.estate851).length;
    r.pend2 = await page.evaluate(() => window.__CPM_CAREER.openingPending());
    r.passoDopo = await page.evaluate(() => !!document.querySelector('[data-cpm=estate851]'));
    if (foto) await page.screenshot({ path: `out/estate851/${foto}-dopo.png` });
  }
  await page.close();
  return r;
}
let ko = 0;
const V = await giro({ conEstate: true, rosso: false, foto: 'verde' });
console.log('VERDE', JSON.stringify(V));
const N = await giro({ conEstate: false, rosso: false });
console.log('SENZA estate955', JSON.stringify(N));
const P = await giro({ rollover: true });
console.log('PASSAGGIO DI STAGIONE', JSON.stringify(P));
const R = await giro({ conEstate: true, rosso: true, foto: 'rosso' });
console.log('ROSSO __CPM_NO_G851', JSON.stringify(R));
await b.close(); srv.close();
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) ko++; };
ok(V.passo && V.titolo && V.scelte === 4 && Array.isArray(V.pend) && V.pend[0] === 'estate', 'il wizard apre con «La tua estate» e quattro scelte');
ok(V.fis === 1 && V.vel === 1 && V.fat === 12 && V.seas === 6, 'preparazione privata: fisico +1, velocità +1, stanchezza +12, estate segnata');
ok(V.diario === 1, 'l\'estate resta nel diario (1 voce)');
ok(Array.isArray(V.pend2) && !V.pend2.includes('estate') && !V.passoDopo, 'scelta fatta: il passo non torna');
ok(!N.passo && Array.isArray(N.pend) && !N.pend.includes('estate'), 'senza apertura dal passaggio di stagione nessun passo (salvataggi sintetici intatti)');
ok(P.season === 6 && P.estate955 === 6 && Array.isArray(P.pend) && P.pend[0] === 'estate', 'il passaggio di stagione apre «La tua estate» come primo passo');
const rossoVisto = !R.passo && Array.isArray(R.pend) && !R.pend.includes('estate');
ok(rossoVisto, 'prova del rosso: con __CPM_NO_G851 il passo sparisce e il guardiano lo vede');
console.log(ko ? `❌ estate-851 ROSSO (${ko})` : '✅ estate-851 VERDE');
process.exit(ko ? 2 : 0);
