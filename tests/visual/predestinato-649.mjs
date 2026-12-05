#!/usr/bin/env node
/* [giro 649 PO-813] GUARDIANO «Il Predestinato solo quando merita». Scelta di Antonio (05/12 18:46, «Più requisiti»):
   il momento epico scatta solo con OVR >= 72, fase astro, popolarita' almeno sopra «Conosciuto» (>= 40, gradino Apprezzato)
   e rendimento da titolare (media voto >= 6,8 nelle ultime 5 partite, almeno 5 partite).
   Interroga la regola VERA del gioco (__CPM_eligibleMoments, cioe' il trigger di CAREER_MOMENTS, e __CPM_PRED649) su eroi
   costruiti: il caso del giro 634 (popolarita' 29, in rotazione, voti da 6,3), un caso per ogni requisito che manca e il caso
   meritato. VERDE: ogni caso come atteso. ROSSO (__CPM_NO_G649 = regola di prima): il caso del giro 634 torna idoneo e il
   guardiano DEVE vederlo, altrimenti il braccio rosso fallisce. Uso: npm run predestinato-649 (verde + rosso). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ID = 'cm_astro_predestinato';
const voti = (v, n = 5) => Array.from({ length: n }, (_, i) => ({ week: i + 1, rating: v, goals: 0 }));
const base = { proStatus: 'pro', season: 3, week: 20, age: 19, ovr: 74, popularity: 45, squadRole: 'titolare', coachTrust: 70, matchHistory: voti(7.0), momentsFired: [] };
const CASI = [
  { k: 'caso giro 634 (pop 29, rotazione, voti 6,3)', p: { ...base, ovr: 73, popularity: 29, squadRole: 'rotazione', matchHistory: voti(6.3) }, atteso: false, difetto634: true },
  { k: 'popolarita\' 39 (ancora «Conosciuto»)', p: { ...base, popularity: 39 }, atteso: false },
  { k: 'rendimento basso (voti 6,7)', p: { ...base, matchHistory: voti(6.7) }, atteso: false },
  { k: 'solo 4 partite', p: { ...base, matchHistory: voti(7.2, 4) }, atteso: false },
  { k: 'OVR 71', p: { ...base, ovr: 71 }, atteso: false },
  { k: 'fuori dalla fase astro (23 anni)', p: { ...base, age: 23 }, atteso: false },
  { k: 'prima stagione', p: { ...base, season: 1 }, atteso: false },
  { k: 'U18', p: { ...base, proStatus: 'u18' }, atteso: false },
  { k: 'meritato (OVR 74, pop 45, voti 7,0)', p: { ...base }, atteso: true },
  { k: 'meritato al limite (OVR 72, pop 40, voti 6,8)', p: { ...base, ovr: 72, popularity: 40, matchHistory: voti(6.8) }, atteso: true },
];
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
async function braccio(rosso) {
  const page = await browser.newPage({ viewport: { width: 600, height: 600 } });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
  await page.addInitScript((r) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G649 = 1; }, rosso);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => !!window.__CPM_eligibleMoments && !!window.__CPM_PRED649, { timeout: 60000 });
  const ris = await page.evaluate(({ CASI, ID }) => CASI.map(c => {
    const el = window.__CPM_eligibleMoments(c.p); const q = window.__CPM_PRED649(c.p);
    return { k: c.k, atteso: c.atteso, difetto634: !!c.difetto634, idoneo: Array.isArray(el) ? el.some(m => m.id === ID) : 'err:' + el, nuovo: q && q.nuovo };
  }), { CASI, ID });
  await page.close();
  return { ris, errors };
}
const V = await braccio(false), R = await braccio(true);
console.log('══ PREDESTINATO-649 · «Il Predestinato» solo quando merita ══');
const fuori = [];
for (const r of V.ris) { const ok = r.idoneo === r.atteso; if (!ok) fuori.push(r.k); console.log(`  ${ok ? '✓' : '✗'} verde · ${r.k}: idoneo ${r.idoneo} (atteso ${r.atteso})`); }
const r634 = R.ris.find(r => r.difetto634);
const rossoVede = r634 && r634.idoneo === true;
console.log(`  ${rossoVede ? '✓' : '✗'} rosso (__CPM_NO_G649) · ${r634 && r634.k}: idoneo ${r634 && r634.idoneo} → ${rossoVede ? 'il guardiano vede il difetto di prima' : 'il guardiano NON vede il difetto'}`);
const errs = V.errors.length + R.errors.length;
if (errs) console.log('  pageerror: ' + [...V.errors, ...R.errors][0]);
const pass = !fuori.length && rossoVede && !errs;
console.log(pass ? '\n✅ PREDESTINATO-649 VERDE (e il rosso vede il difetto)' : '\n❌ PREDESTINATO-649 ROSSO' + (fuori.length ? ' · fuori attesa: ' + fuori.join(' | ') : '') + (!rossoVede ? ' · il braccio rosso non separa' : ''));
await browser.close(); srv.close();
process.exit(pass ? 0 : 1);
