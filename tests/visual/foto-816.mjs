#!/usr/bin/env node
/* [giro 816 · PO-1018] foto dell'Ufficio a 412 px sull'accademia: node foto-816.mjs <file.png> (stessa base del guardiano acquisti-759). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const out = process.argv[2] || 'out/foto-816.png';
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const P = { name: 'Sim Vivaio', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 6, week: 3, age: 24, ovr: 74, tutorialDone: true, club: CLUB, hasAgent: true,
  stats: { 'velocità': 74, tecnica: 74, fisico: 74, 'mentalità': 74, tiro: 74, passaggio: 74, dribbling: 74, posizionamento: 74 },
  form: 70, morale: 72, fatigue: 10, popularity: 40, coachTrust: 60, contract: { duration: 3, wage: 30000, expiresAtSeason: 8 }, bankBalance: 2500000, beni24: ['casa'],
  academy24: { name: 'Accademia Vivaio', founded: 3, grads: [{ n: 'Marco Rossi', pos: 'CEN', r: 61, s: 3 }, { n: 'Luca Bianchi', pos: 'ATT', r: 66, s: 4 }, { n: 'Paolo Verdi', pos: 'DIF', r: 63, s: 5 }], tot: 3, paused: false } };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
await page.addInitScript(({ s }) => { window.__CPM_GLB = false; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: P });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
await sleep(1200); try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(800);
await page.evaluate(() => window.__CPM_CAREER.goTab('ufficio')); await sleep(1000);
await page.evaluate(() => { const e = document.querySelector('[data-cpm="accademia24"]'); if (e) e.scrollIntoView({ block: 'center' }); }); await sleep(600);
const r = await page.evaluate(() => { const e = document.querySelector('[data-cpm="accademia24"]').getBoundingClientRect(); return { y: e.top, h: e.height }; });
const y = Math.max(0, r.y - 120), h = Math.min(915 - y, r.h + 240);
await page.screenshot({ path: out, clip: { x: 0, y, width: 412, height: h } }); console.log('foto ' + out + ' ' + JSON.stringify(r));
await browser.close(); srv.close();
