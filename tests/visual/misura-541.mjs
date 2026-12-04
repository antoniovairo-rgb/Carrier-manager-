#!/usr/bin/env node
/* [giro 541 PO-528] SONDA (non guardiano): la stessa partita vera dal salvataggio S12, autoplay seedato come nomi-219,
   giocata con cpm-match-speed '4' e '2'. Misura: secondi di parete fino al fischio, velocita' che il gioco ha davvero
   tenuto (localStorage a fine partita), punteggio e numero di scene di scelta (= stessa partita?).
   Uso: CPM_541_SEMI=101,102 CPM_541_PAR=2 node misura-541.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const SEMI = (process.env.CPM_541_SEMI || '101,102').split(',').map(Number);
const PAR = +(process.env.CPM_541_PAR || 2);
const lavori = []; for (const sd of SEMI) for (const vel of ['4', '2']) lavori.push({ sd, vel });
const srv = await startServer(); const b = await launchBrowser(); const righe = [];
await Promise.all(Array.from({ length: PAR }, async () => { while (lavori.length) { const { sd, vel } = lavori.shift(); let ctx = null;
  try {
    ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
    const sv = JSON.parse(JSON.stringify(save)); const pl = sv.player || sv; pl.name = pl.name + ' ' + sd;
    await page.addInitScript(([s, v]) => { window.__CPM_GLB = false; window.__CPM_REC = true; window.__CPM_B4REC = 1; window.__CPM_PRESENT = 1; localStorage.setItem('cpm-match-speed', v); localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [sv, vel]);
    await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
    await page.evaluate((s) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 150 }), sd);
    const t0 = Date.now(); let ph = '', prev = '', scene = 0, velVista = null;
    while (Date.now() - t0 < 900000) { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE());
      if (ph === 'hl_choose' && prev !== 'hl_choose') scene++;
      if (velVista == null && ph === 'playing') velVista = await page.evaluate(() => localStorage.getItem('cpm-match-speed'));
      prev = ph; if (ph === 'ended' || ph === 'ceremony') break; await sleep(250); }
    const s = Math.round((Date.now() - t0) / 1000);
    const score = await page.evaluate(() => { try { return JSON.stringify(window.__CPM_SCORE && window.__CPM_SCORE()); } catch (e) { return '?'; } });
    const hl = await page.evaluate(() => { const o = {}; try { o.numHL = window.__CPM_NUMHL && window.__CPM_NUMHL(); } catch (e) {} try { const T = (window.__CPM_TIMELINE && window.__CPM_TIMELINE()) || []; o.risolte = T.filter(x => (x.type || x.t || x.ev) === 'ActionResolved').length; o.min = T.filter(x => (x.type || x.t || x.ev) === 'ActionResolved').map(x => x.minute != null ? x.minute : (x.min != null ? x.min : (x.data && x.data.minute))); } catch (e) {} return o; });
    const r = { sd, vel, s, fine: ph, velTenuta: velVista, scene, score, hl }; righe.push(r); console.log('PARTITA ' + JSON.stringify(r));
  } catch (e) { console.log('ERRORE seme ' + sd + ' vel ' + vel + ': ' + String(e && e.message || e).split('\n')[0].slice(0, 200)); }
  try { if (ctx) await ctx.close(); } catch (e) {} } }));
await b.close(); srv.close();
console.log('FINE ' + JSON.stringify(righe));
