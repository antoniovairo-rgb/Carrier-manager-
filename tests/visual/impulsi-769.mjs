#!/usr/bin/env node
/* [giro 769 · PO-1023, foto PO 08/12 sett. 20 FC Partenope: «3 secondi prima gli avevo detto che stavo bene qui. L'impulso non ha
 * alcun senso, deve avere una logica.»] GUARDIANO «GLI IMPULSI NON SMENTISCONO CIO' CHE HAI APPENA DETTO» — non-gate, carriera.
 *   T1 foto     sul confronto VERO col procuratore (modale «Il confronto», click su «Sto benissimo qui.» e «Chiudi») la condizione di
 *               wi_procuratore_push passa da vera (contratto in scadenza: c'e' una ragione) a falsa; idem «c'e' un club interessato»
 *   T2 ragione  senza ragione (contratto lungo, pagato il giusto, non in lista, nessuna richiesta) il procuratore non forza; con
 *               scadenza / sottopagato / in lista / «vorrei contare di piu'» si'; dopo «guardiamoci intorno» (discrezione) no;
 *               la dichiarazione scade dopo 12 settimane
 *   T3 offerta  rifiutare un'offerta VERA (modale, «Rifiuta») scrive la volonta' di restare e spegne la spinta
 *   T4 calendario «Sosta per le nazionali» solo nelle soste vere, «È il tuo compleanno» solo nella settimana del compleanno
 * Rosso: window.__CPM_NO_G769 = condizioni di prima (deve far cadere T1..T4).
 * Uso: node impulsi-769.mjs · CPM_PROVA_ROSSO=1 node impulsi-769.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const CLUB = { id: 'i01', n: 'FC Partenope', a: 'PRT', p: 80, c: '#0ea5e9', c2: '#ffffff', nat: '🇮🇹', lg: 'Lega A' };
const BASE = { name: 'Sim Volonta', nation: 'Italia', avatarId: 0, proStatus: 'pro', proSeason: 1, season: 3, week: 20, age: 25, ovr: 80, tutorialDone: true, club: CLUB,
  stats: { 'velocità': 78, tecnica: 79, fisico: 76, 'mentalità': 78, tiro: 81, passaggio: 78, dribbling: 80, posizionamento: 79 },
  form: 75, morale: 70, fatigue: 10, popularity: 55, coachTrust: 70, value: 20, history: [{ season: 1, clubId: 'i01' }, { season: 2, clubId: 'i01' }],
  contract: { duration: 3, wage: 30000, expiresAtSeason: 3 }, bankBalance: 500000,
  hasAgent: true, agent: { name: 'Marco Bellini', rapport: 60, memory: { amb: [], note: [] } }, agentCheckin: { due: true, s: 3, w: 20 } };
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();

async function giro(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G769 = true;
    localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: BASE, rosso });
  for (let t = 0; t < 3; t++) { try { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 });
  await sleep(800);
  const cond = (id, p) => page.evaluate(({ id, p }) => { const im = WEEKLY_IMPULSES.find(x => x.id === id); try { return !!im.cond(p || window.__CPM_CAREER.snapshot()); } catch (e) { return 'err:' + e.message; } }, { id, p });
  const o = {};
  // T1 — il caso della foto, sul modale vero
  { const prima = await cond('wi_procuratore_push'); const primaClub = await cond('wi_procuratore');
    let cliccato = false;
    try { await page.getByRole('button', { name: 'Sto benissimo qui.' }).first().click({ timeout: 15000 }); await sleep(400);
      await page.getByRole('button', { name: 'Chiudi' }).first().click({ timeout: 8000 }); cliccato = true; } catch (e) { o.t1err = String(e.message).slice(0, 120); }
    await sleep(700);
    const snap = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    const nota = ((snap.agent && snap.agent.memory && snap.agent.memory.note) || [])[0] || null;
    o.T1 = { prima, primaClub, cliccato, nota, dopo: await cond('wi_procuratore_push'), dopoClub: await cond('wi_procuratore') }; }
  // T2 — ragione per forzare (funzioni vere sulla condizione vera)
  { const S = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    const nudo = { ...S, agent: { ...S.agent, memory: { amb: [], note: [] } }, impMem: {}, dich769: null, contract: { duration: 4, wage: 30000, expiresAtSeason: 6 }, transferListed: false };
    const nota = (v, w) => ({ ...nudo, agent: { ...nudo.agent, memory: { amb: [], note: [{ k: 'decisione', v, s: 3, w }] } } });
    o.T2 = { senza: await cond('wi_procuratore_push', nudo), scadenza: await cond('wi_procuratore_push', { ...nudo, contract: { duration: 3, wage: 30000, expiresAtSeason: 3 } }),
      sottopagato: await cond('wi_procuratore_push', { ...nudo, contract: { duration: 4, wage: 3000, expiresAtSeason: 6 } }),
      lista: await cond('wi_procuratore_push', { ...nudo, transferListed: true }), ruolo: await cond('wi_procuratore_push', nota('ruolo', 19)),
      esplora: await cond('wi_procuratore_push', { ...nota('esplora', 19), contract: { duration: 3, wage: 30000, expiresAtSeason: 3 } }),
      scaduta: await cond('wi_procuratore_push', { ...nota('restare', 5), contract: { duration: 3, wage: 30000, expiresAtSeason: 3 } }),
      exClubFelice: await cond('wi_procuratore_push', { ...nudo, contract: { duration: 3, wage: 30000, expiresAtSeason: 3 }, impMem: { wi_ex_club: { c: 0, s: 3, w: 18, a: 2 * 38 + 18 } } }) }; }
  // T3 — rifiuto di un'offerta vera
  { await page.evaluate((b) => window.__CPM_CAREER.patch({ agent: b.agent, impMem: {}, dich769: null, contract: { duration: 3, wage: 30000, expiresAtSeason: 3 }, week: 20 }), BASE); await sleep(300);
    const prima = await cond('wi_procuratore_push');
    const aperta = await page.evaluate(() => window.__CPM_CAREER.forceOffer()); await sleep(600);
    let rifiutata = false; try { await page.getByRole('button', { name: 'Rifiuta' }).first().click({ timeout: 8000 }); rifiutata = true; } catch (e) { o.t3err = String(e.message).slice(0, 120); }
    await sleep(700); try { await page.getByRole('button', { name: /Resto qui|Avanti/ }).first().click({ timeout: 3000 }); } catch (e) {}
    const snap = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    o.T3 = { prima, aperta, rifiutata, dich: snap.dich769 || null, dopo: await cond('wi_procuratore_push') }; }
  // T4 — calendario: soste e compleanno
  { const S = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    const bw = await page.evaluate((n) => (Math.abs(hashStr(n + '_bday')) % 30) + 3, S.name);
    const libero = { ...S, calendar: [], popularity: 60 };
    o.T4 = { bw, sosta19: await cond('wi_sosta_nazionali', { ...libero, week: 19 }), sosta12: await cond('wi_sosta_nazionali', { ...libero, week: 12 }),
      bday: await cond('wi_compleanno_tifosi', { ...libero, week: bw }), altra: await cond('wi_compleanno_tifosi', { ...libero, week: bw === 20 ? 21 : 20 }) }; }
  await ctx.close();
  const ok = {
    T1: o.T1.prima === true && o.T1.primaClub === true && o.T1.cliccato && !!o.T1.nota && o.T1.nota.v === 'restare' && o.T1.dopo === false && o.T1.dopoClub === false,
    T2: o.T2.senza === false && o.T2.scadenza === true && o.T2.sottopagato === true && o.T2.lista === true && o.T2.ruolo === true && o.T2.esplora === false && o.T2.scaduta === true && o.T2.exClubFelice === false,
    T3: o.T3.prima === true && o.T3.aperta === true && o.T3.rifiutata && !!o.T3.dich && o.T3.dich.v === 'restare' && o.T3.dopo === false,
    T4: o.T4.sosta19 === true && o.T4.sosta12 === false && o.T4.bday === true && o.T4.altra === false,
  };
  return { o, ok, err };
}

let exitCode = 0;
const v = await giro(false);
console.log('VERDE', JSON.stringify(v.o));
for (const k of Object.keys(v.ok)) console.log(`  ${v.ok[k] ? '✅' : '❌'} ${k}`);
if (v.err.length) console.log('  pageerror:', v.err.slice(0, 3).join(' | '));
if (!Object.values(v.ok).every(Boolean) || v.err.length) exitCode = 1;
if (process.env.CPM_PROVA_ROSSO) {
  const x = await giro(true);
  console.log('ROSSO', JSON.stringify(x.o));
  const cadute = Object.keys(x.ok).filter(k => !x.ok[k]);
  console.log(`ROSSO __CPM_NO_G769 → cadono ${cadute.join(',') || '-'} (${cadute.length}/${Object.keys(x.ok).length}) ${cadute.length === Object.keys(x.ok).length ? '✅' : '❌'}`);
  if (cadute.length !== Object.keys(x.ok).length) { exitCode = 1; console.log('  restano verdi:', Object.keys(x.ok).filter(k => x.ok[k]).join(',')); }
}
console.log(exitCode ? 'IMPULSI-769: ❌ ROSSO' : 'IMPULSI-769: ✅ VERDE');
await browser.close(); srv.close(); process.exit(exitCode);
