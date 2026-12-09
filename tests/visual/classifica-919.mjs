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
   [giro 927 · PO-1123] TUTTE le giornate passate si riaccoppiano (non solo quelle da convocato), anche in una lega DISPARI (Lega A a 17
      con leagueOverrides: riposi del club e dell'avversario vero); partite giocate: totale come il mondo, ogni squadra come il mondo
      salvo i riposi scambiati. Braccio rosso: CPM_ROSSO927=1 accende __CPM_NO_G927 (= giro 925) → il guardiano DEVE uscire 1.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node classifica-919.mjs */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO919 === '1';
const ROSSO925 = process.env.CPM_ROSSO925 === '1';
const ROSSO927 = process.env.CPM_ROSSO927 === '1';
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
  await page.addInitScript(([pl, rosso, rosso925, rosso927]) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G919 = 1; if (rosso925) window.__CPM_NO_G925 = 1; if (rosso927) window.__CPM_NO_G927 = 1; if (!sessionStorage.getItem('g919')) { sessionStorage.setItem('g919', '1'); localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); } }, [player, ROSSO, ROSSO925, ROSSO927]);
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

/* [giro 927] atteso per differenza dal mondo: per ogni giornata passata del calendario del club, la partita del mondo del club (W) e
   quella dell'avversario del calendario (B–X) diventano club–B (risultato da convocato, o i gol del club nel mondo, o se il club nel mondo
   riposava il risultato che il calendario mostra) e W–X (W coi gol segnati al club, X coi gol segnati a B). Lega dispari: B riposava →
   riposa W; il club riposava → riposa X. Ritorna righe diverse dall'atteso, partite giocate contro il mondo, casi. */
const att927 = `(b,madre,ov,partite,L)=>{
  const wk=b.week||1;const tr={id:madre.id,sett925:{}};
  const W=calcWorldStandings((ov[madre.id]||madre.lg),b.season||1,wk,ov,tr);
  const pass=(L.newCalendarFull||[]).filter(e=>!e.type&&e.week<wk).sort((x,y)=>(x.matchday||0)-(y.matchday||0));
  const K=['played','wins','draws','losses','gf','ga','pts'];
  const atteso=new Map(W.map(r=>[r.id,Object.fromEntries(K.map(k=>[k,r[k]|0]))]));
  const mod=(id,f,s,k)=>{const r=atteso.get(id);if(!r)return;r.played+=k;r.gf+=f*k;r.ga+=s*k;if(f>s){r.wins+=k;r.pts+=3*k;}else if(f===s){r.draws+=k;r.pts+=k;}else r.losses+=k;};
  const cal=new Map((L.newCalendar||[]).filter(e=>e&&!e.type&&e.played&&e.result).map(e=>[e.matchday,e.result]));
  const casi=[];let calOk=0,calKo=[];const scambi=new Map();const sc=(id,k)=>scambi.set(id,(scambi.get(id)||0)+k);
  for(const e of pass){
    const sw=tr.sett925[e.matchday]||[];const B=e.opponentId;const C=madre.id;
    const cm=sw.find(m=>m.h===C||m.a===C);const bm=sw.find(m=>m.h===B||m.a===B);
    const r=cm?(cm.h===C?{f:cm.hG,s:cm.aG,avv:cm.a}:{f:cm.aG,s:cm.hG,avv:cm.h}):null;
    const conv=partite.find(m=>m.md===e.matchday);
    const shown=cal.get(e.matchday);
    const v=conv?{f:conv.hs,s:conv.as}:r?{f:r.f,s:r.s}:(shown?{f:shown.homeScore|0,s:shown.awayScore|0}:null);
    casi.push({md:e.matchday,vero:B,mondo:r?r.avv:null,diverso:!r||r.avv!==B,conv:!!conv,riposoClub:!r,riposoB:!!r&&!bm});
    if(!v){calKo.push(e.matchday);continue;}
    if(shown&&(shown.homeScore|0)===v.f&&(shown.awayScore|0)===v.s)calOk++;else calKo.push(e.matchday);
    if(r)mod(C,r.f,r.s,-1);mod(C,v.f,v.s,1);
    if(r&&r.avv===B){mod(B,r.s,r.f,-1);mod(B,v.s,v.f,1);continue;}
    if(r)mod(r.avv,r.s,r.f,-1);mod(B,v.s,v.f,1);
    if(bm){const X=bm.h===B?bm.a:bm.h,bg=bm.h===B?bm.hG:bm.aG,xg=bm.h===B?bm.aG:bm.hG;mod(B,bg,xg,-1);mod(X,xg,bg,-1);
      if(r){mod(r.avv,r.s,xg,1);mod(X,xg,r.s,1);}else{sc(X,-1);sc(C,1);}}
    else if(r){sc(r.avv,-1);sc(B,1);}
  }
  const diff=(L.newStandings||[]).filter(r=>{const a=atteso.get(r.id);return !a||K.some(k=>(r[k]|0)!==a[k]);}).map(r=>r.n||r.id);
  const pW=new Map(W.map(r=>[r.id,r.played|0]));
  const totW=W.reduce((o,r)=>o+(r.played|0),0),totL=(L.newStandings||[]).reduce((o,r)=>o+(r.played|0),0);
  const fuori=(L.newStandings||[]).filter(r=>((r.played|0)-(pW.get(r.id)||0))!==(scambi.get(r.id)||0)).map(r=>r.n||r.id);
  const me=(L.newStandings||[]).find(r=>r.id===madre.id)||{};
  const pl=(L.newStandings||[]).map(r=>r.played|0),plW=W.map(r=>r.played|0);
  return{giornate:pass.length,casi,diff,calOk,calKo,totW,totL,fuori,mePlayed:me.played|0,
    spread:Math.max(...pl)-Math.min(...pl),spreadW:Math.max(...plW)-Math.min(...plW),scambiati:[...scambi.values()].filter(x=>x).length};}`;

try {
  if (!process.env.SOLO_F) {
  /* ---------- P) pura ---------- */
  console.log('P) regola pura su legaDopoTrasferimento212');
  const { page: P0, errors: E0 } = await apri(savePlayer());
  const R = await P0.evaluate(([giudice, att927]) => {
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
    /* [giro 925 → 927] ogni riga = classifica del mondo − le partite del mondo sostituite + club–avversario del calendario (OGNI giornata
       passata, non solo quelle da convocato) e W–X; calcolo indipendente per differenza dal mondo, settimana per settimana */
    const ATT = eval(att927);
    out.vero925 = ATT(b, madre, {}, partite, L);
    /* [giro 927] lega DISPARI: un club della Lega A spostato in Lega B (leagueOverrides) → Lega A a 17 squadre, riposi nel mondo */
    {
      const mv = CLUBS.filter(c => !c.isU18 && c.lg === madre.lg && c.id !== madre.id)[5];
      const OV = { [mv.id]: 'Lega B' };
      let best = null;
      for (const wk of [20, 22, 24, 26, 18, 16, 28, 30, 14, 32]) {
        const bo = { ...b, week: wk, leagueOverrides: OV };
        const so = []; for (let w = 10; w < wk && so.length < 2; w++) { const ps = partitaPrimaSquadra912({ ...bo, week: w }, w); if (ps) so.push({ w, ps }); }
        const po = so.map((x, i) => ({ w: x.w, md: x.ps.matchday, opp: x.ps.opp.n, oppId: x.ps.opp.id, isHome: x.ps.isHome, hs: i ? 1 : 4, as: i ? 3 : 0, won: !i, drew: false, entrata: 70, min: 20, voto: 7, gol: 1, assist: 0 }));
        const co = { ...bo, ps153: { s: 1, chiamate: 2, presenze: 2, gol: 2, assist: 0, ultimaW: po[1] && po[1].w, conv: null, partite: po } };
        window.__CPM_G927 = null;
        const Lo = legaDopoTrasferimento212(co, madre, OV);
        const t = window.__CPM_G927;
        const r = { wk, n: (Lo.lcs || []).length, mondo: !!Lo.mondo633, t, giudice: G(Lo, madre, po, null), att: ATT(bo, madre, OV, po, Lo) };
        if (!best) best = r;
        if (t && t.riposoB > 0 && t.riposoClub > 0) { best = r; break; }
        if (t && (t.riposoB + t.riposoClub) > ((best.t && (best.t.riposoB + best.t.riposoClub)) || 0)) best = r;
      }
      out.dispari = best;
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
  }, [GIUDICE, att927]);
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
  for (const [nome, V] of [['[925/927] pari (Lega A, 18)', R.vero925], ['[927] dispari (Lega A a 17, leagueOverrides)', R.dispari && R.dispari.att]]) {
    if (!V) { ok(false, `${nome}: non misurato`); continue; }
    const div = V.casi.filter(c => c.diverso), divNC = div.filter(c => !c.conv);
    console.log(`  ${nome}: giornate ${V.giornate} · avversario del mondo diverso ${div.length} (non da convocato ${divNC.length}) · riposi B ${V.casi.filter(c => c.riposoB).length} · club ${V.casi.filter(c => c.riposoClub).length} · spread giocate ${V.spread} (mondo ${V.spreadW})`);
    ok(divNC.length > 0 && V.casi.some(c => c.conv && c.diverso), `${nome}: caso esercitato, avversario del mondo diverso da quello del calendario in ${div.length}/${V.giornate} giornate, di cui ${divNC.length} non giocate da convocato`);
    ok(V.diff.length === 0, `${nome}: ogni riga = mondo − partite sostituite + club–avversario del calendario e W–X, in TUTTE le giornate (righe diverse: ${V.diff.length ? V.diff.join(', ') : 'nessuna'})`);
    ok(V.calKo.length === 0, `${nome}: il calendario mostra il risultato contato in classifica in ${V.calOk}/${V.giornate} giornate`);
    ok(V.totL === V.totW && V.mePlayed === V.giornate && V.fuori.length === 0, `${nome}: partite giocate pari al mondo (totale ${V.totL}/${V.totW}, club ${V.mePlayed}/${V.giornate}, squadre fuori dal conto dei riposi scambiati: ${V.fuori.length ? V.fuori.join(', ') : 'nessuna'}; riposi scambiati ${V.scambiati})`);
  }
  {
    const D = R.dispari;
    console.log('  [927] dispari: ' + JSON.stringify({ wk: D.wk, n: D.n, mondo: D.mondo, t: D.t }));
    ok(D.n % 2 === 1 && D.mondo && D.t && (D.t.riposoB + D.t.riposoClub) > 0, `[927] lega dispari (${D.n} squadre) nel ramo del mondo con riposi riaccoppiati (B riposava ${D.t && D.t.riposoB}, club riposava ${D.t && D.t.riposoClub})`);
    ok(D.giudice.riga && D.giudice.pari && D.giudice.giornate.every(g => g.ok), `[927] dispari: riga del club = calendario (${D.giudice.me} · ${D.giudice.tot}), classifica in pari, giornate da convocato col risultato giocato ${JSON.stringify(D.giudice.giornate)}`);
    ok(D.att.spread <= D.att.spreadW + 1, `[927] dispari: scarto fra chi ha giocato di piu' e di meno ${D.att.spread} (mondo ${D.att.spreadW}; al massimo +1)`);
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
console.log(`\n${fails.length ? '❌ ROSSO' : '✅ VERDE'} classifica-919${ROSSO ? ' (braccio rosso __CPM_NO_G919)' : ''}${ROSSO925 ? ' (braccio rosso __CPM_NO_G925)' : ''}${ROSSO927 ? ' (braccio rosso __CPM_NO_G927)' : ''}: ${oks.length} ok · ${fails.length} ko`);
if (fails.length) { console.log('  falliti: ' + fails.join(' | ')); process.exit(1); }
process.exit(0);
