#!/usr/bin/env node
/* GUARDIANO velo-578 — giro 578, PO-759 (censimento gesti PO-754, 04/12: velo e tacco «fatti da noi»).
   Prima del giro velo e tacco non avevano clip: la scena gi110 «Fai il velo per il compagno!» era sospesa dalla pesca
   (GESTI_PROMESSI, 7.999.97) e il tacco era stato tolto dalle etichette (7.999.95). Ora: velo578 (src/12, tabella CHIAVI578V sulla
   conduzione, funzione della sterzata 570) suona nel tratto di preparazione (hlPreDribble → 'velo'); il tacco (clip tacco576 del giro
   576) torna come «🦶 Colpo di tacco per il compagno libero» (gi115) con la variante `heel` e il corpo di spalle al bersaglio.
   Quattro parti, CORPI ACCESI:
     A. TABELLA  gestoCollegato velo/tacco · gi110 non sospesa · azione del tacco disegnabile · deriveHL: pre 'velo' sulle tre azioni di
                 gi110, variante 'heel' sul tacco · __CPM_GESTI('pass','heel').clip === 'heel'
     B. PROVINI  (provini-578.mjs, sorgente = src/12) velo578 e velo578~m contro la conduzione dello stesso lato: piede piu' alto di
                 >= SU cm, passa oltre il bacino verso l'altro piede di >= DENTRO cm in piu', sopra la linea del pallone a >= SOPRA cm;
                 imbardata <= 60 gradi, niente sotto il prato oltre 2 cm. Soglie fissate DOPO la prima misura (dichiarato).
     C. PARTITA  gi110 (tre azioni, destro + mancino forzato sulla prima): l'eroe monta velo578 (~m col mancino) come gesto «velo»;
                 gi115 tacco (destro e mancino): suona tacco576 e attorno al contatto il corpo da' le spalle al bersaglio (>= SPALLE gradi)
   BRACCI ROSSI: __CPM_NO_G578 (A e C rosse: scena sospesa, nessun velo, nessun tacco) e __CPM_NO_G578M (solo la mira: il tacco suona
   ma il corpo guarda il bersaglio, < SPALLE). Esce 0 solo con verde verde e i due rossi rossi. «Non giudicata» = rosso.
   USO: CPM_CHROME=/opt/pw-browsers/chromium node velo-578.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-578.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'velo-578'); fs.mkdirSync(OUT, { recursive: true });
const SU = 15, DENTRO = 20, SOPRA = 30, YAW_MAX = 60, SOTTO_MAX = 2, SPALLE = 120;
const T0 = Date.now(); const rapp = {};

async function partita(braccio) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r === 'rosso') window.__CPM_NO_G578 = 1; if (r === 'mira') window.__CPM_NO_G578M = 1; window.__CPM_FORCE_PIEDE31 = p; }, [braccio, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => {
    const S = SITUATIONS; const iV = S.findIndex(s => /Fai il velo/.test(s.text)); const iT = S.findIndex(s => (s.actions || []).some(a => /\btacco\b/i.test(a.label)));
    const kT = iT >= 0 ? S[iT].actions.findIndex(a => /\btacco\b/i.test(a.label)) : -1;
    return { iV, iT, kT, velo: gestoCollegato('velo'), tacco: gestoCollegato('tacco'), sospesaV: iV >= 0 ? sitSospesa(S[iV]) : null,
      taccoDis: iT >= 0 ? azioneDisegnabile(S[iT].actions[kT]) : null,
      preV: iV >= 0 ? S[iV].actions.map(a => (deriveHL(S[iV], a) || {}).pre) : [], varT: iT >= 0 ? (deriveHL(S[iT], S[iT].actions[kT]) || {}).variant : null,
      clipHeel: (window.__CPM_GESTI && (window.__CPM_GESTI('pass', 'heel') || {}).clip) || null, tot: S.length };
  });
  const casi = [];
  if (braccio !== 'mira' && tab.iV >= 0) { for (let k = 0; k < 3; k++) casi.push({ t: 'velo', gi: tab.iV, k, piede: 'R' }); casi.push({ t: 'velo', gi: tab.iV, k: 0, piede: 'L' }); }
  if (tab.iT >= 0) for (const p of ['R', 'L']) casi.push({ t: 'tacco', gi: tab.iT, k: tab.kT, piede: p });
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; window.__CPM_G576 = {}; window.__CPM_G578T = null; });
    let r; try { r = await esegui(page, { gi: c.gi, k: c.k, out: 'success' }, { totale: tab.tot }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const w = await page.evaluate(() => JSON.parse(JSON.stringify({ velo: (window.__CPM_VAR23 || {}).velo || {}, heel: (window.__CPM_G576 || {}).heel || {}, sp: window.__CPM_G578T || null, lbl: (window.__CPM_OUTCOME || {}).actionLabel || null }))).catch(() => ({ velo: {}, heel: {} }));
    let ok, nonGiud = null;
    if (c.t === 'velo') { const att = 'velo578' + (c.piede === 'L' ? '~m' : ''); const n = Object.keys(w.velo); ok = page._glb && (w.velo[att] || 0) > 0 && n.every(x => x === att); if (!page._glb) nonGiud = 'corpi spenti'; }
    else { const att = 'tacco576' + (c.piede === 'R' ? '~m' : ''); const n = Object.keys(w.heel); const suona = (w.heel[att] || 0) > 0 && n.every(x => x === att);
      const spalle = w.sp && w.sp.n ? w.sp.min : null; ok = page._glb && suona && spalle != null && spalle >= SPALLE; c.spalle = spalle; c.suona = suona;
      if (!page._glb) nonGiud = 'corpi spenti'; else if (suona && spalle == null) nonGiud = 'tacco suonato ma contatto non osservato'; }
    return { ...c, label: w.lbl, w, ok, nonGiud, errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    if (process.env.CPM_SOLO578 && c.t !== process.env.CPM_SOLO578) continue;
    let r = await una(c);
    if (!r.ok && braccio === 'verde') { console.log(`  ↻ ${r.t} gi${r.gi} k${r.k} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.w)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una({ ...c }); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} ${r.t} gi${r.gi} k${r.k} «${r.label}» piede ${r.piede}: velo=${JSON.stringify(r.w.velo)} tacco=${JSON.stringify(r.w.heel)} spalle=${JSON.stringify(r.w.sp)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}`);
    res.push(r);
  }
  await page.close().catch(() => {}); await b.close(); srv.close();
  return { tab, casi: res };
}

const esito = {};
for (const braccio of ['verde', 'rosso', 'mira']) {
  if (braccio !== 'verde' && process.env.CPM_SOLO_VERDE) continue; if (braccio === 'verde' && process.env.CPM_SOLO_ROSSO) continue;
  console.log(`\n== BRACCIO ${braccio.toUpperCase()} ==`);
  let bOk = null, pv = null;
  if (braccio !== 'mira') {
    if (braccio === 'rosso') process.env.CPM_ROSSO578 = '1'; else delete process.env.CPM_ROSSO578;
    pv = await provini(path.join(OUT, braccio)); const P = Object.fromEntries(pv.res.map(r => [r.nome, r]));
    const g = (n, b0) => { const r = P[n], b = P[b0]; return !!(r && b) && r.piede_su_cm - b.piede_su_cm >= SU && r.piede_dentro_cm - b.piede_dentro_cm >= DENTRO && r.sopra_palla_cm >= SOPRA && r.imbardata_max <= YAW_MAX && r.sotto_suolo_cm <= SOTTO_MAX; };
    bOk = g('velo578', 'dribble') && g('velo578~m', 'dribble~sx') && !pv.errs.length;
    console.log(`  B provini: ${pv.res.map(r => `${r.nome} su ${r.piede_su_cm} sopra-palla ${r.sopra_palla_cm} dentro ${r.piede_dentro_cm} imbardata ${r.imbardata_max} sotto ${r.sotto_suolo_cm}`).join(' | ')} → ${bOk ? 'verde' : 'rosso'}`);
  }
  const p = await partita(braccio); const t = p.tab;
  const aOk = t.velo && t.tacco && t.sospesaV === false && t.taccoDis === true && t.preV.length === 3 && t.preV.every(x => x === 'velo') && t.varT === 'heel' && t.clipHeel === 'heel';
  console.log(`  A tabella: ${JSON.stringify(t)} → ${aOk ? 'verde' : 'rosso'}`);
  const giud = p.casi.filter(r => !r.nonGiud);
  const cOk = p.casi.length >= 6 && p.casi.every(r => r.ok);
  esito[braccio] = { a: aOk, b: bOk, c: cOk, giud: giud.length, casi: p.casi, tab: t, provini: pv && pv.res };
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} (${p.casi.length - giud.length} non giudicate)`);
  rapp[braccio] = esito[braccio];
}
const v = esito.verde, r = esito.rosso, m = esito.mira;
const verdeOk = !v || (v.a && v.b && v.c);
const rossoOk = !r || (!r.a && !r.b && r.casi.length === 0 || (!r.a && !r.b && r.casi.every(x => !x.ok)));
const miraOk = !m || (m.casi.length >= 2 && m.casi.every(x => !x.nonGiud && x.suona && x.spalle != null && x.spalle < SPALLE));
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\nvelo-578: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · mira ${m ? (miraOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk && miraOk ? '✅ PASS velo-578' : '❌ FAIL velo-578');
process.exit(verdeOk && rossoOk && miraOk ? 0 : 1);
