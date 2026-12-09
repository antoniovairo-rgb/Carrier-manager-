#!/usr/bin/env node
/* [giro 870 · PO-1003] GUARDIANO cessione-870 — LA NOTTE DEL MERCATO, pezzo 2: se rifiuti tutto il club puo' venderti.
   Gioco vero (?cpmtest=1), salvataggio sintetico in sett. 23, tocchi veri sui tasti (data-cpm). Il nome del giocatore si sceglie
   dalla pagina con la stessa regola seedata del gioco (hashStr(nome|stagione|settimana|870)%100 < 50 = il club vende).
   A · nome «vende»: notte fino a mezzanotte senza ascoltare niente → «Il mercato e' chiuso» → schermata della cessione: club che non
       aveva chiamato, trasferimento definitivo, cifra fra 1,5 e 1,81 volte il valore. «Fai muro» → club invariato, fiducia +4,
       morale -4, rapporto col presidente -15 (player.pres870), procuratore «restare» (dich769), riga nel registro, schermata chiusa.
   B · stesso nome: «Accetta la cessione» → club nuovo = club della cessione, rapporto col vecchio presidente +8, riga nel registro.
   C · stesso nome, «Ascolta l'offerta» su una chiamata → nessuna cessione (la notte non e' stata rifiutata).
   D · nome «non vende»: notte rifiutata → nessuna cessione.
   ROSSO window.__CPM_NO_G870: col nome «vende» la cessione non deve comparire, altrimenti il braccio rosso e' CIECO e il guardiano esce 1.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node cessione-870.mjs   (CPM_BRACCI=verde|rosso · CPM_FOTO870=1 foto a 412 px) */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const BRACCI = (process.env.CPM_BRACCI || 'verde,rosso').split(',');
const FOTO = process.env.CPM_FOTO870 ? path.join(ROOT, 'docs', 'sviluppo', 'giro870') : null; if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const CLUB = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' };
const AP = { campDone: true, presidentModalSeason: 3, jerseyNumSeason: 3, drawSeen: 3, mercatoSeen: 3, presentSeason: 3 };
function salva(name, over = {}) {
  const s = 78;
  return { name, nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: 23, weekLived: true, age: 24, ovr: s, tutorialDone: true, position: 'ATT',
    club: CLUB, stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s }, value: 12,
    form: 70, morale: 72, fatigue: 10, coachTrust: 70, popularity: 40, contract: { duration: 3, wage: 9000, expiresAtSeason: 5 }, matchHistory: [], bankBalance: 80000, u18Seasons: 1,
    hasAgent: true, agent: { id: 'ag1', name: 'Marco Gestini', style: 'boutique', rapport: 60, since: { s: 1, w: 1 }, lastCheckin: { s: 3, w: 22 } }, agentTask: null, agentStyleSeen: 3, renewWarn94: 3,
    history: [], worldMemory: [], rival: null, totalMatches: 61, totalGoals: 31, log: [], ...AP, ...over };
}
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
async function apriPagina(player, flag) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, f]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; window.__CPM_TEST867 = 1; if (f) window[f] = 1;
    if (pl && !sessionStorage.getItem('g870')) { localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); sessionStorage.setItem('g870', '1'); } }, [player, flag]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(1200);
  if (!player) return { page, errors };
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 });
  await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} });
  await sleep(1500);
  return { page, errors };
}
const c = (page, k) => page.locator(`[data-cpm="${k}"]`);
const conta = (page, k) => c(page, k).count();
const snap = (page) => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot();
  return { club: p.club && p.club.n, ct: p.coachTrust, mor: p.morale, pres: p.pres870 || null, dich: p.dich769 || null, log: (p.log || []).slice(0, 6), notte: p.notte867 || null,
    n: window.__CPM_NOTTE867 || null, cs: window.__CPM_CESS870 || null }; });
/* nomi dalla regola seedata del gioco (hashStr della pagina): uno che «vende», uno che no; entrambi con almeno una chiamata nella notte */
let NOMI;
{ const { page } = await apriPagina(null, null);
  NOMI = await page.evaluate(() => { const r = (n) => hashStr(`${n}|3|23|870`) % 100; let si = null, no = null;
    for (let i = 0; i < 400 && (!si || !no); i++) { const n = 'Guardiano Notte ' + i; if (r(n) < 50) si = si || n; else no = no || n; } return { si, no }; });
  await page.close(); }
console.log(`nomi: vende «${NOMI.si}» · non vende «${NOMI.no}»`);
async function notteRifiutata(page) {
  await c(page, 'notte867-apri').click(); await sleep(500);
  for (let i = 0; i < 6; i++) { await c(page, 'notte867-avanti').click(); await sleep(300); }
  await c(page, 'notte867-chiudi').click(); await sleep(1300);
}
const ris = {};
try {
  for (const braccio of BRACCI) {
    const flag = braccio === 'rosso' ? '__CPM_NO_G870' : null; const R = ris[braccio] = {};
    { /* A · muro */
      const { page, errors } = await apriPagina(salva(NOMI.si), flag);
      await notteRifiutata(page);
      R.modA = await conta(page, 'cessione870'); const s0 = await snap(page); R.csA = s0.cs; R.chA = (s0.n && s0.n.chiamate) || [];
      if (FOTO && R.modA) await page.screenshot({ path: path.join(FOTO, `${braccio}-A-cessione.png`) });
      console.log(`A ${braccio}: chiamate ${R.chA.map(x => x.h + ':00 ' + x.club + ' ' + x.stato).join(' | ')} · cessione a schermo ${R.modA} ${R.csA ? JSON.stringify(R.csA) : ''}`);
      if (braccio === 'rosso') { R.errA = errors.slice(0, 2); await page.close(); continue; }
      if (R.modA) { await c(page, 'cessione870-muro').click(); await sleep(1000); }
      R.A = await snap(page); R.modAdopo = await conta(page, 'cessione870'); R.errA = errors.slice(0, 2);
      if (FOTO) await page.screenshot({ path: path.join(FOTO, `${braccio}-A-dopo-muro.png`) });
      console.log(`A ${braccio} muro: club ${R.A.club} · fiducia ${R.A.ct} · morale ${R.A.mor} · pres870 ${JSON.stringify(R.A.pres)} · dich769 ${R.A.dich && R.A.dich.v} · errori ${errors.length}`);
      await page.close();
    }
    if (braccio === 'rosso') continue;
    { /* B · accetta */
      const { page, errors } = await apriPagina(salva(NOMI.si), flag);
      await notteRifiutata(page);
      const s0 = await snap(page); R.csB = s0.cs; R.modB = await conta(page, 'cessione870');
      if (R.modB) { await c(page, 'cessione870-accetta').click(); await sleep(2000); }
      R.B = await snap(page); R.modBdopo = await conta(page, 'cessione870'); R.errB = errors.slice(0, 2);
      if (FOTO) { try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {} await sleep(400); await page.screenshot({ path: path.join(FOTO, `${braccio}-B-dopo-accetta.png`) }); }
      console.log(`B ${braccio}: cessione ${R.csB && R.csB.club} · club dopo ${R.B.club} · pres870 ${JSON.stringify(R.B.pres)} · errori ${errors.length}`);
      await page.close();
    }
    { /* C · ascoltata */
      const { page, errors } = await apriPagina(salva(NOMI.si), flag);
      await c(page, 'notte867-apri').click(); await sleep(500);
      for (let i = 0; i < 6 && !(await conta(page, 'notte867-ascolta')); i++) { await c(page, 'notte867-avanti').click(); await sleep(300); }
      R.Cascolta = await conta(page, 'notte867-ascolta');
      if (R.Cascolta) { await c(page, 'notte867-ascolta').first().click(); await sleep(1500); }
      R.C = await conta(page, 'cessione870'); R.Coff = await conta(page, 'offerta23'); R.errC = errors.slice(0, 2);
      console.log(`C ${braccio}: ascoltata ${R.Cascolta > 0} · cessione ${R.C} · modale offerta ${R.Coff}`);
      await page.close();
    }
    { /* D · nome che non vende */
      const { page, errors } = await apriPagina(salva(NOMI.no), flag);
      await notteRifiutata(page); const s = await snap(page);
      R.D = await conta(page, 'cessione870'); R.Dch = ((s.n && s.n.chiamate) || []).length; R.Dnotte = s.notte; R.errD = errors.slice(0, 2);
      console.log(`D ${braccio}: chiamate ${R.Dch} · cessione ${R.D} · notte ${R.Dnotte}`);
      await page.close();
    }
  }
} finally { await browser.close(); srv.close(); }

const V = ris.verde, Rr = ris.rosso;
if (V) {
  const cs = V.csA || {}; const k = cs.fee / cs.val;
  ok(V.chA.length >= 1 && V.chA.every(x => x.stato !== 'aperta' || true), `verde A: la notte ha avuto chiamate (${V.chA.length})`);
  ok(V.modA === 1, `verde A: notte rifiutata → schermata della cessione (${V.modA})`);
  ok(cs.tipo === 'trasferimento definitivo' && k >= 1.5 && k <= 1.81 && !V.chA.some(x => x.club === cs.club), `verde A: cessione al ${cs.club}, definitiva, ${cs.fee} mln = ${k && k.toFixed(2)}× il valore, club che non aveva chiamato`);
  ok(V.A && V.A.club === 'FC Merseyside' && V.A.ct === 74 && V.A.mor === 68, `verde A muro: resti (${V.A && V.A.club}), fiducia 70→${V.A && V.A.ct}, morale 72→${V.A && V.A.mor}`);
  ok(V.A && V.A.pres && V.A.pres.cid === 'liv' && V.A.pres.v === -15 && V.A.dich && V.A.dich.v === 'restare' && V.A.log.some(l => /muro/i.test(l)) && V.modAdopo === 0, `verde A muro: presidente -15 (${V.A && JSON.stringify(V.A.pres)}), procuratore «restare», riga nel registro, schermata chiusa`);
  ok(V.modB === 1 && V.B && V.csB && V.B.club === V.csB.club && V.B.pres && V.B.pres.cid === 'liv' && V.B.pres.v === 8 && V.B.log.some(l => /Cessione accettata/.test(l)) && V.modBdopo === 0, `verde B accetta: club ${V.B && V.B.club} = ${V.csB && V.csB.club}, vecchio presidente +8`);
  ok(V.Cascolta > 0 && V.C === 0 && V.Coff === 1, `verde C: offerta ascoltata → nessuna cessione (${V.C}), modale offerta (${V.Coff})`);
  ok(V.Dch >= 1 && V.D === 0 && V.Dnotte === '3-23', `verde D: notte rifiutata col nome che non vende → nessuna cessione (${V.D}, chiamate ${V.Dch})`);
  const e = [V.errA, V.errB, V.errC, V.errD].flat().filter(Boolean);
  ok(!e.length, `verde: nessun errore di pagina ${e[0] || ''}`);
}
if (Rr) ok(Rr.chA && Rr.chA.length >= 1 && Rr.modA === 0, `rosso bocciato: senza la cessione la notte rifiutata finisce e basta (${Rr.modA}, chiamate ${(Rr.chA || []).length})`);
if (fails.length) { console.log(`\n❌ cessione-870: ${fails.length} controlli falliti · ${fails.slice(0, 2).join(' · ')}`); process.exit(1); }
console.log('\n✅ cessione-870 verde'); process.exit(0);
