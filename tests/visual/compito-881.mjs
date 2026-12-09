#!/usr/bin/env node
/* [giro 881 · PO-1007 «Il mister a bordo campo», pezzo 2] GUARDIANO: IL COMPITO SI VERIFICA IN PARTITA.
   Salvataggio S12 (fixtures/save-190-s12-ovr93.json, settimana 38, big match). window.__CPM_BC876=1 (sotto ?cpmtest=1 il compito nasce solo cosi'),
   corpi spenti (la scheda del mister esce nella finestra normale: qui si giudica la verifica, la scena 3D la giudica bordocampo-876).
   VERDE V (partita GIOCATA, autoplay seedato): (P) nella pre-partita la riga «Il compito del mister» e' a schermo, dentro i 412x915, col testo
   del compito; (L) il compito si giudica sui numeri della partita: gol e assist dell'esito == righe «eroe881» del libro mastro (__CPM_EV,
   raccolto durante tutta la partita: il registro e' un anello da 400), voto == pagella del motore (__CPM_VOTO20); (F) la fiducia si muove UNA
   volta: +4 se rispettato, −1 se mancato (t1−t0 nell'esito salvato), riga nel registro.
   VERDE S (partita SIMULATA con «step», stesso handler del gioco): esito presente e coerente con la voce di matchHistory della settimana.
   ROSSO window.__CPM_NO_G881P: la riga della pre-partita torna dov'era col giro 876 (solo nella schermata di prima) → assente.
   ROSSO window.__CPM_NO_G881 (percorso S): nessun esito, nessuna riga «Compito» nel registro → il guardiano lo vede.
   Errori di pagina = rosso. Foto: out/compito-881/prepartita.png. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const OUT = new URL('./out/compito-881/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const FID = { ok: 4, ko: -1 };
const srv = await startServer(); const url = `http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`; const b = await launchBrowser();
const ricevuto = (page) => page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /Ricevuto, mister/.test(q.textContent || '')); if (x) { x.click(); return true; } return false; });
async function apri(flag, nome, mod) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const pe = []; page.on('pageerror', e => pe.push(String(e.message).slice(0, 160)));
  const sv = JSON.parse(JSON.stringify(save)); if (mod) mod(sv.player || sv);
  await page.addInitScript(([s, f]) => { window.__CPM_BC876 = 1; window.__CPM_GLB = false; window.__CPM_REC = true; if (f) window[f] = 1; localStorage.setItem('cpm-match-speed', '4'); localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [sv, flag || null]);
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(2500);
  await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(800);
  const c0 = await page.evaluate(() => window.__CPM_CAREER.compito876());
  await ricevuto(page); await sleep(800);
  return { ctx, page, pe, c0, nome };
}
const leggi = (page) => page.evaluate(() => { const c = window.__CPM_CAREER.compito876(); const g = window.__CPM_CAREER.get(); const sn = window.__CPM_CAREER.snapshot();
  const c0 = c || {}; const e = (sn.matchHistory || []).slice().reverse().find(m => m && m.season === c0.s && m.week === c0.w && (!c0.opp || m.opponent === c0.opp)) || null;
  return { c, trust: g.coachTrust, log: (sn.log || []).filter(x => /Compito/.test(x)).slice(0, 3), voce: e ? { goals: e.goals, assists: e.assists, rating: e.rating, sim: !!e.simulated } : null }; });
const atteso = (c, x) => { const V = c.ver || {}; if (!x.giocata) return false; if (V.goals != null) return x.g >= V.goals; if (V.assists != null) return x.a >= V.assists; if (V.ga != null) return x.g + x.a >= V.ga; return x.v >= V.rating - 1e-9; };

/* V · partita giocata */
async function giocata(mod, seme = 881, nome = 'verde-giocata') {
  const A = await apri(null, nome, mod); const { page } = A; const R = { nome: A.nome, c0: A.c0 };
  R.t0 = (await page.evaluate(() => window.__CPM_CAREER.get())).coachTrust;
  R.play = await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'matchday', null, { timeout: 60000 }).catch(() => {});
  await sleep(1500);
  R.P = await page.evaluate(() => { const el = document.querySelector('[data-cpm="compito876-prepartita"]'); if (!el) return null; el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect();
    return { testo: el.innerText.replace(/\s+/g, ' ').trim(), y: Math.round(r.y), h: Math.round(r.height), dentro: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && r.height > 10 }; });
  await sleep(500); await page.screenshot({ path: new URL('prepartita.png', OUT).pathname });
  await page.evaluate((sm) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: sm, policy: 'seeded', tickMs: 150 }), seme);
  const ev = new Map(); const raccogli = async () => { const L = await page.evaluate(() => (window.__CPM_EV ? window.__CPM_EV() : []).filter(e => e.ev === 'eroe881')).catch(() => []); for (const e of L) ev.set(e.ts + '|' + e.k + '|' + e.min + '|' + e.src, e); };
  const tp = Date.now(); let ph = '';
  while (Date.now() - tp < 540000) { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => ''); await raccogli(); if (ph === 'ended' || ph === 'ceremony') break; await sleep(1500); }
  await raccogli(); R.fine = ph; R.voto20 = await page.evaluate(() => window.__CPM_VOTO20); R.score = await page.evaluate(() => window.__CPM_SCORE && window.__CPM_SCORE());
  for (let i = 0; i < 40; i++) { const x = await leggi(page).catch(() => null); if (x && x.c && x.c.esito) { R.L = x; break; }
    await page.evaluate(() => { const bt = [...document.querySelectorAll('button')].find(q => /Torna alla carriera|Salta|Continua|Avanti/.test(q.textContent || '')); if (bt) bt.click(); }).catch(() => {}); await sleep(2500); }
  if (!R.L) R.L = await leggi(page).catch(() => null);
  if (R.voto20 == null) R.voto20 = await page.evaluate(() => window.__CPM_VOTO20).catch(() => null);
  const E = [...ev.values()]; R.ev = { gol: E.filter(e => e.k === 'gol').length, assist: E.filter(e => e.k === 'assist').length, fonti: [...new Set(E.map(e => e.src))] };
  R.pageerror = A.pe; await A.ctx.close(); return R; }
/* S · partita simulata */
async function simulata(flag, nome) {
  const A = await apri(flag, nome); const { page } = A; const R = { nome, c0: A.c0 }; R.passi = [];
  for (let i = 0; i < 6; i++) { const st = await page.evaluate(() => window.__CPM_CAREER.step()); R.passi.push(st); await sleep(1500); await page.evaluate(() => window.__CPM_CAREER.dismiss()).catch(() => {}); await ricevuto(page);
    if (st === 'simulated') break; }
  await sleep(2500); R.L = await leggi(page); R.pageerror = A.pe; await A.ctx.close(); return R; }
async function soloPre(flag, nome) { const A = await apri(flag, nome); const { page } = A; await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'matchday', null, { timeout: 60000 }).catch(() => {}); await sleep(1500);
  const R = { nome, fase: await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()), riga: await page.evaluate(() => !!document.querySelector('[data-cpm="compito876-prepartita"]')), pageerror: A.pe }; await A.ctx.close(); return R; }
/* MISURA=semi (es. MISURA=3,7): solo misura, non guardiano — fiducia 70 e compito «Segna o fai un assist» gia' dato, partite giocate con quei semi
   (serve a vedere il libro mastro NON vuoto e il ramo «rispettato», che col salvataggio S12 a fiducia 100 non si vede). Esce 0. */
if (process.env.MISURA) { const out = [];
  for (const k of process.env.MISURA.split(',').map(Number)) { const x = await giocata(pl => { pl.coachTrust = 70; pl.compito876 = { s: 12, w: 38, oppId: 'new', opp: 'FC Tyneside', id: 'decisivo', breve: 'Segna o fai un assist', testo: '-', ver: { ga: 1 }, visto: true }; pl.name = pl.name + ' M881-' + k; }, k, 'misura-' + k);
    const e = x.L && x.L.c && x.L.c.esito; out.push({ seme: k, fine: x.fine, score: x.score, esito: e, ev: x.ev, voto20: x.voto20, log: x.L && x.L.log, pe: x.pageerror.length });
    console.log('MISURA ' + JSON.stringify(out[out.length - 1])); }
  await b.close(); srv.close(); process.exit(0); }
const RP = await soloPre('__CPM_NO_G881P', 'rosso881P');
const S = await simulata(null, 'verde-simulata'); const N = await simulata('__CPM_NO_G881', 'rosso881'); const V = await giocata();
await b.close(); srv.close();
for (const x of [V, S, N, RP]) console.log(x.nome + ' ' + JSON.stringify(x));
const es = []; let ok = true; const s = (p, t) => { es.push(`${p ? '✅' : '❌'} ${t}`); ok = ok && p; };
{ const c = V.c0 || {}; s(!!c.id, `V: compito della settimana assegnato (${c.id} «${c.breve}», contro ${c.opp})`);
  s(V.P && V.P.dentro && V.P.testo.includes(c.breve || '§'), `P: riga del compito nella pre-partita a schermo → ${JSON.stringify(V.P)}`);
  const L = V.L || {}, x = (L.c && L.c.esito) || null;
  s(!!x && x.giocata, `V: partita giocata (fine ${V.fine}, ${JSON.stringify(V.score)}) → esito ${JSON.stringify(x)}`);
  if (x) { s(x.g === V.ev.gol && x.a === V.ev.assist, `L: gol/assist dell'esito ${x.g}/${x.a} == righe eroe881 del libro mastro ${V.ev.gol}/${V.ev.assist} (fonti ${V.ev.fonti.join(',') || '—'})`);
    s(V.voto20 != null && Math.abs(x.v - V.voto20) < 0.051, `L: voto dell'esito ${x.v} == pagella del motore ${V.voto20}`);
    s(x.ok === atteso(c, x), `L: giudizio «${c.breve}» → ${x.ok ? 'rispettato' : 'mancato'} (coerente col criterio)`);
    s(x.dT === (x.ok ? FID.ok : FID.ko) && x.t1 - x.t0 === x.dT, `F: fiducia ${x.t0} → ${x.t1} (dT ${x.dT})`);
    s((L.log || []).length === 1, `F: una sola riga nel registro → ${JSON.stringify(L.log)}`); } }
{ const L = S.L || {}, x = (L.c && L.c.esito) || null, v = L.voce;
  s(!!x && !!v && x.g === (v.goals | 0) && x.a === (v.assists | 0) && (x.giocata ? Math.abs(x.v - v.rating) < 0.051 : true) && x.ok === atteso(S.c0 || {}, x) && x.dT === (x.giocata ? (x.ok ? FID.ok : FID.ko) : 0),
    `S: simulata (passi ${S.passi.join('→')}) → voce ${JSON.stringify(v)} · esito ${JSON.stringify(x)}`); }
{ const L = N.L || {}; s(N.passi.includes('simulated') && !!L.voce && L.c && !L.c.esito && (L.log || []).length === 0, `rosso __CPM_NO_G881: gara in storico (${JSON.stringify(L.voce)}) ma nessun esito e nessuna riga → il guardiano lo vede`); }
s(RP.fase === 'matchday' && !RP.riga, `rosso __CPM_NO_G881P (riga solo nella pre-partita di prima, com'era col 876): pre-partita aperta (${RP.fase}), riga ${RP.riga} → il guardiano lo vede`);
for (const x of [V, S, N, RP]) s(x.pageerror.length === 0, `${x.nome}: errori di pagina ${x.pageerror.length} ${JSON.stringify(x.pageerror)}`);
console.log(es.join('\n')); console.log(ok ? 'ESITO compito-881: VERDE' : 'ESITO compito-881: ROSSO'); process.exit(ok ? 0 : 1);
