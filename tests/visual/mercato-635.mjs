#!/usr/bin/env node
/* [giro 635 · PO-810] GUARDIANO mercato-635 — A MERCATO CHIUSO NON C'E' UN'OFFERTA DA ACCETTARE.
   Difetto (giro 634, foto /mnt/project-files/giro-bug-ovunque/mercato-chiuso-offerta-sett30.png): in settimana 30 si poteva accettare
   un prestito al Gent mentre la scheda Agente diceva «Mercato chiuso». Decisione PO (questionario 5/12 12:24): «L'offerta scade» —
   alla chiusura del mercato le offerte aperte spariscono.
   Gioco vero (?cpmtest=1), salvataggio sintetico, gestori veri (__CPM_CAREER.step = il tasto Avanza/Simula/Vivi).
   A · NASCITA FUORI FINESTRA: professionista in lista cessioni con il compito «Cerca offerte», settimane 24→36 (mercato chiuso).
       Il dado (Math.random) e' forzato basso dalla chiamata step fino a 1,1 s dopo (gli effetti di settimana compresi), cosi' il rivolo fuori finestra (7% / 4%) esce sempre.
       Si contano offerte aperte e saghe nate in settimane chiuse.
   B · SCADENZA ALLA CHIUSURA: sett. 23 con (B1) un'offerta aperta nel modale, (B2) la saga di mercato all'episodio 3 non ascoltata
       (la carta «Offerta ufficiale» sulla Home: il caso della foto), si passa alla 24.
   C · CIO' CHE NON SCADE: (C1) una proposta di RINNOVO aperta in sett. 23 resta in sett. 24; (C2) un'offerta in finestra (sett. 19→20) resta.
   VERDE: A = 0 nascite, B1 e B2 spariti con una riga «scaduta» nel registro, C1 e C2 ancora aperte, nessun errore di pagina.
   ROSSO window.__CPM_NO_G635 (regole di prima): almeno una nascita in A e almeno uno di B1/B2 ancora aperto, altrimenti il braccio
   rosso e' CIECO e il guardiano esce 1. Copertura: A deve aver attraversato almeno 10 settimane chiuse, B/C la settimana chiesta.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node mercato-635.mjs   (CPM_BRACCI=verde|rosso · CPM_FOTO635=1 foto) */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const BRACCI = (process.env.CPM_BRACCI || 'verde,rosso').split(',');
const FOTO = process.env.CPM_FOTO635 ? path.join(ROOT, 'docs', 'sviluppo', 'giro635') : null; if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const CLUB = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' };
const OFF_CLUB = { id: 'gnt', n: 'FC Gent', a: 'GNT', p: 72, c: '#1d4ed8', c2: '#f5f5f5', nat: '🇧🇪', lg: 'Liga Belga' };
const OFFERTA = { club: OFF_CLUB, type: 'prestito con obbligo', minutaggio: 77, moralBonus: 20, growthBonus: 5, prestigeRatio: 0.9, wage: 6000, duration: 1, buyClause: 4500000, minMatches: 10 };
const AP = { campDone: true, presidentModalSeason: 3, jerseyNumSeason: 3, drawSeen: 3, mercatoSeen: 3, presentSeason: 3 };
function salva(over = {}) {
  const s = 78;
  return { name: 'Guardiano Mercato', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: 23, weekLived: true, age: 24, ovr: s, tutorialDone: true, position: 'ATT',
    club: CLUB, stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 70, morale: 72, fatigue: 10, coachTrust: 70, popularity: 40, contract: { duration: 3, wage: 9000, expiresAtSeason: 5 }, matchHistory: [], bankBalance: 80000, u18Seasons: 1,
    hasAgent: true, agent: { id: 'ag1', name: 'Marco Gestini', style: 'boutique', rapport: 60, since: { s: 1, w: 1 }, lastCheckin: { s: 3, w: 22 } }, agentTask: null, agentStyleSeen: 3, renewWarn94: 3,
    history: [], worldMemory: [], rival: null, totalMatches: 61, totalGoals: 31, log: [], ...AP, ...over };
}
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
async function apriPagina(player, flag) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, f]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; if (f) window[f] = 1;
    if (!sessionStorage.getItem('g635')) { localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); sessionStorage.setItem('g635', '1'); } }, [player, flag]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 });
  await sleep(1200);
  return { page, errors };
}
const snap = (page) => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const o = window.__CPM_CAREER.offerta635 ? window.__CPM_CAREER.offerta635() : null;
  return { w: p.week, s: p.season, offerta: o ? { club: o.club && o.club.n, rinnovo: !!o.isRenewal } : null, saga: p.transferSaga || null, log: (p.log || []).slice(0, 12) }; });
/* avanza di una settimana coi gestori veri; dado basso solo dentro la chiamata (dadoBasso) */
async function avanza(page, dadoBasso) {
  const w0 = (await snap(page)).w;
  for (let i = 0; i < 5; i++) {
    /* il dado resta basso anche per gli effetti che girano DOPO la chiamata (il mercato ha due strade: doAdvanceWeek e l'effetto di settimana) */
    await page.evaluate((d) => { if (d && !window.__R635) { window.__R635 = Math.random; Math.random = () => 0.001; } window.__CPM_CAREER.step(); }, !!dadoBasso);
    await sleep(1100);
    await page.evaluate(() => { if (window.__R635) { Math.random = window.__R635; window.__R635 = null; } });
    const w = (await snap(page)).w; if (w !== w0) return w;
  }
  return null;
}
const scaduta = (log) => log.some(l => /scadut/i.test(l) && /mercato/i.test(l));
const ris = {};
try {
  for (const braccio of BRACCI) {
    const flag = braccio === 'rosso' ? '__CPM_NO_G635' : null; const R = ris[braccio] = {};
    /* A · nascite fuori finestra */
    {
      const { page, errors } = await apriPagina(salva({ week: 24, transferListed: true, agentTask: 'cerca_offerte' }), flag);
      let chiuse = 0, nascite = 0; const es = [];
      for (let i = 0; i < 12; i++) {
        const w = await avanza(page, true); if (w == null) break;
        const x = await snap(page);
        const chiusa = !((w >= 1 && w <= 5) || (w >= 19 && w <= 23)); if (!chiusa) break; chiuse++;
        const sagaNuova = x.saga && x.saga.season === x.s && x.saga.week === w;
        if ((x.offerta && !x.offerta.rinnovo) || sagaNuova) { nascite++; if (es.length < 3) es.push(`sett. ${w}: ${x.offerta ? 'offerta ' + x.offerta.club : 'saga ' + x.saga.club}`); }
        await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.chiudi163(); window.__CPM_CAREER.patch({ transferSaga: null, agentTask: 'cerca_offerte' }); } catch (e) {} });
        await sleep(300);
      }
      R.A = { chiuse, nascite, es, err: errors.slice(0, 2) };
      console.log(`A ${braccio}: settimane chiuse attraversate ${chiuse} · offerte/saghe nate a mercato chiuso ${nascite} ${es.join(' · ')} · errori ${errors.length}`);
      await page.close();
    }
    /* B1 · offerta aperta in sett. 23 → 24 */
    {
      const { page, errors } = await apriPagina(salva(), flag);
      await page.evaluate((o) => window.__CPM_CAREER.setOffer(o), OFFERTA); await sleep(800);
      const prima = await snap(page);
      const w = await avanza(page, false); const x = await snap(page);
      R.B1 = { w, prima: !!prima.offerta, dopo: !!x.offerta, log: scaduta(x.log), err: errors.slice(0, 2) };
      console.log(`B1 ${braccio}: sett. 23 offerta aperta ${!!prima.offerta} · sett. ${w}: ancora aperta ${!!x.offerta} · riga «scaduta» ${R.B1.log} · errori ${errors.length}`);
      if (FOTO && x.offerta) { await page.screenshot({ path: path.join(FOTO, `${braccio}-B1-sett${w}.png`) }); }
      await page.close();
    }
    /* B2 · saga all'episodio 3 non ascoltata (carta «Offerta ufficiale» sulla Home) → 24 */
    {
      const { page, errors } = await apriPagina(salva(), flag);
      await page.evaluate((o) => window.__CPM_CAREER.patch({ transferSaga: { season: 3, week: 21, club: o.club.n, offer: o, tone: 'apri' } }), OFFERTA); await sleep(800);
      const prima = await snap(page);
      const w = await avanza(page, false);
      await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.chiudi163(); window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} }); await sleep(1200);
      const x = await snap(page);
      const carta = await page.evaluate(() => /Ascolta l'offerta/.test(document.getElementById('root').innerText));
      R.B2 = { w, prima: !!(prima.saga && prima.saga.offer), dopo: !!(x.saga && x.saga.offer && !x.saga.delivered), carta, log: scaduta(x.log), err: errors.slice(0, 2) };
      console.log(`B2 ${braccio}: sett. 23 saga all'episodio 3 ${R.B2.prima} · sett. ${w}: saga ancora aperta ${R.B2.dopo} · carta «Ascolta l'offerta» a schermo ${carta} · riga «scaduta» ${R.B2.log} · errori ${errors.length}`);
      if (FOTO) {
        await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /Ascolta l'offerta/.test(e.innerText)); if (b) b.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0); }); await sleep(400);
        await page.screenshot({ path: path.join(FOTO, `${braccio}-B2-home-sett${w}.png`) });
      }
      await page.close();
    }
    /* C1 · rinnovo aperto in sett. 23 → resta; C2 · offerta in finestra 19 → 20 resta */
    {
      const { page, errors } = await apriPagina(salva(), flag);
      await page.evaluate((o) => window.__CPM_CAREER.setOffer({ ...o, club: { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' }, type: 'rinnovo', isRenewal: true }), OFFERTA); await sleep(800);
      const w = await avanza(page, false); const x = await snap(page);
      R.C1 = { w, dopo: !!(x.offerta && x.offerta.rinnovo), err: errors.slice(0, 2) };
      console.log(`C1 ${braccio}: rinnovo aperto in sett. 23 · sett. ${w}: ancora aperto ${R.C1.dopo} · errori ${errors.length}`);
      await page.close();
    }
    {
      const { page, errors } = await apriPagina(salva({ week: 19 }), flag);
      await page.evaluate((o) => window.__CPM_CAREER.setOffer(o), OFFERTA); await sleep(800);
      const w = await avanza(page, false); const x = await snap(page);
      R.C2 = { w, dopo: !!x.offerta, err: errors.slice(0, 2) };
      console.log(`C2 ${braccio}: offerta aperta in sett. 19 · sett. ${w}: ancora aperta ${R.C2.dopo} · errori ${errors.length}`);
      await page.close();
    }
  }
} finally { await browser.close(); srv.close(); }

const V = ris.verde, Rr = ris.rosso;
if (V) {
  const errV = [V.A, V.B1, V.B2, V.C1, V.C2].flatMap(x => x.err);
  ok(V.A.chiuse >= 10, `verde: copertura A, ${V.A.chiuse} settimane chiuse attraversate (servono >= 10)`);
  ok(V.A.nascite === 0, `verde A: nessuna offerta o saga nata a mercato chiuso (${V.A.nascite})`);
  ok(V.B1.w === 24 && V.B1.prima && !V.B1.dopo && V.B1.log, 'verde B1: l\'offerta aperta in sett. 23 scade alla 24 con la riga nel registro');
  ok(V.B2.w === 24 && V.B2.prima && !V.B2.dopo && !V.B2.carta && V.B2.log, 'verde B2: la saga non ascoltata scade alla 24, la carta «Ascolta l\'offerta» sparisce, riga nel registro');
  ok(V.C1.w === 24 && V.C1.dopo, 'verde C1: la proposta di rinnovo non scade a mercato chiuso');
  ok(V.C2.w === 20 && V.C2.dopo, 'verde C2: un\'offerta in finestra resta aperta');
  ok(!errV.length, `verde: nessun errore di pagina ${errV[0] || ''}`);
}
if (Rr) {
  ok(Rr.A.chiuse >= 10, `rosso: copertura A, ${Rr.A.chiuse} settimane chiuse`);
  ok(Rr.A.nascite > 0 && (Rr.B1.dopo || Rr.B2.dopo), `rosso bocciato (regole di prima): nascite a mercato chiuso ${Rr.A.nascite} · B1 aperta ${Rr.B1.dopo} · B2 aperta ${Rr.B2.dopo}`);
}
if (fails.length) { console.log(`\n❌ mercato-635: ${fails.length} controlli falliti · ${fails.slice(0, 2).join(' · ')}`); process.exit(1); }
console.log('\n✅ mercato-635 verde'); process.exit(0);
