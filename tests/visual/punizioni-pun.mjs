#!/usr/bin/env node
/* [giro PUN · richiesta PO 08/12 «anche calciare le punizioni deve essere guadagnato come per i rigori ed in rosa deve essere chiaro chi
   e' il tiratore»] GUARDIANO DEL PUNIZIONISTA. Rosso del giro: window.__CPM_NO_GPUN.
   Regola (punizionista, src/14, gemella di rigorista257): in Nazionale e nel provino tira l'eroe; nel club l'eroe SOLO col premio «piaz»
   del patto col mister; altrimenti il compagno titolare (non portiere, possibilmente non difensore) con l'attitudine alle punizioni piu' alta,
   fissa dal nome. Il motore fa battere a lui le punizioni della squadra vicino all'area (avanzamento >= 70).
   Parti, verde e rosso ognuna:
   A · ROSA (gioco vero, 360x800, fisarmoniche aperte): una «PU» sola fra i titolari, sul nome atteso; riquadro «Tiratori» con rigori e
       punizioni coerenti coi segni «R»/«PU»; col premio «piaz» la «PU» sull'eroe e «Punizioni: Tu»; nessuno scorrimento orizzontale.
       ROSSO: nessuna «PU».
   B · REGOLA DEI CONTESTI: national / nationsCup / euroMondiale_* / trial -> eroe; career e cup senza premio -> compagno; career col
       premio «piaz» -> eroe. ROSSO: null in tutti.
   C · MOTORE (creaMotorePossesso vero, 20 partite, brainLive, piazzati chiesti come nel live): punizionista segnato sul centrocampista
       GALLI -> ogni punizione della squadra vicino all'area la batte lui, nessuna occasione di punizione per l'eroe; con {eroe:true}
       (Nazionale/provino) l'eroe ha le sue scene di punizione. ROSSO: senza premio l'eroe ha di nuovo le scene dal limite.
   «Non giudicato» (meno campioni, Rosa non trovata) = rosso. Verde e rosso stampati per ultimi.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node punizioni-pun.mjs   (~2-3 minuti) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { salva, apri } from './misura-199.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const esiti = []; let tutto = true; const giudica = (c, m) => { esiti.push(`${c ? '✅' : '❌'} ${m}`); tutto = tutto && !!c; };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();

/* ---------- A · Rosa ---------- */
async function rosa(rosso, premio) {
  const a = await apri(b, port, salva({ position: 'Centravanti' }), ['__CPM_FIS_APERTE', ...(rosso ? ['__CPM_NO_GPUN'] : [])], 360, 800);
  try {
    if (premio) { await a.page.evaluate(() => { const P = window.__CPM_CAREER.snapshot(); window.__CPM_CAREER.patch({ premiPatto227: { piaz: P.club.id } }); }); await sleep(600); }
    await a.page.evaluate(() => window.__CPM_CAREER.goTab('club')); await sleep(1200);
    if (process.env.CPM_FOTO) { const el = await a.page.$('[data-cpm="tiratori"]'); if (el) { await el.scrollIntoViewIfNeeded(); await sleep(300); }
      await a.page.screenshot({ path: process.env.CPM_FOTO + (rosso ? '-prima' : premio ? '-premio' : '-dopo') + '.png' }); }
    return await a.page.evaluate(() => {
      const P = window.__CPM_CAREER.snapshot();
      const xi = generateTeamRoster(P.club, P.season || 1).slice(0, 11).map((r, i) => i === 10 ? { ...r, name: P.name, role: P.position || r.role } : r);
      const atteso = window.__CPM_PUN ? window.__CPM_PUN.punizionista(P, 'career', xi) : null;
      const nomeRiga = (s) => { const riga = s.closest('div'); const n = riga ? [...riga.querySelectorAll('span')].map(x => x.textContent).find(t => t && t.length > 2 && !/^(R|PU|C|VC)$/.test(t)) : null; return String(n || '').replace(/^★ /, ''); };
      const righe = [...document.querySelectorAll('[data-cpm="rosa-ruolo228"]')].map(e => e.parentElement);
      const PU = [...document.querySelectorAll('[data-cpm="punizionista"]')].filter(e => !e.closest('[data-cpm="tiratori"]')).map(nomeRiga);
      const R = [...document.querySelectorAll('[data-cpm="rigorista257"]')].filter(e => !e.closest('[data-cpm="tiratori"]')).map(nomeRiga);
      const tp = document.querySelector('[data-cpm="tiratore-punizioni"]'), tr = document.querySelector('[data-cpm="tiratore-rigori"]');
      return { atteso, eroe: P.name, righe: righe.length, PU, R, tirPun: tp ? tp.textContent : null, tirRig: tr ? tr.textContent : null,
        sw: document.scrollingElement.scrollWidth, iw: window.innerWidth };
    });
  } finally { await a.page.close(); }
}
try {
  const V = await rosa(false, false), C = await rosa(false, true), R = await rosa(true, false);
  console.log('A verde ' + JSON.stringify(V)); console.log('A premio ' + JSON.stringify(C)); console.log('A rosso ' + JSON.stringify(R));
  const coerente = (q) => q.R.length <= 1 && (q.R.length === 0 || q.tirRig === (q.R[0] === q.eroe ? 'Tu' : q.R[0]));
  giudica(V.atteso && !V.atteso.eroe && V.righe >= 20 && V.PU.length === 1 && V.PU[0] === V.atteso.nome && V.tirPun === V.atteso.nome && coerente(V) && V.sw <= V.iw,
    `A Rosa a 360 px: «PU» su ${V.PU.join('/') || 'nessuno'} (atteso ${V.atteso ? V.atteso.nome : '—'}) · Tiratori: rigori «${V.tirRig}» punizioni «${V.tirPun}» · «R» su ${V.R.join('/') || '—'} · pagina ${V.sw}/${V.iw} px`);
  giudica(C.atteso && C.atteso.eroe && C.PU.length === 1 && C.PU[0] === C.eroe && C.tirPun === 'Tu' && coerente(C) && C.sw <= C.iw,
    `A Rosa col premio «piaz»: «PU» su ${C.PU.join('/') || 'nessuno'} (eroe ${C.eroe}) · Punizioni «${C.tirPun}»`);
  giudica(R.righe >= 20 && R.PU.length === 0, `A rosso __CPM_NO_GPUN: «PU» nella Rosa ${R.PU.length} (righe ${R.righe})`);
} catch (e) { giudica(false, 'A errore: ' + e.message); }

/* ---------- B · C · regola e motore ---------- */
async function motore(rosso) {
  const page = await b.newPage(); await installCdnRoutes(page);
  await page.addInitScript((r) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_GPUN = 1; }, rosso);
  await openMatch(page, port, { skipLoadAll: true, name: 'PunizioniPun' });
  await page.waitForFunction(() => typeof creaMotorePossesso === 'function', null, { timeout: 60000 });
  const R = await page.evaluate(() => {
    const NOMI = ['Rossi', 'Bianchi', 'Greco', 'Conti', 'Marino', 'Galli', 'Costa', 'Fontana', 'Ricci', 'Moretti'];
    const P = [[8, 50, 1], [18, 12], [18, 38], [18, 62], [18, 88], [38, 25], [38, 50], [38, 75], [55, 22], [55, 78]];
    const Q = [[95, 50, 1], [82, 12], [82, 38], [82, 62], [82, 88], [62, 25], [62, 50], [62, 75], [48, 20], [48, 50], [48, 80]];
    const Rl = i => i === 0 ? 'GK' : i <= 4 ? 'DF' : i <= 7 ? 'MF' : 'AT';
    const corri = (pun, premi) => { const T = { fk: 0, eroe: 0, occ: 0, esp: 0, batt: {} };/* esp: battute d'altri con GALLI espulso o sostituito (la regola: chi e' in campo) */
      for (let s = 1; s <= 20; s++) {
        const gio = P.map((p, i) => ({ team: 'home', gk: !!p[2], name: NOMI[i].toUpperCase(), rl: Rl(i), x: p[0], y: p[1] })).concat(Q.map((p, i) => ({ team: 'away', gk: !!p[2], name: 'A' + (i + 1), rl: Rl(i), x: p[0], y: p[1] })));
        const M = creaMotorePossesso({ v2: true, brainLive: true, seed: s * 7919, giocatori: gio, eroe: { name: 'EROE', x: 58, y: 50, ovr: 75, premi, pun }, forza: { home: 72, away: 66 }, lato: 'home' });
        try { M.chiedi.origini(false, 15, true); } catch (e) {}
        for (let m = 1; m <= 90; m++) for (let k = 0; k < 22; k++) { const o = M.tick({ min: m, dt: 1 / 22, dec: true }) || [];
          for (const e of o) { if (e.t === 'battuta' && e.kind === 'foul' && e.chi && e.chi.team === 'home' && (+e.adv) >= 71)/* l'evento porta l'avanzamento arrotondato: 70 puo' essere 69,5 */ { T.fk++; if (e.chi.eroe) T.eroe++; const n = e.chi.eroe ? 'EROE' : e.chi.nome; T.batt[n] = (T.batt[n] | 0) + 1; if (n !== 'GALLI' && ((M._S.cartellini && M._S.cartellini[5] && M._S.cartellini[5].r) || !(M._g && M._g[5] && M._g[5].name === 'GALLI'))) T.esp++; }
            if (e.t === 'occasione_eroe' && e.origine && e.origine.kind === 'punizione') T.occ++; } } }
      return T; };
    const P0 = { name: 'Eroe Prova', club: { id: 'cpun', n: 'Club Pun' }, season: 2, premiPatto227: {} };
    const xi = [{ name: 'Uno Porta', role: 'Portiere' }, { name: 'Due Dif', role: 'Difensore' }, { name: 'Tre Dif', role: 'Difensore' }, { name: 'Quattro Ter', role: 'Terzino' }, { name: 'Cinque Ter', role: 'Terzino' }, { name: 'Sei Med', role: 'Mediano' }, { name: 'Sette Cen', role: 'Centrocampista' }, { name: 'Otto Tre', role: 'Trequartista' }, { name: 'Nove Ala', role: 'Ala' }, { name: 'Dieci Att', role: 'Attaccante' }, { name: 'Eroe Prova', role: 'Centravanti' }];
    const F = window.__CPM_PUN || null; const ctx = (c, p) => { try { const q = F ? F.punizionista(p || P0, c, xi) : null; return q ? (q.eroe ? 'eroe' : 'compagno:' + q.nome) : 'null'; } catch (e) { return 'errore'; } };
    const contesti = { national: ctx('national'), nationsCup: ctx('nationsCup'), euroMondiale_group: ctx('euroMondiale_group'), euroMondiale_ko: ctx('euroMondiale_ko'), trial: ctx('trial'), career: ctx('career'), cup: ctx('cup'), careerPremio: ctx('career', { ...P0, premiPatto227: { piaz: 'cpun' } }) };
    return { des: corri({ i: 5, cog: 'GALLI' }, null), naz: corri({ eroe: true }, null), contesti };
  });
  await page.close(); return R;
}
try {
  const V = await motore(false), R = await motore(true);
  console.log('B/C verde ' + JSON.stringify(V)); console.log('B/C rosso ' + JSON.stringify(R));
  const c = V.contesti;
  giudica(['national', 'nationsCup', 'euroMondiale_group', 'euroMondiale_ko', 'trial', 'careerPremio'].every(k => c[k] === 'eroe') && /^compagno:/.test(c.career) && /^compagno:/.test(c.cup) && !/Dif|Ter|Porta/.test(c.career), `B regola dei contesti: ${JSON.stringify(c)}`);
  giudica(Object.values(R.contesti).every(v => v === 'null'), `B rosso __CPM_NO_GPUN: ${JSON.stringify(R.contesti)}`);
  giudica(V.des.fk >= 10 && (V.des.batt.GALLI | 0) + V.des.esp === V.des.fk && !V.des.batt.EROE && V.des.occ === 0, `C motore (20 partite): punizionista GALLI -> battute vicino all'area ${JSON.stringify(V.des.batt)} su ${V.des.fk} (d'altri con GALLI fuori dal campo ${V.des.esp}) · scene dell'eroe ${V.des.occ}`);
  giudica(V.naz.occ >= 5, `C motore Nazionale/provino ({eroe:true}): scene di punizione dell'eroe ${V.naz.occ}`);
  giudica(R.des.occ >= 5 && !(R.des.batt.GALLI === R.des.fk), `C rosso __CPM_NO_GPUN: senza premio scene di punizione dell'eroe ${R.des.occ} · battute ${JSON.stringify(R.des.batt)} su ${R.des.fk}`);
} catch (e) { giudica(false, 'B/C errore: ' + e.message); }
await b.close(); srv.close();
for (const e of esiti) console.log(e);
console.log(tutto ? '✅ punizioni-pun verde (e il rosso si vede)' : '❌ punizioni-pun rosso');
process.exit(tutto ? 0 : 1);
