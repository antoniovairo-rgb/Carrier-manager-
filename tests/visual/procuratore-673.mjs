#!/usr/bin/env node
/* [giro 673 PO-819] GUARDIANO: l'obiettivo del procuratore e' FISSO nella stagione.
   Causa misurata: agentHirePatch (src/06) chiedeva `agentPlanFor`, che vive dentro CareerApp → sempre `agentPlan:null`
   a ogni ingaggio; la scheda ricalcolava il piano dal valore di oggi a ogni apertura → «+€0» per sempre.
   Salvataggio S12 (pro, carriera giocata). Due casi per braccio:
   A) cambio procuratore dalla scheda VERA (Cambia procuratore → Chiudo il rapporto → Scelgo lui), poi il valore sale di 2 mln:
      VERDE = agentPlan scritto alla firma, base invariata dopo la salita, riga «+€2 mln su …»;
   B) rete di sicurezza: un pro con procuratore e agentPlan tolto riceve il piano della stagione una volta.
   ROSSO (__CPM_NO_G673): piano nullo in A e in B, riga «+€0» dopo la salita. Uso: node procuratore-673.mjs (CPM_SOLO=verde|rosso) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const BRACCI = process.env.CPM_SOLO ? [process.env.CPM_SOLO] : ['verde', 'rosso'];
const srv = await startServer(); const b = await launchBrowser();
const leggi = () => { const p = window.__CPM_CAREER.snapshot(); const t = [...document.querySelectorAll('div')].filter(d => !d.children.length && / su \+€/.test(d.textContent)).map(d => d.textContent.trim()); return { value: p.value, plan: p.agentPlan || null, riga: t[0] || null }; };
async function braccio(br) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e)));
  await page.addInitScript(s => { window.__CPM_GLB = false; if (s.br === 'rosso') window.__CPM_NO_G673 = 1; try { localStorage.setItem('cpm-v3', JSON.stringify(s.save)); } catch (e) {} }, { br, save });
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => { window.__CPM_CAREER.patch({ bankBalance: 1e7 }); window.__CPM_CAREER.goTab('agente'); }); await sleep(1500);
  const clk = async t => { const ok = await page.evaluate(t => { const bs = [...document.querySelectorAll('button')].filter(x => x.textContent.includes(t)); const x = bs[bs.length - 1]; if (x) { x.click(); return true; } return false; }, t); await sleep(1000); return ok; };
  const clic = [await clk('Cambia procuratore'), await clk('Chiudo il rapporto'), await clk('Scelgo lui')];
  await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} window.__CPM_CAREER.goTab('agente'); }); await sleep(1200);
  const firma = await page.evaluate(leggi);
  await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); window.__CPM_CAREER.patch({ value: Math.round(((p.value || 1) + 2) * 100) / 100 }); }); await sleep(600);
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(500); await page.evaluate(() => window.__CPM_CAREER.goTab('agente')); await sleep(1200);
  const salita = await page.evaluate(leggi);
  await page.evaluate(() => window.__CPM_CAREER.patch({ agentPlan: null })); await sleep(1200);
  const rete = await page.evaluate(leggi);
  await ctx.close();
  return { clic, firma, salita, rete, errori };
}
const esito = {}; for (const br of BRACCI) esito[br] = await braccio(br);
await b.close(); srv.close();
let rosso = false; const msg = [];
for (const [br, e] of Object.entries(esito)) {
  console.log(br, JSON.stringify(e));
  if (!e.clic.every(Boolean)) { rosso = true; msg.push(`${br}: non giudicato, la scheda del cambio non risponde (${e.clic})`); continue; }
  if (e.errori.length) { rosso = true; msg.push(`${br}: errori di pagina ${e.errori.length}`); }
  if (br === 'verde') {
    if (!e.firma.plan) { rosso = true; msg.push('verde A: piano nullo alla firma'); }
    if (!e.salita.plan || !e.firma.plan || e.salita.plan.base !== e.firma.plan.base) { rosso = true; msg.push('verde A: la base del piano si e\' spostata col valore'); }
    if (!e.salita.riga || !/^\+€2 mln/.test(e.salita.riga)) { rosso = true; msg.push(`verde A: riga «${e.salita.riga}» invece di «+€2 mln su …»`); }
    if (!e.rete.plan || e.rete.plan.season !== e.firma.plan?.season) { rosso = true; msg.push('verde B: la rete di sicurezza non ha scritto il piano'); }
  } else {
    if (e.firma.plan || e.rete.plan) { rosso = true; msg.push('rosso: il piano c\'e\' anche con l\'interruttore (l\'interruttore non spegne)'); }
    if (!e.salita.riga || !/^\+€0 /.test(e.salita.riga)) { rosso = true; msg.push(`rosso: riga «${e.salita.riga}», il difetto di prima («+€0») non si vede`); }
  }
}
console.log(rosso ? '❌ procuratore-673 ROSSO\n - ' + msg.join('\n - ') : `✅ procuratore-673 VERDE (${BRACCI.join(' + ')})`);
process.exit(rosso ? 1 : 0);
