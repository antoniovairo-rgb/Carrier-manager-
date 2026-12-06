#!/usr/bin/env node
/* [giro 666 · PO-858] GUARDIANO coppa-666. Schermata di fine stagione (apriFine302): il vincitore della Coppa Nazionale, che dal giro 662
   va in Coppa Europa anche da retrocesso o dalla serie B, compare nel riquadro «Qualificazioni europee»:
     A Lega A 10° + coppa → riga «🏆 … Coppa Nazionale» nel gruppo Europa Cup · B 7° (Conference) + coppa → Conference vuota, riga in Europa
     C 18° (retrocesso) + coppa → riga in Europa · D Lega B 10° + coppa → riquadro con la riga · E 3° + coppa → resta in Champions col 🏆, nessuna riga
     F coppa vinta da un altro club di Lega A (cup.winnerId) → riga col suo nome · G nessuna coppa → nessuna riga, gruppi del giro 661.
   «Non giudicato» = rosso. Rosso: __CPM_NO_G666 (CPM_ROSSO=1) = riquadro di prima: A B C D F senza riga; E e G restano giusti.
   CPM_FOTO=<prefisso> salva le foto del riquadro. Uso: node coppa-666.mjs · CPM_ROSSO=1 node coppa-666.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';

const ROSSO = process.env.CPM_ROSSO === '1'; const FOTO = process.env.CPM_FOTO || '';
const difetti = []; let visti = 0; const no = (k, m) => difetti.push(`[${k}] ${m}`);

const CLASSIFICA = ([lg, id, pos, giocate]) => {
  const lega = CLUBS.filter(x => !x.isU18 && x.lg === lg).map(x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg }));
  const me = lega.find(x => x.id === id); const altri = lega.filter(x => x.id !== id); const ord = [...altri.slice(0, pos), me, ...altri.slice(pos)];
  return { me, st: ord.map((x, i) => ({ ...x, pts: 90 - 4 * i, played: giocate, wins: 25 - i, draws: 0, losses: i, gf: 60 - i, ga: 20, gd: 40 - i })) };
};

const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 }); const page = await ctx.newPage(); await installCdnRoutes(page);
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; window.__CPM_FIS_APERTE = 1; if (r) window.__CPM_NO_G666 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
  try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());


const CASI = [
  { k: 'A', lg: 'Lega A', pos: 9, cup: 'me', att: { riga: 'Europa Cup', me: true } },
  { k: 'B', lg: 'Lega A', pos: 6, cup: 'me', att: { riga: 'Europa Cup', me: true, noConf: true } },
  { k: 'C', lg: 'Lega A', pos: 17, cup: 'me', att: { riga: 'Europa Cup', me: true } },
  { k: 'D', lg: 'Lega B', pos: 9, cup: 'me', att: { riga: 'Europa Cup', me: true } },
  { k: 'E', lg: 'Lega A', pos: 2, cup: 'me', att: { riga: null, trofeoIn: 'Champions Cup' } },
  { k: 'F', lg: 'Lega A', pos: 3, cup: 8, att: { riga: 'Europa Cup', me: false } },
  { k: 'G', lg: 'Lega A', pos: 9, cup: null, att: { riga: null } },
];
for (const C of CASI) {
  const m = await page.evaluate(async ([lg, pos, cupK, f]) => { const K = window.__CPM_CAREER;
    const id = CLUBS.find(x => !x.isU18 && x.lg === lg).id; const { me, st } = (new Function('return ' + f))()([lg, id, pos, 34]);
    const cup = cupK === 'me' ? { active: false, champion: true, eliminated: false, round: 5, results: [] } : typeof cupK === 'number' ? { active: false, champion: false, eliminated: true, round: 2, results: [], winnerId: st[cupK].id } : null;
    const wn = cupK === 'me' ? me.n : typeof cupK === 'number' ? st[cupK].n : null;
    K.patch({ club: me, standings: st, euro: null, cup, proStatus: 'pro', loan: null, retireAnnounced: null }); await new Promise(r => setTimeout(r, 1500));
    window.__CPM_CAREER.apriFine302('stagione'); await new Promise(r => setTimeout(r, 1500));
    const tit = [...document.querySelectorAll('div')].filter(d => d.children.length === 0 && /Qualificazioni Europee|Movimenti di lega/i.test(d.textContent)).pop();
    let card = tit ? tit.closest('[data-coppa666]') ? tit.closest('[data-coppa666]').parentElement : tit.parentElement : null;
    if (card) { while (card && !/Qualificazioni Europee|Movimenti di lega/.test(card.firstElementChild?.textContent || '') && card.parentElement && card.querySelectorAll('[data-coppa666-riga]').length === 0 && card !== document.body) break; card.setAttribute('data-sonda666', '1'); }
    const righe = [...document.querySelectorAll('[data-coppa666-riga]')].map(r => { const g = r.parentElement.children[r.parentElement.hasAttribute('data-coppa666') ? 1 : 0];
      return { gruppo: (g ? g.textContent : '').replace(/^[^A-Za-z]+/, '').trim(), testo: r.innerText.replace(/\s+/g, ' ') }; });
    const gruppi = {};
    const tq = [...document.querySelectorAll('div')].find(d => d.children.length === 0 && /Qualificazioni Europee/i.test(d.textContent));
    if (tq && !tq.parentElement.hasAttribute('data-coppa666')) for (const d of tq.parentElement.children) { if (d === tq) continue; const lab = d.children[0]; if (!lab) continue;
      const g = lab.textContent.replace(/^[^A-Za-z]+/, '').trim(); if (!/Cup$/.test(g)) continue; gruppi[g] = [...d.children].slice(1).map(r => r.innerText.replace(/\s+/g, ' ')); }
    return { righe, gruppi, wn, trovato: !!tit }; }, [C.lg, C.pos, C.cup, CLASSIFICA.toString()]);
  if (FOTO) { const el = await page.$('[data-sonda666]'); if (el) await el.screenshot({ path: `${FOTO}-${C.k}.png` }); }
  console.log(`${C.k} ${C.lg} ${C.pos + 1}° coppa=${C.cup}: righe ${JSON.stringify(m.righe)} · gruppi ${JSON.stringify(Object.fromEntries(Object.entries(m.gruppi).map(([g, v]) => [g, v.length])))}`);
  if (!m.trovato) { no(C.k, 'riquadro non trovato (non giudicato)'); continue; }
  visti++;
  const e = [], A = C.att;
  if (A.riga) { const r = m.righe.find(r => r.gruppo === A.riga);
    if (!r) e.push(`nessuna riga della Coppa Nazionale in ${A.riga}`);
    else { if (!r.testo.includes(m.wn)) e.push(`riga senza il vincitore ${m.wn}`); if (A.me !== r.testo.includes('👈')) e.push('segno del giocatore sbagliato'); }
    if (m.righe.length !== 1) e.push(`${m.righe.length} righe della coppa invece di 1`);
  } else if (m.righe.length) e.push(`riga della coppa inattesa (${m.righe.map(r => r.gruppo).join(',')})`);
  if (A.noConf && m.gruppi['Conference Cup']) e.push('il vincitore resta in Conference');
  if (A.trofeoIn && !(m.gruppi[A.trofeoIn] || []).some(t => t.includes('🏆'))) e.push(`nessun 🏆 accanto al club in ${A.trofeoIn}`);
  if (e.length) no(C.k, e.join(' · '));
}
await browser.close(); srv.close();

const cieco = visti < CASI.length;
if (ROSSO) {
  const rossi = new Set(difetti.filter(d => !/non giudicato/.test(d)).map(d => d.slice(1, 2)));
  const ok = ['A', 'B', 'C', 'D', 'F'].every(k => rossi.has(k)) && !rossi.has('G') && !cieco;
  for (const d of difetti) console.log('  · ' + d);
  console.log(ok ? '✅ coppa-666 ROSSO come atteso: con __CPM_NO_G666 il vincitore della Coppa Nazionale sparisce dal riquadro (A B C D F), G resta giusto' : `❌ coppa-666: il rosso non riproduce il difetto${cieco ? ' (cieco)' : ''}`);
  process.exit(ok ? 0 : 1);
}
for (const d of difetti) console.log('  ' + d);
const ok = !difetti.length && !cieco;
console.log(ok ? '✅ coppa-666 VERDE: il vincitore della Coppa Nazionale compare fra le qualificate in Coppa Europa' : `❌ coppa-666: ${difetti.length} rilievi${cieco ? ' · cieco' : ''}`);
process.exit(ok ? 0 : 1);
