#!/usr/bin/env node
/* [giro 662 · PO-852/853/855] GUARDIANO coppa-662 — la Coppa Nazionale vinta vale la Coppa Europa, con il cambio di stagione VERO
   (doStartNewSeason) dal salvataggio fixtures/save-c177-s5w20 (professionista):
     A PO-852 club di Lega A chiuso 7° (Conference) che ha vinto la coppa → Coppa Europa IN TUTTO: euro.competition UEL, 6 gare del
       girone con competition UEL, avversari della fascia Europa (prestigio 62-88, almeno uno sopra 74), notizia senza «CONFERENCE».
     B PO-853 FC Alanya 5° in Liga Anatolica (fuori dai 4 posti) che ha vinto la coppa → Coppa Europa + notizia «Coppa Nazionale» +
       riga di diario + avviso «QUALIFICATO IN …» accodato (__CPM_NOTIFQ223; a schermo dipende dalle finestre aperte, non giudicato).
     C PO-855 (Antonio 05/12 21:57) club di Lega A ultimo (retrocesso) che ha vinto la coppa → Coppa Europa lo stesso, in Lega B.
     E (Antonio 05/12 23:25 «Sì, Coppa Europa») club di Lega B 10° che ha vinto la coppa → Coppa Europa, resta in Lega B.
     D di controllo: Lega A 7° SENZA coppa → resta Conference (girone UECL), nessuna riga di diario della coppa.
   «Non giudicato» = rosso. Rosso: __CPM_NO_G662 (CPM_ROSSO=1) = com'era: deve ridare A, B, C ed E (D resta verde in entrambi).
   Uso: node coppa-662.mjs · CPM_ROSSO=1 node coppa-662.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO === '1';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const difetti = []; const visti = { A: 0, B: 0, C: 0, D: 0, E: 0 }; const no = (k, m) => difetti.push(`[${k}] ${m}`);

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
const page = await ctx.newPage(); await installCdnRoutes(page);
const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G662 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
  try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());
const base = await page.evaluate(() => window.__CPM_CAREER.snapshot());

/* il club «id» (o il primo della lega) al posto «pos» (indice 0, -1 = ultimo) di «lg» a fine stagione, coppa vinta o no, poi rollover vero */
async function stagione(lg, id, pos, coppa) {
  return page.evaluate(async ([lg, id, pos, coppa, base]) => {
    const C = window.__CPM_CAREER;
    const lega = CLUBS.filter(x => !x.isU18 && x.lg === lg).map(x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg }));
    const me = id ? lega.find(x => x.id === id) : lega[0]; const altri = lega.filter(x => x.id !== me.id);
    const at = pos < 0 ? altri.length : pos;
    const ord = [...altri.slice(0, at), me, ...altri.slice(at)];
    const st = ord.map((x, i) => ({ ...x, pts: 80 - 3 * i, played: 34, wins: 20 - i, draws: 0, losses: 14 + i, gf: 50 - i, ga: 30, gd: 20 - i }));
    const cal = (base.calendar || []).filter(m => m && (!m.type || m.type === 'league')).map(m => ({ ...m, played: true, result: m.result || { won: true, drew: false, homeScore: 1, awayScore: 0 } }));
    const d0 = (base.diary || []).length;
    C.patch({ club: me, standings: st, clubPrestigeShifts: {}, week: 38, season: base.season, calendar: cal, euro: null, diary: base.diary || [], log: [],
      cup: { ...(base.cup || {}), champion: !!coppa, active: false, eliminated: !coppa },
      contract: { ...(base.contract || {}), yearsLeft: 3 }, contractExpired: false, leagueOverrides: {} });
    await new Promise(r => setTimeout(r, 400));
    window.__CPM_NOTIFQ223 = []; window.__CPM_TOAST223 = [];
    const s0 = base.season; const e0 = window.__CPM_CAREER.startNewSeason();/* l'oggetto si rifa' a ogni disegno: quello di prima della patch ha la chiusura vecchia */
    for (let i = 0; i < 80 && window.__CPM_CAREER.snapshot().season === s0; i++) await new Promise(r => setTimeout(r, 50));
    /* l'avviso della qualificazione esce a 6,5 s dal rollover: si guarda il testo della pagina fino a 9 s */
    /* l'avviso della qualificazione si accoda a 6,5 s dal rollover: accodato (__CPM_NOTIFQ223) e andato a schermo (__CPM_TOAST223) */
    const trova = a => (a || []).find(m => /QUALIFICATO IN/.test(m)) || '';
    let avviso = '', schermo = '';
    for (let i = 0; i < 100 && !(avviso && schermo); i++) { await new Promise(r => setTimeout(r, 200)); if (i % 5 === 0) { try { window.__CPM_CAREER.dismiss(); } catch (e) {} } avviso = trova(window.__CPM_NOTIFQ223); schermo = trova(window.__CPM_TOAST223); }
    const P = window.__CPM_CAREER.snapshot();
    const g = (P.calendar || []).filter(m => m && m.type === 'euro_group');
    const pr = (P.euro && P.euro.groupOpponents || []).map(o => o.p);
    const nuove = (P.diary || []).slice(d0).filter(e => /coppa/i.test((e.headline || '') + ' ' + (e.body || '')) && /europa/i.test((e.headline || '') + ' ' + (e.body || '')));
    return { dbg: JSON.stringify({ c: P.club && [P.club.n, P.club.lg], sh: P.lastLeagueShift && [P.lastLeagueShift.playerRelegated, P.lastLeagueShift.lowerLg], ov: P.leagueOverrides && P.leagueOverrides[me.id], cup: P.cup && P.cup.champion, loan: P.loan && P.loan.parentClub && P.loan.parentClub.n }), e0, season: P.season, pos: st.findIndex(x => x.id === me.id) + 1, n: st.length, club: me.n, lgDopo: P.club && P.club.lg,
      comp: P.euro && P.euro.active ? P.euro.competition : null, gare: g.length, gcomp: [...new Set(g.map(m => m.competition))].join(','),
      pr, notizia: (P.log || []).find(l => /🌍|🏆/.test(l) && /COPPA|QUALIFICAZIONE/.test(l)) || '', diario: nuove.map(e => e.headline), avviso, schermo, toast: (window.__CPM_TOAST223 || []).length, coda: (window.__CPM_NOTIFQ223 || []).length };
  }, [lg, id, pos, coppa, base]);
}

/* giro a vuoto: il salvataggio e' in PRESTITO e il primo cambio di stagione riporta al club madre (lì l'Europa del club del
   prestito non segue il giocatore). Da qui in poi il club patchato resta quello che gioca la stagione. Non giudicato. */
{ const r0 = await stagione('Lega A', null, 9, false); console.log(`(giro a vuoto: stagione ${r0.season}, ${r0.dbg})`); }
const casi = [
  ['A', 'Lega A', null, 6, true],
  ['B', 'Liga Anatolica', 'ala', 4, true],
  ['C', 'Lega A', null, -1, true],
  ['D', 'Lega A', null, 6, false],
  ['E', 'Lega B', null, 9, true],
];
for (const [k, lg, id, pos, coppa] of casi) {
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(300);
  const r = await stagione(lg, id, pos, coppa);
  visti[k]++;
  console.log(`${k} ${r.club} ${r.pos}°/${r.n} in ${lg}${coppa ? ' + Coppa Nazionale' : ''} → stagione ${r.season} in ${r.lgDopo}: coppa ${r.comp || 'nessuna'} · girone ${r.gare} gare (${r.gcomp || '—'}) · prestigio avversari ${r.pr.join('/') || '—'}`);
  console.log(`   notizia «${r.notizia || '—'}» · diario ${r.diario.length ? r.diario.join(' | ') : '—'} · avviso accodato «${r.avviso || '—'}» · a schermo «${r.schermo || '—'}»`);
  const e = [];
  if (r.e0 !== true || r.season !== base.season + 1) e.push(`la stagione non e' ripartita (${r.e0}, ${r.season}) — non giudicato`);
  const att = k === 'D' ? 'UECL' : 'UEL';
  if (r.comp !== att) e.push(`coppa ${r.comp || 'nessuna'} invece di ${att}`);
  if (r.gare !== 6 || r.gcomp !== att) e.push(`girone ${r.gare} gare (${r.gcomp || '—'}) invece di 6 ${att}`);
  if (k !== 'D') {
    if (r.pr.length !== 3 || r.pr.some(p => p < 62 || p > 88)) e.push(`avversari fuori dalla fascia Europa 62-88: ${r.pr.join('/')}`);
    if (!r.notizia || /IN COPPA CONFERENCE/i.test(r.notizia) || !/Coppa Nazionale/i.test(r.notizia)) e.push(`notizia «${r.notizia || 'assente'}»`);
    if (!/EUROPA/i.test(r.notizia)) e.push('la notizia non dice Coppa Europa');
    if (!r.diario.length) e.push('nessuna riga di diario della coppa');
    if (!/QUALIFICATO IN/.test(r.avviso) || /CONF/i.test(r.avviso)) e.push(`avviso accodato «${r.avviso || 'assente'}»`);
    /* a schermo non si giudica: dopo il cambio di stagione la coda dei toast aspetta la chiusura delle finestre d'apertura
       (giro 26 PO-256) e sul banco non va a schermo nemmeno l'avviso di classifica di prima (D). Si giudica la SORGENTE (PO-223). */
  } else {
    if (r.diario.length) e.push(`riga di diario della coppa senza coppa: ${r.diario.join(' | ')}`);
  }
  if (k === 'C' && r.lgDopo === lg) e.push(`il club non e' retrocesso (${r.lgDopo}) — non giudicato`);
  if (e.length) no(k, e.join(' · '));
}
if (err.length) no('err', err.slice(0, 3).join(' | '));

await browser.close(); srv.close();
const cieco = Object.entries(visti).filter(([, v]) => !v).map(([k]) => k);
if (ROSSO) {
  const manca = ['A', 'B', 'C', 'E'].filter(k => !difetti.some(d => d.startsWith(`[${k}]`)));
  const dRosso = difetti.some(d => d.startsWith('[D]') || d.startsWith('[err]'));
  const ok = !manca.length && !cieco.length && !dRosso;
  for (const d of difetti) console.log('  ' + d);
  console.log(ok ? `✅ coppa-662 ROSSO come atteso: con __CPM_NO_G662 tornano A, B, C ed E (${difetti.length} rilievi), D invariato` : `❌ coppa-662: il rosso non riproduce ${manca.join(', ') || '—'}${dRosso ? ' · D/err rosso' : ''}${cieco.length ? ' · cieco su ' + cieco.join(',') : ''}`);
  process.exit(ok ? 0 : 1);
}
for (const d of difetti) console.log('  ' + d);
const ok = !difetti.length && !cieco.length;
console.log(ok ? '✅ coppa-662 VERDE: chi vince la Coppa Nazionale va in Coppa Europa in tutto (girone, avversari, notizia, diario, avviso), anche da retrocesso o dalla serie B; senza coppa invariato' : `❌ coppa-662: ${difetti.length} rilievi${cieco.length ? ' · cieco su ' + cieco.join(',') : ''}`);
process.exit(ok ? 0 : 1);
