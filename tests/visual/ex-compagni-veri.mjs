#!/usr/bin/env node
/* [giro ex-compagni · collaudo PO 08/12 «Mai avuto un compagno con questo nome»]
 * GUARDIANO «L'EX COMPAGNO E' UN COMPAGNO VERO» — non-gate, carriera, sulle funzioni VERE della pagina.
 * La telefonata «Ti chiama <nome>, tuo ex compagno» (riquadro «Il mondo fuori», worldTouch vero via
 * __CPM_CAREER.worldTouch709) deve nominare uno dei tre compagni dello SPOGLIATOIO che l'eroe aveva in quel club
 * nell'ultima stagione insieme — ricostruiti con syncTeammateNames, la funzione che la carriera usa per mostrarli.
 *   A  caso del PO: FC Alanya stagioni 1-3, oggi FC Partenope stagione 6 → mai «Olcan Yuksel» (riserva mai vista),
 *      il nome sta fra i tre dello spogliatoio dell'Alanya della stagione 3.
 *   B  campione: 40 eroi (club, stagioni, nomi diversi): ogni telefonata vista nomina un compagno dello spogliatoio.
 *   C  nessun candidato: i tre dello spogliatoio sono anche compagni di oggi → la telefonata non parte.
 *   D  salvataggio vecchio: storico senza `season` → nessun errore, nome comunque dallo spogliatoio.
 *   Copertura: A e B devono aver visto la telefonata (altrimenti cieco = rosso).
 * Rosso: window.__CPM_NO_GEXC = pesca di prima dalla rosa intera (A e B devono cadere).
 * Uso: node ex-compagni-veri.mjs · CPM_PROVA_ROSSO=1 node ex-compagni-veri.mjs (gira anche il rosso e pretende che cada). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const server = await startServer(); const port = server.address().port; const browser = await launchBrowser();
const URL = `http://127.0.0.1:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;

async function braccio(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx);
  const page = await ctx.newPage(); const errori = []; page.on('pageerror', e => errori.push(String(e).slice(0, 160)));
  await page.addInitScript((r) => { if (r) window.__CPM_NO_GEXC = true; }, rosso);
  await page.goto(URL, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => typeof CLUBS !== 'undefined' && CLUBS.length > 10, { timeout: 90000 });
  const cur = await page.evaluate(() => CLUBS.find(c => c.id === 'napoli'));
  const save = { name: 'Samuel Francisco', nation: 'Spagna', avatarId: 3, proStatus: 'pro', season: 6, week: 3, age: 24, ovr: 74, jerseyNum: 9, tutorialDone: true,
    club: cur, teammates: [{ name: 'Rocco Landi', archetype: 'mentore', icon: '🧠' }], history: [],
    stats: { 'velocità': 74, tecnica: 74, fisico: 74, 'mentalità': 74, tiro: 74, passaggio: 74, dribbling: 74, posizionamento: 74 },
    form: 70, morale: 73, fatigue: 0, popularity: 40, value: 5, bankBalance: 100000, contract: { duration: 3, wage: 20000, expiresAtSeason: 8 } };
  await page.evaluate((s) => { localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, save);
  await page.reload({ waitUntil: 'load', timeout: 120000 });
  await sleep(1500); try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (_e) {}
  await page.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.worldTouch709), { timeout: 60000 });
  const R = await page.evaluate((base) => {
    const spog = (club, s) => (syncTeammateNames({ club, season: s, proStatus: 'pro', teammates: [{ name: '?' }, { name: '?' }, { name: '?' }] }) || []).map(t => t.name);
    const chiamate = (p0) => { const nomi = []; let err = null;
      for (let wk = 3; wk <= 36; wk++) { const a = window.__CPM_CAREER.worldTouch709({ ...p0, week: wk, worldSeen: null });
        if (typeof a === 'string' && /^error/.test(a)) err = a;
        if (a && a.k === 'exMate') { const m = /^Ti chiama (.+), tuo ex compagno$/.exec(a.t) || /^Ti chiama (.+)$/.exec(a.t); nomi.push(m ? m[1] : a.t); } }
      return { nomi: [...new Set(nomi)], err }; };
    const ala = CLUBS.find(c => c.id === 'ala');
    /* A — il caso del PO */
    const pA = { ...base, history: [1, 2, 3].map(s => ({ season: s, club: ala.n, clubId: ala.id, goals: 5, matches: 20 })) };
    const A = { ...chiamate(pA), spog: spog(ala, 3) };
    /* B — campione */
    const B = []; const L = CLUBS.filter(c => c.id !== base.club.id);
    for (let i = 0; i < 40; i++) { const oc = L[(i * 37) % L.length]; const s0 = 1 + (i % 4), s1 = s0 + (i % 3); const sn = s1 + 1 + (i % 5);
      const p = { ...base, name: 'Eroe ' + i, season: sn, history: Array.from({ length: s1 - s0 + 1 }, (_, k) => ({ season: s0 + k, club: oc.n, clubId: oc.id, goals: 3, matches: 18 })) };
      const c = chiamate(p); B.push({ club: oc.id, s1, nomi: c.nomi, err: c.err, spog: spog(oc, s1) }); }
    /* C — i tre dello spogliatoio di allora sono compagni anche oggi */
    const sp3 = spog(ala, 3);
    const C = chiamate({ ...pA, teammates: sp3.map(n => ({ name: n, archetype: 'mentore' })) });
    /* D — storico vecchio senza stagione */
    const pD = { ...base, history: [{ club: ala.n, clubId: ala.id, goals: 5, matches: 20 }] };
    const D = { ...chiamate(pD), spog: spog(ala, base.season) };
    return { A, B, C, D };
  }, save);
  await ctx.close();
  const ko = [];
  if (!R.A.nomi.length) ko.push('A cieco: nessuna telefonata dell\'ex compagno');
  R.A.nomi.forEach(n => { if (!R.A.spog.includes(n)) ko.push(`A: «${n}» non era nello spogliatoio dell'Alanya (${R.A.spog.join(', ')})`); });
  const bViste = R.B.filter(b => b.nomi.length); if (bViste.length < 20) ko.push(`B cieco: telefonata vista solo in ${bViste.length}/40 casi`);
  R.B.forEach(b => { if (b.err) ko.push('B errore ' + b.err); b.nomi.forEach(n => { if (!b.spog.includes(n)) ko.push(`B ${b.club} S${b.s1}: «${n}» fuori dallo spogliatoio`); }); });
  if (R.C.nomi.length) ko.push(`C: telefonata partita senza candidati (${R.C.nomi.join(', ')})`);
  if (R.D.err) ko.push('D errore ' + R.D.err); R.D.nomi.forEach(n => { if (!R.D.spog.includes(n)) ko.push(`D: «${n}» fuori dallo spogliatoio`); });
  errori.forEach(e => ko.push('pageerror ' + e));
  const bOk = bViste.filter(b => b.nomi.every(n => b.spog.includes(n))).length;
  console.log(`  [${rosso ? 'rosso' : 'verde'}] A: ${R.A.nomi.join(', ') || '—'} · B: ${bOk}/${bViste.length} telefonate col compagno dello spogliatoio (viste ${bViste.length}/40) · C: ${R.C.nomi.length ? 'partita' : 'non parte'} · D: ${R.D.nomi.join(', ') || '—'}`);
  return ko;
}

let esito = 0;
const kv = await braccio(false);
if (kv.length) { console.log('❌ VERDE fallito:\n  ' + kv.slice(0, 12).join('\n  ')); esito = 1; } else console.log('✅ verde: ogni ex compagno che chiama era nello spogliatoio');
if (process.env.CPM_PROVA_ROSSO) {
  const kr = await braccio(true);
  if (kr.some(k => /^A: |^B /.test(k))) console.log('✅ rosso: col braccio __CPM_NO_GEXC il guardiano cade (' + kr.length + ' difetti, es. ' + kr[0] + ')');
  else { console.log('❌ rosso NON cade: il guardiano non vede la pesca di prima'); esito = 1; }
}
await browser.close(); server.close(); process.exit(esito);
