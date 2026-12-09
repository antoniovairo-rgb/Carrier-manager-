#!/usr/bin/env node
/* [giro 911 · PO-598 pezzo 1 di 2 — infortuni dei compagni] GUARDIANO DELLO STATO FISICO DELLA ROSA. Non-gate, carriera/salvataggio.
   S  statico nel browser, su TUTTI i club (CLUBS + ALL_U18_CLUBS) per le stagioni 1..CPM_STAGIONI:
      ogni stato ha 22 voci, i nomi sono quelli della rosa senza lo slot 10 (l'eroe), c in [84,100], r in [0,70;1,30], i null;
      due chiamate danno lo stesso stato e nessuna chiama Math.random (determinismo).
   C  continuita' stagione s -> s+1 sullo stato precedente (con una voce «ferita» a mano: c 41, i {tipo,sett}): chi resta tiene la sua
      voce identica, chi arriva ha la voce del seme, chi parte esce; club diverso = si riparte dalla rosa nuova.
   M  migrazione VERA (window.__CPM_MIGRATE): un salvataggio senza il campo lo riceve; una voce rotta si ripara; la seconda passata
      non tocca il campo (idempotente); la regola aggiunge UNA chiave sola (confronto delle chiavi col rosso: altre migrazioni
      gia' esistenti pescano a caso allenatore/rivale/giornalisti, quindi i valori non sono confrontabili).
   A  carriera VERA: salvataggio senza il campo caricato -> dopo l'autosalvataggio il campo c'e' sul disco; cambio di club (patch,
      come un trasferimento) -> lo stato segue il club nuovo; nessun errore di pagina.
   ROSSO (CPM_PROVA_ROSSO=1): window.__CPM_NO_G911 -> nessun campo scritto: devono cadere M e A. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO, SEASONS = +(process.env.CPM_STAGIONI || 10);
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const BASE = { name: 'Sim Rosa', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: 5, age: 21, ovr: 70, tutorialDone: true, campDone: true, weekLived: true,
  club: CLUB, stats: { 'velocità': 70, tecnica: 70, fisico: 70, 'mentalità': 70, tiro: 70, passaggio: 70, dribbling: 70, posizionamento: 70 },
  form: 70, morale: 72, fatigue: 10, popularity: 20, coachTrust: 60, contract: { duration: 3, wage: 3808, expiresAtSeason: 6 }, bankBalance: 20000, saveVersion: 9 };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser(); const errs = []; const KO = { S: [], C: [], M: [], A: [] };

/* ---- S · C · M: una pagina, funzioni vere ---- */
{
  const ctx = await browser.newContext({ serviceWorkers: 'block' }); const page = await ctx.newPage(); await installCdnRoutes(page);
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(r => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G911 = true; }, ROSSO);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => typeof generateTeamRoster === 'function' && typeof CLUBS !== 'undefined' && !!window.__CPM_MIGRATE, null, { timeout: 90000 }); await sleep(300);
  const R = await page.evaluate(({ SEASONS, BASE }) => {
    const KO = { S: [], C: [], M: [] }; let stati = 0;
    const clubs = [...CLUBS, ...(typeof ALL_U18_CLUBS !== 'undefined' ? ALL_U18_CLUBS : [])];
    const mr = Math.random; let chiamate = 0; Math.random = function () { chiamate++; return mr.apply(this, arguments); };
    try {
      for (const c of clubs) for (let s = 1; s <= SEASONS; s++) {
        const st = statoRosa911(c, s, null), ros = generateTeamRoster(c, s); stati++;
        const att = ros.filter((q, k) => k !== 10).map(q => q.name).sort().join('|'), nomi = Object.keys(st.g).sort().join('|');
        if (Object.keys(st.g).length !== 22 || att !== nomi) KO.S.push(`${c.id} S${s}: voci ${Object.keys(st.g).length}, nomi diversi dalla rosa`);
        for (const [n, v] of Object.entries(st.g)) if (!(v.c >= 84 && v.c <= 100 && v.r >= 0.7 && v.r <= 1.3 && v.i === null)) { KO.S.push(`${c.id} S${s} ${n}: ${JSON.stringify(v)}`); break; }
        if (JSON.stringify(st) !== JSON.stringify(statoRosa911(c, s, null))) KO.S.push(`${c.id} S${s}: non deterministico`);
        if (s < SEASONS) {/* C: la voce ferita di chi resta passa l'estate */
          const prev = JSON.parse(JSON.stringify(st)); const n0 = Object.keys(prev.g)[0]; prev.g[n0] = { c: 41, r: prev.g[n0].r, i: { tipo: 'prova', sett: 3 } };
          const nx = statoRosa911(c, s + 1, prev), ros2 = generateTeamRoster(c, s + 1).filter((q, k) => k !== 10).map(q => q.name);
          for (const n of ros2) { const atteso = prev.g[n] || voceFisica911(String(c.id), n); if (JSON.stringify(nx.g[n]) !== JSON.stringify(atteso)) { KO.C.push(`${c.id} S${s}->${s + 1} ${n}`); break; } }
          if (Object.keys(nx.g).some(n => !ros2.includes(n))) KO.C.push(`${c.id} S${s}->${s + 1}: resta chi e' partito`);
          if (nx.s !== s + 1) KO.C.push(`${c.id}: stagione non aggiornata`);
        }
      }
      /* C: club diverso -> nessuna voce ereditata */
      const a = clubs[0], b = clubs[1], pa = statoRosa911(a, 2, null); const pb = statoRosa911(b, 2, { ...pa, g: Object.fromEntries(Object.entries(pa.g).map(([n, v]) => [n, { ...v, c: 7 }])) });
      if (Object.values(pb.g).some(v => v.c === 7) || pb.club !== String(b.id)) KO.C.push('cambio di club: voci del club vecchio ereditate');
    } finally { Math.random = mr; }
    if (chiamate) KO.S.push(`Math.random chiamato ${chiamate} volte`);
    /* M: migrazione vera */
    const club = CLUBS.find(c => c.id === BASE.club.id) || BASE.club; const p0 = { ...BASE, club };
    const m1 = window.__CPM_MIGRATE(p0), f1 = m1.player.statoRosa911;
    if (!f1 || Object.keys(f1.g || {}).length !== 22 || f1.club !== String(club.id) || f1.s !== p0.season) KO.M.push(`salvataggio senza campo: ${f1 ? 'campo malformato' : 'campo assente'}`);
    if (f1) {
      const m2 = window.__CPM_MIGRATE(m1.player); if (JSON.stringify(m2.player.statoRosa911) !== JSON.stringify(f1)) KO.M.push('seconda passata: il campo cambia');
      const rotto = JSON.parse(JSON.stringify(f1)); const n0 = Object.keys(rotto.g)[0], n1 = Object.keys(rotto.g)[1]; rotto.g[n0] = { c: 'x' }; rotto.g[n1] = { c: 55, r: 1.1, i: { tipo: 'prova', sett: 2 } };
      const m3 = window.__CPM_MIGRATE({ ...m1.player, statoRosa911: rotto }).player.statoRosa911;
      if (!m3 || JSON.stringify(m3.g[n0]) !== JSON.stringify(f1.g[n0])) KO.M.push('voce rotta non riparata');
      if (!m3 || JSON.stringify(m3.g[n1]) !== JSON.stringify(rotto.g[n1])) KO.M.push('voce sana con infortunio non conservata');
    }
    /* nessun altro campo cambia per colpa sua: stessa migrazione col rosso, campo a parte */
    window.__CPM_NO_G911 = true; let mR; try { mR = window.__CPM_MIGRATE(p0); } finally { window.__CPM_NO_G911 = false; }
    /* (altre migrazioni pescano a caso coach/rivale/giornalisti: si confrontano le CHIAVI, non i valori) */
    const kV = Object.keys(window.__CPM_MIGRATE(p0).player).sort(), kR = Object.keys(mR.player).sort();
    const extra = kV.filter(k => !kR.includes(k)), manca = kR.filter(k => !kV.includes(k));
    if (manca.length || extra.join() !== (window.__CPM_NO_G911 ? '' : 'statoRosa911')) KO.M.push(`chiavi in piu' ${extra} · in meno ${manca}`);
    return { KO, stati, voci: f1 ? Object.values(f1.g).slice(0, 3) : null, byte: f1 ? JSON.stringify(f1).length : 0 };
  }, { SEASONS, BASE });
  if (ROSSO) { /* col rosso il ramo M qui sopra gira comunque la migrazione: si rifa' col rosso armato davvero */
    const r2 = await page.evaluate(({ BASE }) => { window.__CPM_NO_G911 = true; const m = window.__CPM_MIGRATE({ ...BASE }); return !!m.player.statoRosa911; }, { BASE });
    if (!r2) R.KO.M.push('rosso armato: la migrazione non scrive il campo (atteso)');
  }
  Object.keys(R.KO).forEach(k => KO[k].push(...R.KO[k]));
  console.log(`  S/C: stati controllati ${R.stati} · prime voci ${JSON.stringify(R.voci)} · campo nel salvataggio ${R.byte} byte`);
  await ctx.close();
}

/* ---- A: carriera vera, salvataggio senza campo -> disco; cambio club ---- */
{
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); const page = await ctx.newPage(); await installCdnRoutes(page);
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G911 = true;
    if (!sessionStorage.getItem('seme911')) { sessionStorage.setItem('seme911', '1'); localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', saveVersion: 9, player: s })); } }, { s: BASE, rosso: ROSSO });
  for (let t = 0; t < 3; t++) { try { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }).catch(() => KO.A.push('carriera non montata'));
  const disco = () => page.evaluate(() => { try { return JSON.parse(localStorage.getItem('cpm-v3')).player.statoRosa911 || null; } catch (e) { return null; } });
  let d1 = null; for (let i = 0; i < 20 && !d1; i++) { await sleep(500); d1 = await disco(); }
  if (!d1 || d1.club !== CLUB.id || Object.keys(d1.g || {}).length !== 22) KO.A.push(`caricamento: campo sul disco ${d1 ? 'malformato' : 'assente'}`);
  const nuovo = await page.evaluate(() => { const c = CLUBS.find(x => x.id !== 'b04' && x.lg === 'Deutsche Liga') || CLUBS.find(x => x.id !== 'b04'); window.__CPM_CAREER.patch({ club: c }); return c.id; });
  let d2 = null; for (let i = 0; i < 20; i++) { await sleep(500); d2 = await disco(); if (d2 && d2.club === nuovo) break; }
  const atteso = await page.evaluate(id => { const c = CLUBS.find(x => x.id === id); return Object.keys(statoRosa911(c, 3, null).g).sort().join('|'); }, nuovo);
  if (!d2 || d2.club !== nuovo || Object.keys(d2.g).sort().join('|') !== atteso) KO.A.push(`trasferimento a ${nuovo}: stato ${d2 ? 'del club ' + d2.club : 'assente'}`);
  console.log(`  A: dopo il caricamento ${d1 ? Object.keys(d1.g).length + ' voci (' + d1.club + ')' : 'nessun campo'} · dopo il trasferimento ${d2 ? d2.club : 'nessun campo'}`);
  await ctx.close();
}
await browser.close(); srv.close();
if (errs.length) console.log('  errori di pagina: ' + errs.slice(0, 4).join(' | '));
for (const [k, v] of Object.entries(KO)) if (v.length) console.log(`  ✗ ${k} ${v.length} — ` + v.slice(0, 5).join(' | '));
let ok;
if (ROSSO) { ok = KO.M.length > 0 && KO.A.length > 0 && !errs.length; console.log(ok ? 'ROSSO ATTESO OK: senza la regola il salvataggio non ha lo stato fisico (cadono M e A)' : 'ROSSO NON RIUSCITO'); }
else { ok = Object.values(KO).every(v => !v.length) && !errs.length; console.log(ok ? 'stato-rosa-911 VERDE: 22 voci per rosa, deterministiche, seguono stagione e club, migrazione additiva e idempotente' : 'stato-rosa-911 ROSSO'); }
process.exit(ok ? 0 : 1);
