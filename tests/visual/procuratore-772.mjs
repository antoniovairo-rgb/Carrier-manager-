#!/usr/bin/env node
/* [giro 772 · PO-1026] GUARDIANO «IL PROCURATORE VEDE IL CONTRATTO IN SCADENZA» — non-gate, carriera.
 * Causa (trovata dal giro 769): agentHintCheck, agentInitiative e agentAdvice (src/06) leggevano `contract.years`, un campo che
 * nessun contratto del gioco scrive (il contratto vero e' {duration, wage, expiresAtSeason}) → il tema «scadenza» non si accendeva mai.
 *   G1 scheda      scheda Procuratore VERA: con il contratto all'ultima stagione compare «il contratto si avvicina alla scadenza»;
 *                  con due stagioni dopo questa no
 *   G2 iniziativa  agentInitiative sul salvataggio vero: ultima stagione → {contratto, scadenza}; penultima e lungo → mai «scadenza»
 *   G3 promemoria  senza procuratore, fuori mercato: ultima stagione → promemoria «rinnovo»; contratto lungo → nessuno
 *   G4 resto       coerenza col 769: col contratto in scadenza l'impulso che forza (wi_procuratore_push) c'e', dopo «Sto benissimo
 *                  qui.» (nota decisione «restare» di una settimana fa) no; l'iniziativa di parlare del rinnovo resta (restare = rinnovare)
 *   G5 vecchio     un contratto col solo `years` (salvataggi sintetici dei guardiani di prima) e' letto come prima
 * Rosso: window.__CPM_NO_G772 = lettura di prima (`contract.years`): devono cadere G1..G4.
 * Uso: node procuratore-772.mjs · CPM_PROVA_ROSSO=1 node procuratore-772.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const CLUB = { id: 'i01', n: 'FC Partenope', a: 'PRT', p: 80, c: '#0ea5e9', c2: '#ffffff', nat: '🇮🇹', lg: 'Lega A' };
const BASE = { name: 'Sim Scadenza', nation: 'Italia', avatarId: 0, proStatus: 'pro', proSeason: 1, season: 3, week: 10, age: 25, ovr: 80, tutorialDone: true, club: CLUB,
  stats: { 'velocità': 78, tecnica: 79, fisico: 76, 'mentalità': 78, tiro: 81, passaggio: 78, dribbling: 80, posizionamento: 79 },
  form: 75, morale: 70, fatigue: 10, popularity: 55, coachTrust: 70, value: 20, history: [{ season: 1, clubId: 'i01' }, { season: 2, clubId: 'i01' }],
  contract: { duration: 1, wage: 30000, expiresAtSeason: 3 }, bankBalance: 500000,
  hasAgent: true, agent: { name: 'Marco Bellini', rapport: 60, memory: { amb: [], note: [] } } };
const ULTIMA = { duration: 1, wage: 30000, expiresAtSeason: 3 }, PENULTIMA = { duration: 2, wage: 30000, expiresAtSeason: 4 }, LUNGO = { duration: 3, wage: 30000, expiresAtSeason: 5 };
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();

async function giro(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G772 = true;
    localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: BASE, rosso });
  for (let t = 0; t < 3; t++) { try { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 });
  await sleep(800);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  const o = {};
  // G1 — la scheda vera
  const scheda = async (c) => { await page.evaluate((c) => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} window.__CPM_CAREER.patch({ contract: c, matches: 0 }); window.__CPM_CAREER.goTab('agente'); }, c); await sleep(1300);
    return page.evaluate(() => document.body.innerText.includes('il contratto si avvicina alla scadenza')); };
  o.G1 = { ultima: await scheda(ULTIMA), lungo: await scheda(LUNGO) };
  const S = await page.evaluate(() => window.__CPM_CAREER.snapshot());
  const pur = { ...S, agentInit: { k: null, s: 0, w: 0 }, agent: { ...S.agent, memory: { amb: [], note: [] } }, impMem: {}, dich769: null, transferListed: false, week: 10 };
  // G2 — iniziativa
  const ini = (p) => page.evaluate((p) => { const r = agentInitiative(p); return r ? r.k + '/' + r.why : null; }, p);
  o.G2 = { ultima: await ini({ ...pur, contract: ULTIMA }), penultima: await ini({ ...pur, contract: PENULTIMA }), lungo: await ini({ ...pur, contract: LUNGO }) };
  // G3 — promemoria a chi non ha procuratore
  const hint = (c) => page.evaluate((p) => agentHintCheck(p).due, { ...pur, hasAgent: false, agent: null, agentHint: { n: 1, s: 2, w: 10 }, contract: c });
  o.G3 = { ultima: await hint(ULTIMA), lungo: await hint(LUNGO) };
  // G4 — coerenza col 769
  const push = (p) => page.evaluate((p) => { const im = WEEKLY_IMPULSES.find(x => x.id === 'wi_procuratore_push'); try { return !!im.cond(p); } catch (e) { return 'err:' + e.message; } }, p);
  const resto = { ...pur, contract: ULTIMA, agent: { ...pur.agent, memory: { amb: [], note: [{ k: 'decisione', v: 'restare', s: 3, w: 9 }] } } };
  o.G4 = { pushScadenza: await push({ ...pur, contract: ULTIMA }), pushResto: await push(resto), iniResto: await ini(resto),
    temiScadenza: await page.evaluate((p) => agentAdvice(p, p.agent).temi, { ...pur, contract: ULTIMA }) };
  // G5 — contratto col solo `years`
  o.G5 = { ini: await ini({ ...pur, contract: { wage: 30000, years: 1 } }), lungo: await ini({ ...pur, contract: { wage: 30000, years: 3 } }) };
  await ctx.close();
  const ok = {
    G1: o.G1.ultima === true && o.G1.lungo === false,
    G2: o.G2.ultima === 'contratto/scadenza' && o.G2.penultima !== 'contratto/scadenza' && o.G2.lungo !== 'contratto/scadenza',
    G3: o.G3.ultima === 'rinnovo' && o.G3.lungo !== 'rinnovo',
    G4: o.G4.pushScadenza === true && o.G4.pushResto === false && o.G4.iniResto === 'contratto/scadenza' && o.G4.temiScadenza.includes('scadenza'),
    G5: o.G5.ini === 'contratto/scadenza' && o.G5.lungo !== 'contratto/scadenza',
  };
  return { o, ok, err };
}

let exitCode = 0;
const ROSSI = ['G1', 'G2', 'G3', 'G4'];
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
  console.log(`ROSSO __CPM_NO_G772 → cadono ${cadute.join(',') || '-'} (${cadute.length}/${ROSSI.length}) ${cadute.length === ROSSI.length ? '✅' : '❌'}`);
  if (cadute.length !== ROSSI.length) exitCode = 1;
}
console.log(exitCode ? 'PROCURATORE-772: ❌ ROSSO' : 'PROCURATORE-772: ✅ VERDE');
await browser.close(); srv.close(); process.exit(exitCode);
