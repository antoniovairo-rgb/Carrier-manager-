#!/usr/bin/env node
/* [giro 684 · PO-745] IL BIG MATCH GIOCATO DAI CONTROLLI.
   Misura di partenza (main 7.999.263): il salvataggio dei controlli (fixtures/save-c177-s5w20.json, FC Frankfurt seconda, giornata 20,
   avversario FC Wolfstadt undicesimo) da' calcMatchWeight = 1, ed e' il valore GIUSTO per quella partita (niente derby: fra non ha una
   coppia in DERBIES; ex club e rivale stanno in altre leghe; giornata < 25; avversario fuori dalle prime tre). Quindi nessun controllo che
   gioca dal salvataggio vede mai i rami «partita importante» (mw >= 7), «big win» (mw >= 9), l'ingresso «big», gli highlight in piu'.
   Qui il salvataggio si DERIVA in memoria (nessun file nuovo da tenere allineato) in due scenari dove il peso nasce dalle regole vere:
     A «importante»: giornata 37, tutte le partite prima giocate, Frankfurt seconda a 2 punti dalla vetta → corsa al titolo +3, finale di
       stagione +3 → mw 7.
     B «bigwin»: come A, e il rivale di sempre e' passato all'avversario della giornata (FC Werkstadt) → +2 → mw 9.
   Ogni scenario si gioca intero (pilota automatico seedato, nessun risultato forzato) e si giudica:
     1. il peso visto dalla partita al calcio d'inizio (`__CPM_MW684`) e' quello atteso dallo scenario;
     2. il peso al fischio (`__CPM_FESTA537.mw`) e' lo stesso;
     3. il ramo del fischio e' coerente col peso e col tabellone: B vinta → «bigwin» (o «titolo»); A vinta → festa (mw >= 7 e' merito);
        persa/pari → nessuna cerimonia «bigwin»/festa.
   Rosso: `__CPM_NO_G684` (solo ?cpmtest=1) fa tornare calcMatchWeight sempre 1 — il guardiano deve vederlo al punto 1.
   Uso: npm run big-match-684 (verde poi rosso). CPM_SOLO=verde|rosso per un braccio solo. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const base = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const GIORNATA = 37;

/* deriva il salvataggio: tutte le giornate prima della 37 giocate (risultati simulati), classifica allineata alle partite giocate */
function deriva(scenario, n) {
  const S = JSON.parse(JSON.stringify(base)); const v = JSON.parse(S['cpm-v3']); const pl = v.player;
  pl.name = pl.name + ' B' + n; pl.week = GIORNATA; pl.weekLived = false;
  let gioc = 0;
  for (const m of pl.calendar) {
    if (m.week < GIORNATA && !m.played) {
      m.played = true; const casa = !!m.isHome; const hs = casa ? 2 : 1, as = casa ? 1 : 2;
      m.result = { won: true, drew: false, homeScore: hs, awayScore: as, simulated: true };
    }
    if (!m.type && m.played) gioc++;
  }
  /* classifica: ogni squadra a `gioc` partite, punti scalati sulle giornate (ordine invariato), poi Frankfurt a -2 dalla vetta */
  const k = gioc / 17; const st = pl.standings;
  for (const r of st) {
    const pts = Math.round((r.pts || 0) * k); const w = Math.floor(pts / 3), d = pts - w * 3;
    const l = Math.max(0, gioc - w - d);
    Object.assign(r, { played: gioc, wins: w, draws: d, losses: l, pts: w * 3 + d, gf: Math.round((r.gf || 0) * k), ga: Math.round((r.ga || 0) * k) });
    r.gd = r.gf - r.ga;
  }
  const top = st.reduce((a, r) => Math.max(a, r.pts), 0); const me = st.find(r => r.id === pl.club.id);
  if (me) { me.pts = top - 2; me.draws = 1; me.wins = Math.floor((me.pts - 1) / 3); me.draws = me.pts - me.wins * 3; me.losses = Math.max(0, gioc - me.wins - me.draws); }
  const prossima = pl.calendar.find(m => m.week === GIORNATA && !m.type);
  if (scenario === 'B') {
    const opp = st.find(r => r.id === prossima.opponentId) || { id: prossima.opponentId, n: prossima.opponentName };
    pl.rival = { ...(pl.rival || {}), club: { n: opp.n, id: opp.id, p: opp.p, lg: pl.club.lg, c: opp.c } };
  }
  S['cpm-v3'] = JSON.stringify(v);
  return { S, opp: prossima.opponentId };
}

const SCENARI = [{ id: 'A', atteso: 7 }, { id: 'B', atteso: 9 }];
/* semi per scenario (nome «… B<n>» + pilota automatico n): si gioca finche' esce una VITTORIA, perche' festa e big win vivono solo li'.
   Una sconfitta/pari giudica peso e assenza di cerimonia ma non basta: senza una vittoria lo scenario e' «non giudicato» (= rosso). */
const SEMI = { A: (process.env.CPM_SEMI_A || '1,2,3,4,5,6').split(',').map(Number), B: (process.env.CPM_SEMI_B || '1,3,4,8,2,5').split(',').map(Number) };

async function gioca(b, port, sc, rosso) {
  const rec = { scenario: sc.id, atteso: sc.atteso, seme: sc.seme, err: null }; const { S, opp } = deriva(sc.id, sc.seme); rec.oppAtteso = opp;
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const t0 = Date.now();
  try {
    await page.addInitScript(([s, r]) => {
      window.__CPM_GLB = false; window.__CPM_REC = true; if (r) window.__CPM_NO_G684 = 1;
      for (const k of Object.keys(s)) { try { localStorage.setItem(k, s[k]); } catch (e) {} }
      try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} localStorage.setItem('cpm-match-speed', '2');
    }, [S, !!rosso]);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    rec.carriera = await page.evaluate(() => { const g = window.__CPM_CAREER.get(); return { week: g.week, club: g.club }; }).catch(() => null);
    rec.play = await page.evaluate(() => window.__CPM_CAREER.playMatch()).catch(e => 'err:' + e.message);
    await page.waitForFunction(() => window.__CPM_PHASE && ['matchday', 'formations', 'walkout', 'playing'].includes(window.__CPM_PHASE()), null, { timeout: 60000 });
    rec.inizio = await page.evaluate(() => window.__CPM_MW684 || null);
    if (rosso && rec.inizio && rec.inizio.mw < sc.atteso) { rec.s = Math.round((Date.now() - t0) / 1000); await ctx.close().catch(() => {}); return rec; } /* il rosso si vede al calcio d'inizio: inutile giocarla */
    await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), sc.seme);
    let ph = '', vistaCer = false; const tp = Date.now();
    while (Date.now() - tp < 540000) {
      ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
      if (ph === 'ceremony') vistaCer = true;
      if (ph === 'ended') break;
      await sleep(400);
    }
    rec.fine = ph; rec.cerimonia = vistaCer;
    Object.assign(rec, await page.evaluate(() => ({ score: window.__CPM_SCORE && window.__CPM_SCORE(), f537: window.__CPM_FESTA537 || null, d: window.__CPM_FESTA942 || null })).catch(() => ({})));
  } catch (e) { rec.err = String(e.message).slice(0, 200); }
  rec.s = Math.round((Date.now() - t0) / 1000);
  await ctx.close().catch(() => {});
  return rec;
}

function giudica(r) {
  if (r.err) return { esito: 'non giudicata', perche: r.err };
  if (!r.inizio) return { esito: 'non giudicata', perche: 'testimone __CPM_MW684 assente (la partita non e\' partita dal salvataggio?)' };
  if (r.inizio.opp !== r.oppAtteso) return { esito: 'non giudicata', perche: `la partita aperta e' contro ${r.inizio.opp}, lo scenario vuole ${r.oppAtteso} (giornata ${r.inizio.week})` };
  if (r.inizio.mw < r.atteso) return { esito: 'rosso', perche: `peso al calcio d'inizio ${r.inizio.mw}, lo scenario ${r.scenario} vale ${r.atteso}: il big match non arriva in partita` };
  if (!r.f537 || !r.score || r.fine !== 'ended') return { esito: 'non giudicata', perche: 'fischio finale non visto' };
  if (r.f537.mw !== r.inizio.mw) return { esito: 'rosso', perche: `peso al fischio ${r.f537.mw} diverso da quello del calcio d'inizio ${r.inizio.mw}` };
  const vinta = r.score.home > r.score.away; const ramo = r.f537.ramo; const out = { risultato: vinta ? 'vinta' : r.score.home === r.score.away ? 'pari' : 'persa', ramo };
  if (r.f537.late) return { ...out, esito: 'verde', nota: 'titolo gia\' deciso: ramo non giudicato, peso giudicato' };
  if (vinta) {
    if (r.inizio.mw >= 9 && !['bigwin', 'titolo'].includes(ramo)) return { ...out, esito: 'rosso', perche: `vinta con peso ${r.inizio.mw} ma ramo «${ramo}» (atteso bigwin)` };
    if (!r.cerimonia) return { ...out, esito: 'rosso', perche: `vinta con peso ${r.inizio.mw} (partita importante) ma nessuna cerimonia a schermo` };
  } else if (ramo === 'bigwin') return { ...out, esito: 'rosso', perche: `big win su una partita ${out.risultato}` };
  return { ...out, esito: 'verde' };
}

async function braccio(rosso) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const nome = rosso ? 'rosso' : 'verde';
  const recs = await Promise.all(SCENARI.map(async sc => {
    const tutte = [];
    for (const seme of (rosso ? SEMI[sc.id].slice(0, 1) : SEMI[sc.id])) {
      const r = await gioca(b, port, { ...sc, seme }, rosso); r.g = giudica(r); tutte.push(r); stampa(nome, r);
      if (rosso || r.g.esito === 'rosso' || (r.g.esito === 'verde' && r.g.risultato === 'vinta')) break;
    }
    const rossa = tutte.find(r => r.g.esito === 'rosso'); if (rossa) return rossa;
    const vinta = tutte.find(r => r.g.esito === 'verde' && r.g.risultato === 'vinta'); if (vinta) return vinta;
    const ult = tutte[tutte.length - 1]; if (ult.g.esito === 'verde') ult.g = { ...ult.g, esito: 'non giudicata', perche: `nessuna vittoria in ${tutte.length} partite: festa e big win non esercitati (semi ${SEMI[sc.id].join(',')})` };
    return ult;
  }));
  await b.close(); srv.close();
  return recs;
}
function stampa(nome, r) {
  {
    const g = r.g;
    console.log(`  [${nome}] scenario ${r.scenario} seme ${r.seme} (atteso mw ${r.atteso}) · carriera ${JSON.stringify(r.carriera)} · play ${r.play} · inizio ${JSON.stringify(r.inizio)} · ${r.score ? r.score.home + '-' + r.score.away : '?'} · ramo ${r.f537 ? r.f537.ramo : '?'} mw fischio ${r.f537 ? r.f537.mw : '?'} · cerimonia ${r.cerimonia ? 'si' : 'no'} · ${r.s} s → ${g.esito}${g.perche ? ' (' + g.perche + ')' : ''}${g.nota ? ' [' + g.nota + ']' : ''}`);
  }
}

const solo = process.env.CPM_SOLO || '';
let ok = true;
if (solo !== 'rosso') {
  const v = await braccio(false);
  const nv = v.filter(r => r.g.esito !== 'verde');
  if (nv.length) { ok = false; console.log(`BRACCIO VERDE: ROSSO — ${nv.map(r => r.scenario + ' seme ' + r.seme + ': ' + r.g.esito + ' (' + r.g.perche + ')').join(' · ')}`); }
  else console.log('BRACCIO VERDE: verde — big match in partita (mw ' + v.map(r => r.inizio.mw).join(' e ') + '), vittoria giocata con ramo ' + v.map(r => r.scenario + ' «' + r.g.ramo + '»').join(' · '));
}
if (solo !== 'verde') {
  const r = await braccio(true);
  const visti = r.filter(x => x.g.esito === 'rosso');
  if (visti.length !== r.length) { ok = false; console.log(`BRACCIO ROSSO: il difetto __CPM_NO_G684 NON e' stato visto su ${r.filter(x => x.g.esito !== 'rosso').map(x => x.scenario).join(',')}`); }
  else console.log('BRACCIO ROSSO: difetto visto su entrambi gli scenari (peso 1 al calcio d\'inizio)');
}
console.log(ok ? 'BIG-MATCH-684: VERDE' : 'BIG-MATCH-684: ROSSO');
process.exit(ok ? 0 : 1);
