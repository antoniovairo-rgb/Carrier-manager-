#!/usr/bin/env node
/* [giro 922 · PO-714] GUARDIANO guida-922 — LA GUIDA DEL PRIMO GIORNO.
   Parole del PO: «un wizard per i nuovi player che spiega un po' tutte le funzionalita', in particolare il gioca i momenti salienti
   e anche l'avanzamento veloce, perche' non e' super intuitivo. Il nuovo player deve capire che cosa fare gia' dal primo giorno».
   Sul gioco vero (?cpmtest=1), telefono 412x915, carriera nuova (Primavera, stagione 1, settimana 1, tutorialDone false):
   A. la guida si apre in Home, ha 8 schede, ogni scheda sta nello schermo, e i testi nominano i tasti veri:
      «Avvia Stagione», «Vivi la Settimana», «Avanza Settimana», «Gioca solo i momenti salienti», «Simula e avanza la settimana»,
      «Vai al prossimo momento» — e ognuno di quei tasti esiste davvero nel sorgente della pagina;
   B. finita la guida, dall'ingranaggio ⚙️ il tasto «Rivedi la guida del primo giorno» la riapre dalla scheda 1, «Salta» la chiude;
   C. NON si apre sopra il wizard d'apertura stagione (regola 7.491): con la guida da vedere si preme «Avvia Stagione», il wizard
      si apre e la guida non c'e'; chiuso il wizard la guida torna.
   Braccio rosso: CPM_ROSSO=1 accende __CPM_NO_G922 (sei schede di prima, niente tasto, nessuna attesa): deve vedere il difetto
   (esce 0 se trova almeno un ko, 1 se resta verde = guardiano cieco), come flussi-115.
   «Non giudicato» = rosso. Foto: CPM_FOTO922=<cartella> (deviceScaleFactor 2).
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node guida-922.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'fs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = process.env.CPM_ROSSO === '1';
const FOTO = process.env.CPM_FOTO922 || '';
if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const fails = [], oks = [];
const ok = (c, m) => { (c ? oks : fails).push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const save = { phase: 'career', player: { name: 'Probe Uno', nation: 'Italia', avatarId: 3, proStatus: 'u18', season: 1, week: 1, weekLived: false, age: 17, ovr: 60,
  tutorialDone: false, goals: 0, assists: 0, matches: 0, matchHistory: [], totalMatches: 0,
  stats: { 'velocità': 60, tecnica: 60, fisico: 60, 'mentalità': 60, tiro: 60, passaggio: 60, dribbling: 60, posizionamento: 60 },
  form: 70, morale: 70, fatigue: 5 } };
const TASTI = ['Avvia Stagione', 'Vivi la Settimana', 'Avanza Settimana', 'Gioca solo i momenti salienti', 'Simula e avanza la settimana', 'Vai al prossimo momento'];
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const { page, errors } = await (async () => {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript((o) => { window.__CPM_GLB = false; if (o.r) window.__CPM_NO_G922 = 1; if (!sessionStorage.getItem('t922')) { sessionStorage.setItem('t922', '1'); localStorage.setItem('cpm-v3', JSON.stringify(o.s)); } }, { r: ROSSO, s: save });
  return { page, errors };
})();
const guida = () => page.evaluate(() => { const e = document.querySelector('[data-cpm="finestra230"]'); if (!e || !e.querySelector('[data-cpm="tutorial-avanti"]')) return null;
  const r = e.getBoundingClientRect(); return { passo: e.getAttribute('data-guida922'), testo: (e.innerText || '').replace(/\s+/g, ' '), top: r.top, bottom: r.bottom, h: innerHeight }; });
const attendi = async (f, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await f(); if (v) return v; await sleep(200); } return null; };
const foto = async (n) => { if (FOTO) await page.screenshot({ path: `${FOTO}/${n}.png` }); };
try {
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(2500);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 3000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 });

  console.log('C) la guida non si apre sopra il wizard d\'apertura');
  const g0 = await attendi(guida, 10000);
  ok(!!g0, 'la guida si apre al primo ingresso in Home');
  /* clic DOM sul tasto «Avvia Stagione» sotto la guida: e' il modo in cui il wizard puo' trovarsi aperto con la guida da vedere */
  const cliccato = await page.evaluate(() => { const c = [...document.querySelectorAll('button')].filter(b => /Avvia Stagione/i.test(b.textContent || '')); const t = c[c.length - 1]; if (!t) return false; t.click(); return true; });
  ok(cliccato, '«Avvia Stagione» trovato nella Home');
  const wiz = await attendi(() => page.evaluate(() => /Passo \d+ di \d+|APERTURA STAGIONE/i.test(document.body.innerText || '')), 6000);
  ok(!!wiz, 'il wizard d\'apertura si apre');
  const sopra = await guida();
  ok(wiz && !sopra, `col wizard aperto la guida non c'e' (${sopra ? 'presente, scheda ' + sopra.passo : 'assente'})`);
  await foto('922-wizard-senza-guida');
  /* si chiude il wizard risolvendo l'apertura con lo stesso percorso del simulatore di carriera */
  await page.evaluate(() => { try { window.__CPM_CAREER.resolveOpening(); } catch (e) {} });
  await sleep(600);
  await page.evaluate(() => { const c = [...document.querySelectorAll('button')].filter(b => /Si parte!/.test(b.textContent || '')); if (c.length) c[c.length - 1].click(); });
  await sleep(600);
  const torna = await attendi(async () => { const v = await page.evaluate(() => !/Passo \d+ di \d+/i.test(document.body.innerText || '')); return v ? guida() : null; }, 8000);
  ok(!!torna, 'chiuso il wizard la guida torna');

  console.log('A) schede, misura, testi');
  const visti = []; let g = await guida();
  for (let i = 0; i < 12 && g; i++) {
    visti.push(g); await foto(`922-scheda-${i + 1}`);
    const ultimo = await page.evaluate(() => /Inizia la carriera|Torna al gioco/.test(document.querySelector('[data-cpm="tutorial-avanti"]')?.textContent || ''));
    await page.click('[data-cpm="tutorial-avanti"]'); await sleep(350);
    if (ultimo) break; g = await guida();
  }
  ok(visti.length === 8, `schede viste: ${visti.length} (attese 8)`);
  ok(visti.every((v, i) => v.passo === String(i)), 'ogni scheda dichiara il suo numero (data-guida922)');
  const fuori = visti.filter(v => v.top < 0 || v.bottom > v.h);
  ok(visti.length > 0 && fuori.length === 0, `ogni scheda sta nello schermo 412x915 (${fuori.length} fuori)`);
  const tutto = visti.map(v => v.testo).join(' ');
  const sorgente = await page.evaluate(() => [...document.scripts].map(s => s.textContent || '').join('\n'));
  for (const t of TASTI) { ok(tutto.includes(t), `la guida nomina «${t}»`); ok(sorgente.split(t).length > 2, `«${t}» esiste nel gioco fuori dalla guida`); }
  ok(/⚙️/.test(tutto), 'la guida dice dove rivederla (ingranaggio)');
  ok(!(await guida()), 'finita la guida, la guida si chiude');

  console.log('B) si riapre dall\'ingranaggio e si salta');
  const ing = await page.evaluate(() => { const c = [...document.querySelectorAll('button[aria-label="Opzioni"]')].filter(b => b.getBoundingClientRect().width > 0); if (!c.length) return false; c[0].click(); return true; });
  ok(ing, 'ingranaggio trovato');
  await sleep(700);
  const riv = await attendi(() => page.evaluate(() => { const e = document.querySelector('[data-cpm="guida922-rivedi"]'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { w: Math.round(r.width), h: Math.round(r.height), libero: !!h && (h === e || e.contains(h)), sopra: h ? (h.tagName + ' ' + (h.getAttribute('data-cpm') || h.className || '')).slice(0, 60) : null }; }), 4000);
  ok(!!riv, `nelle impostazioni c'e' «Rivedi la guida del primo giorno»${riv ? ' (' + riv.w + 'x' + riv.h + ')' : ''}`);
  ok(!!riv && riv.h >= 44, 'il tasto e\' alto almeno 44 px');
  ok(!!riv && riv.libero, `il tasto si tocca: al suo centro c'e' lui (${riv ? riv.sopra : '-'})`);
  await foto('922-impostazioni');
  if (riv) { await page.evaluate(() => document.querySelector('[data-cpm="guida922-rivedi"]').click()); await sleep(700); }
  const rg = await attendi(guida, 4000);
  ok(!!rg && rg.passo === '0', `la guida riparte dalla scheda 1 (${rg ? rg.passo : 'assente'})`);
  await foto('922-riaperta');
  if (rg) { await page.evaluate(() => document.querySelector('[data-cpm="tutorial-salta"]').click()); await sleep(500); }
  ok(!!rg && !(await guida()), '«Salta» la chiude');
  ok(errors.length === 0, `nessun errore di pagina (${errors.length}${errors.length ? ': ' + errors[0] : ''})`);
} catch (e) { ok(false, 'eccezione: ' + String(e && e.message || e).slice(0, 200)); }
await browser.close(); srv.close();
console.log(`\n[${ROSSO ? 'ROSSO' : 'VERDE'}] guida-922: ${oks.length} ok · ${fails.length} ko`);
if (ROSSO) { console.log(fails.length ? 'braccio rosso: il guardiano vede il difetto (atteso)' : 'braccio rosso VERDE: il guardiano e\' cieco'); process.exit(fails.length ? 0 : 1); }
process.exit(fails.length ? 1 : 0);
