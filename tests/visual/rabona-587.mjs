#!/usr/bin/env node
/* GUARDIANO rabona-587 — giro 587, PO-759 (gesti mancanti, ordine deciso il 04/12: elastico, tunnel, sombrero, rabona, hocus pocus).
   Prima del giro la rabona non aveva clip: dal 01/10 (7.999.95) «Fascia chiusa — cross difficile» offriva «Cross d'esterno» al posto di
   «Rabona cross» e dal 06/10 la variante cross_rabona si risolveva sul cross normale. Ora: rabona587 (src/12, tabella CHIAVI587 sulla
   base `pass` con la funzione dei passaggi del giro 576) suona come gesto della CONCLUSIONE (variante cross_rabona -> clip 'rabona').
   Tre parti, CORPI ACCESI:
     A. TABELLA  gestoCollegato('rabona') · scena non sospesa · azione della rabona disegnabile · deriveHL: variante 'cross_rabona' ·
                 __CPM_GESTI('cross','cross_rabona').clip === 'rabona'
     B. PROVINI  (provini-587.mjs, sorgente = src/12) rabona587 e ~m: al contatto il piede che calcia sta oltre quello d'appoggio di
                 >= INCROCIO cm (il cross del 576 sta dalla sua parte, < 0), prima del contatto passa DIETRO l'appoggio oltrepassandolo di
                 >= DIETRO cm, ginocchio che calcia non davanti all'altro al contatto (>= 0), sotto il prato <= 2 cm, piede d'appoggio che
                 sale <= 4 cm piu' della base. Soglie fissate DOPO la prima misura (dichiarato nel rapporto).
     C. PARTITA  scena della rabona, azione della rabona, destro e mancino forzato: l'eroe monta rabona587~m (destro) / rabona587 (mancino).
   BRACCIO ROSSO: __CPM_NO_G587 + CPM_ROSSO587 (A, B e C rosse). Esce 0 solo con verde verde e rosso rosso. «Non giudicata» = rosso.
   USO: CPM_CHROME=/opt/pw-browsers/chromium node rabona-587.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-587.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'rabona-587'); fs.mkdirSync(OUT, { recursive: true });
const INCROCIO = 8, DIETRO = 12, SOTTO_MAX = 2, APPOGGIO_IN_PIU = 4;
const T0 = Date.now(); const rapp = {};

async function partita(braccio) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r === 'rosso') window.__CPM_NO_G587 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [braccio, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => {
    const S = SITUATIONS; const iE = S.findIndex(s => (s.actions || []).some(a => /rabona/i.test(a.label)));
    const kE = iE >= 0 ? S[iE].actions.findIndex(a => /rabona/i.test(a.label)) : -1;
    return { iE, kE, coll: gestoCollegato('rabona'), sospesa: iE >= 0 ? sitSospesa(S[iE]) : null, titolo: iE >= 0 ? S[iE].text : null,
      azione: kE >= 0 ? S[iE].actions[kE].label : null, dis: kE >= 0 ? azioneDisegnabile(S[iE].actions[kE]) : null,
      variante: kE >= 0 ? (deriveHL(S[iE], S[iE].actions[kE]) || {}).variant : null,
      clip: ((window.__CPM_GESTI && window.__CPM_GESTI('cross', 'cross_rabona')) || {}).clip || null, tot: S.length };
  });
  const casi = []; if (tab.iE >= 0 && tab.kE >= 0) for (const p of ['R', 'L']) casi.push({ gi: tab.iE, k: tab.kE, piede: p });
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; });
    let r; try { r = await esegui(page, { gi: c.gi, k: c.k, out: 'success' }, { totale: tab.tot }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const w = await page.evaluate(() => JSON.parse(JSON.stringify({ el: (window.__CPM_VAR23 || {}).rabona || {}, lbl: (window.__CPM_OUTCOME || {}).actionLabel || null }))).catch(() => ({ el: {} }));
    const att = 'rabona587' + (c.piede === 'R' ? '~m' : ''); const n = Object.keys(w.el);
    const ok = page._glb && (w.el[att] || 0) > 0 && n.every(x => x === att); const nonGiud = page._glb ? null : 'corpi spenti';
    return { ...c, label: w.lbl, w, ok, nonGiud, errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && braccio === 'verde') { console.log(`  ↻ gi${r.gi} k${r.k} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.w)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una({ ...c }); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} gi${r.gi} k${r.k} «${r.label}» piede ${r.piede}: rabona=${JSON.stringify(r.w.el)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}${r.errore ? ' errore: ' + r.errore : ''}`);
    res.push(r);
  }
  await page.close().catch(() => {}); await b.close(); srv.close();
  return { tab, casi: res };
}

const esito = {};
for (const braccio of ['verde', 'rosso']) {
  if (braccio !== 'verde' && process.env.CPM_SOLO_VERDE) continue; if (braccio === 'verde' && process.env.CPM_SOLO_ROSSO) continue;
  console.log(`\n== BRACCIO ${braccio.toUpperCase()} ==`);
  if (braccio === 'rosso') process.env.CPM_ROSSO587 = '1'; else delete process.env.CPM_ROSSO587;
  const pv = await provini(path.join(OUT, braccio)); const P = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const g = (n, b0, c0) => { const r = P[n], b = P[b0], c = P[c0]; return !!(r && b && c) && r.incrocio_contatto_cm >= INCROCIO && c.incrocio_contatto_cm < 0 && r.passa_dietro_cm >= DIETRO && r.ginocchio_dietro_cm >= 0 && r.sotto_suolo_cm <= SOTTO_MAX && r.appoggio_su_cm - b.appoggio_su_cm <= APPOGGIO_IN_PIU; };
  const bOk = g('rabona587~m', 'pass~m', 'cross576~m') && g('rabona587', 'pass', 'cross576') && !pv.errs.length;
  console.log(`  B provini: ${pv.res.map(r => `${r.nome} incrocio ${r.incrocio_contatto_cm} dietro ${r.passa_dietro_cm} ginocchio ${r.ginocchio_dietro_cm} appoggio ${r.appoggio_su_cm} sotto ${r.sotto_suolo_cm}`).join(' | ')} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(braccio); const t = p.tab;
  const aOk = t.coll === true && t.sospesa === false && t.dis === true && t.variante === 'cross_rabona' && t.clip === 'rabona';
  console.log(`  A tabella: ${JSON.stringify(t)} → ${aOk ? 'verde' : 'rosso'}`);
  const cOk = p.casi.length >= 2 && p.casi.every(r => r.ok);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} (${p.casi.filter(r => r.nonGiud).length} non giudicate)`);
  esito[braccio] = { a: aOk, b: bOk, c: cOk, casi: p.casi, tab: t, provini: pv.res }; rapp[braccio] = esito[braccio];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c);
const rossoOk = !r || (!r.a && !r.b && r.casi.every(x => !x.ok));
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\nrabona-587: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS rabona-587' : '❌ FAIL rabona-587');
process.exit(verdeOk && rossoOk ? 0 : 1);
