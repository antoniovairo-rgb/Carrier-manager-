#!/usr/bin/env node
/* [giro verdetto · collaudo PO 08/12 «Ho già vinto il titolo, sono partite non chiave!»] GUARDIANO verdetto-deciso.
   Foto del PO: Lega A, St.5, W37/38, 1° col titolo matematico; la Home diceva «Partita chiave · Corsa al titolo — ultime
   giornate» e la convocazione «Contro FC Sassolese si decide molto». Sul gioco vero (?cpmtest=1) giudica, W37 con la classifica
   costruita dalle squadre vere della lega:
   A. titolo gia' vinto (+20 sul secondo, 2 gare): posta165 nessuna etichetta, peso < 7, convocazione senza «si decide molto»;
      anche contro una delle prime tre.
   B. retrocessione gia' certa (ultimi a -30): nessuna etichetta, peso < 7.
   C. titolo perso / salvezza certa a W36: niente «Corsa al titolo» / «Lotta salvezza».
   D. NON REGRESSIONE: titolo ancora aperto (+2, W37) → etichetta di corsa al titolo e peso >= 7; salvezza aperta → etichetta.
   E. la Home: «Vai al prossimo momento» non indica la partita come chiave (foto in out/verdetto/).
   Braccio rosso: CPM_ROSSOVERD=1 accende __CPM_NO_GVERD → A, B, C, E devono cadere (uscita 1).
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node verdetto-deciso.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const ROSSO = process.env.CPM_ROSSOVERD === '1';
const fails = [], oks = [], note = [];
const ok = (c, m) => { (c ? oks : fails).push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const MER = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 96, c: '#dc2626', c2: '#f5f5f5', nat: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', lg: 'Premier Division' };
const AP = { campDone: true, presidentModalSeason: 5, jerseyNumSeason: 5, drawSeen: 5, mercatoSeen: 5, presentSeason: 5 };
function savePro(over = {}) { const s = 80;
  return { name: 'Guardiano Verdetto', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 5, week: 1, weekLived: false, age: 26, ovr: s, tutorialDone: true, position: 'ATT',
    club: MER, stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s + 2, passaggio: s, dribbling: s, posizionamento: s },
    form: 70, morale: 72, fatigue: 10, coachTrust: 80, popularity: 40, contract: { duration: 3, wage: 9000, expiresAtSeason: 8 }, matchHistory: [], bankBalance: 80000, u18Seasons: 1,
    history: [], worldMemory: [], rival: null, totalMatches: 61, totalGoals: 31, ...AP, ...over }; }
const OUT = 'out/verdetto'; fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
async function apri(player, apertura = true) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, r]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; if (r) window.__CPM_NO_GVERD = 1;
    localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); }, [player, ROSSO]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 });
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 });
  await sleep(1200);
  if (apertura) await page.evaluate(() => { try { window.__CPM_CAREER.resolveOpening(); } catch (e) {} });
  await sleep(800);
  return { page, errors };
}
try {
  let { page, errors } = await apri(savePro({ week: 37 }));
  const r = await page.evaluate(() => {
    const C = window.__CPM_CAREER, P0 = C.snapshot();
    const lega = (P0.calendar || []).filter(m => m && (!m.type || m.type === 'league')).sort((a, b) => (a.week || 0) - (b.week || 0));
    const all = P0.standings || []; const noi = all.find(t => t.id === 'liv'); const altri = all.filter(t => t.id !== 'liv'); const n = all.length;
    /* classifica: noi alla posizione io, punti espliciti */
    const mk = (io, ptsNoi, ptsAltri) => { const ord = [...altri.slice(0, io), noi, ...altri.slice(io)];
      return ord.map((t, i) => ({ ...t, pts: t.id === 'liv' ? ptsNoi : ptsAltri(i, io), gd: 0, gf: 0, ga: 0, played: 36 })); };
    const giocate = (w) => lega.map(m => ({ ...m, played: (m.week || 0) < w }));
    const dopo = (w) => lega.filter(m => (m.week || 0) >= w);
    const nonDerby = (st, pred) => st.find((t, i) => t.id !== 'liv' && pred(i) && !isDerby('liv', t.id));
    const md = (t, m) => ({ ...m, type: 'league', played: false, opponentId: t.id, opponentName: t.n || t.name });
    const prova = (st, w, opp) => { const m0 = dopo(w)[0]; const m = md(opp, m0); const p = { ...P0, week: m.week, standings: st, calendar: giocate(m.week) };
      const k = C.posta165(p, m); const mw = calcMatchWeight(p, opp.id, st, m.week);
      let frase = ''; try { const d = calcCoachDecision(p, mw, () => 0.5); frase = JSON.stringify(d); } catch (e) { frase = 'err ' + e.message; }
      return { k, mw, decide: /si decide molto/.test(frase), w: m.week, R: dopo(m.week).length, opp: opp.n || opp.name }; };
    const out = { n };
    /* A. titolo vinto: 1° a 90, gli altri da 70 in giu' */
    const stA = mk(0, 90, (i) => 70 - i);
    out.A = prova(stA, 37, nonDerby(stA, i => i >= 6));
    out.A3 = prova(stA, 37, nonDerby(stA, i => i >= 1 && i <= 2));
    /* B. retrocessione certa: ultimi a 10, gli altri a 40+ */
    const stB = mk(n - 1, 10, (i) => 60 - i);
    out.B = prova(stB, 37, nonDerby(stB, i => i >= 6 && i <= n - 6));
    /* C. W36: terzi a -15 dalla vetta (titolo perso, ma nella vecchia regola no: >9) → usare 2° a -12 con 3 gare */
    const stC = mk(1, 70, (i, io) => i === 0 ? 82 : 60 - i);
    out.C = prova(stC, 36, nonDerby(stC, i => i >= 6));
    /* C2. salvezza certa: terzultimi? no: quartultimi con 40, ultime 3 a 20 → non in zona; terzultimi con 40 e sotto 10 → salvi */
    const stC2 = mk(n - 3, 40, (i, io) => i < io ? 70 - i : 10);
    out.C2 = prova(stC2, 36, nonDerby(stC2, i => i >= 6 && i <= n - 6));
    /* D. titolo aperto: 1° a 72, 2° a 70 */
    const stD = mk(0, 72, (i) => 71 - i);
    out.D = prova(stD, 37, nonDerby(stD, i => i >= 6));
    /* D2. salvezza aperta: penultimi a 30, quartultima a 32 */
    const stD2 = mk(n - 2, 30, (i, io) => i < n - 4 ? 60 - i : 31 - (i - (n - 4)));
    out.D2 = prova(stD2, 37, nonDerby(stD2, i => i >= 6 && i <= n - 6));
    out.verdA = window.__CPM_VERD ? window.__CPM_VERD({ ...P0, calendar: giocate(37) }, stA, 37) : null;
    return out;
  });
  const A = r.A, B = r.B, C = r.C, C2 = r.C2, D = r.D, D2 = r.D2;
  note.push(JSON.stringify(r));
  ok(A.k === null, `A titolo vinto (W${A.w}, ${A.R} gare, contro ${A.opp}): nessuna etichetta di partita chiave → ${A.k}`);
  ok(A.mw < 7, `A titolo vinto: peso della partita < 7 → ${A.mw}`);
  ok(!A.decide, `A titolo vinto: la convocazione non dice «si decide molto»`);
  ok(r.A3.k === null && r.A3.mw < 7, `A titolo vinto contro una delle prime tre (${r.A3.opp}): niente posta → ${r.A3.k} · peso ${r.A3.mw}`);
  ok(B.k === null && B.mw < 7, `B retrocessione certa: niente posta → ${B.k} · peso ${B.mw}`);
  ok(!/Corsa al titolo|titolo si/.test(C.k || ''), `C titolo perso (2° a -12, W${C.w}, ${C.R} gare): niente corsa al titolo → ${C.k}`);
  ok(!/salvezza|retrocedere/i.test(C2.k || ''), `C2 salvezza certa (W${C2.w}): niente lotta salvezza → ${C2.k}`);
  /* non regressione: vale in entrambi i bracci */
  ok(/Corsa al titolo|titolo si/.test(D.k || '') && D.mw >= 7, `D titolo aperto (+1, W${D.w}): resta partita chiave → ${D.k} · peso ${D.mw}`);
  ok(/salvezza|retrocedere/i.test(D2.k || ''), `D2 salvezza aperta (W${D2.w}): resta partita chiave → ${D2.k}`);
  /* E. la Home col titolo vinto: pagina nuova a W37 (2 gare: +20 e il titolo e' scritto) */
  await page.close();
  ({ page, errors } = await apri(savePro({ week: 37 }), false));
  await page.evaluate(() => { const C = window.__CPM_CAREER, P = C.snapshot(); const all = P.standings || []; const noi = all.find(t => t.id === 'liv'); const altri = all.filter(t => t.id !== 'liv');
    const gj = (P.calendar || []).filter(m => (!m.type || m.type === 'league') && (m.week || 0) < P.week).length;/* le gare giocate coincidono col calendario (la riconciliazione della classifica le segnerebbe) */
    const st = [noi, ...altri].map((t, i) => ({ ...t, pts: i === 0 ? 90 : 70 - i, gd: 0, gf: 0, ga: 0, played: gj }));
    C.patch({ standings: st, titleCeremonyShown: P.season || 5 }); });
  await sleep(1500);
  await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.chiudi163(); } catch (e) {} });
  await sleep(600);
  const chiave = await page.evaluate(() => { try { const P = window.__CPM_CAREER.snapshot(); const md = (P.calendar || []).filter(m => (!m.type || m.type === 'league') && !m.played && (m.week || 0) >= P.week).sort((a, b) => a.week - b.week)[0];
    return { w: P.week, md: md ? md.week + ' ' + md.opponentName : null, k: md ? window.__CPM_CAREER.chiave163(md) : 'nessuna gara' }; } catch (e) { return { k: 'err ' + e.message }; } });
  /* la corsa vera del tasto «Vai al prossimo momento», come nella foto del PO: dove si ferma e perche' */
  const clicca = async (sel) => { const el = await page.$(sel); if (!el) return false; try { await el.scrollIntoViewIfNeeded(); await el.click({ timeout: 4000 }); return true; } catch (e) { return false; } };
  await page.evaluate(() => { window.__CPM_SALTA153 = []; });
  await page.screenshot({ path: `${OUT}/home-${ROSSO ? 'prima' : 'dopo'}-0.png`, fullPage: false });
  let fine = null;
  if (await clicca('[data-cpm="salta163-tasto"]')) { await sleep(500); await clicca('[data-cpm="salta163-vai"]');
    const t0 = Date.now(); while (Date.now() - t0 < 120000) { const st = await page.evaluate(() => { const el = document.querySelector('[data-cpm="salta163"]'); return el ? el.getAttribute('data-salta163') : 'assente'; }); if (st !== 'corsa') break; await sleep(400); }
    await sleep(1200); fine = await page.evaluate(() => { const L = window.__CPM_SALTA153 || []; return L[L.length - 1] || null; }); }
  const home = await page.evaluate(() => document.body.innerText);
  await page.screenshot({ path: `${OUT}/home-${ROSSO ? 'prima' : 'dopo'}.png`, fullPage: false });
  note.push('E chiave163: ' + JSON.stringify(chiave) + ' · fermata: ' + JSON.stringify(fine));
  const corsa = /Corsa al titolo|si decide molto/.test(home); const riq = (home.match(/Sei titolare[^\n]*\n?[^\n]*/) || [''])[0].replace(/\n/g, ' ');
  ok(!corsa && !chiave.k && !(fine && fine.motivo === 'partita chiave'), `E Home W37 a titolo vinto: nessuna «Corsa al titolo»/«si decide molto» (${corsa}) · gara ${chiave.md} → ${chiave.k} · il tasto si ferma per «${fine && fine.motivo}» ${fine && fine.perche || ''} · riquadro: ${riq}`);
  ok(errors.length === 0, `nessun errore di pagina${errors.length ? ' — ' + errors[0] : ''}`);
  await page.close();
} catch (e) { ok(false, 'eccezione: ' + (e && e.stack || e).toString().slice(0, 400)); }
await browser.close(); srv.close();
console.log('\nNOTE'); for (const n of note) console.log('  · ' + n.slice(0, 1500));
console.log(`\nverdetto-deciso ${ROSSO ? '[ROSSO __CPM_NO_GVERD]' : '[verde]'}: ${oks.length} ok, ${fails.length} ko`);
process.exit(fails.length ? 1 : 0);
