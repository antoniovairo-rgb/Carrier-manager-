#!/usr/bin/env node
/* [giro 535 · PO-740] SONDA: nella serata di presentazione «sembrerebbe che un giocatore viene saltato».
   Sul percorso vero (apriPresentazione, corpi CGTrader accesi) per piu' salvataggi/stagioni misura:
     · pallini (beat) disegnati, annunci di giocatori (beat dal 2 in poi), corpi nella fila;
     · per ogni beat quale corpo della fila fa il passo avanti (pi144);
     · i corpi che NESSUN beat chiama (= il giocatore «saltato»).
   Uso: node misura-535.mjs   (CPM_ROSSO535=1 accende __CPM_NO_G535) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const PRO = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#facc15', c2: '#2563eb', nat: '🇮🇹', lg: 'Lega A' };
const base = (season, pro) => ({ phase: 'career', player: {
  name: 'Presenta Probe', nation: 'Italia', avatarId: 0, proStatus: pro ? 'pro' : 'u18', season, week: 1, age: 16 + season, ovr: 60,
  tutorialDone: true, campDone: true, jerseyNum: 44, jerseyNumSeason: season, presidentModalSeason: season,
  drawSeen: season, mercatoSeen: season, coachPactSeason: season, presentedClub: PRO.id, presentSeason: season,
  seasonPledge: { season, tone: 'equilibrato' }, squadRole: 'titolare', club: PRO,
  stats: { 'velocità': 60, tecnica: 60, fisico: 60, 'mentalità': 60, tiro: 60, passaggio: 60, dribbling: 60, posizionamento: 60 },
  form: 70, morale: 70, fatigue: 20, coachTrust: 60, teamChemistry: 60, popularity: 10, bankBalance: 1000,
  goals: 0, assists: 0, matches: 0, totalMatches: 0, totalGoals: 0, matchHistory: [],
  contract: { duration: 3, wage: 1000, expiresAtSeason: season + 3 } } });
const s12 = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
export const CASI = [
  { nome: 'u18-s1', save: base(1, false) },
  { nome: 'pro-s2', save: base(2, true) },
  { nome: 'pro-s3', save: base(3, true) },
  { nome: 'fixture-s12', save: s12 },
];

export async function misuraCaso(browser, srv, caso, rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(([o, r]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G535 = 1;
    localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [caso.save, rosso]);
  const out = { caso: caso.nome, rosso };
  try {
    await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 });
    await sleep(1500); try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 4000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 }); await sleep(900);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    const beats = await page.evaluate(() => window.__CPM_CAREER.presBeats());
    out.beats = beats.length; out.annunci = beats.slice(2).map(b => b.n);
    await page.evaluate(() => window.__CPM_CAREER.apriPresentazione(0));
    await page.waitForFunction(() => window.__CPM_PRES142 && window.__CPM_PRES142.men && window.__CPM_PRES142.men.length >= 2, null, { timeout: 120000 });
    await sleep(800);
    out.corpi = await page.evaluate(() => window.__CPM_PRES142.men.length);
    out.eroe = await page.evaluate(() => window.__CPM_PRES142.HERO);
    out.chiamati = [];
    for (let b = 0; b < beats.length; b++) {
      await page.evaluate(bb => window.__CPM_CAREER.apriPresentazione(bb), b);
      let pi = -9; const prima = b > 2 ? out.chiamati[b - 1].pi : -1;
      for (let k = 0; k < 60; k++) { await sleep(150); pi = await page.evaluate(() => window.__CPM_PRES142.pi144); if (b < 2 || (pi != null && pi >= 0 && pi !== prima)) break; }
      const dom = await page.evaluate(() => { const st = [...document.querySelectorAll('div')].find(d => /SERATA DI PRESENTAZIONE/.test(d.innerText || '') && d.children.length === 3);
        return { testo: st ? st.children[1].innerText : null }; });
      out.chiamati.push({ beat: b, pi, nome: dom.testo });
    }
    out.pallini = await page.evaluate(() => { const row = [...document.querySelectorAll('div')].find(d => d.children.length >= 3 && [...d.children].every(c => c.tagName === 'SPAN' && c.style.height === '7px')); return row ? row.children.length : null; });
    const fila = out.chiamati.filter(c => c.beat >= 2).map(c => c.pi);
    out.saltati = []; for (let i = 0; i < out.corpi; i++) if (!fila.includes(i)) out.saltati.push(i);
    const ordine = fila.filter(x => x >= 0); out.salti = []; for (let k = 1; k < ordine.length; k++) if (ordine[k] - ordine[k - 1] !== 1) out.salti.push(`${ordine[k - 1]}→${ordine[k]}`);
  } catch (e) { out.errore = String(e && e.message || e).slice(0, 200); }
  await ctx.close();
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const browser = await launchBrowser(); const res = [];
  for (const c of CASI) { const r = await misuraCaso(browser, srv, c, !!process.env.CPM_ROSSO535); res.push(r); console.log(JSON.stringify(r)); }
  fs.mkdirSync('out/g535', { recursive: true }); fs.writeFileSync('out/g535/misura.json', JSON.stringify(res, null, 1));
  await browser.close(); srv.close(); process.exit(0);
}
