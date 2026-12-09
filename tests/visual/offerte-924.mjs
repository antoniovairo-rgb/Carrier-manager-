#!/usr/bin/env node
/* [giro 924 · PO-1122] GUARDIANO offerte-924 — le tre offerte dei provini stanno sullo schermo del telefono (412x915)
   senza scorrimento verticale, e senza scorrimento orizzontale.
   Gioco vero, percorso del giocatore (riepilogo del terzo provino → «Vedi le offerte»), 412x915, GLB spento.
   Verde: nessun contenitore scorre in verticale (.cpm-scroll ha sh <= ch) e l'ultima offerta finisce dentro lo schermo.
   Rosso window.__CPM_NO_G924 (regole compatte spente) → DEVE risultare scorrimento verticale (sh > ch).
   Uscita 0 solo se il verde passa E il rosso e' bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node offerte-924.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro924'); fs.mkdirSync(FOTO, { recursive: true });
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const P = { name: 'Dario Ferrante', nation: 'Italia', avatarId: 0, age: 16, position: 'Attaccante', proStatus: 'u18', isU18: true, season: 1, week: 1,
  stats: { 'velocità': 62, tecnica: 62, fisico: 62, 'mentalità': 62, tiro: 62, passaggio: 62, dribbling: 62, posizionamento: 62 }, ovr: 62,
  totalGoals: 0, totalAssists: 0, totalMatches: 0, goals: 0, assists: 0, matches: 0, morale: 70, form: 70, coachTrust: 60, fatigue: 0, popularity: 20,
  log: [], history: [], matchHistory: [], transferOffers: [], offerHistory: [], contract: { duration: 1, wage: 577, expiresAtSeason: 2 }, trialsDone: 0, trialStats: [], u18Seasons: 0 };
const RES = [{ goals: 3, assists: 1, rating: 8.6 }, { goals: 3, assists: 0, rating: 8.4 }, { goals: 2, assists: 2, rating: 8.5 }];
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
try {
  for (const braccio of ['verde', 'rosso']) {
    const flag = braccio === 'rosso' ? '__CPM_NO_G924' : null;
    const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
    await installCdnRoutes(page);
    const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
    await page.addInitScript(([pl, res, f]) => { window.__CPM_GLB = false; window.__CPM_RIEPILOGO915 = 1; if (f) window[f] = 1;
      if (!sessionStorage.getItem('p924')) { localStorage.clear(); localStorage.setItem('cpm-intro-seen', '1');
        localStorage.setItem('cpm-trial-prog', JSON.stringify({ ph: 'trial', p: pl, tn: 2, res, opps: ['t_reg', 't_acc', 't_rap'], slot: 0 })); sessionStorage.setItem('p924', '1'); } }, [P, RES, flag]);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForSelector('[data-cpm="provino-post"]', { timeout: 60000 }); await sleep(500);
    await page.click('[data-cpm="provini-offerte"]');
    await page.waitForFunction(() => !!document.querySelector('.cpm-offers'), null, { timeout: 60000 }); await sleep(800);
    const m = await page.evaluate(() => {
      const sc = [...document.querySelectorAll('*')].filter(e => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2)
        .map(e => ({ cls: String(e.className).slice(0, 40), sh: e.scrollHeight, ch: e.clientHeight }));
      const offs = [...document.querySelectorAll('.cpm-offers > *')].map(c => c.getBoundingClientRect().bottom);
      return { sc, ultimaFondo: Math.round(Math.max(...offs)), vh: innerHeight, scrollW: document.documentElement.scrollWidth, vw: innerWidth, n: offs.length };
    });
    console.log(`  ${braccio}: contenitori che scorrono ${JSON.stringify(m.sc)} · ultima offerta fino a ${m.ultimaFondo}px su ${m.vh} · larghezza ${m.scrollW}/${m.vw}`);
    await page.screenshot({ path: path.join(FOTO, `${braccio === 'verde' ? 'dopo' : 'prima'}-offerte-412x915.png`) });
    if (braccio === 'verde') {
      ok(m.n === 3, 'verde: tre offerte');
      ok(m.sc.length === 0, 'verde: nessun contenitore scorre in verticale a 412x915');
      ok(m.ultimaFondo <= m.vh, 'verde: l\'ultima offerta sta dentro lo schermo');
      ok(m.scrollW <= m.vw, 'verde: nessuno scorrimento orizzontale');
    } else {
      ok(m.sc.length > 0, 'rosso: senza le regole compatte la schermata scorre (il guardiano lo vede)');
    }
    ok(errors.length === 0, `${braccio}: nessun pageerror ${errors.length ? errors.join(' | ') : ''}`);
    await page.close();
  }
} finally { await browser.close(); srv.close(); }
console.log(fails.length ? `\n✗ offerte-924: ${fails.length} controlli falliti` : '\n✅ offerte-924: verde e rosso come previsto');
process.exit(fails.length ? 1 : 0);
