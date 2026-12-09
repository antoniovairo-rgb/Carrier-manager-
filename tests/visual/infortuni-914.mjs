#!/usr/bin/env node
/* [giro 914 · PO-598 pezzo 2 di 2 — infortuni dei compagni] GUARDIANO. Non-gate, carriera + partita.
   P  puro nel browser, su TUTTI i club professionistici per CPM_STAGIONI stagioni (calendario vero, generateSeasonCalendar):
      passoRosa914 settimana per settimana. Infortuni di compagni per stagione: media in [CPM_MIN, CPM_MAX] (default 4,5..8; la
      voce del PO dice «circa 6»); determinismo (stesso club due volte = stessi infortuni) e zero Math.random.
      Ad ogni settimana di partita rosaInCampo914: nessun infortunato fra gli slot 0..9, il portiere in porta, stessi 23 nomi,
      numeri di maglia senza doppioni (rosaConEroe600), ruoli e linee degli slot intatti.
   A  carriera VERA (handler di CareerApp, __CPM_CAREER.step): una stagione intera. Gli infortuni nascono dal passo di CareerApp
      (testimone __CPM_INF914), il diario ha una voce «Infortunio in squadra» per ognuno, il segnalibro segue la settimana.
   F  partita VERA: tre titolari infortunati a mano (patch) -> la rosa di LiveMatch (__CPM_ROSE368) e la schermata delle
      formazioni non li hanno, e hanno le riserve entrate.
   ROSSO (CPM_PROVA_ROSSO=1): window.__CPM_NO_G914 -> nessun infortunio e l'undici di sempre: devono cadere P, A e F. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO, SEASONS = +(process.env.CPM_STAGIONI || 4);
const MIN = +(process.env.CPM_MIN || 4.5), MAX = +(process.env.CPM_MAX || 8);
const SALTA_A = !!process.env.CPM_SOLO_P;
const SAVE = { phase: 'career', player: { name: 'Sim Infortuni', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 1, age: 22, ovr: 72, tutorialDone: true,
  club: { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' },
  stats: { 'velocità': 72, tecnica: 71, fisico: 70, 'mentalità': 72, tiro: 73, passaggio: 70, dribbling: 72, posizionamento: 71 },
  form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 6000, expiresAtSeason: 5 } } };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser(); const errs = []; const KO = { P: [], A: [], F: [] };
const apri = async (ctx) => { const page = await ctx.newPage(); await installCdnRoutes(page); page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(({ r, save }) => { window.__CPM_GLB = false; window.__CPM_TEST368 = true; if (r) window.__CPM_NO_G914 = true;
    if (save && !sessionStorage.getItem('seme914')) { sessionStorage.setItem('seme914', '1'); localStorage.setItem('cpm-v3', JSON.stringify(save)); } }, { r: ROSSO, save: ctx._save || null });
  return page; };

/* ---- P ---- */
{
  const ctx = await browser.newContext({ serviceWorkers: 'block' }); const page = await apri(ctx);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => typeof generateTeamRoster === 'function' && typeof CLUBS !== 'undefined' && !!window.__CPM_ROSA914, null, { timeout: 90000 }); await sleep(300);
  const R = await page.evaluate(({ SEASONS }) => {
    const KO = []; const mr = Math.random; let chiamate = 0; Math.random = function () { chiamate++; return mr.apply(this, arguments); };
    let portieriFuori = 0, inf = 0, stag = 0, partite = 0, scambi = 0, gravi = 0, settTot = 0; const perStag = [];
    const gira = (club, giri) => { const out = []; let st = null;
      for (let s = 1; s <= giri; s++) {
        const lc = CLUBS.filter(c => c.lg === club.lg); const cal = generateSeasonCalendar(club, lc.length > 3 ? lc : CLUBS.slice(0, 16), s * 777 + hashStr(club.id));
        let p = { name: 'Eroe', club, season: s, week: 1, calendar: cal, statoRosa911: st, proStatus: 'pro', diary: [] }; let n = 0;
        for (let w = 1; w <= 40; w++) { p = { ...p, week: w }; const r = window.__CPM_ROSA914.passo(p); if (r) { p = { ...p, statoRosa911: r.statoRosa911 }; n += r.nuovi.length; out.push(...r.nuovi.map(x => s + '|' + x.w + '|' + x.nome + '|' + x.sett));
            r.nuovi.forEach(x => { settTot += x.sett; if (x.sett >= 6) gravi++; }); }
          if (cal.some(m => m && m.week === w)) { partite++;
            const ros = generateTeamRoster(club, s), cmp = window.__CPM_ROSA914.campo(ros, p), g = p.statoRosa911 && p.statoRosa911.g || {};
            if (cmp !== ros) scambi++;
            const ferito = q => q && g[q.name] && g[q.name].i && g[q.name].i.sett > 0;
            const gkSano = cmp.slice(11).some(q => !ferito(q) && /Portiere/.test(q.role)), dentro = cmp.slice(0, 10).filter((q, i) => ferito(q) && !(i === 0 && !gkSano)); if (ferito(cmp[0]) && !gkSano) portieriFuori++;
            if (dentro.length && cmp.slice(11).some(q => !ferito(q) && !/Portiere/.test(q.role))) KO.push(`${club.id} S${s} W${w}: infortunato nell'undici con riserve sane`);
            if (/Portiere/.test(cmp[0].role) && !/Portiere/.test(ros.find(q => q.name === cmp[0].name).role)) KO.push(`${club.id} S${s} W${w}: in porta un giocatore di movimento`);
            if (cmp.map(q => q.name).sort().join('|') !== ros.map(q => q.name).sort().join('|')) KO.push(`${club.id} S${s} W${w}: nomi diversi dalla rosa`);
            for (let i = 0; i <= 10; i++) if (cmp[i].role !== ros[i].role || cmp[i].ln !== ros[i].ln) { KO.push(`${club.id} S${s} W${w}: slot ${i} ruolo/linea cambiati`); break; }
            const nums = rosaConEroe600(cmp.slice(0, 11), club, s, 10, null).map(q => q.num); if (new Set(nums).size !== nums.length) KO.push(`${club.id} S${s} W${w}: numeri doppi ${nums}`);
            if (cmp !== ros) { const byName = Object.fromEntries(rosaConEroe600(ros.slice(), club, s, 0, null).map(q => [q.name, q.num]));
              const sbagl = rosaConEroe600(cmp.slice(0, 11), club, s, 0, null).filter(q => q.o914 != null && q.num !== byName[q.name]); if (sbagl.length) KO.push(`${club.id} S${s} W${w}: la riserva non porta il suo numero`); }
          } }
        perStag.push(n); st = p.statoRosa911; }
      return out; };
    try {
      const pro = CLUBS.filter(c => c && c.id && c.lg);
      for (const c of pro) { const o = gira(c, SEASONS); inf += o.length; stag += SEASONS; }
      const a = JSON.stringify(gira(pro[0], 2)), b = JSON.stringify(gira(pro[0], 2)); if (a !== b) KO.push('non deterministico');
    } catch (e) { KO.push('errore ' + e.message); } finally { Math.random = mr; }
    if (chiamate) KO.push(`Math.random chiamato ${chiamate} volte`);
    perStag.sort((x, y) => x - y);
    return { portieriFuori, KO: KO.slice(0, 20), nKO: KO.length, inf, stag, partite, scambi, gravi, settTot, med: perStag[perStag.length >> 1], p10: perStag[Math.floor(perStag.length * 0.1)], p90: perStag[Math.floor(perStag.length * 0.9)], max: perStag[perStag.length - 1] };
  }, { SEASONS });
  const media = R.inf / Math.max(1, R.stag);
  console.log(`  P: ${R.stag} stagioni (${R.partite} settimane di partita): ${R.inf} infortuni di compagni = ${media.toFixed(2)} a stagione (mediana ${R.med}, 10°-90° ${R.p10}-${R.p90}, max ${R.max}) · gravi ${R.gravi} · durata media ${(R.settTot / Math.max(1, R.inf)).toFixed(1)} sett. · portiere in campo infortunato per mancanza del secondo ${R.portieriFuori} · undici cambiato in ${R.scambi} partite (${(100 * R.scambi / Math.max(1, R.partite)).toFixed(1)}%)`);
  KO.P.push(...R.KO); if (R.nKO > R.KO.length) KO.P.push(`... altri ${R.nKO - R.KO.length}`);
  if (!(media >= MIN && media <= MAX)) KO.P.push(`media ${media.toFixed(2)} fuori da [${MIN}, ${MAX}]`);
  await ctx.close();
}

if (!SALTA_A) {
  /* ---- A: una stagione con gli handler veri ---- */
  {
    const ctx = await browser.newContext({ viewport: { width: 900, height: 900 }, serviceWorkers: 'block' }); ctx._save = SAVE; const page = await apri(ctx);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200);
    await page.evaluate(() => { window.__CPM_INF914 = []; window.__CPM_SIM_NAT = 1; });
    let it = 0, fine = false, strade = {};
    while (it++ < 220) { const r = await page.evaluate(() => { const C = window.__CPM_CAREER; const res = C.step(); C.dismiss(); const s = C.get(); return { res, season: s.season, week: s.week }; });
      strade[String(r.res).split(':')[0]] = (strade[String(r.res).split(':')[0]] || 0) + 1;
      if (r.res === 'seasonEnd' || r.season > 2) { fine = true; break; } await sleep(60); }
    await sleep(800);
    const S = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const st = p.statoRosa911 || {};
      return { inf: (window.__CPM_INF914 || []).filter(x => x.s === 2), diario: (p.diary || []).filter(d => d.season === 2 && /^Infortunio in squadra/.test(d.headline || '')).length,
        rientri: (p.diary || []).filter(d => d.season === 2 && /torna disponibile$/.test(d.headline || '')).length, t: st.t || null, week: p.week, season: p.season }; });
    console.log(`  A: stagione 2 con gli handler veri (${JSON.stringify(strade)}): ${S.inf.length} infortuni di compagni · diario ${S.diario} voci d'infortunio, ${S.rientri} rientri · segnalibro ${JSON.stringify(S.t)} a S${S.season} W${S.week}`);
    if (!fine) KO.A.push('la stagione non e\' finita');
    if (S.inf.length < 2) KO.A.push(`solo ${S.inf.length} infortuni di compagni in una stagione vera`);
    if (S.diario !== S.inf.length) KO.A.push(`diario ${S.diario} voci contro ${S.inf.length} infortuni`);
    if (!S.t || S.t.s !== S.season) KO.A.push('segnalibro della settimana fermo');
    await ctx.close();
  }
  /* ---- F: la partita schiera chi c'e' ---- */
  {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); ctx._save = SAVE; const page = await apri(ctx);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200);
    let pronto = false;
    for (let it = 0; it < 30; it++) { const r = await page.evaluate(() => { const C = window.__CPM_CAREER; const s0 = C.get(); const sn = C.snapshot(); if (s0.week >= 3 && sn.weekLived && (sn.calendar || []).some(m => m && m.week === sn.week && !m.played)) return 'pronto'; const res = C.step(); C.dismiss(); return res; }); if (r === 'pronto') { pronto = true; break; } await sleep(150); }
    if (!pronto) KO.F.push('nessuna settimana di partita raggiunta');
    const feriti = await page.evaluate(() => { const C = window.__CPM_CAREER, p = C.snapshot(), ros = generateTeamRoster(p.club, p.season), st = JSON.parse(JSON.stringify(p.statoRosa911));
      const f = [1, 5, 8].map(i => ros[i].name); Object.keys(st.g).forEach(n => { if (st.g[n].i) st.g[n].i = null; }); f.forEach(n => { st.g[n] = { ...st.g[n], i: { tipo: 'stiramento', sett: 4, tot: 4, s: p.season, w: p.week } }; });
      C.patch({ statoRosa911: st }); return f; });
    await sleep(600);
    const pm = await page.evaluate(() => window.__CPM_CAREER.playMatch());
    let rose = null, testo = '';
    for (let k = 0; k < 80; k++) { rose = await page.evaluate(() => window.__CPM_ROSE368 || null);
      const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
      if (ph === 'formations') { await sleep(600); testo = await page.evaluate(() => document.body.innerText); break; }
      await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null); const x = bs.find(b => /Vedi le formazioni|formazion/i.test(b.innerText)); if (x) x.click(); }).catch(() => {});
      await sleep(400); }
    const mie = rose ? (rose.casa ? rose.h : rose.a) : [];
    const dentro = feriti.filter(n => mie.includes(n));
    const cog = n => String(n).split(' ').pop();
    const T = String(testo || '').toLowerCase(); const aVista = feriti.filter(n => T.includes(cog(n).toLowerCase()));
    const visti = mie.slice(0, 10).filter(n => T.includes(cog(n).toLowerCase())).length;
    if (process.env.CPM_DUMP) console.log(T.slice(0, 1500));
    console.log(`  F: playMatch=${pm} · feriti ${feriti.join(', ')} · nell'undici di LiveMatch ${dentro.length}/3 · undici ${mie.slice(0, 11).join(', ')} · schermata formazioni ${testo ? 'letta' : 'non raggiunta'}, cognomi dei feriti visibili ${aVista.length}, cognomi dell'undici visibili ${visti}/10`);
    if (pm !== true) KO.F.push('partita non avviata: ' + pm);
    if (!mie.length) KO.F.push('rosa della partita non letta');
    if (dentro.length) KO.F.push(`infortunati in campo: ${dentro.join(', ')}`);
    if (!testo) KO.F.push('schermata delle formazioni non raggiunta'); else if (visti < 8) KO.F.push(`formazioni: solo ${visti}/10 cognomi dell'undici letti (sonda cieca)`); else if (aVista.length) KO.F.push(`formazioni mostrano gli infortunati: ${aVista.join(', ')}`);
    await ctx.close();
  }
}
await browser.close(); srv.close();
if (errs.length) console.log('  errori di pagina: ' + errs.slice(0, 4).join(' | '));
for (const [k, v] of Object.entries(KO)) if (v.length) console.log(`  ✗ ${k} ${v.length} — ` + v.slice(0, 6).join(' | '));
let ok;
if (ROSSO) { ok = KO.P.length > 0 && (SALTA_A || (KO.A.length > 0 && KO.F.length > 0)) && !errs.length; console.log(ok ? 'ROSSO ATTESO OK: senza la regola nessun compagno si fa male e l\'undici non cambia (cadono P, A e F)' : 'ROSSO NON RIUSCITO'); }
else { ok = Object.values(KO).every(v => !v.length) && !errs.length; console.log(ok ? 'infortuni-914 VERDE: infortuni dei compagni nella banda, deterministici, nel diario, e la partita schiera chi c\'e\'' : 'infortuni-914 ROSSO'); }
process.exit(ok ? 0 : 1);
