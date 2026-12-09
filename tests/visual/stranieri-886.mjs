#!/usr/bin/env node
/* [giro 886 · PO-913 — Antonio 07/12 09:13 «in ogni rosa ci devono essere almeno 2/3 stranieri, max 5!»] GUARDIANO DEGLI STRANIERI.
   Statico nel browser (nessuna partita): chiama generateTeamRoster su TUTTI i club (CLUBS + ALL_U18_CLUBS) per le stagioni 1..SEASONS e
   sulle nazionali (NAT_CLUB_DATA).
   A  ogni rosa di club ha da 2 a 5 giocatori con `naz` diversa dalla bandiera del club (= della lega), e il loro nome viene dal vivaio
      di quella nazione (nome e cognome nel pool di nomiNazione713(naz)).
   N  le Nazionali non hanno stranieri.
   K  chi c'e' gia' non cambia: ogni slot NON straniero ha lo stesso nome che aveva senza la regola (braccio __CPM_NO_G886 nella stessa
      pagina), e i 3 compagni dello spogliatoio (syncTeammateNames) sono identici — le rose dei salvataggi si allineano da sole.
   U  nessun nome doppio in rosa, nessun nome+cognome reale (_CR_FULLNAMES), stessa rosa a due chiamate (determinismo).
   MISURA (CPM_MISURA=1): stampa quanti stranieri ha oggi ogni rosa (anche col rosso) e esce 0.
   ROSSO (CPM_PROVA_ROSSO=1): window.__CPM_NO_G886 armato → deve cadere A (0 stranieri). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO, MISURA = !!process.env.CPM_MISURA, SEASONS = +(process.env.CPM_STAGIONI || 15);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const errs = [];
const ctx = await b.newContext({ serviceWorkers: 'block' }); const page = await ctx.newPage(); await installCdnRoutes(page);
page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => typeof generateTeamRoster === 'function' && typeof CLUBS !== 'undefined', null, { timeout: 90000 }); await sleep(300);
const R = await page.evaluate(({ ROSSO, SEASONS }) => {
  const KO = { A: [], N: [], K: [], U: [] }; const ist = {}; let rose = 0, stranieri = 0, oggi = {};
  const clubs = [...CLUBS, ...(typeof ALL_U18_CLUBS !== 'undefined' ? ALL_U18_CLUBS : [])];
  const gen = (c, s, no) => { window.__CPM_NO_G886 = !!no; try { return generateTeamRoster(c, s); } finally { window.__CPM_NO_G886 = !!ROSSO; } };
  const tms = (c, s, no) => { window.__CPM_NO_G886 = !!no; try { return syncTeammateNames({ club: c, season: s, teammates: [{ name: '?' }, { name: '?' }, { name: '?' }] }).map(t => t.name).join('|'); } finally { window.__CPM_NO_G886 = !!ROSSO; } };
  /* «oggi»: quanti nomi NON vengono dal vivaio della bandiera del club, letti dal nome (vale anche senza il campo naz) */
  const fuoriPool = (c, r) => { const P = nomiNazione713(c.nat) || NAME_BY_NAT['🇮🇹']; const ln = r.name.split(' ').slice(1).join(' '); return !P.last.includes(ln); };
  for (const c of clubs) for (let s = 1; s <= SEASONS; s++) {
    const r = gen(c, s, ROSSO), base = gen(c, s, true); rose++;
    const st = r.filter(x => x && x.naz && x.naz !== c.nat); stranieri += st.length; ist[st.length] = (ist[st.length] || 0) + 1;
    if (s === 1) { const f = base.filter(x => fuoriPool(c, x)).length; oggi[f] = (oggi[f] || 0) + 1; }
    if (st.length < 2 || st.length > 5) KO.A.push(`${c.id} S${s}: ${st.length} stranieri`);
    for (const x of st) { const P = nomiNazione713(x.naz); const [fn, ...l] = x.name.split(' '); if (!P || !P.first.includes(fn)) KO.A.push(`${c.id} S${s}: ${x.name} non dal vivaio ${x.naz}`); }
    r.forEach((x, i) => { if (!(x.naz && x.naz !== c.nat) && x.name !== base[i].name) KO.K.push(`${c.id} S${s} slot ${i}: ${base[i].name} → ${x.name}`); });
    if (tms(c, s, ROSSO) !== tms(c, s, true)) KO.K.push(`${c.id} S${s}: spogliatoio cambiato`);
    const nm = r.map(x => x.name); if (new Set(nm).size !== nm.length) KO.U.push(`${c.id} S${s}: nomi doppi`);
    if (typeof _CR_FULLNAMES !== 'undefined') nm.forEach(n => { if (_CR_FULLNAMES.has(n.toLowerCase())) KO.U.push(`${c.id} S${s}: nome reale ${n}`); });
    if (JSON.stringify(r) !== JSON.stringify(gen(c, s, ROSSO))) KO.U.push(`${c.id} S${s}: non deterministica`);
  }
  for (const [k, c] of Object.entries(NAT_CLUB_DATA)) for (let s = 1; s <= 3; s++) { const r = gen(c, s, ROSSO); const n = r.filter(x => x && x.naz && x.naz !== c.nat).length; if (n) KO.N.push(`${k} S${s}: ${n} stranieri`); }
  return { KO, ist, rose, stranieri, oggi, club: clubs.length };
}, { ROSSO, SEASONS });
await b.close(); srv.close();
console.log(`  rose controllate ${R.rose} (${R.club} club × ${SEASONS} stagioni) · stranieri totali ${R.stranieri} · rose per numero di stranieri ${JSON.stringify(R.ist)}`);
console.log(`  OGGI (senza la regola, stagione 1, letti dal nome): rose per numero di nomi fuori dal vivaio del club ${JSON.stringify(R.oggi)}`);
if (errs.length) console.log('errori di pagina: ' + errs.slice(0, 4).join(' | '));
for (const [k, v] of Object.entries(R.KO)) { if (v.length) console.log(`  ✗ ${k} ${v.length} — ` + v.slice(0, 6).join(' | ')); }
if (MISURA) process.exit(0);
let ok;
if (ROSSO) { ok = R.KO.A.length > 0 && !R.KO.N.length && !errs.length; console.log(ok ? 'ROSSO ATTESO OK: senza la regola cade A (rose senza stranieri)' : 'ROSSO NON RIUSCITO'); }
else { ok = Object.values(R.KO).every(v => !v.length) && !errs.length; console.log(ok ? 'stranieri-886 VERDE: ogni rosa di club ha 2-5 stranieri, nazionali escluse, chi c\'era resta' : 'stranieri-886 ROSSO'); }
process.exit(ok ? 0 : 1);
