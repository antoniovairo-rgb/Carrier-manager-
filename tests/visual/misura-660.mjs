#!/usr/bin/env node
/* [giro 660 · PO-851] SONDA (non guardiano): una stagione da professionista in Liga Anatolica percorsa SOLO col tasto
   «Vai al prossimo momento». A ogni fermata registra motivo/chi/settimana; il «giocatore» poi chiude la finestra e riparte.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node misura-660.mjs  (CPM_N660=nomi, CPM_W660=settimana di partenza, CPM_FLAG660=interruttore) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const NOMI = (process.env.CPM_N660 || 'Antonio Prova,Marco Sonda,Luca Banco').split(',');
const W0 = +(process.env.CPM_W660 || 5); const FLAG = (process.env.CPM_FLAG660 || '').split(',').filter(Boolean);
const ALA = { id: 'ala', n: 'FC Alanya', a: 'ALA', p: 62, c: '#f97316', c2: '#15803d', nat: '🇹🇷', lg: 'Liga Anatolica' };
const AP = { campDone: true, presidentModalSeason: 3, jerseyNumSeason: 3, drawSeen: 3, mercatoSeen: 3, presentSeason: 3 };
const salva = (name) => { const s = 64; return { name, nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: W0, weekLived: false, age: 21, ovr: s, tutorialDone: true, position: 'ATT',
  club: ALA, stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
  form: 65, morale: 65, fatigue: 10, coachTrust: 65, popularity: 30, contract: { duration: 3, wage: 3000, expiresAtSeason: 6 }, matchHistory: [], bankBalance: 20000, u18Seasons: 1,
  history: [], worldMemory: [], rival: null, totalMatches: 50, totalGoals: 12, log: [], hasAgent: true, agent: { name: 'Agente Prova', skill: 60 }, ...AP }; };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const tot = {}; const righe = [];
for (const nome of NOMI) {
  const page = await browser.newPage({ viewport: { width: 412, height: 900 } }); await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([pl, f]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; for (const x of f) window[x] = 1; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); }, [salva(nome), FLAG]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 }); await sleep(800);
  await page.evaluate(() => { window.__CPM_CAREER.resolveOpening(); window.__CPM_SALTA153 = []; window.__CPM_SALTA153_SIM = []; }); await sleep(700);
  const chiudi = async () => { await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.chiudi163(); } catch (e) {} }); await sleep(400);
    /* il giocatore risponde alla finestra rimasta (es. «Il mister ti cerca»): primo tasto della finestra in primo piano */
    for (let k = 0; k < 3; k++) { const b = await page.$('.cpm-velo150 button'); if (!b) break; try { await b.click({ timeout: 2000 }); } catch (e) { break; } await sleep(400); } };
  await chiudi();
  let fermate = 0, spenti = 0;
  if (process.env.CPM_MODO660 === 'step') { for (let i = 0; i < 200; i++) { const w = await page.evaluate(() => window.__CPM_CAREER.snapshot().week); if (w > 38) break;
      await page.evaluate(() => { try { window.__CPM_CAREER.step(); } catch (e) {} }); await sleep(700); await chiudi(); } }
  else for (let i = 0; i < 60; i++) {
    const s = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); return { w: p.week, s: p.season }; });
    if (s.s > 3 || s.w > 38) break;
    const t = await page.$('[data-cpm="salta163-tasto"]');
    if (!t || await t.isDisabled().catch(() => true)) { const mot = await page.evaluate(() => { const m = document.querySelector('[data-cpm="salta163-motivo"]'); return m ? m.innerText : 'tasto assente'; });
      righe.push(`${nome} · w${s.w} · TASTO SPENTO «${mot}»`); (tot['spento: ' + mot] = (tot['spento: ' + mot] || 0) + 1);
      if (++spenti > 6) break; await page.evaluate(() => { try { window.__CPM_CAREER.step(); } catch (e) {} }); await sleep(1500); await chiudi(); continue; }
    try { await t.click({ timeout: 5000 }); } catch (e) { righe.push(`${nome} · w${s.w} · tasto coperto`); await chiudi(); if (++spenti > 6) break; continue; }
    await sleep(450); const v = await page.$('[data-cpm="salta163-vai"]'); if (!v) break; try { await v.click({ timeout: 5000 }); } catch (e) { break; }
    const t0 = Date.now(); await sleep(400);
    while (Date.now() - t0 < 120000) { const st = await page.evaluate(() => { const e = document.querySelector('[data-cpm="salta163"]'); return e ? e.getAttribute('data-salta163') : 'x'; }); if (st !== 'corsa') break; await sleep(300); }
    const f = await page.evaluate(() => { const L = window.__CPM_SALTA153 || []; return L[L.length - 1] || null; });
    if (!f) break; fermate++;
    const k = f.motivo + (f.chi ? ' · ' + f.chi : '') + (f.storia ? ' · ' + f.storia : '') + (f.imp ? ' · ' + f.imp : '') + (f.perche ? ' · ' + f.perche : '');
    tot[k] = (tot[k] || 0) + 1; righe.push(`${nome} · w${f.w} · ${k} · dopo ${f.sett} sett/${f.partite} gare`);
    if (f.motivo === 'partita chiave') { await page.evaluate(() => { try { window.__CPM_CAREER.step(); } catch (e) {} }); await sleep(1800); }
    await chiudi();
  }
  const sim = await page.evaluate(() => (window.__CPM_SALTA153_SIM || []).length);
  const mh = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const m = (p.matchHistory || []).filter(x => !x.national); const r = m.map(x => x.rating).filter(x => typeof x === 'number'); return { n: m.length, v: m.filter(x => x.won).length, d: m.filter(x => x.drew).length, w: p.week, voto: r.length ? (r.reduce((a, b) => a + b, 0) / r.length).toFixed(2) : '-', gol: m.reduce((a, x) => a + (x.goals || 0), 0), form: p.form, morale: p.morale, fid: p.coachTrust, pos: ((p.standings || []).slice().sort((a, b) => (b.pts - a.pts) || ((b.gf - b.ga) - (a.gf - a.ga))).findIndex(t => t.id === p.club.id) + 1) }; });
  righe.push(`${nome}: fermate ${fermate} · gare simulate dal tasto ${sim} · storia ${mh.n} gare ${mh.v}V ${mh.d}N ${mh.n - mh.v - mh.d}P · pt/gara ${((mh.v * 3 + mh.d) / Math.max(1, mh.n)).toFixed(2)} · voto ${mh.voto} · gol ${mh.gol} · forma ${mh.form} morale ${mh.morale} fiducia ${mh.fid} · posto ${mh.pos} · arrivo w${mh.w} · errori ${errors.length}${errors.length ? ' ' + errors[0] : ''}`);
  await page.close();
}
await browser.close(); srv.close();
console.log(righe.join('\n')); console.log('--- TOTALI'); for (const [k, n] of Object.entries(tot).sort((a, b) => b[1] - a[1])) console.log(n + ' × ' + k);
