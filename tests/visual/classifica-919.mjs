#!/usr/bin/env node
/* [giro 919 · PO-1115] GUARDIANO classifica-919 — «dopo il salto a gennaio la classifica della prima squadra usa i risultati VERI
   delle partite giocate da convocato» (seguito del giro 912, esordio in prima squadra durante la Primavera).
   Prima: legaDopoTrasferimento212 (src/09) costruiva le giornate passate del club madre dalla classifica del mondo (giro 633) o dal
   motore (giro 310), senza guardare p.ps153.partite: la partita del tuo esordio (es. «FC Rossoneri 3-1 FC Zebre» nel diario) dopo la
   firma diceva un altro risultato, e la riga in classifica contava quell'altro risultato.
   P) PURA, sulla funzione vera, sia nella lega del mondo (Lega A: ramo 633) sia nel ramo del motore (lega piccola, ramo 310):
      la giornata giocata da convocato porta il risultato della partita giocata; la riga del club e' la somma del calendario passato;
      la classifica resta in pari (gol fatti = subiti, vittorie = sconfitte); le altre giornate non cambiano; le righe che non
      c'entrano non cambiano; una partita di un'altra stagione, di un altro club o di un'altra settimana non tocca nulla.
   F) FLUSSO VERO: offerta di gennaio aperta col gancio setOffer e accettata con acceptTransfer (acceptOffer): calendario e
      classifica salvati dicono il risultato dell'esordio.
   [giro 925 · PO-1120] A) AVVERSARIO VERO, ramo del mondo: la partita giocata da convocato sta sulla riga dell'avversario del
      CALENDARIO (quello affrontato davvero), non su quella dell'avversario del mondo di quella settimana; ogni squadra ha le stesse
      partite giocate della lega senza convocazioni; l'avversario del mondo e quello che aveva giocato contro l'avversario vero
      tengono i gol segnati (si riaccoppiano fra loro).
   Braccio rosso: CPM_ROSSO919=1 accende __CPM_NO_G919 (= prima del giro 919) → il guardiano DEVE uscire 1.
   Braccio rosso: CPM_ROSSO925=1 accende __CPM_NO_G925 (= giro 919) → il guardiano DEVE uscire 1 (blocco A).
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node classifica-919.mjs */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO919 === '1';
const ROSSO925 = process.env.CPM_ROSSO925 === '1';
const fails = [], oks = [];
const ok = (c, m) => { (c ? oks : fails).push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };

function mh(n) {
  return Array.from({ length: n }, (_, i) => ({ season: 1, week: i + 1, opponent: 'FC Prova ' + i, homeScore: 1, awayScore: 0, goals: 1, assists: 1, rating: 8.2, won: true, drew: false, simulated: true }));
}
function savePlayer(over = {}) {
  const s = over.ovr || 74;
  return { name: 'Guardiano Classifica', nation: 'Italia', avatarId: 0, proStatus: 'u18', season: 1, week: 20, weekLived: true, age: 17, ovr: s, tutorialDone: true, position: 'Attaccante',
    campDone: true, presidentModalSeason: 1, jerseyNumSeason: 1, drawSeen: 1, mercatoSeen: 1, presentSeason: 1,
    club: { id: 'milan', n: 'FC Rossoneri Primavera', a: 'RSN', p: 78, c: '#dc2626', c2: '#0f0f0f', nat: '🇮🇹', lg: 'Primavera 1', isU18: true },
    stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 92, morale: 72, fatigue: 10, coachTrust: 85, contract: { duration: 1, wage: 200 }, matchHistory: mh(16), goals: 16, assists: 16, matches: 16,
    totalMatches: 16, totalGoals: 16, totalAssists: 16, ...over };
}

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
async function apri(player) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, rosso, rosso925]) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G919 = 1; if (rosso925) window.__CPM_NO_G925 = 1; if (!sessionStorage.getItem('g919')) { sessionStorage.setItem('g919', '1'); localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); } }, [player, ROSSO, ROSSO925]);
  await page.goto(URL0, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_CAREER.get, null, { timeout: 30000 });
  return { page, errors };
}

/* nel browser: giudica una lega uscita da legaDopoTrasferimento212 contro le partite giocate da convocato */
const GIUDICE = `(L,club,partite,base)=>{
  const id=club.id;const pass=(L.newCalendar||[]).filter(e=>e&&!e.type&&e.played&&e.result);
  const tot=pass.reduce((o,e)=>{const r=e.result;o.played++;o.gf+=r.homeScore|0;o.ga+=r.awayScore|0;if(r.won){o.wins++;o.pts+=3;}else if(r.drew){o.draws++;o.pts++;}else o.losses++;return o;},{played:0,wins:0,draws:0,losses:0,gf:0,ga:0,pts:0});
  const me=(L.newStandings||[]).find(r=>r.id===id)||{};
  const K=['played','wins','draws','losses','gf','ga','pts'];
  const riga=K.every(k=>(me[k]|0)===tot[k]);
  const S=(L.newStandings||[]).reduce((o,r)=>({gf:o.gf+(r.gf|0),ga:o.ga+(r.ga|0),w:o.w+(r.wins|0),l:o.l+(r.losses|0),d:o.d+(r.draws|0),pl:o.pl+(r.played|0)}),{gf:0,ga:0,w:0,l:0,d:0,pl:0});
  const pari=S.gf===S.ga&&S.w===S.l&&S.d%2===0&&S.pl%2===0;
  const giornate=partite.map(m=>{const e=(L.newCalendar||[]).find(x=>x&&!x.type&&x.week===m.w);const r=e&&e.result;
    return{w:m.w,att:m.hs+'-'+m.as,cal:r?(r.homeScore+'-'+r.awayScore):null,ok:!!(r&&(r.homeScore|0)===m.hs&&(r.awayScore|0)===m.as&&!!r.won===(m.hs>m.as)&&!!r.drew===(m.hs===m.as))};});
  let altre=null,righeFerme=null;
  if(base){const bw=new Map((base.newCalendar||[]).filter(e=>e&&!e.type&&e.played).map(e=>[e.week,e.result]));
    altre=pass.filter(e=>!partite.some(m=>m.w===e.week)).every(e=>JSON.stringify(e.result)===JSON.stringify(bw.get(e.week)));
    const bs=new Map((base.newStandings||[]).map(r=>[r.id,r]));const tocc=new Set([id]);
    (L.newStandings||[]).forEach(r=>{const b=bs.get(r.id);if(b&&K.some(k=>(r[k]|0)!==(b[k]|0)))tocc.add(r.id);});
    righeFerme=tocc.size;}
  return{riga,me:K.map(k=>me[k]|0).join('/'),tot:K.map(k=>tot[k]).join('/'),pari,S,giornate,altre,righeFerme,mondo:!!L.mondo633};}`;

try {
  if (!process.env.SOLO_F) {
  /* ---------- P) pura ---------- */
  console.log('P) regola pura su legaDopoTrasferimento212');
  const { page: P0, errors: E0 } = await apri(savePlayer());
  const R = await P0.evaluate(([giudice]) => {
    const G = eval(giudice);
    const C = window.__CPM_CAREER, b = C.snapshot();
    const madre = CLUBS.find(c => c.id === 'milan' && !c.isU18);
    const out = {};
    /* le giornate della prima squadra (club madre) nelle settimane 10-19: due «convocazioni» con risultati che il mondo difficilmente da' */
    const sett = []; for (let w = 10; w <= 19 && sett.length < 2; w++) { const ps = partitaPrimaSquadra912({ ...b, week: w }, w); if (ps) sett.push({ w, ps }); }
    const partite = sett.map((x, i) => ({ w: x.w, md: x.ps.matchday, opp: x.ps.opp.n, oppId: x.ps.opp.id, isHome: x.ps.isHome, hs: i ? 0 : 5, as: i ? 4 : 1, won: !i, drew: false, entrata: 70, min: 20, voto: 7, gol: 1, assist: 0 }));
    const conPs = { ...b, ps153: { s: 1, chiamate: 2, presenze: 2, gol: 2, assist: 0, ultimaW: partite[1] && partite[1].w, conv: null, partite } };
    delete legaDopoTrasferimento212._m310;
    const base = legaDopoTrasferimento212(b, madre, {});
    const L = legaDopoTrasferimento212(conPs, madre, {});
    out.mondo = G(L, madre, partite, base);
    /* [giro 925] la riga dell'avversario vero = riga senza convocazioni - la sua partita del mondo di quella settimana + la partita vera */
    {
      const wk = b.week || 1; const tr = { id: madre.id, sett925: {} };
      calcWorldStandings(madre.lg, b.season || 1, wk, {}, tr);
      const pass = (base.newCalendarFull || []).filter(e => !e.type && e.week < wk).sort((x, y) => (x.matchday || 0) - (y.matchday || 0));
      const K = ['played', 'wins', 'draws', 'losses', 'gf', 'ga', 'pts'];
      const atteso = new Map((base.newStandings || []).map(r => [r.id, Object.fromEntries(K.map(k => [k, r[k] | 0]))]));
      const mod = (id, f, s, k) => { const r = atteso.get(id); if (!r) return; r.played += k; r.gf += f * k; r.ga += s * k; if (f > s) { r.wins += k; r.pts += 3 * k; } else if (f === s) { r.draws += k; r.pts += k; } else r.losses += k; };
      const casi = [];
      for (const m of partite) {
        const k = pass.findIndex(e => e.matchday === m.md); const rw = tr.ris[k]; const Bid = m.oppId;
        const sw = tr.sett925[rw.g] || []; const bx = sw.find(x => x.h === Bid || x.a === Bid);
        casi.push({ w: m.w, vero: Bid, mondo: rw.avv, diverso: rw.avv !== Bid });
        /* togli le due partite del mondo e metti club-B (vero) e W-X (ognuno coi suoi gol segnati) */
        mod(madre.id, rw.f, rw.s, -1); mod(madre.id, m.hs, m.as, 1);
        if (rw.avv === Bid) { mod(Bid, rw.s, rw.f, -1); mod(Bid, m.as, m.hs, 1); continue; }
        mod(rw.avv, rw.s, rw.f, -1); mod(Bid, m.as, m.hs, 1);
        if (bx) { const X = bx.h === Bid ? bx.a : bx.h, bg = bx.h === Bid ? bx.hG : bx.aG, xg = bx.h === Bid ? bx.aG : bx.hG;
          mod(Bid, bg, xg, -1); mod(X, xg, bg, -1); mod(rw.avv, rw.s, xg, 1); mod(X, xg, rw.s, 1); }
      }
      const diff = (L.newStandings || []).filter(r => { const a = atteso.get(r.id); return !a || K.some(k => (r[k] | 0) !== a[k]); }).map(r => r.n || r.id);
      const giocate = (L.newStandings || []).every(r => { const b0 = (base.newStandings || []).find(x => x.id === r.id); return b0 && (b0.played | 0) === (r.played | 0); });
      out.vero925 = { casi, diff, giocate };
    }
    /* stessa cosa nel ramo del motore (giro 310): spengo il mondo con __CPM_NO_G633 */
    window.__CPM_NO_G633 = 1;
    const base310 = legaDopoTrasferimento212(b, madre, {});
    const L310 = legaDopoTrasferimento212(conPs, madre, {});
    out.motore = G(L310, madre, partite, base310);
    delete window.__CPM_NO_G633;
    /* partite che NON devono toccare nulla: altra stagione, simulata di un'altra settimana (dopo la corrente), altro club */
    const estranee = [
      { ...conPs, ps153: { ...conPs.ps153, s: 0 } },
      { ...conPs, ps153: { ...conPs.ps153, partite: partite.map(m => ({ ...m, w: 30 })) } },
    ];
    out.estranee = estranee.map(q => JSON.stringify(legaDopoTrasferimento212(q, madre, {}).newStandings) === JSON.stringify(base.newStandings));
    const altro = CLUBS.find(c => !c.isU18 && c.id !== 'milan' && c.lg === madre.lg);
    out.altroClub = JSON.stringify(legaDopoTrasferimento212(conPs, altro, {}).newStandings) === JSON.stringify(legaDopoTrasferimento212(b, altro, {}).newStandings);
    out.partite = partite.map(m => ({ w: m.w, md: m.md, ris: m.hs + '-' + m.as, opp: m.opp }));
    out.det = JSON.stringify(legaDopoTrasferimento212(conPs, madre, {}).newStandings) === JSON.stringify(L.newStandings);
    out.puro = JSON.stringify(conPs.ps153.partite) === JSON.stringify(partite);
    return out;
  }, [GIUDICE]);
  console.log('  partite da convocato: ' + JSON.stringify(R.partite));
  for (const [nome, X] of [['mondo (Lega A, giro 633)', R.mondo], ['motore (giro 310)', R.motore]]) {
    ok(nome.startsWith('mondo') ? X.mondo : !X.mondo, `${nome}: ramo esercitato (mondo633 ${X.mondo})`);
    ok(X.giornate.length === 2 && X.giornate.every(g => g.ok), `${nome}: le giornate giocate da convocato portano il risultato giocato ${JSON.stringify(X.giornate)}`);
    ok(X.riga, `${nome}: la riga del club e' la somma del calendario passato (riga ${X.me} · calendario ${X.tot}, G/V/N/P/GF/GS/Pt)`);
    ok(X.pari, `${nome}: classifica in pari ${JSON.stringify(X.S)}`);
    ok(X.altre === true, `${nome}: le altre giornate passate non cambiano`);
    /* nel ramo del motore updateStandings rimescola gli accoppiamenti degli altri sull'ordine della classifica (che cambia col tuo
       risultato, come in una giornata vera): li' le altre righe possono cambiare e si dichiara soltanto */
    if (X.mondo) ok(X.righeFerme != null && X.righeFerme <= 1 + 3 * X.giornate.length, `${nome}: righe cambiate rispetto alla lega senza convocazioni ${X.righeFerme} (al massimo il club e, per giornata, avversario vero, avversario del mondo e chi aveva giocato contro l'avversario vero)`);
    else console.log(`  · ${nome}: righe cambiate rispetto alla lega senza convocazioni ${X.righeFerme} (dichiarato, non giudicato: accoppiamenti rimescolati sull'ordine)`);
  }
  {
    const V = R.vero925;
    console.log('  [925] avversario vero / del mondo: ' + JSON.stringify(V.casi));
    ok(V.casi.some(c => c.diverso), `[925] almeno una giornata con l'avversario del mondo diverso da quello vero (${V.casi.filter(c => c.diverso).length}/${V.casi.length}): il caso e' esercitato`);
    ok(V.diff.length === 0, `[925] ogni riga = lega senza convocazioni - partite del mondo sostituite + partita vera contro l'avversario del calendario (righe diverse: ${V.diff.length ? V.diff.join(', ') : 'nessuna'})`);
    ok(V.giocate, `[925] ogni squadra ha le stesse partite giocate della lega senza convocazioni`);
  }
  ok(R.estranee.every(Boolean), `partite di un'altra stagione o di settimane non ancora passate non toccano nulla (${R.estranee.join(',')})`);
  ok(R.altroClub, 'un salto in un altro club non legge le partite del club madre');
  ok(R.det && R.puro, `deterministica (${R.det}) e non modifica il salvataggio (${R.puro})`);
  ok(E0.length === 0, `nessun errore di pagina${E0.length ? ' — ' + E0[0] : ''}`);
  await P0.close();
  }

  /* ---------- F) flusso vero: offerta di gennaio accettata ---------- */
  console.log('F) flusso vero: firma della promozione');
  {
    const { page: P, errors: E } = await apri(savePlayer());
    const prep = await P.evaluate(() => {
      const C = window.__CPM_CAREER, b = C.snapshot();
      const sett = []; for (let w = 10; w <= 19 && sett.length < 1; w++) { const ps = partitaPrimaSquadra912({ ...b, week: w }, w); if (ps) sett.push({ w, ps }); }
      const x = sett[0];
      const partite = [{ w: x.w, md: x.ps.matchday, opp: x.ps.opp.n, oppId: x.ps.opp.id, isHome: x.ps.isHome, hs: 6, as: 2, won: true, drew: false, entrata: 70, min: 20, voto: 8, gol: 2, assist: 0 }];
      const ps153 = { s: 1, chiamate: 1, presenze: 1, gol: 2, assist: 0, ultimaW: x.w, conv: null, partite };
      C.patch({ ps153, week: 22 });
      let off = null;
      for (let i = 0; i < 200 && !off; i++) { const d = C.salto323({ ...b, ps153, week: 22, name: 'Classifica ' + i }, 22); const o = d && (d.offerte || []).find(k => k.salto323 && k.salto323.tipo === 'promozione'); if (o) off = { o, n: 'Classifica ' + i }; }
      if (!off) return { err: 'nessuna promozione trovata' };
      C.patch({ name: off.n });
      return { partite, nome: off.n, off: off.o };
    });
    if (prep.err) ok(false, prep.err);
    else {
      await P.waitForTimeout(300);
      await P.evaluate(o => window.__CPM_CAREER.setOffer(o), prep.off);
      await P.waitForTimeout(400);
      await P.waitForFunction(() => !!document.querySelector('[data-cpm="offerta23"]'), null, { timeout: 10000 }).catch(() => {});
      await P.waitForTimeout(300);
      const acc = await P.evaluate(() => window.__CPM_CAREER.acceptOffer());
      await P.waitForFunction(() => window.__CPM_CAREER.snapshot().proStatus === 'pro', null, { timeout: 15000 }).catch(() => {});
      ok(acc === true, `acceptOffer: ${JSON.stringify(acc)}`);
      const F = await P.evaluate(([giudice, partite]) => {
        const G = eval(giudice); const p = window.__CPM_CAREER.snapshot();
        return { pro: p.proStatus, club: p.club && p.club.n, ...G({ newCalendar: p.calendar, newStandings: p.standings, mondo633: true }, p.club, partite, null) };
      }, [GIUDICE, prep.partite]);
      ok(F.pro === 'pro', `promozione firmata: ${F.club} (${F.pro})`);
      ok(F.giornate.every(g => g.ok), `nel salvataggio la giornata dell'esordio dice il risultato giocato ${JSON.stringify(F.giornate)}`);
      ok(F.riga, `nel salvataggio la riga del club e' la somma del calendario (riga ${F.me} · calendario ${F.tot})`);
      ok(F.pari, `classifica salvata in pari ${JSON.stringify(F.S)}`);
    }
    ok(E.length === 0, `nessun errore di pagina${E.length ? ' — ' + E[0] : ''}`);
    await P.close();
  }
} catch (e) { ok(false, 'eccezione: ' + (e && e.message)); }
await browser.close(); srv.close();
console.log(`\n${fails.length ? '❌ ROSSO' : '✅ VERDE'} classifica-919${ROSSO ? ' (braccio rosso __CPM_NO_G919)' : ''}${ROSSO925 ? ' (braccio rosso __CPM_NO_G925)' : ''}: ${oks.length} ok · ${fails.length} ko`);
if (fails.length) { console.log('  falliti: ' + fails.join(' | ')); process.exit(1); }
process.exit(0);
