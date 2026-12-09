#!/usr/bin/env node
/* [giro 918 · PO-1118] GUARDIANO: la serie dei rigori e la serata di presentazione non nominano un compagno infortunato.
   P  puro: per i club con tre infortunati scelti a mano (anche fra i nove battitori), nomiRigoristi918 non li contiene e conserva 9 nomi.
   S  carriera vera: presBeats (serata) non chiama gli infortunati; senza infortunati chiama i soliti (sonda non cieca).
   ST statico: LiveMatch usa nomiRigoristi918 e ferito918/rosaInCampo914 nelle due scene.
   ROSSO (CPM_PROVA_ROSSO=1): __CPM_NO_G918 -> rigori e serata nominano gli infortunati: devono cadere P e S. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO; const KO = { P: [], S: [], ST: [] };
const SAVE = { phase: 'career', player: { name: 'Sim Scene', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 1, age: 22, ovr: 72, tutorialDone: true,
  club: { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' },
  stats: { 'velocità': 72, tecnica: 71, fisico: 70, 'mentalità': 72, tiro: 73, passaggio: 70, dribbling: 72, posizionamento: 71 },
  form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 6000, expiresAtSeason: 5 } } };
const src = fs.readFileSync(new URL('../../src/15-live-match.jsx', import.meta.url), 'utf8');
if (!/nomiRigoristi918\(/.test(src)) KO.ST.push('LiveMatch non usa nomiRigoristi918');
if (!/rosaInCampo914\(_ros,player\)/.test(src) || !/ferito918\(player,r\.name\)/.test(src)) KO.ST.push('la serata in LiveMatch non passa dai disponibili');
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser(); const errs = [];
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); const page = await ctx.newPage(); await installCdnRoutes(page);
page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.addInitScript(({ r, save }) => { window.__CPM_GLB = false; window.__CPM_TEST368 = true; if (r) window.__CPM_NO_G918 = true;
  if (!sessionStorage.getItem('seme918')) { sessionStorage.setItem('seme918', '1'); localStorage.setItem('cpm-v3', JSON.stringify(save)); } }, { r: ROSSO, save: SAVE });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_DISP918, null, { timeout: 40000 }); await sleep(1200);
/* P */
const P = await page.evaluate(() => { const ko = []; let n = 0; const D = window.__CPM_DISP918;
  for (const c of CLUBS.filter(c => c && c.id && c.lg).slice(0, 60)) { const ros = generateTeamRoster(c, 2); const nomi = D.rigoristi(ros, { club: c }).slice();
    const base = nomi.slice(); const f = [base[0], base[4], base[8]];
    const st = { v: 1, club: String(c.id), s: 2, g: {} }; ros.forEach(q => { st.g[q.name] = { c: 100, r: 1, i: null }; }); f.forEach(nm => { st.g[nm].i = { tipo: 'stiramento', sett: 4, tot: 4, s: 2, w: 3 }; });
    const p = { club: c, season: 2, statoRosa911: st }; const out = D.rigoristi(ros, p); n++;
    if (f.some(nm => out.includes(nm))) ko.push(c.id + ': battitore infortunato ' + f.filter(nm => out.includes(nm)).join(',')); if (out.length !== 9) ko.push(c.id + ': battitori ' + out.length);
    if (D.rigoristi(ros, { club: c }).join('|') !== base.join('|')) ko.push(c.id + ': senza stato la lista cambia'); }
  return { ko: ko.slice(0, 8), nko: ko.length, n }; });
console.log(`  P: ${P.n} club con tre infortunati fra i battitori · errori ${P.nko}`); KO.P.push(...P.ko);
/* S */
for (let it = 0; it < 6; it++) { await page.evaluate(() => { const C = window.__CPM_CAREER; C.step(); C.dismiss(); }); await sleep(100); }
const prima = await page.evaluate(() => (window.__CPM_CAREER.presBeats() || []).slice(2, -1).map(b => b.n)); const f = prima.slice(0, 2);
await page.evaluate((f) => { const C = window.__CPM_CAREER; const p = C.snapshot(); const st = JSON.parse(JSON.stringify(p.statoRosa911)); Object.keys(st.g).forEach(k => { st.g[k].i = null; });
  f.forEach(nm => { st.g[nm] = { ...st.g[nm], i: { tipo: 'stiramento', sett: 4, tot: 4, s: p.season, w: p.week } }; }); C.patch({ statoRosa911: st }); }, f);
await sleep(900);
const dopo = await page.evaluate(() => (window.__CPM_CAREER.presBeats() || []).slice(2, -1).map(b => b.n)); const S = { prima, f, dopo };
console.log(`  S: serata prima ${S.prima.join(', ')} · infortunati ${S.f.join(', ')} · dopo ${S.dopo.join(', ')}`);
if (S.prima.length < 2) KO.S.push('serata senza chiamati (sonda cieca)'); if (S.f.some(n => S.dopo.includes(n))) KO.S.push('chiamati infortunati: ' + S.f.filter(n => S.dopo.includes(n)).join(', ')); if (S.dopo.length < 2) KO.S.push('troppo pochi chiamati dopo');
await browser.close(); srv.close();
if (errs.length) console.log('  errori di pagina: ' + errs.slice(0, 4).join(' | '));
for (const [k, v] of Object.entries(KO)) if (v.length) console.log(`  ✗ ${k} ${v.length} — ` + v.slice(0, 6).join(' | '));
let ok;
if (ROSSO) { ok = KO.P.length > 0 && KO.S.length > 0 && !errs.length; console.log(ok ? 'ROSSO ATTESO OK: senza la regola cadono P e S' : 'ROSSO NON RIUSCITO'); }
else { ok = Object.values(KO).every(v => !v.length) && !errs.length; console.log(ok ? 'scene-918 VERDE: rigori e serata non nominano infortunati' : 'scene-918 ROSSO'); }
process.exit(ok ? 0 : 1);
