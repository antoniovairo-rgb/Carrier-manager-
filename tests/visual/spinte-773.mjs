#!/usr/bin/env node
/* [giro 773 · PO-1027] GUARDIANO «LA SPINTA DEL PROCURATORE GUARDA L'ULTIMA STAGIONE» — non-gate, carriera.
 * Causa: spinta769 (src/03) considerava «in scadenza» ogni contratto con expiresAtSeason - stagione <= 1, quindi anche un
 * biennale appena firmato era motivo per forzare (wi_procuratore_push). Il procuratore (giro 772) usa «ultima stagione».
 *   S1 biennale   contratto di due stagioni appena firmato (scade la stagione dopo): nessuna spinta, impulso che forza assente
 *   S2 ultima     contratto all'ultima stagione: spinta e impulso presenti (come prima)
 *   S3 lungo      tre stagioni: nessuna spinta (come prima)
 *   S4 scaduto    contratto gia' scaduto: la spinta resta (come prima)
 *   S5 vecchio    contratto col solo `years` (salvataggi sintetici): years 1 spinge, years 2 no (come prima)
 *   S6 accordo    spinta769 e contrattoInScadenza772 dicono la stessa cosa su biennale, ultima e lungo
 * Rosso: window.__CPM_NO_G773 = soglia di prima (<= 1 stagione): devono cadere S1 e S6.
 * Uso: node spinte-773.mjs · CPM_PROVA_ROSSO=1 node spinte-773.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const CLUB = { id: 'i01', n: 'FC Partenope', a: 'PRT', p: 80, c: '#0ea5e9', c2: '#ffffff', nat: '🇮🇹', lg: 'Lega A' };
const BASE = { name: 'Sim Biennale', nation: 'Italia', avatarId: 0, proStatus: 'pro', proSeason: 1, season: 3, week: 10, age: 25, ovr: 80, tutorialDone: true, club: CLUB,
  stats: { 'velocità': 78, tecnica: 79, fisico: 76, 'mentalità': 78, tiro: 81, passaggio: 78, dribbling: 80, posizionamento: 79 },
  form: 75, morale: 70, fatigue: 10, popularity: 55, coachTrust: 70, value: 20, history: [{ season: 1, clubId: 'i01' }, { season: 2, clubId: 'i01' }],
  contract: { duration: 2, wage: 30000, expiresAtSeason: 4 }, bankBalance: 500000,
  hasAgent: true, agent: { name: 'Marco Bellini', rapport: 60, memory: { amb: [], note: [] } } };
const BIENNALE = { duration: 2, wage: 30000, expiresAtSeason: 4 }, ULTIMA = { duration: 1, wage: 30000, expiresAtSeason: 3 }, LUNGO = { duration: 3, wage: 30000, expiresAtSeason: 5 };
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();

async function giro(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G773 = true;
    localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: BASE, rosso });
  for (let t = 0; t < 3; t++) { try { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 });
  await sleep(800);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  const S = await page.evaluate(() => window.__CPM_CAREER.snapshot());
  const pur = { ...S, agentInit: { k: null, s: 0, w: 0 }, agent: { ...S.agent, memory: { amb: [], note: [] } }, impMem: {}, dich769: null, transferListed: false, week: 10, contractExpired: false };
  const mis = (p) => page.evaluate((p) => { const im = WEEKLY_IMPULSES.find(x => x.id === 'wi_procuratore_push'); let push; try { push = !!im.cond(p); } catch (e) { push = 'err:' + e.message; }
    return { spinta: window.__CPM_VOL769(p).spinta, push, proc: contrattoInScadenza772(p) }; }, p);
  const o = { S1: await mis({ ...pur, contract: BIENNALE }), S2: await mis({ ...pur, contract: ULTIMA }), S3: await mis({ ...pur, contract: LUNGO }),
    S4: await mis({ ...pur, contract: { duration: 2, wage: 30000, expiresAtSeason: 2 }, contractExpired: true }),
    S5: { y1: await mis({ ...pur, contract: { wage: 30000, years: 1 } }), y2: await mis({ ...pur, contract: { wage: 30000, years: 2 } }) } };
  await ctx.close();
  const ok = {
    S1: o.S1.spinta === false && o.S1.push === false,
    S2: o.S2.spinta === true && o.S2.push === true,
    S3: o.S3.spinta === false && o.S3.push === false,
    S4: o.S4.spinta === true,
    S5: o.S5.y1.spinta === true && o.S5.y2.spinta === false,
    S6: ['S1', 'S2', 'S3'].every(k => o[k].spinta === o[k].proc),
  };
  return { o, ok, err };
}

let exitCode = 0;
const ROSSI = ['S1', 'S6'];
if (!process.env.CPM_SOLO_ROSSO) {
  const v = await giro(false);
  console.log('VERDE', JSON.stringify(v.o));
  for (const k of Object.keys(v.ok)) console.log(`  ${v.ok[k] ? '✅' : '❌'} ${k}`);
  if (v.err.length) console.log('  pageerror:', v.err.slice(0, 3).join(' | '));
  if (!Object.values(v.ok).every(Boolean) || v.err.length) exitCode = 1;
}
if (process.env.CPM_PROVA_ROSSO || process.env.CPM_SOLO_ROSSO) {
  const x = await giro(true);
  console.log('ROSSO', JSON.stringify(x.o));
  const cadute = ROSSI.filter(k => !x.ok[k]);
  console.log(`ROSSO __CPM_NO_G773 → cadono ${cadute.join(',') || '-'} (${cadute.length}/${ROSSI.length}) ${cadute.length === ROSSI.length ? '✅' : '❌'}`);
  if (cadute.length !== ROSSI.length) exitCode = 1;
}
console.log(exitCode ? 'SPINTE-773: ❌ ROSSO' : 'SPINTE-773: ✅ VERDE');
await browser.close(); srv.close(); process.exit(exitCode);
