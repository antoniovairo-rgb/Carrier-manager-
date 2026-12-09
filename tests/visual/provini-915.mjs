#!/usr/bin/env node
/* [giro 915 · PO-467 (G189-06 c, d)] GUARDIANO provini-915 — le offerte dei provini dicono cosa PROMETTONO, e la promessa vale;
   il titolo dopo il provino usa la MISURA DELLE OFFERTE.
   Gioco vero, percorso del giocatore (senza ?cpmtest=1: la ripresa dei provini da cpm-trial-prog vale solo fuori dal banco), 412x915.
   (d) Si riapre sul riepilogo del terzo provino (busta ph:"trial" con tre risultati), si legge il titolo, si tocca «Vedi le offerte»
       e si contano le offerte. Caso «voti alti, pochi gol» (1 gol, voto medio 7,8 = 41 punti: due offerte della fascia bassa; il voto
       dell'ultimo provino e' 7,9, che col vecchio titolo dava «predestinato») e caso «sopra» (8 gol, 8,5 = 58,5: tre offerte).
       Verde: «Prestazione da predestinato!» se e solo se le offerte sono tre; la riga della misura c'e'. Piu' i provini 1 e 2
       giudicati sulla funzione del titolo (__CPM_MIS915): la proiezione del provino 3 coincide col punteggio delle offerte.
   (c) Ogni offerta ha ruolo, mister, stadio e crescita uguali alle funzioni del gioco; si sceglie la prima e nel salvataggio il
       mister e' quello promesso e la crescita della prima stagione e' quella promessa.
   Rosso window.__CPM_NO_G915 (titolo dal voto dell'ultimo provino, niente promesse) → DEVE essere bocciato.
   Uscita 0 solo se il verde passa E il rosso e' bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node provini-915.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro915'); fs.mkdirSync(FOTO, { recursive: true });
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const P = { name: 'Dario Ferrante', nation: 'Italia', avatarId: 0, age: 16, position: 'Attaccante', proStatus: 'u18', isU18: true, season: 1, week: 1,
  stats: { 'velocità': 62, tecnica: 62, fisico: 62, 'mentalità': 62, tiro: 62, passaggio: 62, dribbling: 62, posizionamento: 62 }, ovr: 62,
  totalGoals: 0, totalAssists: 0, totalMatches: 0, goals: 0, assists: 0, matches: 0, morale: 70, form: 70, coachTrust: 60, fatigue: 0, popularity: 20,
  log: [], history: [], matchHistory: [], transferOffers: [], offerHistory: [], contract: { duration: 1, wage: 577, expiresAtSeason: 2 }, trialsDone: 0, trialStats: [], u18Seasons: 0 };
const CASI = [
  { id: 'alti-pochi-gol', res: [{ goals: 0, assists: 1, rating: 7.8 }, { goals: 1, assists: 0, rating: 7.7 }, { goals: 0, assists: 1, rating: 7.9 }], attese: 2 },
  { id: 'sopra', res: [{ goals: 3, assists: 1, rating: 8.6 }, { goals: 3, assists: 0, rating: 8.4 }, { goals: 2, assists: 2, rating: 8.5 }], attese: 3 },
];
const PRED = 'Prestazione da predestinato!';
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
try {
  for (const braccio of ['verde', 'rosso']) {
    const flag = braccio === 'rosso' ? '__CPM_NO_G915' : null;
    const esiti = [];
    for (const c of CASI) {
      const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
      await installCdnRoutes(page);
      const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
      await page.addInitScript(([pl, res, f]) => { window.__CPM_GLB = false; window.__CPM_RIEPILOGO915 = 1; if (f) window[f] = 1;
        if (!sessionStorage.getItem('p915')) { localStorage.clear(); localStorage.setItem('cpm-intro-seen', '1');
          localStorage.setItem('cpm-trial-prog', JSON.stringify({ ph: 'trial', p: pl, tn: 2, res, opps: ['t_reg', 't_acc', 't_rap'], slot: 0 })); sessionStorage.setItem('p915', '1'); } }, [P, c.res, flag]);
      await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForSelector('[data-cpm="provino-post"]', { timeout: 60000 }); await sleep(500);
      const post = await page.evaluate(() => { const r = document.querySelector('[data-cpm="provino-post"]');
        const m = document.querySelector('[data-cpm="provino-misura915"]');
        return { testo: r.innerText, misura: m ? m.innerText.replace(/\s+/g, ' ') : null }; });
      const pred = post.testo.includes(PRED);
      await page.screenshot({ path: path.join(FOTO, `${braccio === 'verde' ? 'dopo' : 'prima'}-titolo-${c.id}-412.png`) });
      await page.click('[data-cpm="provini-offerte"]');
      await page.waitForFunction(() => !!document.querySelector('.cpm-offers'), null, { timeout: 60000 }); await sleep(600);
      const off = await page.evaluate((pl) => {
        const cards = [...document.querySelectorAll('.cpm-offers > *')];
        return cards.map(card => { const nome = (card.querySelector('div[style*="font-weight: 700"]') || card).innerText.split('\n')[0].trim();
          const b = card.querySelector('[data-cpm="offerta915"]'); return { nome, prom: b ? b.innerText.replace(/\s+/g, ' ') : null }; });
      }, P);
      await page.screenshot({ path: path.join(FOTO, `${braccio === 'verde' ? 'dopo' : 'prima'}-offerte-${c.id}-412.png`), fullPage: false });
      // promesse attese, calcolate dalle funzioni del gioco
      const attese = await page.evaluate(([pl, nomi]) => { if (typeof window.__CPM_PROMS915 !== 'function' || typeof ALL_U18_CLUBS === 'undefined') return null;
        const cl = nomi.map(n => ALL_U18_CLUBS.find(c => (c.name || c.n) === n)); if (cl.some(x => !x)) return null;
        const l = window.__CPM_PROMS915(cl, pl); return nomi.reduce((m, n, i) => { m[n] = l[i]; return m; }, {}); }, [P, off.map(o => o.nome)]);
      const mis = attese ? Object.values(attese).map(a => a && a.mister && a.mister.name) : [];
      let promOk = off.length === c.attese && off.every(o => !!o.prom) && new Set(mis).size === mis.length;
      console.log(`    ${braccio} ${c.id}: mister delle offerte ${mis.join(', ')} (${new Set(mis).size === mis.length ? 'tutti diversi' : 'DOPPIONE'})`);
      for (const o of off) { const a = attese && attese[o.nome];
        const coer = !!(a && o.prom && o.prom.includes(a.titolare ? 'Titolare' : 'panchina') && a.mister && o.prom.includes(a.mister.name.replace(/^Mister /, ''))
          && a.stadio && o.prom.includes(a.stadio.name) && o.prom.includes(`+${a.crescita}%`));
        if (!coer) promOk = false;
        console.log(`    ${braccio} ${c.id} · ${o.nome}: «${o.prom}» ${coer ? 'coerente' : 'NON coerente'}`); }
      // scelta della prima offerta e lettura della carriera
      const primo = off[0] && off[0].nome; const a0 = attese && attese[primo];
      await page.locator('.cpm-offers > *').first().getByText('Scegli').click();
      let car = null;
      for (let i = 0; i < 40 && !car; i++) { await sleep(500);
        car = await page.evaluate(() => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!/^cpm-v3/.test(k)) continue;
          try { const v = JSON.parse(localStorage.getItem(k)); const p = v && (v.player || (v.data && v.data.player)); if (p && p.club) return { coach: p.coach || null, gb: p.growthBoost || null }; } catch (_e) {} } return null; }); }
      const firmaOk = !!(a0 && car && car.coach && a0.mister && car.coach.name === a0.mister.name && car.gb && car.gb.pct === a0.crescita);
      console.log(`    ${braccio} ${c.id}: titolo «${post.testo.split('\n').find(l => /predestinato|Bella prova|sufficiente|salita/.test(l))}» · offerte ${off.length} · misura «${post.misura}»`);
      console.log(`       scelta ${primo}: mister salvato ${car && car.coach && car.coach.name} (promesso ${a0 && a0.mister && a0.mister.name}) · crescita ${car && car.gb && car.gb.pct} (promessa ${a0 && a0.crescita}) · errori ${errors.length}${errors.length ? ' ' + errors[0] : ''}`);
      const titoloOk = pred === (off.length === 3) && !!post.misura;
      esiti.push({ id: c.id, titoloOk, promOk, firmaOk, err: errors.length });
      await page.close();
    }
    // provini 1 e 2: la funzione del titolo, giudicata contro la misura delle offerte
    let funz = null;
    if (braccio === 'verde') {
      const page = await browser.newPage(); await installCdnRoutes(page);
      await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForFunction(() => typeof window.__CPM_MIS915 === 'function', null, { timeout: 60000 });
      funz = await page.evaluate((casi) => casi.map(c => { const perf = c.res.reduce((a, m) => a + m.goals, 0) * 2 + Math.round(c.res.reduce((a, m) => a + m.rating, 0) / 3 * 10) / 10 * 5;
        const m3 = window.__CPM_MIS915(c.res), m1 = window.__CPM_MIS915(c.res.slice(0, 1)), m2 = window.__CPM_MIS915(c.res.slice(0, 2));
        return { id: c.id, perf: Math.round(perf * 10) / 10, p3: m3.proj, f3: m3.fascia, p1: m1.proj, f1: m1.fascia, p2: m2.proj, f2: m2.fascia }; }), CASI);
      for (const f of funz) console.log(`    funzione ${f.id}: provino1 ${f.p1} (fascia ${f.f1}) · provino2 ${f.p2} (fascia ${f.f2}) · provino3 ${f.p3} (fascia ${f.f3}) · offerte ${f.perf}`);
      await page.close();
    }
    if (braccio === 'verde') {
      for (const e of esiti) { ok(e.titoloOk && !e.err, `verde ${e.id}: «predestinato» se e solo se tre offerte, misura mostrata`);
        ok(e.promOk, `verde ${e.id}: ogni offerta promette ruolo, mister, stadio e crescita come le funzioni del gioco`);
        ok(e.firmaOk, `verde ${e.id}: dopo la scelta mister e crescita nel salvataggio sono quelli promessi`); }
      ok(funz && funz.every(f => Math.abs(f.p3 - f.perf) < 0.05 && (f.f3 === 3) === (f.perf > 50)), 'verde: al provino 3 la misura del titolo E\' il punteggio delle offerte');
    } else {
      const bocciato = esiti.some(e => !e.titoloOk || !e.promOk || !e.firmaOk);
      ok(bocciato, `rosso bocciato (titolo coerente ${esiti.map(e => e.titoloOk).join('/')}, promesse ${esiti.map(e => e.promOk).join('/')})`);
    }
  }
} finally { await browser.close(); srv.close(); }
if (fails.length) { console.log(`\n❌ provini-915: ${fails.length} controlli falliti`); process.exit(1); }
console.log('\n✅ provini-915 verde'); process.exit(0);
