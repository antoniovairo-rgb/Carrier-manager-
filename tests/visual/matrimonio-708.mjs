#!/usr/bin/env node
/* [giro 708 · PO-917] GUARDIANO: IL MATRIMONIO D'ESTATE CADE NELLA PAUSA ESTIVA, PRIMA DELLA 1a GIORNATA.
   Parole del PO (07/12): «il matrimonio d'estate avviene dopo la prima partita di campionato, e' sbagliato».
   Causa misurata: lifeView (src/18) apriva il matrimonio nelle settimane 2-3, ma il calendario parte dalla settimana 1 con la
   1a giornata → il matrimonio arrivava SEMPRE dopo la prima partita.
   Funzioni VERE (?cpmtest=1, hook __CPM_CAREER.life708 = lifeView), salvataggio sintetico 'cpm-v3' (mai un salvataggio del PO):
   professionista, stagione 3, coppia dalla stagione 2.
     A  settimana 1, 1a giornata da giocare            → «matrimonio»
     B  settimana 2, 1a giornata giocata               → niente matrimonio
     C  settimana 3, 1a e 2a giornata giocate          → niente matrimonio
     D  settimana 1 ma 1a giornata gia' giocata        → niente matrimonio (mai dopo una partita di campionato)
     E  coppia nata in QUESTA stagione, settimana 1    → niente matrimonio (resta l'arco lento: estate successiva)
     F  sulla Home (dashboard) della settimana 1 il riquadro «Vita privata» dice «Il matrimonio d'estate»
   «Non giudicato» = rosso. ROSSO: CPM_ROSSO=1 arma window.__CPM_NO_G708 (finestra di prima, settimane 2-3): A, B, F devono cadere.
   Uso: node matrimonio-708.mjs   (npm run matrimonio-708 = verde + rosso) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const ROSSO = process.env.CPM_ROSSO === '1';
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 70, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const save = { phase: 'career', player: { name: 'Collaudo Matrimonio', nation: 'Italia', avatarId: 0, proStatus: 'pro', proSeason: 3, season: 3, week: 1, age: 24, ovr: 78,
  tutorialDone: true, club: CLUB, coachTrust: 70, stats: { 'velocità': 78, tecnica: 77, fisico: 76, 'mentalità': 78, tiro: 79, passaggio: 77, dribbling: 78, posizionamento: 78 },
  form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 9000, expiresAtSeason: 6 }, matches: 0, totalMatches: 60, goals: 0, totalGoals: 20, assists: 0,
  matchHistory: [], bankBalance: 52000, popularity: 60, value: 20, history: [], hasAgent: true, life: { stage: 'coppia', name: 'Giulia', since: { s: 2, w: 10 } } } };

const ko = [];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.addInitScript(({ s, r }) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G708 = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, { s: save, r: ROSSO });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(800);

const M = await page.evaluate(() => {
  const C = window.__CPM_CAREER, p = C.snapshot();
  const cal = (p.calendar || []).filter(m => m && !m.type);
  const giocate = (n) => (p.calendar || []).map(m => (m && !m.type && m.matchday <= n) ? { ...m, played: true, result: { hs: 1, as: 0 } } : m);
  const st = (q) => { const v = C.life708({ ...p, ...q }); return v && typeof v === 'object' ? v.st : String(v); };
  return { md1: cal[0] ? cal[0].week : null, md2: cal[1] ? cal[1].week : null, nCal: cal.length,
    A: st({ week: 1, calendar: giocate(0) }), B: st({ week: 2, calendar: giocate(1) }), C: st({ week: 3, calendar: giocate(2) }),
    D: st({ week: 1, calendar: giocate(1) }), E: st({ week: 1, calendar: giocate(0), life: { stage: 'coppia', name: 'Giulia', since: { s: 3, w: 1 } } }) };
});
console.log('misure', JSON.stringify(M));
if (!M.nCal || M.md1 !== 1) ko.push(`calendario non leggibile o 1a giornata non in settimana 1 (md1=${M.md1}) — non giudicato`);
if (M.A !== 'matrimonio') ko.push(`A: settimana 1, prima della 1a giornata → «${M.A}» (atteso matrimonio)`);
if (M.B === 'matrimonio') ko.push('B: settimana 2, dopo la 1a giornata → matrimonio (il difetto del PO)');
if (M.C === 'matrimonio') ko.push('C: settimana 3, dopo due giornate → matrimonio');
if (M.D === 'matrimonio') ko.push('D: settimana 1 con la 1a giornata giocata → matrimonio');
if (M.E === 'matrimonio') ko.push('E: coppia nata in questa stagione → matrimonio subito (arco lento rotto)');
if (/^error/.test(M.A + M.B)) ko.push('hook life708 in errore — non giudicato');

/* F · Home della settimana 1 */
await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(1200);
const F = await page.evaluate(async () => {
  const txt = () => (document.body.innerText || '');
  if (!/matrimonio d.estate/i.test(txt())) { const h = [...document.querySelectorAll('button,summary,[role=button],div')].filter(d => /Vita privata/.test(d.textContent || '') && (d.textContent || '').length < 60).pop(); if (h) h.click(); await new Promise(r => setTimeout(r, 700)); }
  return { vita: /Vita privata/.test(txt()), matr: /matrimonio d.estate/i.test(txt()), week: window.__CPM_CAREER.snapshot().week };
});
console.log('F', JSON.stringify(F));
if (F.week !== 1) ko.push(`F: la Home non e' alla settimana 1 (${F.week}) — non giudicato`);
else if (!F.matr) ko.push('F: la Home della settimana 1 non mostra «Il matrimonio d\'estate»');
if (errs.length) ko.push('errori di pagina: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close();
const tag = ROSSO ? 'ROSSO (__CPM_NO_G708)' : 'VERDE';
console.log(`${tag}: ${ko.length ? ko.length + ' cadute\n - ' + ko.join('\n - ') : 'nessuna caduta'}`);
if (ROSSO) { const giusto = ko.some(k => /^A:/.test(k)) && ko.some(k => /^B:/.test(k)) && ko.some(k => /^F:/.test(k));
  console.log(giusto ? '✅ matrimonio-708: il rosso si vede (A, B, F cadono)' : '❌ matrimonio-708: il rosso NON si vede'); process.exit(giusto ? 0 : 1); }
console.log(ko.length ? '❌ matrimonio-708 ROSSO' : '✅ matrimonio-708 verde'); process.exit(ko.length ? 1 : 0);
