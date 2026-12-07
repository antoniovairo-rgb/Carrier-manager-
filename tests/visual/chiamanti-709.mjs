#!/usr/bin/env node
/* [giro 709 · PO-918 — «c'e' gente che chiama l'eroe ma non ho idea di chi siano, mai sentiti prima»]
 * GUARDIANO «CHI CHIAMA DICE CHI E'» — non-gate, carriera, gira sulle funzioni VERE della pagina.
 *   A  procuratore: i quattro eventi di vita del procuratore (VITA_EVENTS cat «agente»), col nome del procuratore,
 *      dicono «il tuo procuratore» accanto al nome e non lasciano punteggiatura rotta («,:» «, ,»).
 *   B  ex compagno: il riquadro «Il mondo fuori» (worldTouch vero, via __CPM_CAREER.worldTouch709) che fa
 *      telefonare un ex compagno ha il titolo «Ti chiama <nome>, tuo ex compagno».
 *   C  rivale: lo stesso riquadro col rivale che parla di te lo presenta («<nome>, il tuo rivale, parla di te»).
 *   Copertura: ogni braccio deve aver visto il suo caso (altrimenti e' cieco = rosso).
 *   Foto: dashboard 412 px col riquadro dell'ex compagno → docs/sviluppo/foto/giro709/{dopo|prima}-mondo-fuori.png
 * Rosso: window.__CPM_NO_G709 = nomi senza ruolo (A, B, C devono cadere).
 * Uso: node chiamanti-709.mjs  ·  CPM_PROVA_ROSSO=1 node chiamanti-709.mjs (gira anche il rosso e pretende che cada). */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, sleep, ROOT } from './lib/harness.mjs';

const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'foto', 'giro709'); fs.mkdirSync(FOTO, { recursive: true });
const server = await startServer(); const port = server.address().port; const browser = await launchBrowser();
const URL = `http://127.0.0.1:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;

const base = (exClub, cur) => ({ name: 'Samuel Francisco', nation: 'Spagna', avatarId: 3, proStatus: 'pro', season: 4, week: 3, age: 24, ovr: 74, jerseyNum: 77, tutorialDone: true,
  club: cur, teammates: [{ name: 'Rocco Landi', archetype: 'mentore', icon: '🧠' }],
  history: [{ season: 2, club: exClub.n, clubId: exClub.id, goals: 6, matches: 24 }],
  agent: { name: 'Marco Bianchi' }, hasAgent: true,
  stats: { 'velocità': 74, tecnica: 74, fisico: 74, 'mentalità': 74, tiro: 74, passaggio: 74, dribbling: 74, posizionamento: 74 },
  form: 70, morale: 73, fatigue: 0, popularity: 40, value: 5, bankBalance: 100000, contract: { duration: 3, wage: 20000, expiresAtSeason: 6 } });

async function braccio(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx);
  const page = await ctx.newPage(); const errori = []; page.on('pageerror', e => errori.push(String(e).slice(0, 160)));
  await page.addInitScript((r) => { if (r) window.__CPM_NO_G709 = true; }, rosso);
  await page.goto(URL, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => typeof CLUBS !== 'undefined' && CLUBS.length > 10, { timeout: 90000 });
  /* due club veri della stessa lega: quello di oggi e un ex club */
  const club = await page.evaluate(() => { const lg = CLUBS[0].lg; const L = CLUBS.filter(c => c.lg === lg); return { cur: L[0], ex: L[1] }; });
  /* A — eventi di vita del procuratore, testo risolto per un eroe con procuratore */
  const A = await page.evaluate((p) => VITA_EVENTS.filter(e => e.cat === 'agente').map(e => { let t = ''; try { t = typeof e.txt === 'function' ? e.txt(p) : e.txt; } catch (_e) { t = 'ERR'; } return { id: e.id, t }; }).filter(x => /Marco Bianchi/.test(x.t)), base(club.ex, club.cur));
  const aKo = A.filter(x => !/Marco Bianchi, il tuo procuratore/.test(x.t) || /,\s*[:,]/.test(x.t));
  /* entra in carriera con un salvataggio vero */
  await page.evaluate((save) => { localStorage.setItem('cpm-v3', JSON.stringify(save)); }, { phase: 'career', player: base(club.ex, club.cur) });
  await page.reload({ waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 90000 }).catch(() => {});
  await sleep(1500); try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (_e) {}
  await page.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.worldTouch709), { timeout: 30000 });
  /* B/C — il «mondo fuori» vero, settimana per settimana, con e senza rivale */
  const W = await page.evaluate((p0) => { const out = { ex: [], riv: [], exR: [] };
    for (let wk = 3; wk <= 34; wk++) {
      const a = window.__CPM_CAREER.worldTouch709({ ...p0, week: wk, worldSeen: null });
      if (a && a.k === 'exMate') out.ex.push({ wk, t: a.t });
      const b = window.__CPM_CAREER.worldTouch709({ ...p0, week: wk, worldSeen: null, rival: { name: 'Ivo Kranjcar', totalGoals: 40 } });
      if (b && b.k === 'rivalTalk') out.riv.push({ wk, t: b.t });
      if (b && b.k === 'exMate') out.exR.push({ wk, t: b.t });/* il gioco assegna un rivale al caricamento: la foto usa queste settimane */
    } return out; }, base(club.ex, club.cur));
  const bKo = W.ex.filter(x => !/^Ti chiama .+, tuo ex compagno$/.test(x.t));
  const cKo = W.riv.filter(x => !/^Ivo Kranjcar, il tuo rivale, parla di te$/.test(x.t));
  /* foto: settimana in cui esce l'ex compagno */
  let foto = null;
  /* foto: sulla carriera caricata (il gioco le assegna anche un rivale) si cerca la settimana dell'ex compagno */
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')).catch(() => {});
  const trova = () => page.evaluate(() => { const t = [...document.querySelectorAll('div')].find(d => d.childElementCount === 0 && /^Ti chiama /.test((d.innerText || '').trim()));
    if (!t) return null; let c = t; for (let i = 0; i < 3 && c.parentElement; i++) c = c.parentElement; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { y: r.y, h: r.height }; });
  for (let wk = 3; wk <= 34 && !foto; wk++) {
    await page.evaluate((w) => window.__CPM_CAREER.patch({ week: w, worldSeen: null }), wk); await sleep(150);
    const k = await page.evaluate(() => { const w = window.__CPM_CAREER.worldTouch709(); return w && w.k; });
    if (k !== 'exMate') continue;
    /* la dashboard si ridisegna davvero solo da un caricamento: si ricarica il salvataggio appena scritto dal gioco */
    await sleep(1500); await page.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(2500); try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (_e) {}
    await page.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.goTab), { timeout: 30000 }).catch(() => {});
    await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')).catch(() => {}); await sleep(1500);
    /* le finestre che il caricamento apre (momento di carriera, offerta di sponsor) si chiudono con la scelta neutra */
    for (const t of ['Non rispondi', 'Non ora']) { try { await page.getByText(t, { exact: false }).first().click({ timeout: 2500 }); await sleep(900); } catch (_e) {} }
    if (process.env.CPM_DBG) console.log((await page.evaluate(() => document.body.innerText)).replace(/\n+/g,' / ').slice(0, 400));
    if (process.env.CPM_DBG) console.log('   dopo il caricamento', wk, await page.evaluate(() => { const w = window.__CPM_CAREER.worldTouch709(); return w && w.k; }));
    for (let i = 0; i < 3 && !(await trova()); i++) { try { await page.getByText('Il mondo fuori', { exact: false }).first().click({ timeout: 4000 }); } catch (_e) {} await sleep(800); }
    if (process.env.CPM_DBG) console.log('   settimana', wk, 'riquadro aperto', !!(await trova()));
    if (!(await trova())) continue;
    await sleep(400); const r = await trova();
    foto = path.join(FOTO, (rosso ? 'prima' : 'dopo') + '-mondo-fuori.png');
    const y = Math.max(0, r.y - 50); await page.screenshot({ path: foto, clip: { x: 0, y, width: 412, height: Math.min(915 - y, r.h + 70) } });
  }
  await ctx.close();
  return { A, aKo, W, bKo, cKo, foto, errori };
}

const stampa = (nome, r) => {
  console.log(`\n── braccio ${nome}`);
  console.log(`  A procuratore: ${r.A.length} eventi col nome, ${r.aKo.length} senza ruolo`); r.A.slice(0, 4).forEach(x => console.log(`     ${x.id}: ${x.t.slice(0, 110)}`));
  console.log(`  B ex compagno: ${r.W.ex.length} settimane, ${r.bKo.length} senza ruolo · es. «${(r.W.ex[0] || {}).t || '-'}»`);
  console.log(`  C rivale: ${r.W.riv.length} settimane, ${r.cKo.length} senza ruolo · es. «${(r.W.riv[0] || {}).t || '-'}»`);
  console.log(`  foto: ${r.foto || 'nessuna'} · errori pagina: ${r.errori.length}`);
};
const cieco = (r) => r.A.length < 4 || r.W.ex.length < 1 || r.W.riv.length < 1;
const V = await braccio(false); stampa('VERDE', V);
let ok = !cieco(V) && !V.aKo.length && !V.bKo.length && !V.cKo.length && !V.errori.length;
if (process.env.CPM_PROVA_ROSSO === '1') {
  const R = await braccio(true); stampa('ROSSO (__CPM_NO_G709)', R);
  const cade = !cieco(R) && R.aKo.length > 0 && R.bKo.length > 0 && R.cKo.length > 0;
  console.log(`  il rosso ${cade ? 'cade come deve (A, B e C)' : 'NON cade: il guardiano non sa essere rosso'}`);
  ok = ok && cade;
}
await browser.close(); server.close();
console.log(`\n${ok ? '✅ VERDE' : '❌ ROSSO'} chiamanti-709${cieco(V) ? ' (cieco: copertura insufficiente)' : ''}`);
process.exit(ok ? 0 : 1);
