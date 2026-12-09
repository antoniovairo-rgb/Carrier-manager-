#!/usr/bin/env node
/* [giro 912 · PO-356 parte A] GUARDIANO esordio-912 — «esordio in prima squadra durante la Primavera» (progetto 153 §4,
   decisioni PO 11/11: D1 media, D2 nella settimana della chiamata la Primavera si simula senza l'eroe, D3 presenze nei totali da
   professionista, D13 una presenza sblocca il primo contratto da OVR 62). Giudica sul gioco vero (?cpmtest=1), sugli handler veri:
   R) REGOLA pura convocazione912: deterministica; niente sotto Indice 65, prima della settimana 8, oltre il tetto di 6, a una
      settimana dall'ultima chiamata; l'avversario e' la giornata della prima squadra del club madre.
   A) DAL VIVO: chiusa la settimana, la chiamata e' scritta nel salvataggio (una sola notifica, riga di registro); «Gioca» apre la
      partita della prima squadra (contesto primaSquadra912, panchina, minuto d'ingresso della chiamata, schermata coi nomi dei grandi,
      zero errori); la fine vera (onMatchEnd) conta la presenza a parte (ps153), nei totali e non nella Primavera, scrive l'esordio
      nel diario; il «Gioca» della Primavera resta chiuso; «Simula» chiude la settimana con la Primavera SENZA l'eroe.
   B) SIMULA senza giocarla e C) AVANZA: la partita dei grandi si simula (presenza sim) e la Primavera gioca senza l'eroe.
   D) GIUGNO: OVR 62 con una presenza → primo contratto del club madre; senza presenza no.
   Braccio rosso: CPM_ROSSO912=1 accende __CPM_NO_G912 (= prima del giro) → il guardiano DEVE uscire 1.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node esordio-912.mjs */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO912 === '1';
const fails = [], oks = [];
const ok = (c, m) => { (c ? oks : fails).push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };

function mh(n, { rating = 8.2, goals = 1, assists = 1 } = {}) {
  return Array.from({ length: n }, (_, i) => ({ season: 1, week: i + 1, opponent: 'FC Prova ' + i, homeScore: 1, awayScore: 0, goals, assists, rating, won: true, drew: false, simulated: true }));
}
function savePlayer(over = {}) {
  const s = over.ovr || 74;
  return { name: 'Guardiano Esordio', nation: 'Italia', avatarId: 0, proStatus: 'u18', season: 1, week: 9, weekLived: true, age: 17, ovr: s, tutorialDone: true, position: 'Attaccante',
    campDone: true, presidentModalSeason: 1, jerseyNumSeason: 1, drawSeen: 1, mercatoSeen: 1, presentSeason: 1,
    club: { id: 'milan', n: 'FC Rossoneri Primavera', a: 'RSN', p: 78, c: '#dc2626', c2: '#0f0f0f', nat: '🇮🇹', lg: 'Primavera 1', isU18: true },
    stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 92, morale: 72, fatigue: 10, coachTrust: 85, contract: { duration: 1, wage: 200 }, matchHistory: mh(8), goals: 8, assists: 8, matches: 8,
    totalMatches: 8, totalGoals: 8, totalAssists: 8, ...over };
}

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
async function pronto(page) {
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_CAREER.get, null, { timeout: 30000 });
  /* il calendario della Primavera lo scrive la migrazione dopo il montaggio: sul runner (piu' veloce) la sonda lo leggeva prima (settimana null) */
  await page.waitForFunction(() => { const s = window.__CPM_CAREER.snapshot(); return !!s && Array.isArray(s.calendar) && s.calendar.length > 0; }, null, { timeout: 30000 });
}
async function apri(player) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, rosso]) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G912 = 1; if (!sessionStorage.getItem('g912')) { sessionStorage.setItem('g912', '1'); localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); } }, [player, ROSSO]);
  await page.goto(URL0, { waitUntil: 'load', timeout: 90000 });
  await pronto(page);
  return { page, errors };
}
const snap = P => P.evaluate(() => window.__CPM_CAREER.snapshot());
/* chiude la settimana in corso (Simula se c'e' la gara, altrimenti Avanza) e aspetta la settimana dopo */
async function chiudiSettimana(P) {
  const w0 = await P.evaluate(() => window.__CPM_CAREER.get().week);
  for (let i = 0; i < 6; i++) {
    const r = await P.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss(); return C.step(); });
    await P.waitForTimeout(400);
    if ((await P.evaluate(() => window.__CPM_CAREER.get().week)) !== w0) break;
    if (/error|blocked|seasonEnd/.test(String(r))) break;
  }
  await P.waitForFunction(w => window.__CPM_CAREER.get().week !== w, w0, { timeout: 20000 }).catch(() => {});
  await P.waitForTimeout(500);
}
/* la settimana della Primavera (giocata o no) nel salvataggio */
const mdPrimavera = (p, w) => (p.calendar || []).find(m => m && m.week === w && (!m.type || m.type === 'league'));
const ultimaVoce = (p, w) => (p.matchHistory || []).filter(m => m && m.week === w && (m.season || 1) === (p.season || 1)).slice(-1)[0] || null;

try {
  /* ---------- R) regola pura ---------- */
  console.log('R) regola pura');
  const { page: P0, errors: E0 } = await apri(savePlayer());
  const R = await P0.evaluate(() => {
    const C = window.__CPM_CAREER, b = C.snapshot();
    const w = (() => { for (let x = 10; x <= 30; x++) { const mine = (b.calendar || []).filter(m => m.week === x && !m.played); if (mine.length === 1 && !mine[0].type) return x; } return null; })();
    const nomi = []; for (let i = 0; i < 80 && nomi.length < 3; i++) { const n = 'Esordio ' + i; const d = C.conv912({ ...b, name: n, week: w }, w); if (d && typeof d === 'object') nomi.push(n); }
    const n = nomi[0] || 'x', q = { ...b, name: n, week: w };
    const d1 = C.conv912(q, w), d2 = C.conv912(q, w);
    const basso = C.conv912({ ...q, matchHistory: (b.matchHistory || []).map(m => ({ ...m, rating: 5.6, goals: 0, assists: 0 })), form: 50, coachTrust: 40 }, w);
    const ipBasso = C.ip153({ ...q, matchHistory: (b.matchHistory || []).map(m => ({ ...m, rating: 5.6, goals: 0, assists: 0 })), form: 50, coachTrust: 40 });
    const presto = C.conv912({ ...q, week: 7 }, 7);
    const tetto = C.conv912({ ...q, ps153: { s: 1, chiamate: 6, presenze: 3, partite: [] } }, w);
    const passo = C.conv912({ ...q, ps153: { s: 1, chiamate: 1, presenze: 1, ultimaW: w - 1, partite: [] } }, w);
    const altraStagione = C.conv912({ ...q, ps153: { s: 0, chiamate: 6, presenze: 6, ultimaW: w - 1, partite: [] } }, w);
    const pro = C.conv912({ ...q, proStatus: 'pro' }, w);
    return { w, nomi, d1, uguale: JSON.stringify(d1) === JSON.stringify(d2), basso, ipBasso: ipBasso && ipBasso.valore, presto, tetto, passo, altraStagione: !!(altraStagione && typeof altraStagione === 'object'), pro };
  });
  await P0.close();
  const d1 = R.d1 && typeof R.d1 === 'object' ? R.d1 : null;
  ok(!!d1 && R.nomi.length >= 1, `una chiamata alla settimana ${R.w} per un eroe con Indice alto (${R.nomi.length} nomi su 80 provati; avversario ${d1 && d1.oppN}, ${d1 && (d1.isHome ? 'in casa' : 'in trasferta')}, ingresso ${d1 && d1.entryMinute}')`);
  ok(R.uguale, 'stessa settimana, stesso eroe → stessa chiamata (seedata)');
  ok(!!d1 && d1.entryMinute >= 46 && d1.entryMinute <= 80 && d1.primo === true, `entra a partita in corso (46-80'), prima convocazione: ${d1 && d1.entryMinute}'`);
  ok(R.basso === null && R.ipBasso < 65, `Indice ${R.ipBasso} sotto 65: nessuna chiamata`);
  ok(R.presto === null, 'settimana 7: nessuna chiamata (si parte dalla 8)');
  ok(R.tetto === null, 'sei chiamate gia\' fatte: nessuna chiamata (tetto stagionale)');
  ok(R.passo === null, 'chiamato la settimana prima: nessuna chiamata (una ogni 2 settimane)');
  ok(R.altraStagione, 'i conti della stagione passata non contano');
  ok(R.pro === null, 'da professionista: nessuna chiamata');
  ok(E0.length === 0, `nessun errore di pagina (${E0.join(' | ')})`);
  const nome = R.nomi[0], W = R.w;

  if (nome && W) {
    /* ---------- A) dal vivo ---------- */
    console.log(`A) dal vivo (${nome}, settimana ${W})`);
    const { page: P, errors: E } = await apri(savePlayer({ name: nome, week: W - 1 }));
    const p0 = await snap(P);
    await chiudiSettimana(P);
    const c = await P.evaluate(() => window.__CPM_CAREER.chiamata912());
    const p1 = await snap(P);
    ok(p1.week === W && !!c && c.w === W, `chiusa la settimana ${W - 1}, la chiamata della ${W} e' nel salvataggio (${c ? c.club + ' vs ' + c.opp : 'nessuna'})`);
    ok(!!(p1.ps153 && p1.ps153.conv && p1.ps153.chiamate === 1 && p1.ps153.ultimaW === W), `ps153: chiamate ${p1.ps153 && p1.ps153.chiamate}, ultima ${p1.ps153 && p1.ps153.ultimaW}`);
    ok((p1.log || []).filter(l => /Chiamata in prima squadra/.test(l)).length === 1, 'una riga di registro «Chiamata in prima squadra»');
    if (c) {
      await P.evaluate(() => { window.__CPM_CAREER.dismiss(); return window.__CPM_CAREER.playMatch(); });
      await P.waitForFunction(() => window.__CPM_CAREER.partita912().screen === 'match', null, { timeout: 15000 }).catch(() => {});
      const m = await P.evaluate(() => window.__CPM_CAREER.partita912());
      ok(m.screen === 'match' && m.ctx === 'primaSquadra912' && m.opp === c.opp && m.bench === true && m.entry === c.entry,
        `«Gioca» apre la partita della prima squadra: contesto ${m.ctx}, avversario ${m.opp}, panchina ${m.bench}, ingresso ${m.entry}'`);
      const vis = await P.waitForFunction(o => { const t = document.body.innerText || ''; return t.indexOf(o) >= 0 ? t : false; }, c.opp, { timeout: 30000 }).then(h => h.jsonValue()).catch(() => '');
      const club = c.club;
      ok(!!vis && vis.indexOf(club) >= 0 && !/Rossoneri Primavera/.test(vis), `a schermo la squadra dei grandi (${club}) contro ${c.opp}, non la Primavera`);
      await P.waitForTimeout(1500);
      const fin = await P.evaluate(() => window.__CPM_CAREER.fine912({ goals: 1, assists: 0, homeScore: 2, awayScore: 1, won: true, drew: false, rating: 7.1 }));
      await P.waitForFunction(() => window.__CPM_CAREER.partita912().screen !== 'match', null, { timeout: 15000 }).catch(() => {});
      await P.waitForTimeout(600);
      const p2 = await snap(P);
      const x = p2.ps153 || {};
      ok(fin === true && x.presenze === 1 && x.gol === 1 && (x.partite || []).length === 1 && x.partite[0].w === W && x.partite[0].voto === 7.1,
        `fine partita: presenza a parte (presenze ${x.presenze}, gol ${x.gol}, voto ${x.partite && x.partite[0] && x.partite[0].voto})`);
      ok(p2.totalMatches === p1.totalMatches + 1 && p2.totalGoals === p1.totalGoals + 1 && p2.matches === p1.matches && p2.goals === p1.goals,
        `nei totali (presenze ${p1.totalMatches}→${p2.totalMatches}, gol ${p1.totalGoals}→${p2.totalGoals}), non nella Primavera (${p1.matches}→${p2.matches}, ${p1.goals}→${p2.goals})`);
      ok((p2.diary || []).some(d => /Esordio in prima squadra/.test(d.headline || '')) && (p2.diary || []).some(d => /primo gol tra i grandi/i.test(d.headline || '')),
        'diario: «Esordio in prima squadra» e «Il primo gol tra i grandi»');
      ok(p2.morale === Math.min(100, p1.morale + 5 + 3 + 2) && p2.popularity === Math.min(100, (p1.popularity || 20) + 4 + 3) && p2.growthBoost && p2.growthBoost.pct === 5,
        `esordio: morale ${p1.morale}→${p2.morale}, popolarita' ${p1.popularity || 20}→${p2.popularity}, crescita +${p2.growthBoost && p2.growthBoost.pct}%`);
      const mdP = mdPrimavera(p2, W);
      ok(p2.week === W && mdP && !mdP.played, `la settimana non avanza e la giornata di Primavera resta da giocare (settimana ${p2.week})`);
      await P.evaluate(() => window.__CPM_CAREER.playMatch());
      await P.waitForTimeout(1500);
      const m2 = await P.evaluate(() => window.__CPM_CAREER.partita912());
      ok(m2.screen !== 'match', `dopo i grandi il «Gioca» della Primavera e' chiuso (schermata ${m2.screen})`);
      await chiudiSettimana(P);
      const p3 = await snap(P);
      const v = ultimaVoce(p3, W);
      ok(p3.week === W + 1 && mdPrimavera(p3, W) && mdPrimavera(p3, W).played, `«Simula»: la giornata di Primavera e' giocata e la settimana avanza (${p3.week})`);
      ok(!!v && v.primaSquadra912 === true && v.rating === null && v.goals === 0 && p3.matches === p2.matches && p3.goals === p2.goals,
        `la Primavera ha giocato senza di te (voce ${v ? JSON.stringify({ primaSquadra912: v.primaSquadra912, rating: v.rating, goals: v.goals }) : 'assente'}, presenze ${p2.matches}→${p3.matches})`);
      ok((p3.ps153 || {}).presenze === 1, 'la Simula non conta una seconda presenza con i grandi');
    }
    ok(E.length === 0, `nessun errore di pagina (${E.join(' | ')})`);
    await P.close();

    /* ---------- B) Simula senza giocarla ---------- */
    console.log('B) Simula senza giocarla');
    const { page: PB, errors: EB } = await apri(savePlayer({ name: nome, week: W - 1 }));
    await chiudiSettimana(PB);
    const b1 = await snap(PB);
    await chiudiSettimana(PB);
    const b2 = await snap(PB);
    const xb = b2.ps153 || {}, vb = ultimaVoce(b2, W);
    ok(b2.week === W + 1 && xb.presenze === 1 && (xb.partite || [])[0] && xb.partite[0].sim === true && b2.totalMatches === b1.totalMatches + 1,
      `la partita dei grandi si simula (presenze ${xb.presenze}, simulata ${xb.partite && xb.partite[0] && xb.partite[0].sim}, totali ${b1.totalMatches}→${b2.totalMatches})`);
    ok(!!vb && vb.primaSquadra912 === true && b2.matches === b1.matches, `e la Primavera gioca senza di te (presenze Primavera ${b1.matches}→${b2.matches})`);
    ok((b2.diary || []).some(d => /Esordio in prima squadra/.test(d.headline || '') && /simulata/.test(d.body || '')), 'diario: esordio (simulata)');
    ok(EB.length === 0, `nessun errore di pagina (${EB.join(' | ')})`);
    await PB.close();

    /* ---------- C) Avanza ---------- */
    console.log('C) Avanza con la giornata da giocare');
    const { page: PC, errors: EC } = await apri(savePlayer({ name: nome, week: W - 1 }));
    await chiudiSettimana(PC);
    const c1 = await snap(PC);
    await PC.evaluate(() => { window.__CPM_CAREER.dismiss(); return window.__CPM_CAREER.avanza912(); });
    await PC.waitForFunction(w => window.__CPM_CAREER.get().week !== w, W, { timeout: 20000 }).catch(() => {});
    await PC.waitForTimeout(600);
    const c2 = await snap(PC);
    const xc = c2.ps153 || {}, vc = ultimaVoce(c2, W);
    ok(c2.week === W + 1 && xc.presenze === 1 && (xc.partite || [])[0] && xc.partite[0].sim === true && !!vc && vc.primaSquadra912 === true && c2.matches === c1.matches,
      `Avanza: presenza dei grandi simulata (${xc.presenze}) e Primavera senza di te (${vc ? 'voce marcata' : 'voce assente'}, presenze ${c1.matches}→${c2.matches})`);
    ok(EC.length === 0, `nessun errore di pagina (${EC.join(' | ')})`);
    await PC.close();
  }

  /* ---------- D) giugno ---------- */
  console.log('D) giugno: primo contratto da OVR 62 con una presenza');
  const { page: PD, errors: ED } = await apri(savePlayer({ week: 38, ovr: 62, matchHistory: mh(30, { rating: 6.0, goals: 0, assists: 0 }), goals: 0, assists: 0, matches: 30, form: 60, coachTrust: 55 }));
  const D = await PD.evaluate(() => {
    const C = window.__CPM_CAREER, b = C.snapshot();
    const main = g => ((g && g.offers) || []).find(x => x && x.id === "same_pro") || null;
    const con = main(C.proContracts({ ...b, ovr: 62, ps153: { s: b.season || 1, presenze: 1, partite: [{ w: 12 }] } }));
    const senza = main(C.proContracts({ ...b, ovr: 62, ps153: null }));
    const basso = main(C.proContracts({ ...b, ovr: 61, ps153: { s: b.season || 1, presenze: 1, partite: [{ w: 12 }] } }));
    return { con: con && { isMain: !!con.isMain, e: !!con.esordio912, t: con.contractType }, senza: senza && { isMain: !!senza.isMain, t: senza.contractType }, basso: basso && { isMain: !!basso.isMain } };
  });
  ok(D.con && D.con.isMain && D.con.e, `OVR 62 con una presenza: ${D.con && D.con.t}`);
  ok(D.senza && !D.senza.isMain, `OVR 62 senza presenze: ${D.senza && D.senza.t}`);
  ok(D.basso && !D.basso.isMain, 'OVR 61 con una presenza: niente (la soglia e\' 62)');
  ok(ED.length === 0, `nessun errore di pagina (${ED.join(' | ')})`);
  await PD.close();
} catch (e) {
  ok(false, 'eccezione: ' + (e && e.stack || e).toString().slice(0, 300));
} finally {
  await browser.close(); srv.close();
}
console.log(`\n${ROSSO ? '[ROSSO __CPM_NO_G912] ' : ''}esordio-912: ${oks.length} ok · ${fails.length} ko`);
process.exit(fails.length ? 1 : 0);
