#!/usr/bin/env node
/* [giro 775 · PO-1024 + PO-1025, parole del PO 08/12: «Tutti gli impulsi devono avere una logica, altrimenti sono inutili.»]
 * GUARDIANO «IL CIELO E L'INFERMERIA SONO VERI» — non-gate, carriera.
 *   T0 sorgente  meteoSede775 (src/08) da' lo STESSO meteo del calcolo che LiveMatch faceva in casa propria fino al giro 773
 *                (copia letterale qui sotto), su club di 8 leghe x 38 settimane x 3 stagioni x 3 ore x casa/trasferta/nazionale;
 *                e LiveMatch lo chiama (lettura del sorgente servito)
 *   T1 fradicio  «Il campo e' fradicio» e' eleggibile in una settimana SE E SOLO SE sopra il campo del club e' piovuto
 *                (pioggia/temporale/fulmini/arcobaleno), su 4 club x 38 settimane; esce almeno in qualche settimana
 *   T2 diluvia   «Diluvia» SE E SOLO SE piove forte (pioggia/temporale/fulmini)
 *   T3 rientro   «Il vice-capitano sta rientrando» solo 3-10 settimane dopo «Il vice-capitano si fa male» risolto con «Prendo le
 *                responsabilita'» (con «Faccio il mio» non c'e' un posto da temere), nello stesso
 *                club, una volta per infortunio, con la fiducia del mister; resta una scelta «mister» (giro 173)
 * Rosso: window.__CPM_NO_G775 = condizioni di prima: cadono T1..T3 (T0 misura la sorgente, che il rosso non tocca).
 * Uso: node impulsi-775.mjs · CPM_PROVA_ROSSO=1 node impulsi-775.mjs */
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const CLUB = { id: 'i01', n: 'FC Partenope', a: 'PRT', p: 80, c: '#0ea5e9', c2: '#ffffff', nat: '🇮🇹', lg: 'Lega A' };
const BASE = { name: 'Sim Meteo', nation: 'Italia', avatarId: 0, proStatus: 'pro', proSeason: 1, season: 3, week: 20, age: 25, ovr: 80, tutorialDone: true, club: CLUB,
  stats: { 'velocità': 78, tecnica: 79, fisico: 76, 'mentalità': 78, tiro: 81, passaggio: 78, dribbling: 80, posizionamento: 79 },
  form: 75, morale: 70, fatigue: 10, popularity: 55, coachTrust: 70, value: 20, history: [{ season: 1, clubId: 'i01' }, { season: 2, clubId: 'i01' }],
  contract: { duration: 3, wage: 30000, expiresAtSeason: 5 }, bankBalance: 500000 };
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();

async function giro(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G775 = true;
    localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: BASE, rosso });
  for (let t = 0; t < 3; t++) { try { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 });
  await sleep(600);
  const o = await page.evaluate((B) => {
    const out = {};
    /* calcolo di LiveMatch fino al giro 773, copiato alla lettera (seme, clima della sede, stagione, ora) */
    const vecchio = (club, venue, wk, ss, tod, naz) => {
      const seed = hashStr((club?.id || 'x') + wk + ss);
      const _clim70 = naz ? {} : climateWeights(venue);
      const _seas47 = seasonalWeights(wk);
      const pool = WEATHER_TYPES.filter(wt => !wt.tod || (Array.isArray(wt.tod) ? wt.tod.includes(tod) : wt.tod === tod))
        .map(wt => ({ ...wt, w: wt.w * (_seas47[wt.id] != null ? _seas47[wt.id] : 1) * (_clim70[wt.id] != null ? _clim70[wt.id] : 1) }));
      let tot = pool.reduce((s, e) => s + e.w, 0); let r = (seed % 10000) / 10000 * tot;
      for (const wt of pool) { r -= wt.w; if (r <= 0) return wt; } return pool[0];
    };
    const oraVecchia = (wk, ss) => { const h = Math.abs(hashStr('koh_' + (wk * 37 + ss * 7 + wk))); const hr = [12, 14, 15, 15, 15, 17, 18, 20, 20, 21, 21][h % 11]; return hr < 19 ? 'day' : hr < 21 ? 'dusk' : 'night'; };
    const leghe = ['Lega A', 'Premier Division', 'Deutsche Liga', 'Liga Ibérica', 'Liga Lusitana', 'Oranje Divisie', 'Anatolica', 'Ligue Nationale'];
    const clubs = leghe.map((lg, i) => ({ id: 'c' + i + lg.slice(0, 3), lg })).concat([{ id: 'napoli', lg: 'Lega A' }]);
    let prove = 0, diverse = 0, oreDiverse = 0;
    for (const c of clubs) for (const ss of [1, 2, 7]) for (let wk = 1; wk <= 38; wk++) {
      if (oraSettimana775(wk, ss) !== oraVecchia(wk, ss)) oreDiverse++;
      for (const tod of ['day', 'dusk', 'night']) for (const [venue, naz] of [[c, false], [clubs[(clubs.indexOf(c) + 3) % clubs.length], false], [c, true]]) {
        prove++; if (meteoSede775(c, venue, wk, ss, tod, naz).id !== vecchio(c, venue, wk, ss, tod, naz).id) diverse++; } }
    out.T0 = { prove, diverse, oreDiverse };
    const cond = (id, p) => { const im = WEEKLY_IMPULSES.find(x => x.id === id); try { return !!im.cond(p); } catch (e) { return 'err:' + e.message; } };
    const S = window.__CPM_CAREER.snapshot();
    const conta = (id, forte) => { let piove = 0, esce = 0, disaccordo = 0;
      for (const club of [B.club, { id: 'd01', lg: 'Deutsche Liga' }, { id: 'p01', lg: 'Premier Division' }, { id: 'napoli', lg: 'Lega A' }])
        for (let wk = 1; wk <= 38; wk++) { const p = { ...S, club, week: wk, calendar: [] };
          const w = meteoSettimana775(p).id, v = (forte ? ['rain', 'storm', 'thunder'] : ['rain', 'storm', 'thunder', 'rainbow']).includes(w);
          const c = cond(id, p); if (v) piove++; if (c === true) esce++; if (c !== v) disaccordo++; }
      return { settimane: 4 * 38, piove, esce, disaccordo }; };
    out.T1 = conta('wi_campo_bagnato', false);
    out.T2 = conta('wi_pioggia_scelta', true);
    const a = absW154(S), k = S.club.id;
    const conVice = (d, extra = {}) => ({ ...S, impMem: { wi_vice_infortunato: { c: 0, s: S.season, w: S.week - d, a: a - d, k }, ...(extra.mem || {}) }, ...(extra.p || {}) });
    out.T3 = { mai: cond('wi_infortunato_posto', { ...S, impMem: {} }), mostratoSenzaRisposta: cond('wi_infortunato_posto', { ...S, impMem: { wi_vice_infortunato: { c: -1, a: a - 5, k } } }),
      d2: cond('wi_infortunato_posto', conVice(2)), d3: cond('wi_infortunato_posto', conVice(3)), d6: cond('wi_infortunato_posto', conVice(6)), d10: cond('wi_infortunato_posto', conVice(10)), d11: cond('wi_infortunato_posto', conVice(11)),
      altroClub: cond('wi_infortunato_posto', conVice(5, { p: { club: { ...S.club, id: 'zz9' } } })),
      giaUscito: cond('wi_infortunato_posto', conVice(6, { mem: { wi_infortunato_posto: { c: 0, a: a - 1, k } } })),
      sfiducia: cond('wi_infortunato_posto', conVice(5, { p: { coachTrust: 40 } })),
      sceltaB: cond('wi_infortunato_posto', { ...S, impMem: { wi_vice_infortunato: { c: 1, a: a - 5, k } } }),
      storia: window.__CPM_CAREER.storia165b({ isImpulse: true, impId: 'wi_infortunato_posto', cat: 'tensione', event: { txt: 'x' }, choices: [{ txt: 'a' }, { txt: 'b' }] }) };
    return out;
  }, BASE);
  const src = readFileSync(new URL('../../src/15-live-match.jsx', import.meta.url), 'utf8');
  o.T0.liveChiama = (src.match(/return meteoSede775\(player\.club,_venue70,/g) || []).length;
  await ctx.close();
  const t3 = o.T3;
  const ok = {
    T0: o.T0.prove > 2000 && o.T0.diverse === 0 && o.T0.oreDiverse === 0 && o.T0.liveChiama === 1,
    T1: o.T1.disaccordo === 0 && o.T1.esce > 0 && o.T1.esce < o.T1.settimane / 2,
    T2: o.T2.disaccordo === 0 && o.T2.esce > 0 && o.T2.esce <= o.T1.esce,
    T3: t3.mai === false && t3.mostratoSenzaRisposta === false && t3.d2 === false && t3.d3 === true && t3.d6 === true && t3.d10 === true && t3.d11 === false
      && t3.altroClub === false && t3.giaUscito === false && t3.sfiducia === false && t3.sceltaB === false && t3.storia === 'mister',
  };
  return { o, ok, err };
}

let exitCode = 0;
const v = await giro(false);
console.log('VERDE', JSON.stringify(v.o));
for (const k of Object.keys(v.ok)) console.log(`  ${v.ok[k] ? '✅' : '❌'} ${k}`);
if (v.err.length) console.log('  pageerror:', v.err.slice(0, 3).join(' | '));
if (!Object.values(v.ok).every(Boolean) || v.err.length) exitCode = 1;
if (process.env.CPM_PROVA_ROSSO) {
  const x = await giro(true);
  console.log('ROSSO', JSON.stringify(x.o));
  const attese = ['T1', 'T2', 'T3'];/* T0 misura la sorgente del meteo, che il rosso non tocca */
  const cadute = attese.filter(k => !x.ok[k]);
  console.log(`ROSSO __CPM_NO_G775 → cadono ${cadute.join(',') || '-'} (${cadute.length}/${attese.length}) ${cadute.length === attese.length ? '✅' : '❌'}`);
  if (cadute.length !== attese.length) { exitCode = 1; console.log('  restano verdi:', attese.filter(k => x.ok[k]).join(',')); }
}
console.log(exitCode ? 'IMPULSI-775: ❌ ROSSO' : 'IMPULSI-775: ✅ VERDE');
await browser.close(); srv.close(); process.exit(exitCode);
