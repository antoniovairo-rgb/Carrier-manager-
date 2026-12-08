#!/usr/bin/env node
/* [giro 834 · PO-727] GUARDIANO DELLA FORMA DELL'AVVERSARIO NELLA CARD «PROSSIMA».
   Telefono 412x915, Home con l'avversario che ha la forma vera salvata in classifica (f239, forma239 in src/09):
   A  la striscia dell'avversario c'e' (5 quadratini V/N/P esattamente come la forma salvata «WWDLW»)
   B  le due righe «Xª in classifica» stanno alla STESSA altezza (|dy| <= 1 px) e nessuno scroll orizzontale
   C  con un avversario SENZA forma salvata niente viene inventato (striscia vuota) e le righe restano allineate
   ROSSO: CPM_ROSSO=1 arma window.__CPM_NO_G834 (la card di prima) e pretende che A cada.
   FOTO: CPM_FOTO=<dir> salva <dir>/834-<prima|dopo>.png a 412 px (deviceScaleFactor 2).
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node forma-avv-834.mjs */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { SAVE, INIT } from './lib/banco-g0.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = process.env.CPM_ROSSO === '1';
const FOTO = process.env.CPM_FOTO || '';
const W = 412, H = 915;
const FORMA = 'WWDLW';

function MISURA() {
  const pr = document.querySelector('[data-cpm="prossima-v2"]'); if (!pr) return { err: 'card «Prossima» non trovata' };
  const righe = [...pr.querySelectorAll('span.cpm-num')].filter(e => /ª in classifica$/.test(e.textContent.trim()));
  const avv = pr.querySelector('[data-chi834="avv"]');
  const q = avv ? [...avv.querySelectorAll('[data-cpm="forma-v2"] span')].map(x => x.textContent.trim()).join('') : null;
  const top = righe.map(e => Math.round(e.getBoundingClientRect().top * 10) / 10);
  const sc = document.querySelector('.cpm-scroll') || document.documentElement;
  return { err: null, righe: righe.length, top, dy: top.length === 2 ? Math.abs(top[0] - top[1]) : null, forma: q,
    slot: !!avv, overflowX: document.documentElement.scrollWidth > window.innerWidth + 1 || sc.scrollWidth > sc.clientWidth + 1 };
}

const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const errs = [];
async function home(rossi, conForma, dsf, foto) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dsf, isMobile: true, hasTouch: true }); const page = await ctx.newPage(); await installCdnRoutes(page);
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await page.addInitScript(INIT, { seme: 4242, tema: 'chiaro', rossi, save: SAVE });
  await page.addInitScript(() => { try { const v = sessionStorage.getItem('h834'); if (v) localStorage.setItem('cpm-v3', v); } catch (e) {} });
  await page.addInitScript(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.appendChild(s)); });
  const pronta = () => page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 }); await pronta(); await sleep(800);
  await page.evaluate(({ forma }) => { const s = JSON.parse(localStorage.getItem('cpm-v3')); const p = s.player;
    const pool = CLUBS; const c = pool.find(x => x.id === 'liv'); p.club = { ...c }; const lc = pool.filter(x => x.lg === c.lg);
    p.calendar = generateSeasonCalendar(p.club, lc, p.season * 777 + hashStr(p.club.id)); const m = p.calendar.find(x => x.week > p.week && x.opponentId); p.week = m.week;
    p.calendar.forEach(x => { if (x.week < m.week) { x.played = true; x.result = x.result || { homeScore: 1, awayScore: 0, won: true, drew: false }; } });
    const altri = lc.filter(x => x.id !== c.id && x.id !== m.opponentId); const ord = [...altri.slice(0, 6), c, ...altri.slice(6), lc.find(x => x.id === m.opponentId)];
    const g = Math.max(6, m.matchday - 1);
    p.standings = ord.map((t, i) => { const r = { id: t.id, n: t.n, a: t.a, p: t.p, lg: c.lg, played: g, wins: 0, draws: 0, losses: 0, gf: 10, ga: 10, gd: 0, pts: (ord.length - i) * 3 }; if (forma && t.id === m.opponentId) r.f239 = forma; return r; });
    p.matchHistory = p.matchHistory.map(x => ({ ...x, opponent: lc[(x.week) % lc.length].n }));
    sessionStorage.setItem('h834', JSON.stringify(s)); }, { forma: conForma ? FORMA : '' });
  await page.reload({ waitUntil: 'load' }); await pronta(); await sleep(1000);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  const vivo = await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }).then(() => true).catch(() => false);
  if (!vivo) { errs.push('carriera non raggiunta'); await ctx.close(); return null; }
  await sleep(900); try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {} await sleep(300);
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(900);
  const m = await page.evaluate(MISURA);
  if (foto && FOTO && !m.err) { fs.mkdirSync(FOTO, { recursive: true });
    await page.evaluate(() => { const pr = document.querySelector('[data-cpm="prossima-v2"]'); const sc = document.querySelector('.cpm-scroll'); if (pr && sc) sc.scrollTop += pr.getBoundingClientRect().top - 70; }); await sleep(400);
    await page.screenshot({ path: path.join(FOTO, `834-${foto}.png`) }); }
  await ctx.close(); return m;
}

const rossi = ROSSO ? ['__CPM_NO_G834'] : [];
const dsf = FOTO ? 2 : 1;
const A = await home(rossi, true, dsf, ROSSO ? 'prima' : 'dopo');
const C = await home(rossi, false, 1, null);
await b.close(); srv.close();
if (errs.length) console.log('errori: ' + errs.slice(0, 5).join(' | '));
if (!A || !C || A.err || C.err) { console.log('non giudicato: ' + (A && A.err || C && C.err || 'pagina non raggiunta')); process.exit(1); }
const okA = A.forma === 'VVNPV';
const okB = A.righe === 2 && A.dy <= 1 && !A.overflowX;
const okC = C.forma === '' && C.righe === 2 && C.dy <= 1 && !C.overflowX;
console.log(`A  forma avversario «${A.forma}» (attesa VVNPV) → ${okA ? 'ok' : 'NO'}`);
console.log(`B  «Xª in classifica»: ${A.righe} righe, top ${A.top} dy ${A.dy} · scroll orizzontale ${A.overflowX ? 'SI' : 'no'} → ${okB ? 'ok' : 'NO'}`);
console.log(`C  senza forma salvata: striscia «${C.forma}» righe ${C.righe} dy ${C.dy} → ${okC ? 'ok' : 'NO'}`);
let ok;
if (ROSSO) { ok = !okA && !errs.length; console.log(ok ? 'ROSSO ATTESO OK: A cade (la card di prima non ha la forma dell\'avversario)' : 'ROSSO NON RIUSCITO: A regge senza la correzione'); }
else { ok = okA && okB && okC && !errs.length; console.log(ok ? `forma-avv-834 VERDE a ${W}x${H}` : 'forma-avv-834 ROSSO'); }
process.exit(ok ? 0 : 1);
