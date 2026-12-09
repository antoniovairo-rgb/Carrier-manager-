#!/usr/bin/env node
/* [giro 913 · PO-466 (G193-01)] GUARDIANO svincolato-913 — la terza strada dello svincolato: «fermati un anno».
   Gioco vero (?cpmtest=1), handler veri (step / startNewSeason / weeklyGrowthFields / generateTransferOffer), pagina nuova per braccio.
   A. Scelta: da svincolato nelle settimane 1-5 la schermata «Sei svincolato» offre «⏸ Fermati un anno»; il tocco scrive
      player.pausa913 e la Home dice «Anno fermo». Nell'anno fermo: nessuna offerta (generateTransferOffer → null su 40 tentativi),
      la corsa «Vai al prossimo momento» non si ferma per «prima trova una squadra», crescita dell'allenamento a circa meta'
      (weeklyGrowthFields, 600 chiamate contro 600 senza pausa: rapporto fra 0,3 e 0,7) e forma che scivola verso 55
      (form913 restituito dal chokepoint e scritto dai path della settimana: 3 settimane con step, forma in calo, nessuna presenza).
   B. Dopo: a fine stagione (startNewSeason) la schermata dice che l'anno fermo e' finito, mostra la prima offerta e l'offerta
      porta il taglio dichiarato (riquadro taglio913). Su 200 offerte contro 200 senza pausa: stipendio medio fra 0,6 e 0,9 del
      riferimento, prestigio medio dei club piu' basso di almeno 3 punti, tutte con taglio913.
   Rosso window.__CPM_NO_G913: nessun tasto, offerte nell'anno fermo, nessun taglio → DEVE essere bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node svincolato-913.mjs   (CPM_SOLO913=A,B) */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const SOLO = (process.env.CPM_SOLO913 || '').split(',').filter(Boolean);
const fai = (n) => !SOLO.length || SOLO.includes(n);
const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro913'); fs.mkdirSync(FOTO, { recursive: true });
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const CLUB = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 90, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' };
const AP = { campDone: true, presidentModalSeason: 4, jerseyNumSeason: 4, drawSeen: 4, mercatoSeen: 4, presentSeason: 4 };
function salva(over = {}) {
  const s = 74;
  return { name: 'Guardiano Fermo', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 4, week: 2, weekLived: true, age: 26, ovr: s, tutorialDone: true, position: 'ATT',
    club: CLUB, stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 74, morale: 70, fatigue: 10, coachTrust: 60, popularity: 40, contract: { duration: 0, wage: 9000, expiresAtSeason: 3 }, contractExpired: true,
    matchHistory: [], bankBalance: 80000, u18Seasons: 1, hasAgent: false, richiamo198: { s: 3, n: 2 },
    history: [], worldMemory: [], rival: null, totalMatches: 61, totalGoals: 31, matches: 0, log: [], ...AP, ...over };
}
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
async function apri(player, flag, w = 375, h = 667) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, f]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; if (f) window[f] = 1; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); }, [player, flag]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 });
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 });
  await sleep(900);
  await page.evaluate(() => { window.__CPM_CAREER.resolveOpening(); });
  await sleep(700);
  return { page, errors };
}
/* crescita media dell'allenamento: somma dei punti guadagnati in N chiamate del chokepoint, dallo stesso giocatore */
const crescita = (page, conPausa, n) => page.evaluate(([cp, n]) => {
  const p = { ...window.__CPM_CAREER.snapshot(), sessionsThisWeek: 0, fatigue: 0, age: 24 };
  if (!cp) delete p.pausa913;
  let pt = 0, f913 = null;
  for (let i = 0; i < n; i++) { const g = window.__CPM_CAREER.weeklyGrowthFields(p, { stats: p.stats, fatigue: 0, form: 70, morale: 70 });
    if (typeof g === 'string') return { err: g }; for (const k in g.stats) pt += g.stats[k] - p.stats[k]; if (g.form913 != null) f913 = g.form913; }
  return { pt, f913 };
}, [conPausa, n]);
const offerte = (page, conPausa, n) => page.evaluate(([cp, n]) => {
  const p = { ...window.__CPM_CAREER.snapshot() }; if (!cp) delete p.pausa913;
  let k = 0, nul = 0, w = 0, pr = 0, tg = 0;
  for (let i = 0; i < n; i++) { const o = generateTransferOffer(p); if (!o) { nul++; continue; } k++; w += o.wage; pr += o.club.p; if (o.taglio913) tg++; }
  return { k, nul, w: k ? w / k : 0, pr: k ? pr / k : 0, tg };
}, [conPausa, n]);

try {
  if (fai('A')) {
    console.log('A) la scelta e l\'anno fermo');
    for (const [flag, rosso] of [[null, false], ['__CPM_NO_G913', true]]) {
      const { page, errors } = await apri(salva({ svincWarn94: 0 }), flag);
      await sleep(1200);
      const m = await page.evaluate(() => ({ modal: !!document.querySelector('[data-cpm="svincolato198"]'), btn: !!document.querySelector('[data-cpm="svincolato913-fermati"]') }));
      if (m.btn && !rosso) await page.screenshot({ path: path.join(FOTO, 'dopo-scelta-375.png') });
      if (m.btn) { await page.click('[data-cpm="svincolato913-fermati"]'); await sleep(900); }
      let snap = await page.evaluate(() => window.__CPM_CAREER.snapshot());
      if (!snap.pausa913) { /* rosso: la pausa scritta come la scriverebbe il tasto, per vedere che gli effetti non ci sono */
        await page.close(); const r = await apri(salva({ svincWarn94: 4, pausa913: { s: 4, w: 2 } }), flag); var pg = r.page, errs = r.errors;
      } else { var pg = page, errs = errors; }
      snap = await pg.evaluate(() => window.__CPM_CAREER.snapshot());
      await pg.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} }); await sleep(800);
      const home = await pg.evaluate(() => { const e = document.querySelector('[data-cpm="svincolato198-home"]'); return e ? e.innerText.replace(/\n/g, ' | ') : null; });
      if (!rosso) await pg.screenshot({ path: path.join(FOTO, 'dopo-home-anno-fermo-375.png') });
      const of = await offerte(pg, true, 40);
      const cP = await crescita(pg, true, 600), cN = await crescita(pg, false, 600);
      const rapp = cN.pt ? cP.pt / cN.pt : null;
      const f0 = snap.form, m0 = snap.totalMatches || 0, w0 = snap.week;
      for (let i = 0; i < 12; i++) { const w = await pg.evaluate(() => window.__CPM_CAREER.snapshot().week); if (w >= w0 + 3) break;
        await pg.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} window.__CPM_CAREER.step(); }); await sleep(1100); }
      const s3 = await pg.evaluate(() => window.__CPM_CAREER.snapshot());
      console.log(`    ${rosso ? 'rosso' : 'verde'}: modale ${m.modal} tasto ${m.btn} · pausa ${JSON.stringify(snap.pausa913 || null)} · home «${home}»`);
      console.log(`      offerte nell'anno fermo ${of.k}/40 · crescita ${cP.pt} contro ${cN.pt} (rapporto ${rapp && rapp.toFixed(2)}) · form913 ${cP.f913} · settimane ${w0}→${s3.week} forma ${f0}→${s3.form} presenze ${m0}→${s3.totalMatches || 0} · errori ${errs.length}`);
      const verde = m.modal && m.btn && snap.pausa913 && snap.pausa913.s === 4 && /Anno fermo/.test(home || '') && of.k === 0
        && rapp != null && rapp > 0.3 && rapp < 0.7 && cP.f913 === 68 && s3.week === w0 + 3 && s3.form < f0 && (s3.totalMatches || 0) === m0 && !errs.length;
      if (!rosso) ok(verde, 'verde A: tasto «Fermati un anno», Home «Anno fermo», nessuna offerta, crescita a meta\', forma verso 55, nessuna presenza');
      else ok(!verde && !m.btn && of.k > 0, 'rosso A bocciato (nessun tasto, offerte nell\'anno fermo)');
      await pg.close();
    }
  }
  if (fai('B')) {
    console.log('B) dopo l\'anno fermo: offerte piu\' basse, taglio dichiarato');
    for (const [flag, rosso] of [[null, false], ['__CPM_NO_G913', true]]) {
      const { page, errors } = await apri(salva({ season: 3, week: 38, svincWarn94: 3, pausa913: { s: 3, w: 2 }, ...{ presidentModalSeason: 3, jerseyNumSeason: 3, drawSeen: 3, mercatoSeen: 3, presentSeason: 3 } }), flag);
      await page.evaluate(() => window.__CPM_CAREER.startNewSeason()); await sleep(2500);
      const s = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const m = document.querySelector('[data-cpm="svincolato198"]');
        return { s: p.season, exp: !!p.contractExpired, txt: m ? m.innerText.replace(/\n/g, ' | ') : null, dopo: !!document.querySelector('[data-cpm="svincolato913-dopo"]'), btn: !!document.querySelector('[data-cpm="svincolato913-offerta"]'), ferma: !!document.querySelector('[data-cpm="svincolato913-fermati"]') }; });
      if (s.dopo && !rosso) await page.screenshot({ path: path.join(FOTO, 'dopo-rientro-375.png') });
      let taglio = null;
      if (s.btn) { await page.click('[data-cpm="svincolato913-offerta"]'); await sleep(900); taglio = await page.evaluate(() => { const e = document.querySelector('[data-cpm="taglio913"]'); return e ? e.innerText : null; });
        if (taglio && !rosso) await page.screenshot({ path: path.join(FOTO, 'dopo-offerta-taglio-375.png') }); }
      const oP = await offerte(page, true, 200), oN = await offerte(page, false, 200);
      const rw = oN.w ? oP.w / oN.w : null;
      console.log(`    ${rosso ? 'rosso' : 'verde'}: stagione ${s.s} svincolato ${s.exp} · rientro ${s.dopo} · tasto offerta ${s.btn} · tasto fermati ${s.ferma} · taglio «${taglio}»`);
      console.log(`      200 offerte: stipendio ${Math.round(oP.w)} contro ${Math.round(oN.w)} (rapporto ${rw && rw.toFixed(2)}) · prestigio ${oP.pr.toFixed(1)} contro ${oN.pr.toFixed(1)} · con taglio ${oP.tg}/${oP.k} · errori ${errors.length}`);
      const verde = s.s === 4 && s.exp && s.dopo && s.btn && !s.ferma && /stipendio/.test(taglio || '') && rw > 0.6 && rw < 0.9 && oN.pr - oP.pr >= 3 && oP.tg === oP.k && oP.k > 150 && !errors.length;
      if (!rosso) ok(verde, 'verde B: rientro dichiarato con la prima offerta, taglio in schermata, stipendio e club piu\' bassi su 200 offerte');
      else ok(!verde && !s.dopo && oP.tg === 0, 'rosso B bocciato (nessun rientro, nessun taglio)');
      await page.close();
    }
  }
} finally { await browser.close(); srv.close(); }
console.log(fails.length ? `\n❌ svincolato-913: ${fails.length} controlli rossi` : '\n✅ svincolato-913: verde (e rosso bocciato)');
process.exit(fails.length ? 1 : 0);
