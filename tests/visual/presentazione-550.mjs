#!/usr/bin/env node
/* [giro 550 · PO-673 «C'è il rischio che si perda la presentazione alla nuova squadra. Troppo nascosta»] GUARDIANO sul salvataggio di
   prova S12 (fixture) con presentedClub azzerato = appena FIRMATO col club (non in prestito: quel caso lo giudica home-484). Copre
   i casi che home-484 non vede: la settimana CON la partita (W38, dove ci sono anche «Da decidere» e il riquadro della prossima
   partita) e la settimana senza (W3), al telefono 412x915 e al PC 1280x900.
   VERDE: la card [data-cpm="presentazione484"] e' la prima cosa sotto la testata (sopra «Da decidere», il tasto principale, la
   prossima partita e la scheda giocatore), card e tasto «Vai in sala stampa» dentro la vista senza scorrere; al telefono il tocco
   sul tasto della card apre la sala stampa della presentazione.
   ROSSO: window.__CPM_NO_G484 (la Home di prima del giro 484, card dopo la scheda giocatore) DEVE essere bocciato: card fuori vista
   e sotto la scheda. Il giro 550 non cambia il gioco: il rosso e' l'interruttore che esiste gia'.
   «Non giudicato» (card, tasto o scheda non trovati) = rosso. Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node presentazione-550.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(); const b = await launchBrowser(); const esito = { verde: [], rosso: [] }; const errori = [];
const CASI = [[412, 915, 3], [412, 915, 38], [1280, 900, 38]];
for (const rosso of [false, true]) for (const [w, h, week] of CASI) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  page.on('pageerror', e => errori.push(`${rosso ? 'rosso' : 'verde'} ${w} W${week}: ${e.message}`));
  await page.addInitScript(s => { window.__CPM_GLB = false; if (s.r) window.__CPM_NO_G484 = 1; const c = { ...s }; delete c.r; localStorage.setItem('cpm-v3', JSON.stringify(c)); }, { ...save, r: rosso });
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate((wk) => window.__CPM_CAREER.patch({ presentedClub: '', week: wk }), week);
  await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach(e => { if (e.scrollTop > 0) e.scrollTop = 0; }); }); await sleep(600);
  const m = await page.evaluate(() => {
    const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bot: Math.round(r.bottom), dentro: r.height > 0 && r.top >= 0 && r.bottom <= innerHeight }; };
    const card = document.querySelector('[data-cpm="presentazione484"]');
    const tasto = card ? [...card.querySelectorAll('button')].find(x => /Vai in sala stampa/i.test(x.innerText)) : null;
    const sotto = {}; for (const k of ['scelte199', 'avanza23', 'prossima-v2', 'eroe-v2']) sotto[k] = R(document.querySelector(`[data-cpm="${k}"]`));
    return { vh: innerHeight, card: R(card), tasto: R(tasto), sotto };
  });
  let sala = null;
  if (w === 412 && m.tasto) {
    try { await page.locator('[data-cpm="presentazione484"] button', { hasText: 'Vai in sala stampa' }).first().click({ timeout: 5000 }); } catch (e) {}
    await sleep(1800);
    sala = await page.evaluate(() => ({ pres: [...document.querySelectorAll('[data-cpm="risposta24"]')].some(e => /Sono qui per vincere qualcosa/.test(e.innerText)), risposte: document.querySelectorAll('[data-cpm="risposta24"]').length }));
  }
  const r = { w, h, week, ...m, sala }; console.log((rosso ? 'rosso ' : 'verde ') + JSON.stringify(r));
  if (!rosso && w === 412 && week === 38) await page.screenshot({ path: new URL('./out/presentazione-550.png', import.meta.url).pathname }).catch(() => {});
  esito[rosso ? 'rosso' : 'verde'].push(r); await ctx.close();
}
await b.close(); srv.close();
const g = [];
for (const r of esito.verde) {
  const k = `verde ${r.w}x${r.h} W${r.week}`;
  if (!r.card || !r.tasto || !r.sotto['eroe-v2']) { g.push(k + ': non giudicato, card, tasto o scheda giocatore non trovati'); continue; }
  if (!r.card.dentro) g.push(k + ': card fuori dalla vista ' + JSON.stringify(r.card) + ' vh ' + r.vh);
  if (!r.tasto.dentro) g.push(k + ': tasto «Vai in sala stampa» fuori dalla vista ' + JSON.stringify(r.tasto));
  for (const [nome, s] of Object.entries(r.sotto)) if (s && s.top < r.card.bot) g.push(k + `: ${nome} sta sopra la card (${s.top} < ${r.card.bot})`);
  if (r.week === 38 && !r.sotto['scelte199'] && !r.sotto['prossima-v2']) g.push(k + ': non giudicato, la settimana con la partita non mostra ne\' «Da decidere» ne\' la prossima partita');
  if (r.w === 412 && (!r.sala || !r.sala.pres || r.sala.risposte < 3)) g.push(k + ': il tasto della card non apre la sala stampa della presentazione ' + JSON.stringify(r.sala));
}
for (const r of esito.rosso.filter(x => x.w === 412)) {
  const k = `rosso 412 W${r.week}`;
  if (!r.card || !r.sotto['eroe-v2']) { g.push(k + ': non giudicato, card o scheda giocatore non trovate'); continue; }
  if (r.card.dentro || r.card.top < r.sotto['eroe-v2'].top) g.push(k + ': col rosso la card dovrebbe tornare sotto la scheda, fuori vista ' + JSON.stringify({ card: r.card, eroe: r.sotto['eroe-v2'] }));
}
if (errori.length) g.push('errori di pagina: ' + errori.slice(0, 3).join(' | '));
if (g.length) { console.log('❌ presentazione-550'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ presentazione-550 verde (e il rosso si vede)');
