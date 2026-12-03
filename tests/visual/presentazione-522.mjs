#!/usr/bin/env node
/* [giro 522 · PO-659, residuo di PO-214] GUARDIANO: con «Simula» la presentazione al club nuovo non resta un riquadro in Home.
   Salvataggio S12, presentedClub azzerato (= appena arrivato), settimana gia' vissuta; percorso del giocatore: tasto «Simula» della Home
   → prompt della partita → «Simula e avanza la settimana».
   VERDE: si apre la sala stampa della presentazione PRIMA della simulazione (settimana ferma); si risponde (domanda, rilancio, prima
   pagina) e solo allora la partita si simula e la settimana avanza, con presentedClub = club attuale.
   ROSSO (__CPM_NO_G522): la settimana avanza senza sala stampa e presentedClub resta vuoto (= il difetto di PO-659).
   Uso: node presentazione-522.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(); const b = await launchBrowser(); const esito = {};
const leggi = (page) => page.evaluate(() => { let p = null; try { const s = JSON.parse(localStorage.getItem('cpm-v3')); p = s.player || s; } catch (e) {} return { pres: p ? (p.presentedClub || '') : null, club: p && p.club ? p.club.id : null, week: p ? p.week : null, card: !!document.querySelector('[data-cpm="presentazione484"]') }; });
const sala = (page) => page.evaluate(() => ({ etichetta: [...document.querySelectorAll('[data-cpm="risposta24"]')].some(e => /Sono qui per vincere qualcosa/.test(e.innerText)), risposte: document.querySelectorAll('[data-cpm="risposta24"]').length }));
for (const rosso of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(s => { window.__CPM_GLB = false; window.__CPM_REC = true; if (s.r) window.__CPM_NO_G522 = 1; const c = { ...s }; delete c.r; localStorage.setItem('cpm-v3', JSON.stringify(c)); }, { ...save, r: rosso });
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.patch({ presentedClub: '', weekLived: true }));
  await sleep(1500);
  const prima = await leggi(page);
  let passi = [];
  try { await page.locator('[data-cpm="simula-v2"]').first().click({ timeout: 6000 }); passi.push('simula-v2'); } catch (e) { passi.push('simula-v2 KO'); }
  await sleep(1500);
  try { await page.locator('[data-cpm="simula-conferma"]').first().click({ timeout: 6000 }); passi.push('simula-conferma'); } catch (e) { passi.push('simula-conferma KO'); }
  await sleep(2000);
  const s0 = await sala(page); const durante = await leggi(page);
  let risp = 0;
  if (s0.risposte) {
    for (let k = 0; k < 2; k++) { try { await page.locator('[data-cpm="risposta24"]').first().click({ timeout: 5000 }); risp++; } catch (e) {} await sleep(900); }
    const pp = await page.evaluate(() => !!document.querySelector('[data-cpm="prima-pagina24"]'));
    if (pp) { try { await page.getByRole('button', { name: 'Chiudi', exact: true }).first().click({ timeout: 5000 }); risp++; } catch (e) {} }
  }
  await sleep(3500);
  const dopo = await leggi(page);
  const _e = { passi, prima, sala: s0, durante, risp, dopo };
  console.log((rosso ? 'rosso ' : 'verde ') + JSON.stringify(_e));
  esito[rosso ? 'rosso' : 'verde'] = _e; await ctx.close();
}
await b.close(); srv.close();
const V = esito.verde, R = esito.rosso, g = [];
if (!(V.prima.card && V.prima.pres === '')) g.push('cieco: la Home non mostra la presentazione in sospeso ' + JSON.stringify(V.prima));
if (!(V.sala.etichetta && V.sala.risposte >= 3)) g.push('verde: «Simula» non apre la sala stampa della presentazione ' + JSON.stringify(V.sala));
if (!(V.durante.week === V.prima.week)) g.push('verde: la settimana e\' avanzata prima della sala stampa ' + JSON.stringify(V.durante));
if (!(V.risp >= 3)) g.push('verde: domanda, rilancio e prima pagina non percorsi ' + V.risp);
if (!(V.dopo.pres && V.dopo.pres === V.dopo.club)) g.push('verde: presentedClub non registrato ' + JSON.stringify(V.dopo));
if (!(V.dopo.week === V.prima.week + 1)) g.push('verde: dopo la sala stampa la partita non si e\' simulata ' + JSON.stringify(V.dopo));
if (!(R.dopo.week === R.prima.week + 1 && !R.sala.etichetta && R.dopo.pres === '' && R.dopo.card)) g.push('rosso: il difetto non si vede a guardiano spento ' + JSON.stringify(R));
if (g.length) { console.log('❌ presentazione-522'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ presentazione-522 verde (e il rosso si vede)');
