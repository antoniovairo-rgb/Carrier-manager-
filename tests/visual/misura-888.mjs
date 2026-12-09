#!/usr/bin/env node
/* [giro 888 · PO-1098] MISURA (non guardiano): quante volte la cessione del senatore (giro 878, riquadro «La cessione», W19-23)
   salta nelle carriere giocate con gli handler veri (__CPM_CAREER.step), e PERCHE'.
   Politica del giocatore simulato: appena una saga e' visibile sulla Home la risolve (primo tasto). E' la politica piu' favorevole
   alla cessione: se salta cosi', salta a maggior ragione con un giocatore distratto. Il giudice «e' visibile» e' sagaView (la
   stessa funzione che disegna il riquadro); che il giocatore lo veda a schermo non e' misurato qui.
   Per ogni stagione con lo scontro dello spogliatoio CHIUSO (S.done) conta: cessione vista in W19-23 / saltata, e se saltata il
   motivo: altra saga a schermo · perdente non in rosa titolare · club cambiato/prestito · settimane non passate dalla Home · altro.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node misura-888.mjs [nClub=6] [nStagioni=8]
   Env: CPM_CLUBS_DA (indice di partenza nel pool dei club), CPM_JSON=<file> scrive i conteggi. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';

const NC = +(process.argv[2] || 6), NS = +(process.argv[3] || 8), DA = +(process.env.CPM_CLUBS_DA || 0);
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const AP = { campDone: true, presidentModalSeason: 99, jerseyNumSeason: 99, drawSeen: 99, mercatoSeen: 99, presentSeason: 99 };

function salva(club, k) {
  const s = 78;
  return { name: 'Misura Ottantotto' + k, nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 1, weekLived: false, age: 24, ovr: s, tutorialDone: true, position: 'CEN',
    club, stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 70, morale: 70, fatigue: 10, coachTrust: 70, teamChemistry: 60, popularity: 40, contract: { duration: 30, wage: 9000, expiresAtSeason: 40 }, matchHistory: [], matches: 0, goals: 0, assists: 0,
    history: [], worldMemory: [], rival: null, totalMatches: 120, totalGoals: 20, log: [], diary: [], sagas: {}, ...AP };
}

/* chiude cio' che copre la Home e preme il primo tasto del riquadro saga a schermo */
async function risolviSaga(page) {
  try { await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.chiudi163 && window.__CPM_CAREER.chiudi163(); } catch (e) {} }); } catch (e) {}
  /* il riquadro e' una fisarmonica: prima si apre l'intestazione («episodio N di M»), poi si preme il primo tasto di scelta */
  for (let k = 0; k < 3; k++) {
    const r = await page.evaluate(() => {
      const R = /episodio \d+ di \d+/i;
      const bt = [...document.querySelectorAll('button')].filter(b => R.test(b.innerText || ''));
      /* tasti di scelta: bottoni DENTRO la card aperta, cioe' fratelli sotto l'intestazione */
      const hdr = bt[bt.length - 1] || null;
      const card = [...document.querySelectorAll('div')].filter(d => R.test(d.innerText || '') && (d.innerText || '').length < 900 && d.querySelectorAll('button').length >= 1).pop();
      const scelte = card ? [...card.querySelectorAll('button')].filter(b => !R.test(b.innerText || '') && !/›\s*$/.test((b.innerText || '').trim())) : [];
      if (scelte.length) { window.__CPM_888CLICK = (scelte.map(b => (b.innerText || '').slice(0, 25)).join('|')); scelte[0].click(); return 'scelta'; }
      if (hdr) { hdr.click(); return 'apre'; }
      return 'niente';
    });
    if (r === 'scelta') return true;
    if (r === 'niente') return false;
    await sleep(350);
  }
  return false;
}

const tot = { stagioniScontro: 0, scontroChiuso: 0, cessioneVista: 0, saltata: 0, motivi: {}, perCarriera: [] };
const dettagli = [];
const pool = await (async () => { const p = await browser.newPage(); await installCdnRoutes(p); await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await p.waitForFunction(() => typeof CLUBS !== 'undefined', null, { timeout: 30000 }).catch(() => {});
  const L = await p.evaluate(() => (typeof CLUBS !== 'undefined' ? CLUBS : []).filter(c => c && c.id && !c.isU18).map(c => ({ id: c.id, n: c.n, a: c.a, p: c.p, c: c.c, c2: c.c2, nat: c.nat, lg: c.lg })));
  await p.close(); return L; })();
if (!pool.length) { console.log('pool club vuoto: non giudicato'); process.exit(2); }
const passo = Math.max(1, Math.floor(pool.length / NC));

for (let k = 0; k < NC; k++) {
  const club = pool[(DA + k * passo) % pool.length];
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([pl]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); }, [salva(club, k)]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 });
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_SENATORE878, null, { timeout: 25000 });
  await sleep(900);
  await page.evaluate(() => { try { window.__CPM_CAREER.patch({ momentsFired: (typeof CAREER_MOMENTS !== 'undefined' ? CAREER_MOMENTS : []).map(m => m && m.id).filter(Boolean) }); window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} });

  let seasonsDone = 0, iter = 0, stuck = 0, prev = null;
  const ann = {}; /* per stagione: {w19_23:[sagaId|null...], dati:bool, settimane:Set} */
  while (iter++ < NS * 60 && seasonsDone < NS) {
    const r = await page.evaluate(() => { const C = window.__CPM_CAREER; const res = C.step(); C.dismiss(); return { res, st: C.get() }; });
    const { res, st } = r;
    if (res === 'seasonEnd') {
      await page.evaluate(() => window.__CPM_CAREER.startNewSeason()); seasonsDone++; await sleep(700);
      await page.evaluate(() => window.__CPM_CAREER.dismiss()); prev = null; continue;
    }
    if (res && res.startsWith('blocked:')) { await page.evaluate(() => window.__CPM_CAREER.clearTournaments()); continue; }
    if (res && res.startsWith('error:')) { dettagli.push(`club ${club.id}: ${res}`); break; }
    await sleep(120);
    /* fotografia della Home di questa settimana (dopo il passo) */
    const f = await page.evaluate(() => {
      const C = window.__CPM_CAREER, q = C.snapshot(); if (!q || typeof q === 'string') return null;
      const v = C.sagaView(); const sp = (q.sagas || {}).spogliatoio || null;
      return { s: q.season, w: q.week, v: v ? v.id : null, ep: v ? v.ep : null, club: q.club && q.club.id, loan: !!q.loan, pro: q.proStatus,
        scontro: sp ? { done: !!sp.done, s: sp.s, st: sp.st, cl: sp.d && sp.d.cl } : null, ces: (q.sagas || {}).senatore878 ? { done: !!q.sagas.senatore878.done, s: q.sagas.senatore878.s } : null,
        dati: !!window.__CPM_SENATORE878.dati(q), screen: C.screen() };
    });
    if (!f) continue;
    /* [giro 897 · PO-1107] «stessa settimana» NON e' «bloccato»: a W39 la fase finale dell'Europeo/Mondiale (giro 723) si gioca una gara per passo
       (res «nat:...», fino a 7+) sulla stessa settimana, e il vecchio conto (>8 passi uguali) fermava la sonda a S4 W39 con la stagione sana.
       Un passo «nat:» e' avanzamento e azzera il conto; e prima di dichiarare un blocco si da' al gioco il tempo di mostrare il galà (il render
       di fine stagione arriva dopo ~1 s): se il passo risponde «seasonEnd» non c'e' blocco, si chiude la stagione e si va avanti. */
    if (prev && f.s === prev.s && f.w === prev.w && !(res && res.startsWith('nat:'))) {
      if (++stuck > 8) {
        let fine = false;
        for (let z = 0; z < 4 && !fine; z++) { await sleep(1500); fine = (await page.evaluate(() => window.__CPM_CAREER.step())) === 'seasonEnd'; }
        if (!fine) { dettagli.push(`club ${club.id}: blocco S${f.s}W${f.w}`); break; }
        stuck = 0; await page.evaluate(() => window.__CPM_CAREER.startNewSeason()); seasonsDone++; await sleep(700);
        await page.evaluate(() => window.__CPM_CAREER.dismiss()); prev = null; continue;
      }
    } else stuck = 0;
    prev = f;
    const key = f.s; const a = ann[key] || (ann[key] = { sett: {}, scontro: null, club0: club.id, cess: false, cessiAltro: [] });
    a.sett[f.w] = { v: f.v, dati: f.dati, club: f.club, loan: f.loan };
    if (f.scontro && f.scontro.s === f.s) { if (!a.scontro || (f.scontro.done && !a.scontro.done)) a.chiusoW = f.scontro.done ? f.w : null; a.scontro = f.scontro; }
    if (f.ces && f.ces.s === f.s) a.cess = true;
    /* il giocatore risponde subito a qualunque saga visibile (politica favorevole alla cessione) */
    if (f.v && f.screen === 'dashboard') { const ok = await risolviSaga(page); if (ok) await sleep(250); }
  }
  /* classificazione per stagione */
  for (const [sn, a] of Object.entries(ann)) {
    tot.stagioniScontro += a.scontro ? 1 : 0;
    tot.viste = tot.viste || {}; for (const x of Object.values(a.sett)) if (x.v) tot.viste[x.v] = (tot.viste[x.v] || 0) + 1;
    if (!a.scontro || !a.scontro.done || a.scontro.s !== +sn) continue;
    tot.scontroChiuso++;
    if (a.chiusoW && a.chiusoW > 23) { tot.motivi['scontro chiuso dopo W23 (finestra gia\' passata)'] = (tot.motivi['scontro chiuso dopo W23 (finestra gia\' passata)'] || 0) + 1; tot.saltata++; dettagli.push(`club ${club.id} S${sn}: scontro chiuso a W${a.chiusoW}`); continue; }
    if (a.cess) { tot.cessioneVista++; continue; }
    tot.saltata++;
    const finestra = []; for (let w = 19; w <= 23; w++) finestra.push(a.sett[w] || null);
    const viste = finestra.filter(Boolean);
    let motivo;
    if (viste.length < 5) motivo = `settimane della finestra non passate dalla Home (${viste.length}/5 viste)`;
    else if (viste.some(x => x.v && x.v !== 'senatore878')) motivo = 'altra saga a schermo: ' + [...new Set(viste.map(x => x.v).filter(Boolean))].join('+');
    else if (viste.some(x => x.loan || x.club !== a.club0)) motivo = 'club cambiato o prestito';
    else if (!viste.some(x => x.dati)) motivo = 'condizioni di senatore878 non soddisfatte (perdente non in rosa 1-10?)';
    else motivo = 'visibile ma non risolta (non dovrebbe succedere)';
    tot.motivi[motivo] = (tot.motivi[motivo] || 0) + 1;
    dettagli.push(`club ${club.id} S${sn}: ${motivo} · finestra ${finestra.map(x => x ? (x.v || '-') : '?').join(',')}`);
  }
  tot.perCarriera.push({ club: club.id, stagioni: seasonsDone, errori: errors.length });
  await page.close();
}
console.log('══ MISURA 888 · cessione del senatore ══');
console.log(`  carriere ${NC} · stagioni per carriera ${NS} · stagioni con scontro dello spogliatoio chiuso: ${tot.scontroChiuso}`);
console.log(`  cessione vista in W19-23: ${tot.cessioneVista} · saltata: ${tot.saltata}` + (tot.scontroChiuso ? ` (${(100 * tot.saltata / tot.scontroChiuso).toFixed(1)}%)` : ''));
console.log('  settimane con saga a schermo, per id: ' + JSON.stringify(tot.viste || {}) + ' · stagioni con scontro avviato: ' + tot.stagioniScontro);
for (const [m, n] of Object.entries(tot.motivi)) console.log(`    - ${n}× ${m}`);
dettagli.slice(0, 30).forEach(x => console.log('  · ' + x));
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(tot, null, 1));
await browser.close(); srv.close();
process.exit(0);
