#!/usr/bin/env node
/* [PO 08/12 «Il violetto non si vede bene»] GUARDIANO: la scheda «GIOVANE DELL'ANNO» dei premi di lega (SeasonAwardsScreen) e'
   leggibile a 412 px: etichetta, nome e «gol/assist» hanno contrasto >= 4,5:1 (WCAG AA) sul fondo REALE della scheda, in tutti e due
   gli stati (vincitore = tu, vincitore = un altro), e il fondo e' scuro come le schede vicine (luminanza < 0,2).
   Braccio rosso: CPM_ROSSO=1 altera i token dal banco (__CPM_TEMA_PROVA: bgPurple chiaro #ede9fe, txPurple #c4b5fd, surface2 #f8fafc)
   cioe' il difetto della foto: deve uscire ≠0. CPM_FOTO=<cartella> CPM_TAG=prima|dopo salva lo screenshot della scheda e della pagina. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const ROSSO = !!process.env.CPM_ROSSO, FOTO = process.env.CPM_FOTO || '', TAG = process.env.CPM_TAG || 'foto';
if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const server = await startServer(); const port = server.address().port; const browser = await launchBrowser();
const AW = (vince) => ({ palloneOro: { playerWins: false, top3: [{ name: 'L. Moreno', club: 'CF Madrid', goals: 31 }] },
  scarpaOro: { playerWins: false, top3: [{ name: 'L. Moreno', club: 'CF Madrid', goals: 31 }] },
  leagueMvp: { playerWins: false, top3: [{ name: 'L. Moreno', club: 'CF Madrid', goals: 31 }] },
  leagueTopScorer: { playerWins: false, top3: [{ name: 'L. Moreno', club: 'CF Madrid', goals: 31 }] },
  leagueYoung: { isYoungEligible: true, playerWins: vince, winner: { name: vince ? 'Marco Carrasco' : 'T. Okafor', goals: 33, assists: 12 }, top3: [] },
  leagueTeamOfYear: true, seasonRecord: { beaten: false }, allTime: { beaten: false } });
const lum = (c) => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const rap = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const out = []; let rosso = 0;
/* PARTE STATICA (stesse schede in profilo src/17 e obiettivi src/18): niente viola chiaro scritto a mano sul tema scuro. CPM_ROSSO=1 legge i
   sorgenti di prima di questo giro (git show 0b8071b) e deve uscire rosso. */
{ const { execSync } = await import('node:child_process'); const rd = (f) => process.env.CPM_ROSSO ? execSync(`git show 0b8071b:src/${f}`, { cwd: '../..', maxBuffer: 1e8 }).toString() : fs.readFileSync(`../../src/${f}`, 'utf8');
  const bad = [];
  for (const f of ['17-menu-creazione-pannelli.jsx', '18-career-app.jsx', '16-scene-3d-cerimonie.jsx']) {
    rd(f).split('\n').forEach((r, i) => { if (/Giovane dell'Anno|GIOVANE DELL'ANNO/.test(r) && /#ede9fe|#5b21b6|#4c1d95|#c4b5fd"\)|#f8fafc/.test(r)) bad.push(f + ':' + (i + 1)); }); }
  out.push({ statico: bad.length ? bad : 'ok' }); if (bad.length) rosso++; }
for (const vince of [true, false]) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(ctx); const page = await ctx.newPage();
  await page.addInitScript((r) => { if (r) window.__CPM_TEMA_PROVA = { th: { bgPurple: '#ede9fe', txPurple: '#c4b5fd', surface2: '#f8fafc', bdPurple: '#c4b5fd' } };
    const save = { phase: 'career', player: { name: 'Marco Carrasco', nation: 'Italia', avatarId: 3, proStatus: 'pro', season: 11, week: 39, age: 21, ovr: 93,
      club: { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 88, c: '#8e1f33', c2: '#f0b33a', nat: '🏴', lg: 'Premier Division' },
      stats: { 'velocità': 92, tecnica: 93, fisico: 88, 'mentalità': 92, tiro: 94, passaggio: 90, dribbling: 92, posizionamento: 93 }, form: 95, morale: 100, fatigue: 37, popularity: 90, value: 120, bankBalance: 2000000,
      contract: { duration: 3, wage: 120000, expiresAtSeason: 14 } } }; try { localStorage.setItem('cpm-v3', JSON.stringify(save)); } catch (_e) {} }, ROSSO);
  await page.goto(`http://127.0.0.1:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }).catch(() => {});
  await sleep(1500); try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (_e) {}
  await page.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.apriGala), null, { timeout: 25000 }).catch(() => {});
  await page.evaluate((a) => window.__CPM_CAREER.apriGala(a), AW(vince)); await sleep(2500);
  try { await page.getByText('Salta il galà', { exact: false }).first().click({ timeout: 15000 }); } catch (_e) {} await sleep(1500);
  const el = page.getByText(/GIOVANE DELL.ANNO/).first();
  try { await page.getByText('Tutti i podi della lega', { exact: false }).first().click({ timeout: 6000 }); } catch (_e) {} await sleep(1000);
  try { await el.waitFor({ timeout: 5000 }); } catch (_e) {}
  await page.screenshot({ path: '/tmp/foto/dbg-'+vince+'.png' });
  const n = await el.count();
  if (!n) { out.push({ vince, errore: 'scheda non raggiunta' }); rosso++; await page.screenshot({ path: (FOTO || '/tmp') + `/${TAG}-nonraggiunta-${vince}.png` }); await ctx.close(); continue; }
  await el.scrollIntoViewIfNeeded(); await sleep(600);
  const m = await page.evaluate(() => { const card = Array.from(document.querySelectorAll('div')).filter(d => d.children.length === 3 && /GIOVANE DELL.ANNO/.test(d.children[0].innerText || '')).pop();
    if (!card) return { bg: [0, 0, 0, 255], rows: [] };
    const px = (s) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = '#000'; c.fillStyle = s; c.fillRect(0, 0, 1, 1); return Array.from(c.getImageData(0, 0, 1, 1).data); };
    const bg = px(getComputedStyle(card).backgroundColor); const rows = Array.from(card.children).map(d => ({ t: d.innerText, c: px(getComputedStyle(d).color) })); return { bg, rows }; });
  if (!m.rows.length) { out.push({ vince, errore: 'scheda non trovata nel DOM' }); rosso++; await ctx.close(); continue; }
  const minR = Math.min(...m.rows.map(r => rap(r.c, m.bg))); const L = lum(m.bg);
  out.push({ vince, fondoLum: +L.toFixed(3), contrastoMin: +minR.toFixed(2), righe: m.rows.map(r => r.t + ' ' + rap(r.c, m.bg).toFixed(2)) });
  if (minR < 4.5 || L > 0.2) rosso++;
  if (FOTO) { await page.screenshot({ path: `${FOTO}/${TAG}-pagina-${vince ? 'tuo' : 'altro'}.png` }); await el.screenshot({ path: `${FOTO}/${TAG}-scheda-${vince ? 'tuo' : 'altro'}.png` }); }
  await ctx.close();
}
await browser.close(); server.close();
console.log(JSON.stringify(out, null, 1));
console.log(rosso ? `ESITO giovane-anno-leggibile: ROSSO (${rosso} stati sotto 4,5:1 o fondo chiaro)${ROSSO ? ' [braccio rosso: atteso]' : ''}` : 'ESITO giovane-anno-leggibile: VERDE');
process.exit(rosso ? 1 : 0);
