#!/usr/bin/env node
/* GUARDIANO elastico-584 — giro 584, PO-759 (gesti mancanti, ordine deciso il 04/12: elastico, tunnel, sombrero, rabona, hocus pocus).
   Prima del giro l'elastico non aveva clip: dal 01/10 (7.999.95) gi93 «Elastico in area!» era «Finta a rientrare in area!» e la
   parola era vietata nelle etichette (etichette-95). Ora: elastico584 (src/12, tabella CHIAVI584 sulla conduzione, funzione della
   sterzata 570) suona nel tratto di preparazione (hlPreDribble -> 'elastico'), e gi93 torna «Elastico in area!» con «Elastico e tiro netto».
   Tre parti, CORPI ACCESI:
     A. TABELLA  gestoCollegato('elastico') · gi93 non sospesa · azione dell'elastico disegnabile · deriveHL: pre 'elastico'
     B. PROVINI  (provini-584.mjs, sorgente = src/12) elastico584 e ~m contro la conduzione dello stesso lato: il piede va FUORI di
                 >= FUORI cm in piu' e poi DENTRO (oltre il bacino) di >= DENTRO cm in piu', nell'ordine (prima fuori, poi dentro);
                 imbardata <= 60 gradi, niente sotto il prato oltre 2 cm. Soglie fissate DOPO la prima misura (dichiarato nel rapporto).
     C. PARTITA  gi93, azione dell'elastico, destro e mancino forzato: l'eroe monta elastico584 (~m col mancino) come gesto «elastico».
   BRACCIO ROSSO: __CPM_NO_G584 + CPM_ROSSO584 (A, B e C rosse: scena sospesa, nessuna clip). Esce 0 solo con verde verde e rosso rosso.
   «Non giudicata» = rosso.  USO: CPM_CHROME=/opt/pw-browsers/chromium node elastico-584.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-584.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'elastico-584'); fs.mkdirSync(OUT, { recursive: true });
const FUORI = 20, DENTRO = 20, YAW_MAX = 60, SOTTO_MAX = 2;
const T0 = Date.now(); const rapp = {};

async function partita(braccio) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r === 'rosso') window.__CPM_NO_G584 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [braccio, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => {
    const S = SITUATIONS; const iE = S.findIndex(s => /Elastico in area/.test(s.text) || (s.actions || []).some(a => /elastic/i.test(a.label)));
    const kE = iE >= 0 ? S[iE].actions.findIndex(a => /elastic/i.test(a.label)) : -1;
    return { iE, kE, coll: gestoCollegato('elastico'), sospesa: iE >= 0 ? sitSospesa(S[iE]) : null, titolo: iE >= 0 ? S[iE].text : null,
      dis: kE >= 0 ? azioneDisegnabile(S[iE].actions[kE]) : null, pre: kE >= 0 ? (deriveHL(S[iE], S[iE].actions[kE]) || {}).pre : null, tot: S.length };
  });
  const casi = []; if (tab.iE >= 0 && tab.kE >= 0) for (const p of ['R', 'L']) casi.push({ gi: tab.iE, k: tab.kE, piede: p });
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; });
    let r; try { r = await esegui(page, { gi: c.gi, k: c.k, out: 'success' }, { totale: tab.tot }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const w = await page.evaluate(() => JSON.parse(JSON.stringify({ el: (window.__CPM_VAR23 || {}).elastico || {}, lbl: (window.__CPM_OUTCOME || {}).actionLabel || null }))).catch(() => ({ el: {} }));
    const att = 'elastico584' + (c.piede === 'L' ? '~m' : ''); const n = Object.keys(w.el);
    const ok = page._glb && (w.el[att] || 0) > 0 && n.every(x => x === att); const nonGiud = page._glb ? null : 'corpi spenti';
    return { ...c, label: w.lbl, w, ok, nonGiud, errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && braccio === 'verde') { console.log(`  ↻ gi${r.gi} k${r.k} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.w)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una({ ...c }); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} gi${r.gi} k${r.k} «${r.label}» piede ${r.piede}: elastico=${JSON.stringify(r.w.el)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}${r.errore ? ' errore: ' + r.errore : ''}`);
    res.push(r);
  }
  await page.close().catch(() => {}); await b.close(); srv.close();
  return { tab, casi: res };
}

const esito = {};
for (const braccio of ['verde', 'rosso']) {
  if (braccio !== 'verde' && process.env.CPM_SOLO_VERDE) continue; if (braccio === 'verde' && process.env.CPM_SOLO_ROSSO) continue;
  console.log(`\n== BRACCIO ${braccio.toUpperCase()} ==`);
  if (braccio === 'rosso') process.env.CPM_ROSSO584 = '1'; else delete process.env.CPM_ROSSO584;
  const pv = await provini(path.join(OUT, braccio)); const P = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const g = (n, b0) => { const r = P[n], b = P[b0]; return !!(r && b) && r.piede_fuori_cm - b.piede_fuori_cm >= FUORI && r.piede_dentro_cm - b.piede_dentro_cm >= DENTRO && r.u_fuori < r.u_dentro && r.imbardata_max <= YAW_MAX && r.sotto_suolo_cm <= SOTTO_MAX; };
  const bOk = g('elastico584', 'dribble') && g('elastico584~m', 'dribble~sx') && !pv.errs.length;
  console.log(`  B provini: ${pv.res.map(r => `${r.nome} fuori ${r.piede_fuori_cm}@${r.u_fuori} dentro ${r.piede_dentro_cm}@${r.u_dentro} imbardata ${r.imbardata_max} sotto ${r.sotto_suolo_cm}`).join(' | ')} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(braccio); const t = p.tab;
  const aOk = t.coll === true && t.sospesa === false && t.dis === true && t.pre === 'elastico';
  console.log(`  A tabella: ${JSON.stringify(t)} → ${aOk ? 'verde' : 'rosso'}`);
  const cOk = p.casi.length >= 2 && p.casi.every(r => r.ok);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} (${p.casi.filter(r => r.nonGiud).length} non giudicate)`);
  esito[braccio] = { a: aOk, b: bOk, c: cOk, casi: p.casi, tab: t, provini: pv.res }; rapp[braccio] = esito[braccio];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c);
const rossoOk = !r || (!r.a && !r.b && r.casi.every(x => !x.ok));
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\nelastico-584: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS elastico-584' : '❌ FAIL elastico-584');
process.exit(verdeOk && rossoOk ? 0 : 1);
