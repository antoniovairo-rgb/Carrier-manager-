#!/usr/bin/env node
/* [giro 456 · PO-667, foto docs/collaudo-po/215-prossima-colori.jpg «Evitiamo colori così brutti»]
   GUARDIANO DELLA CARD «PROSSIMA» NEI TOKEN DEL TEMA.
   A  TUTTI I CLUB (252 del database + 36 Primavera + nazionali): dalla funzione VERA del gioco coloriProssima456(c,c2)
      (src/01, l'unica sorgente dei colori della card) si calcola il contrasto WCAG di ogni tono di testo della card
      (inchiostro pieno, velo 0,85 delle righe piccole, velo 0,6 del «VS») sul fondo PIU' CHIARO che il testo puo' avere
      sotto (fondo + strisce bianche al 5% quando ci sono). Soglia 4,5:1 per TUTTI i toni, anche il «VS» grande.
   B  NEL DOM, telefono 390x844: la Home di 7 squadre (Bruzio Primavera della foto, Parmense Primavera, rosso, bianco, nero,
      oro, azzurro) — ogni testo della card >= 4,5:1 sul suo fondo reale; nessun motivo a strisce nella card; il filetto
      d'accento del club c'e'; il fondo della card e' il token TINTE.sup.
   «non giudicato» = rosso: meno di 280 squadre misurate in A o una card non trovata in B fanno cadere il guardiano.
   ROSSO: CPM_ROSSO=1 arma window.__CPM_NO_G456 (i colori del giro 106) e pretende che A e B cadano.
   FOTO: CPM_FOTO=<dir> salva <dir>/456-<id>-<prima|dopo>.png (deviceScaleFactor 2; prima = con __CPM_NO_G456).
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node prossima-456.mjs */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { SAVE, INIT } from './lib/banco-g0.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = process.env.CPM_ROSSO === '1';
const FOTO = process.env.CPM_FOTO || '';
const W = 390, H = 844;
/* [id, primavera?] */
const CAMPIONE = (process.env.CPM_CLUB || 'cos:u18,par:u18,liv,juve,new,wol,mcy').split(',').map(x => { const [id, u] = x.split(':'); return { id, u18: u === 'u18' }; });

function TUTTI() {
  const P = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const R = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const k = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const sopra = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]));
  const sq = [];
  for (const c of CLUBS) sq.push({ id: c.id, n: c.n, c: c.c, c2: c.c2 });
  for (const c of (typeof ALL_U18_CLUBS !== 'undefined' ? ALL_U18_CLUBS : [])) sq.push({ id: c.id + ':u18', n: c.n, c: c.c, c2: c.c2 });
  if (typeof NAT_CLUB_DATA !== 'undefined') for (const [n, c] of Object.entries(NAT_CLUB_DATA)) sq.push({ id: 'naz:' + n, n, c: c.c, c2: c.c2 });
  const out = { n: 0, sotto: [], min: 99, conStrisce: 0, senzaAccento: 0, fondi: {} };
  for (const s of sq) {
    const t = coloriProssima456(s.c, s.c2); out.n++;
    let f = P(t.fondo); if (t.strisce) { out.conStrisce++; f = sopra([255, 255, 255, 0.05], f); }
    if (!t.strisce && !t.accento) out.senzaAccento++;
    out.fondi[t.fondo] = (out.fondi[t.fondo] || 0) + 1;
    const ink = P(t.ink); let peggio = 99, chi = '';
    for (const [nome, col] of [['inchiostro', ink], ['velo .85', R(t.velo(0.85))], ['VS .6', R(t.velo(0.6))]]) {
      const cc = col.length > 3 && col[3] < 1 ? sopra(col, f) : col.slice(0, 3); const x = k(cc, f); if (x < peggio) { peggio = x; chi = nome; } }
    if (peggio < out.min) out.min = peggio;
    if (peggio < 4.5) out.sotto.push(`${s.id} ${s.n} ${s.c}: ${chi} ${peggio.toFixed(2)}:1`);
  }
  out.min = +out.min.toFixed(2); return out;
}

function MISURA() {
  const P = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const sopra = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]));
  const pr = document.querySelector('[data-cpm="prossima-v2"]'); if (!pr) return { err: 'card «Prossima» non trovata' };
  const strisce = [...pr.querySelectorAll('div')].some(d => /repeating-linear-gradient/.test(getComputedStyle(d).backgroundImage));
  const fondo = e => { const st = []; for (let x = e; x; x = x.parentElement) { const c = P(getComputedStyle(x).backgroundColor); if (c && c[3] > 0) { st.push(c); if (c[3] >= 1) break; } }
    let b = [13, 15, 20]; for (let i = st.length - 1; i >= 0; i--) b = st[i][3] >= 1 ? st[i].slice(0, 3) : sopra(st[i], b);
    if (strisce && pr.contains(e)) b = sopra([255, 255, 255, 0.05], b); /* la striscia chiara che passa sotto il testo */ return b; };
  const out = { sotto: [], min: 99, testi: 0, strisce, accento: !!pr.querySelector('[data-cpm="accento456"]'), fondo: getComputedStyle(pr).backgroundColor, club: pr.getAttribute('data-club106') };
  for (const e of [pr, ...pr.querySelectorAll('*')]) {
    if (e instanceof SVGElement) continue; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.1) continue;
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    if (![...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim())) continue;
    if (/^[\p{Extended_Pictographic}\s›·⚡]+$/u.test(e.textContent.trim())) continue;
    const b = fondo(e), c = P(cs.color); const t = c[3] < 1 ? sopra(c, b) : c.slice(0, 3);
    const k = (Math.max(lum(t), lum(b)) + 0.05) / (Math.min(lum(t), lum(b)) + 0.05); out.testi++; if (k < out.min) out.min = k;
    if (k < 4.5) out.sotto.push(`«${e.textContent.trim().slice(0, 24)}» ${k.toFixed(2)}:1`);
  }
  out.min = +out.min.toFixed(2); out.tinteSup = TINTE.sup; return out;
}

const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const errs = [];
async function apri(rossi, dsf) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dsf, isMobile: true, hasTouch: true }); const page = await ctx.newPage(); await installCdnRoutes(page);
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await page.addInitScript(INIT, { seme: 4242, tema: 'chiaro', rossi, save: SAVE });
  await page.addInitScript(() => { try { const v = sessionStorage.getItem('h456'); if (v) localStorage.setItem('cpm-v3', v); } catch (e) {} });
  await page.addInitScript(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.appendChild(s)); });
  const pronta = () => page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 }); await pronta(); await sleep(800);
  return { ctx, page, pronta };
}
async function home(rossi, sq, dsf) {
  const { ctx, page, pronta } = await apri(rossi, dsf);
  const info = await page.evaluate(({ id, u18 }) => { const s = JSON.parse(localStorage.getItem('cpm-v3')); const p = s.player;
    const pool = u18 ? ALL_U18_CLUBS : CLUBS; const c = pool.find(x => x.id === id); if (!c) return null;
    p.club = { ...c }; const lc = pool.filter(x => x.lg === c.lg);
    if (u18) { p.proStatus = 'u18'; p.isU18 = true; p.age = 17; }
    p.calendar = generateSeasonCalendar(p.club, lc, p.season * 777 + hashStr(p.club.id)); const m = p.calendar.find(x => x.week > p.week && x.opponentId); p.week = m.week;
    p.calendar.forEach(x => { if (x.week < m.week) { x.played = true; x.result = x.result || { homeScore: 1, awayScore: 0, won: true, drew: false }; } });
    const altri = lc.filter(x => x.id !== c.id && x.id !== m.opponentId); const ord = [...altri.slice(0, 6), c, ...altri.slice(6), lc.find(x => x.id === m.opponentId)];
    const g = m.matchday - 1; p.standings = ord.map((t, i) => ({ id: t.id, n: t.n, a: t.a, p: t.p, lg: c.lg, played: g, wins: 0, draws: 0, losses: 0, gf: 10, ga: 10, gd: 0, pts: (ord.length - i) * 3 }));
    p.matchHistory = p.matchHistory.map(x => ({ ...x, opponent: lc[(x.week) % lc.length].n }));
    sessionStorage.setItem('h456', JSON.stringify(s)); return { n: c.n, c: c.c, opp: m.opponentName, lg: c.lg }; }, sq);
  if (!info) { errs.push(sq.id + ' squadra non trovata'); await ctx.close(); return null; }
  await page.reload({ waitUntil: 'load' }); await pronta(); await sleep(1000);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  const vivo = await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }).then(() => true).catch(() => false);
  if (!vivo) { errs.push(sq.id + ' carriera non raggiunta'); await ctx.close(); return null; }
  await sleep(900); try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {} await sleep(300);
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(900);
  const m = await page.evaluate(MISURA);
  if (FOTO && !m.err) { fs.mkdirSync(FOTO, { recursive: true });
    await page.evaluate(() => { const pr = document.querySelector('[data-cpm="prossima-v2"]'); const sc = document.querySelector('.cpm-scroll'); if (pr && sc) sc.scrollTop += pr.getBoundingClientRect().top - 70; }); await sleep(400);
    await page.screenshot({ path: path.join(FOTO, `456-${sq.id}${sq.u18 ? '-primavera' : ''}-${rossi.length ? 'prima' : 'dopo'}.png`) }); }
  await ctx.close(); return { info, m };
}

const rossi = ROSSO ? ['__CPM_NO_G456'] : [];
/* A — tutte le squadre, una pagina */
const { ctx: c0, page: p0 } = await apri(rossi, 1);
const A = await p0.evaluate(TUTTI); await c0.close();
const okA = A.n >= 280 && A.sotto.length === 0 && A.conStrisce === 0 && A.senzaAccento === 0;
console.log(`A  ${A.n} squadre · sotto 4,5:1: ${A.sotto.length} · contrasto minimo ${A.min}:1 · con strisce ${A.conStrisce} · fondi distinti ${Object.keys(A.fondi).length}`);
A.sotto.slice(0, 8).forEach(x => console.log('   ✗ ' + x)); if (A.sotto.length > 8) console.log(`   … e altre ${A.sotto.length - 8}`);
/* B — DOM */
let okB = true, cadeB = 0;
for (const sq of CAMPIONE) {
  const r = await home(rossi, sq, FOTO ? 2 : 1); if (!r) { okB = false; continue; }
  const m = r.m; if (m.err) { console.log(`B  ${sq.id} ✗ ${m.err}`); okB = false; continue; }
  const sup = await Promise.resolve(m.tinteSup);
  const male = m.sotto.length > 0 || m.strisce || !m.accento || !/^rgb\(26, 30, 39\)$/.test(m.fondo);
  if (male) { okB = false; cadeB++; }
  console.log(`B  ${(sq.id + (sq.u18 ? ' Primavera' : '')).padEnd(14)} ${r.info.n.padEnd(26)} ${r.info.c} → fondo ${m.fondo} (token ${sup}) · ${m.testi} testi, minimo ${m.min}:1 · strisce ${m.strisce ? 'SI' : 'no'} · accento ${m.accento ? 'si' : 'NO'}`);
  m.sotto.slice(0, 5).forEach(x => console.log('     ✗ ' + x));
}
await b.close(); srv.close();
if (errs.length) console.log('errori: ' + errs.slice(0, 5).join(' | '));
let ok;
if (ROSSO) {
  const cadeA = A.n >= 280 && A.sotto.length > 0;
  ok = cadeA && cadeB === CAMPIONE.length && !errs.length;
  console.log(ok ? `ROSSO ATTESO OK: A cade su ${A.sotto.length} squadre, B cade su ${cadeB}/${CAMPIONE.length}` : `ROSSO NON RIUSCITO: A ${A.sotto.length} sotto soglia, B ${cadeB}/${CAMPIONE.length}`);
} else {
  ok = okA && okB && !errs.length;
  console.log(ok ? `prossima-456 VERDE: ${A.n} squadre >= 4,5:1, ${CAMPIONE.length} card nel DOM a ${W}x${H}` : 'prossima-456 ROSSO');
}
process.exit(ok ? 0 : 1);
