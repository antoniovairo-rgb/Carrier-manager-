#!/usr/bin/env node
/* [giro 659 · PO-814/815/816/817] GUARDIANO: QUATTRO INCONGRUENZE DELLA CARRIERA (caccia ai bug del giro 634).
   Handler e funzioni VERI (?cpmtest=1), salvataggio sintetico 'cpm-v3' (mai un salvataggio del PO): Deutsche Liga (zona Europa = 7),
   club prestigio 70 → obiettivo «primi 6», 10ª giornata, 7° posto; patrimonio €52.000; compagno d'attacco col legame 40
   (Conoscente); popolarita' 99 (Idolo) senza storia col club; Coppa europea ai Quarti con gli Ottavi vinti.
   Misure:
     A (814) la riga della classifica (rigaObiettivo298 VERA + riquadro «La stagione» del Club) dice la distanza dall'obiettivo
             (6° posto), non dalla zona Europa calcolata sul 7°;
     B (815) «un quarto del patrimonio» su €52.000 investe almeno il 24% (quarto659 VERO + testo dell'Ufficio);
     C (816) l'episodio dello spogliatoio con un Conoscente non dice «a memoria»; la curva non chiama «Uno di passaggio» un Idolo;
     D (817) il Calendario dice «Quarti di Finale», mai «Fase Eliminatoria»; la scheda Coppe non mette ✅ sul turno in corso.
   «Non giudicato» = rosso. ROSSO: CPM_ROSSO=1 arma window.__CPM_NO_G659: il guardiano DEVE uscire 1 (ogni misura deve cadere).
   Foto: out/incongruenze-659-{verde,rosso}-{club,ufficio,calendario,coppe}.png (solo i riquadri, niente nome del giocatore).
   Uso: node incongruenze-659.mjs   (npm run incongruenze-659 = verde + rosso) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const ROSSO = process.env.CPM_ROSSO === '1';
const TAG = ROSSO ? 'rosso' : 'verde';
fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 70, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const W = 24;
const save = { phase: 'career', player: { name: 'Collaudo Incongruenze', nation: 'Italia', avatarId: 0, proStatus: 'pro', proSeason: 2, season: 2, week: W, age: 22, ovr: 78,
  tutorialDone: true, club: CLUB, coachTrust: 70, stats: { 'velocità': 78, tecnica: 77, fisico: 76, 'mentalità': 78, tiro: 79, passaggio: 77, dribbling: 78, posizionamento: 78 },
  form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 9000, expiresAtSeason: 5 }, matches: 10, totalMatches: 40, goals: 4, totalGoals: 20, assists: 2,
  matchHistory: [], bankBalance: 52000, sessionsThisWeek: 3, yellAccum: 0, seasonCards: { y: 0, r: 0 }, popularity: 99, value: 20, history: [], hasAgent: true } };

const ko = [], misure = {};
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.addInitScript(({ s, r }) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G659 = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, { s: save, r: ROSSO });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(600);
for (let i = 0; i < 12; i++) { const n = await page.evaluate(() => (window.__CPM_CAREER.openingPending() || []).length); if (!n) break; await page.evaluate(() => window.__CPM_CAREER.resolveOpening()); await sleep(300); }

/* il mondo del caso: classifica di 18 a 10 giornate (noi 7°, 6° a +3), calendario con i Quarti europei, Coppa ai Quarti, compagni */
await page.evaluate(({ W }) => {
  const C = window.__CPM_CAREER, p = C.snapshot();
  const lega = CLUBS.filter(c => c.lg === 'Deutsche Liga' && !c.isU18).slice(0, 18);
  if (!lega.some(c => c.id === p.club.id)) lega[17] = p.club;
  const altri = lega.filter(c => c.id !== p.club.id);
  const pts = [30, 28, 26, 24, 22, 20, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6];
  const st = altri.map((c, i) => ({ id: c.id, n: c.n, name: c.n, played: 10, pts: pts[i], gd: 0, gf: 10, ga: 10, w: 0, d: 0, l: 0 }));
  st.splice(6, 0, { id: p.club.id, n: p.club.n, name: p.club.n, played: 10, pts: 17, gd: 0, gf: 10, ga: 10, w: 0, d: 0, l: 0 });
  const cal = [{ matchday: 11, week: W + 1, opponentId: altri[3].id, opponentName: altri[3].n, isHome: true, played: false, result: null },
    { matchday: 997, week: W + 1, opponentId: 'x1', opponentName: 'Real Castellano', isHome: false, played: false, result: null, type: 'euro', competition: 'UCL', euroPhase: 'quarti', cupRoundName: 'Quarti di Finale' }];
  const euro = { active: true, competition: 'UCL', phase: 'quarti', season: p.season, groupOpponents: [], pts: 0, groupResults: [], qualified: true, champion: false, eliminated: false,
    koResults: [{ phase: 'r16', opp: 'Olympique Riviera', homeScore: 2, awayScore: 1, won: true }], koRound: 1 };
  const mh = [1, 2, 3].map(k => ({ season: p.season, week: W - k, opponent: 'X', won: true, goals: 1, assists: 0, homeScore: 2, awayScore: 0 }));
  C.patch({ standings: st, calendar: cal, euro, matchHistory: mh, popularity: 99, history: [], fanLegend: [], isCaptain: false, bankBalance: 52000, invest24: null, bondEv: null,
    seasonObjectives: [{ type: 'standing', target: 6, label: 'Finisci nei primi 6', bonus: { popularity: 5, value: 0.1 } }] });
}, { W }); await sleep(900);

async function foto(sel, nome) {
  const el = await page.$(sel); if (!el) return null;
  try { await el.scrollIntoViewIfNeeded(); await sleep(300); await el.screenshot({ path: new URL(`./out/incongruenze-659-${TAG}-${nome}.png`, import.meta.url).pathname }); } catch (e) { console.log('foto', nome, e.message); }
  return (await el.textContent() || '').replace(/\s+/g, ' ').trim();
}

/* A · 814 */
const A = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot();
  const st = [...p.standings].sort((a, b) => b.pts - a.pts); return window.__CPM_RIGA298 ? window.__CPM_RIGA298(p, st) : null; });
await page.evaluate(() => window.__CPM_CAREER.goTab('club')); await sleep(1200);
const Aui = await foto('[data-cpm="stagione337"]', 'club');
misure.A = { riga: A, club: Aui }; console.log('A', JSON.stringify(misure.A));
if (!A) ko.push('A: rigaObiettivo298 non leggibile — non giudicato');
else if (!/dall'obiettivo/.test(A.testo) || !/−3\b/.test(A.testo)) ko.push(`A: con obiettivo «primi 6» e 7° posto la riga dice «${A.testo}» (attesa «−3 dall'obiettivo», distanza dal 6°)`);
if (Aui == null) ko.push('A: riquadro «La stagione» del Club non trovato — non giudicato');
else if (/zona Europa/.test(Aui)) ko.push(`A: il Club accanto a «primi 6» misura la zona Europa («${Aui.slice(0, 160)}»)`);

/* B · 815 */
const B = await page.evaluate(() => window.__CPM_QUARTO659 ? window.__CPM_QUARTO659(52000) : null);
await page.evaluate(() => window.__CPM_CAREER.goTab('ufficio')); await sleep(1200);
await page.evaluate(() => { const e = document.querySelector('[data-cpm="invest24"]'); if (!e) { const t = [...document.querySelectorAll('button,[role=button],summary,div')].find(d => /Patrimonio/i.test(d.textContent || '') && (d.textContent || '').length < 60); if (t) t.click(); } }); await sleep(800);
const Bui = await foto('[data-cpm="invest24"]', 'ufficio');
misure.B = { quarto52000: B, ufficio: Bui }; console.log('B', JSON.stringify(misure.B));
if (B == null) ko.push('B: quarto659 non leggibile — non giudicato');
else if (B / 52000 < 0.24 || B > 13000) ko.push(`B: un quarto di €52.000 investe €${B} = ${Math.round(B / 520)}% (atteso ≥24%)`);
if (Bui == null) ko.push('B: riquadro dell\'investimento non trovato — non giudicato');
else if (!/13[.,]000|13 mila|€13/.test(Bui)) ko.push(`B: l'Ufficio non dice €13 mila («${Bui.slice(0, 120)}»)`);

/* C · 816 */
const C = await page.evaluate(() => { const K = window.__CPM_CAREER, p = K.snapshot();
  const tms = (p.teammates || []).map(t => ({ ...t, bond: 40 }));
  const q = { ...p, teammates: tms, bondEv: null };
  const be = K.bond659(q); const cv = K.curva659(q);
  return { be: be && typeof be === 'object' ? { k: be.k, t: be.t, d: be.d, bond: be.tm && be.tm.bond } : be, cv: cv && typeof cv === 'object' ? { l: cv.st.l, score: cv.score } : cv, n: tms.length }; });
misure.C = C; console.log('C', JSON.stringify(C));
if (!C.n) ko.push('C: nessun compagno in rosa — non giudicato');
else if (!C.be || C.be.k !== 'asse') ko.push(`C: l'episodio dell'asse non e' stato provocato (${JSON.stringify(C.be)}) — non giudicato`);
else if (/a memoria/.test(C.be.d || '')) ko.push(`C: con un Conoscente (legame 40) la Home dice «${C.be.d}»`);
if (!C.cv || typeof C.cv !== 'object') ko.push(`C: curva non leggibile (${C.cv}) — non giudicato`);
else if (/Uno di passaggio/.test(C.cv.l)) ko.push(`C: con popolarita' 99 (Idolo) la curva dice «${C.cv.l}» (punteggio ${C.cv.score})`);

/* D · 817 */
await page.evaluate(() => window.__CPM_CAREER.goTab('calendar')); await sleep(1200);
const Dcal = await page.evaluate(() => [...document.querySelectorAll('[data-cpm="riga-cal-v2"]')].map(r => (r.textContent || '').replace(/\s+/g, ' ').trim()).find(t => /Castellano/.test(t)) || null);
await foto('[data-cpm="riga-cal-v2"]:nth-of-type(2)', 'calendario').catch(() => {});
{ const el = await page.evaluateHandle(() => { const r = [...document.querySelectorAll('[data-cpm="riga-cal-v2"]')].find(x => /Castellano/.test(x.textContent || '')); return r ? r.parentElement : null; });
  const e = el.asElement(); if (e) { try { await e.screenshot({ path: new URL(`./out/incongruenze-659-${TAG}-calendario.png`, import.meta.url).pathname }); } catch (x) {} } }
await page.evaluate(() => window.__CPM_CAREER.goTab('coppe')); await sleep(1200);
const Dcop = await page.evaluate(() => { const b = [...document.querySelectorAll('span')].find(s => /Ottavi|Quarti|QUARTI/.test(s.textContent || '') && /✅|⏳/.test(s.textContent || '') && !s.querySelector('span'));
  return b ? (b.textContent || '').trim() : null; });
{ const el = await page.evaluateHandle(() => { const t = [...document.querySelectorAll('div')].find(d => /Korward Champions Cup/.test(d.textContent || '') && !d.querySelector('div')); let c = t; for (let i = 0; i < 3 && c; i++) c = c.parentElement; return c; });
  const e = el.asElement(); if (e) { try { await e.screenshot({ path: new URL(`./out/incongruenze-659-${TAG}-coppe.png`, import.meta.url).pathname }); } catch (x) {} } }
misure.D = { calendario: Dcal, coppe: Dcop }; console.log('D', JSON.stringify(misure.D));
if (Dcal == null) ko.push('D: riga europea del Calendario non trovata — non giudicato');
else if (/Fase Eliminatoria/.test(Dcal) || !/Quarti di Finale/.test(Dcal)) ko.push(`D: il Calendario dice «${Dcal}» (atteso «Quarti di Finale»)`);
if (Dcop == null) ko.push('D: turno europeo della scheda Coppe non trovato — non giudicato');
else if (/✅/.test(Dcop) || !/Quarti di Finale/.test(Dcop)) ko.push(`D: la scheda Coppe dice «${Dcop}» sul turno in corso (atteso «⏳ Quarti di Finale», senza spunta)`);

if (errs.length) ko.push(`errori di pagina: ${errs.slice(0, 3).join(' | ')}`);
await ctx.close(); await b.close(); srv.close();
const cadute = ['A', 'B', 'C', 'D'].filter(k => ko.some(x => x.startsWith(k + ':') && !/non giudicato/.test(x)));
console.log(`\nBRACCIO ${TAG.toUpperCase()} — ${ko.length ? 'difetti:\n  - ' + ko.join('\n  - ') : 'nessun difetto'}`);
if (ROSSO) {
  const ng = ko.filter(x => /non giudicato/.test(x));
  if (!ng.length && cadute.length === 4) { console.log('✅ ROSSO come atteso: senza le regole tornano tutte e quattro le incongruenze.'); process.exit(0); }
  console.log(`❌ il rosso non vede tutto (cadute ${cadute.join(',') || 'nessuna'}${ng.length ? ', non giudicati: ' + ng.length : ''}): guardiano cieco.`); process.exit(1);
}
console.log(ko.length ? '❌ ROSSO' : '✅ VERDE'); process.exit(ko.length ? 1 : 0);
