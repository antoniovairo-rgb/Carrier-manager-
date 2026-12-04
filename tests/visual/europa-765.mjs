#!/usr/bin/env node
/* [PO-765 · 04/12 22:35 «Le indicazioni sulle qualificazioni, nel post partita, sono sbagliate»] GUARDIANO europa-765.
   Le schermate che colorano o nominano i posti europei leggono la regola del rollover (postiEuropa530 · coppaPerPosto763):
     A rassegna di fine partita (mini classifica «Classifica · Dopo la giornata»), FC Alanya in Liga Anatolica 8ª: barra
       1ª Campione · 2ª CL · 3ª EL · 4ª Conf · 5ª e 7ª nessuna; legenda «CL (1-2)», «EL (3)», «Conf. (4)». Partita vera (solo highlight).
     B schermata di fine stagione (apriFine302), Liga Anatolica: 2ª «COPPA CAMPIONI» · 3ª «COPPA EUROPA» · 4ª «COPPA CONFERENCE» ·
       5ª «A un soffio dall'Europa» con «5° posto»; Lega A: 4ª «COPPA CAMPIONI», 7ª «COPPA CONFERENCE», 8ª «a un soffio».
   «Non giudicato» = rosso. Rosso: __CPM_NO_G765 (CPM_ROSSO=1) = tabelle di prima (1-4/5-6/7 ovunque): deve ridare A e B.
   Uso: node europa-765.mjs · CPM_ROSSO=1 node europa-765.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { apriCarriera166, apriPrompt166, gioca166, chiudi166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';

const ROSSO = process.env.CPM_ROSSO === '1';
const difetti = []; const visti = { A: 0, B: 0 }; const no = (k, m) => difetti.push(`[${k}] ${m}`);
const COL = { 'rgb(245, 158, 11)': 'champ', 'rgb(59, 130, 246)': 'cl', 'rgb(249, 115, 22)': 'el', 'rgb(34, 197, 94)': 'conf', 'rgb(239, 68, 68)': 'rel' };

/* classifica di una lega con il club «id» al posto pos (indice 0) */
const CLASSIFICA = ([lg, id, pos, giocate]) => {
  const lega = CLUBS.filter(x => !x.isU18 && x.lg === lg).map(x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg }));
  const me = lega.find(x => x.id === id); const altri = lega.filter(x => x.id !== id); const ord = [...altri.slice(0, pos), me, ...altri.slice(pos)];
  return { me, st: ord.map((x, i) => ({ ...x, pts: 90 - 4 * i, played: giocate, wins: 25 - i, draws: 0, losses: i, gf: 60 - i, ga: 20, gd: 40 - i })) };
};

/* ---------- B: fine stagione (pagina sul salvataggio fixture) ---------- */
{ const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
  const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G765 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
    try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
  await page.evaluate(() => window.__CPM_CAREER.dismiss());
  const CASI = [['Liga Anatolica', 'ala', 1, 'COPPA CAMPIONI'], ['Liga Anatolica', 'ala', 2, 'COPPA EUROPA'], ['Liga Anatolica', 'ala', 3, 'COPPA CONFERENCE'], ['Liga Anatolica', 'ala', 4, 'soffio|5° posto'],
                ['Lega A', null, 3, 'COPPA CAMPIONI'], ['Lega A', null, 6, 'COPPA CONFERENCE'], ['Lega A', null, 7, 'soffio|8° posto']];
  for (const [lg, id0, pos, att] of CASI) {
    const t = await page.evaluate(async ([lg, id0, pos, f]) => { const C = window.__CPM_CAREER;
      const id = id0 || CLUBS.find(x => !x.isU18 && x.lg === lg).id; const { me, st } = (new Function('return ' + f))()([lg, id, pos, 34]);
      C.patch({ club: me, standings: st, euro: null, retireAnnounced: null }); await new Promise(r => setTimeout(r, 400));
      window.__CPM_CAREER.apriFine302('stagione'); await new Promise(r => setTimeout(r, 900));
      return document.body.innerText || ''; }, [lg, id0, pos, CLASSIFICA.toString()]);
    visti.B++;
    const parti = att.split('|'); const ok = parti.every(p => t.includes(p));
    const altre = ['COPPA CAMPIONI', 'COPPA EUROPA', 'COPPA CONFERENCE'].filter(x => x !== att && t.includes(x));
    console.log(`B ${lg} ${pos + 1}ª: ${ok ? 'dice «' + att + '»' : 'NON dice «' + att + '»'}${altre.length ? ' · dice anche ' + altre.join(', ') : ''}`);
    if (!/Fine stagione|stagione/i.test(t)) no('B', `${lg} ${pos + 1}ª: schermata di fine stagione non trovata (non giudicato)`);
    else if (!ok || altre.length) no('B', `${lg} ${pos + 1}ª: attesa «${att}»${altre.length ? ', trovata ' + altre.join(', ') : ''}`);
  }
  await browser.close(); srv.close(); }

/* ---------- A: rassegna di fine partita (partita vera) ---------- */
{ const A = await apriCarriera166({ init: ROSSO ? { __CPM_NO_G765: true } : {}, nome: 'Collaudo Europa' });
  try {
    if (!A.W) throw new Error('nessuna settimana con giornata di lega');
    await apriPrompt166(A.page);
    const g = await gioca166(A.page, 'solo', { seme: 7640 });
    if (!g.finita) throw new Error('partita non finita');
    await A.page.evaluate((f) => { const { me, st } = (new Function('return ' + f))()(['Liga Anatolica', 'ala', 7, 9]); window.__CPM_CAREER.patch({ club: me, standings: st }); }, CLASSIFICA.toString());
    let m = null;
    for (let i = 0; i < 40 && !(m && m.righe.length >= 8); i++) { await sleep(300);
      m = await A.page.evaluate(() => { const R = [...document.querySelectorAll('[data-cpm="classifica200-io"],[data-cpm="classifica224-riga"]')];
        const righe = R.map(e => ({ pos: parseInt(e.textContent, 10), bs: getComputedStyle(e).boxShadow || '', nome: (e.children[1] || {}).textContent || '' }));
        const lg = document.querySelector('[data-cpm="zone224"]'); return { righe, leg: lg ? lg.innerText.replace(/\s+/g, ' ') : '' }; }); }
    await chiudi166(A.page).catch(() => {});
    visti.A++;
    const zona = r => { const c = (/rgb\(\d+, \d+, \d+\)/.exec(r.bs) || [])[0]; return (c && COL[c]) || 'nessuna'; };
    const att = { 1: 'champ', 2: 'cl', 3: 'el', 4: 'conf', 5: 'nessuna', 7: 'nessuna' };
    const visto = {}; for (const r of (m ? m.righe : [])) visto[r.pos] = zona(r);
    console.log(`A rassegna (Alanya 8ª): ${Object.entries(visto).map(([p, z]) => p + '°' + z).join(' ')} · legenda «${(m && m.leg) || ''}»`);
    const e = [];
    for (const [p, z] of Object.entries(att)) { if (visto[p] == null) e.push(`${p}° non mostrata (non giudicato)`); else if (visto[p] !== z) e.push(`${p}° ${visto[p]} invece di ${z}`); }
    for (const t of ['CL (1-2)', 'EL (3)', 'Conf. (4)']) if (!((m && m.leg) || '').includes(t)) e.push(`legenda senza «${t}»`);
    if (e.length) no('A', e.join(' · '));
  } catch (err) { no('A', 'non giudicato: ' + String(err.message || err).slice(0, 120)); }
  try { await A.b.close(); A.srv.close(); } catch (e) {} }

const cieco = Object.entries(visti).filter(([, v]) => !v).map(([k]) => k);
if (ROSSO) {
  const manca = ['A', 'B'].filter(k => !difetti.some(d => d.startsWith(`[${k}]`) && !/non giudicato/.test(d)));
  const ok = !manca.length && !cieco.length;
  for (const d of difetti) console.log('  · ' + d);
  console.log(ok ? `✅ europa-765 ROSSO come atteso: con __CPM_NO_G765 tornano A e B (${difetti.length} rilievi)` : `❌ europa-765: il rosso non riproduce ${manca.join(', ') || '—'}${cieco.length ? ' · cieco su ' + cieco.join(',') : ''}`);
  process.exit(ok ? 0 : 1);
}
for (const d of difetti) console.log('  ' + d);
const ok = !difetti.length && !cieco.length;
console.log(ok ? '✅ europa-765 VERDE: rassegna di fine partita e fine stagione dicono la coppa che il rollover assegna' : `❌ europa-765: ${difetti.length} rilievi${cieco.length ? ' · cieco su ' + cieco.join(',') : ''}`);
process.exit(ok ? 0 : 1);
