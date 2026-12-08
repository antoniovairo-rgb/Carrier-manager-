#!/usr/bin/env node
/* GUARDIANO trofeo-oro — scelta PO 08/12 «1»: «ai rivali contano solo i trofei vinti davvero dal loro club, e i gol pesano di più».
   Fa girare generateSeasonAwards (la funzione vera, esposta su window) su molte stagioni sintetiche: eroe in una massima divisione,
   gol 14-40, assist 3-15, OVR 84-95, campione o no, coppa/Europa a sorte (seme fisso, nessun Math.random).
   Misura, in entrambi i bracci:
   (A) BACHECHE FALSE: rivali del podio/campo con un trofeo che il loro club NON ha vinto (titolo: primo della classifica vera —
       la tua per la tua lega, calcWorldStandings a fine stagione per le altre; Europa: vincitore dell'Albo). Verde: 0.
   (B) VITTORIE CONTRO CHI PRODUCE DI PIU': fra le stagioni vinte dall'eroe, quota in cui un rivale ha almeno 8 gol in piu' E almeno
       tanti gol+assist quanti lui (piu' di quanto vale un titolo: prima il titolo ne valeva ~16).
   (C) quota di vittorie da campione quando un rivale ha segnato di piu' (il numero del thread di verifica: 33-47%).
   Verde: A = 0 e B <= 8% (misurato 5,6%; rosso 19,2%). Rosso (CPM_ROSSO=1 → __CPM_NO_GORO): deve risultare A > 0 oppure B > 8%, altrimenti il guardiano non separa.
   Eseguibile con: node trofeo-oro.mjs   (CPM_N=<stagioni>, default 1500) */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO === '1';
const N = parseInt(process.env.CPM_N || '1500', 10);
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser(); const page = await browser.newPage();
await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => typeof window.generateSeasonAwards === 'function' && typeof window.calcWorldStandings === 'function', null, { timeout: 90000 });

const misura = (rosso, n) => page.evaluate(({ rosso, n }) => {
  window.__CPM_NO_GORO = rosso ? 1 : 0;
  let s = 12345; const r = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const CL = window.__CPM_CLUBS || (typeof CLUBS !== 'undefined' ? CLUBS : null);
  const TOP = ['Lega A', 'Premier Division', 'Deutsche Liga', 'Ligue Nationale', 'Liga Ibérica'];
  const out = { stagioni: 0, vinte: 0, vinteCampione: 0, campione: 0, false: 0, rivali: 0, conRivaleSopra: 0, vinteConRivaleSopra: 0,
    vinteSotto6: 0, esempiFalse: [], esempiSotto: [], campRivali: 0 };
  const campCache = {};
  for (let k = 0; k < n; k++) {
    const season = ri(1, 60), lg = TOP[ri(0, 4)];
    const clubs = CL.filter(c => c && !c.isU18 && c.lg === lg).sort((a, b) => b.p - a.p);
    const hero = clubs[ri(0, Math.min(5, clubs.length - 1))];
    const champ = r() < 0.55;
    const others = clubs.filter(c => c.id !== hero.id);
    const st = champ ? [hero, ...others] : [others[ri(0, Math.min(3, others.length - 1))], hero, ...others].filter((c, i, a) => a.indexOf(c) === i);
    const g = ri(14, 40), a = ri(3, 15);
    const mh = Array.from({ length: 34 }, (_, i) => ({ goals: (i < g % 34 ? 1 : 0) + Math.floor(g / 34), assists: (i < a ? 1 : 0) }));
    const cupWin = r() < 0.2;
    const cupWinner = cupWin ? null : others[ri(0, others.length - 1)].id;
    const euroC = r() < 0.12;
    const p = { name: 'Eroe Prova', season, age: 25, ovr: ri(84, 95), proStatus: 'pro', club: hero, goals: g, assists: a, matches: 34, matchHistory: mh,
      leagueRecordOverrides: {}, totalGoals: g * 3, cup: { champion: cupWin, winnerId: cupWinner }, euro: euroC ? { active: true, competition: 'UCL', champion: true } : null };
    const aw = window.generateSeasonAwards(p, st);
    const po = aw.palloneOro; out.stagioni++; if (champ) out.campione++;
    // tutto il campo: top3 + vincitore bastano per i podi; per le bacheche false guardiamo il top3 (cio' che il giocatore vede)
    const rivali = (po.top3 || []).filter(c => !c.isPlayer);
    for (const c of rivali) {
      out.rivali++;
      const t = c.trofei || '';
      const cl = CL.find(x => x && !x.isU18 && (x.n === c.club || x.a === c.club || x.id === c.club));
      if (/campione|doppietta/.test(t)) {
        out.campRivali++;
        const lgx = cl ? cl.lg : null;
        let w;
        if (lgx === lg) w = st[0].id;
        else { const key = lgx + '|' + season; w = campCache[key] || (campCache[key] = (window.calcWorldStandings(lgx, season, 39, {})[0] || {}).id); }
        if (!cl || w !== cl.id) { out.false++; if (out.esempiFalse.length < 4) out.esempiFalse.push(`S.${season} ${c.club} (${lgx}) «${t}», campione vero ${w}`); }
      }
    }
    const myG = (aw.scarpaOro && aw.scarpaOro.playerGoals) || g;
    const campo = (po.top3 || []).concat(po.winner ? [po.winner] : []).filter(c => !c.isPlayer);
    const maxRiv = Math.max(0, ...campo.map(c => c.goals || 0));
    const myA = a;
    /* (B) «molto piu' produttivo»: almeno 8 gol in piu' (piu' di quanto vale un titolo) E almeno tanti gol+assist quanti l'eroe */
    const sopraTutto = campo.find(c => (c.goals || 0) >= myG + 8 && (c.goals || 0) + (c.assists || 0) >= myG + myA);
    if (maxRiv > myG) out.conRivaleSopra++;
    if (po.playerWins) {
      out.vinte++; if (champ) out.vinteCampione++;
      if (maxRiv > myG) out.vinteConRivaleSopra++;
      if (sopraTutto) { out.vinteSotto6++; if (out.esempiSotto.length < 4) out.esempiSotto.push(`S.${season} eroe ${myG} gol + ${myA} assist (${(po.winner && po.winner.trofei) || 'senza trofei'}) batte ${sopraTutto.club} ${sopraTutto.goals} gol + ${sopraTutto.assists} assist (${sopraTutto.trofei || 'senza trofei'})`); }
    }
  }
  return out;
}, { rosso, n });

const v = await misura(ROSSO, N);
await browser.close(); srv.close();
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : 'n/d';
const B = v.vinte ? v.vinteSotto6 / v.vinte : 0;
console.log(`braccio: ${ROSSO ? 'ROSSO (__CPM_NO_GORO, bacheca a sorte, gol 1,1)' : 'VERDE'} · stagioni ${v.stagioni}`);
console.log(`(A) bacheche false nel podio: ${v.false} su ${v.campRivali} rivali «campioni» (${v.rivali} rivali sul podio)`);
v.esempiFalse.forEach(e => console.log('    · ' + e));
console.log(`(B) vittorie dell'eroe contro un rivale piu' produttivo (8+ gol in piu' e almeno tanti gol+assist): ${v.vinteSotto6} su ${v.vinte} vinte (${pct(v.vinteSotto6, v.vinte)})`);
v.esempiSotto.forEach(e => console.log('    · ' + e));
console.log(`(C) vittorie con un rivale che ha segnato di piu': ${v.vinteConRivaleSopra} su ${v.vinte} (${pct(v.vinteConRivaleSopra, v.vinte)}) · vittorie totali ${pct(v.vinte, v.stagioni)}, da campione ${pct(v.vinteCampione, v.campione)}`);
if (errs.length) console.log('errori pagina: ' + errs.slice(0, 3).join(' | '));
const verde = v.false === 0 && B <= 0.08 && v.stagioni >= 100 && v.vinte > 0 && !errs.length;
if (ROSSO) {
  const separa = v.false > 0 || B > 0.08;
  console.log(separa ? 'ROSSO ATTESO: il guardiano separa i due bracci' : 'ROSSO NON SEPARA: il guardiano non vede la differenza');
  process.exit(separa ? 0 : 1);
}
console.log(verde ? 'VERDE' : 'ROSSO');
process.exit(verde ? 0 : 1);
