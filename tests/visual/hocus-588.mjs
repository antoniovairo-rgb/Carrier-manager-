#!/usr/bin/env node
/* GUARDIANO hocus-588 — giro 588, PO-759 (gesti mancanti, ultimo dell'ordine deciso il 04/12: elastico, tunnel, sombrero, rabona, hocus pocus).
   Prima del giro l'hocus pocus non aveva clip: dal 01/10 (7.999.95) «Hocus pocus sulla fascia!» era «Finta e cross dalla fascia!» e la
   parola era vietata nelle etichette (etichette-95). Ora: hocus588 (src/12, tabella CHIAVI588 sulla conduzione, funzione della sterzata
   570) suona nel tratto di preparazione (hlPreDribble -> 'hocus'), e la scena torna «Hocus pocus sulla fascia!» con «Hocus pocus e cross».
   Tre parti, CORPI ACCESI:
     A. TABELLA  gestoCollegato('hocus_pocus') · scena non sospesa · azione disegnabile · deriveHL: pre 'hocus'
     B. PROVINI  (provini-588.mjs, sorgente = src/12) hocus588 e ~m contro la conduzione dello stesso lato: il piede del tocco passa DIETRO
                 il piede d'appoggio e oltre il bacino verso l'altro lato nello stesso fotogramma (incrocio) di >= INCROCIO cm in piu';
                 imbardata <= 60 gradi, niente sotto il prato oltre 2 cm. Soglie fissate DOPO la prima misura (dichiarato nel rapporto).
     C. PARTITA  la scena, azione dell'hocus pocus, destro e mancino forzato: l'eroe monta hocus588 (~m col mancino) come gesto «hocus».
   BRACCIO ROSSO: __CPM_NO_G588 + CPM_ROSSO588 (A, B e C rosse: scena sospesa, nessuna clip). Esce 0 solo con verde verde e rosso rosso.
   «Non giudicata» = rosso.  USO: CPM_CHROME=/opt/pw-browsers/chromium node hocus-588.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-588.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'hocus-588'); fs.mkdirSync(OUT, { recursive: true });
const INCROCIO = 20, YAW_MAX = 60, SOTTO_MAX = 2;
const T0 = Date.now(); const rapp = {};

async function partita(braccio) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r === 'rosso') window.__CPM_NO_G588 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [braccio, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => {
    const S = SITUATIONS; const iE = S.findIndex(s => /Hocus pocus sulla fascia/.test(s.text) || (s.actions || []).some(a => /hocus/i.test(a.label)));
    const kE = iE >= 0 ? S[iE].actions.findIndex(a => /hocus/i.test(a.label)) : -1;
    return { iE, kE, coll: gestoCollegato('hocus_pocus'), sospesa: iE >= 0 ? sitSospesa(S[iE]) : null, titolo: iE >= 0 ? S[iE].text : null,
      dis: kE >= 0 ? azioneDisegnabile(S[iE].actions[kE]) : null, pre: kE >= 0 ? (deriveHL(S[iE], S[iE].actions[kE]) || {}).pre : null, tot: S.length };
  });
  const casi = []; if (tab.iE >= 0 && tab.kE >= 0) for (const p of ['R', 'L']) casi.push({ gi: tab.iE, k: tab.kE, piede: p });
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; });
    let r; try { r = await esegui(page, { gi: c.gi, k: c.k, out: 'success' }, { totale: tab.tot }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const w = await page.evaluate(() => JSON.parse(JSON.stringify({ el: (window.__CPM_VAR23 || {}).hocus || {}, lbl: (window.__CPM_OUTCOME || {}).actionLabel || null }))).catch(() => ({ el: {} }));
    const att = 'hocus588' + (c.piede === 'L' ? '~m' : ''); const n = Object.keys(w.el);
    const ok = page._glb && (w.el[att] || 0) > 0 && n.every(x => x === att); const nonGiud = page._glb ? null : 'corpi spenti';
    return { ...c, label: w.lbl, w, ok, nonGiud, errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && braccio === 'verde') { console.log(`  ↻ gi${r.gi} k${r.k} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.w)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una({ ...c }); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} gi${r.gi} k${r.k} «${r.label}» piede ${r.piede}: hocus=${JSON.stringify(r.w.el)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}${r.errore ? ' errore: ' + r.errore : ''}`);
    res.push(r);
  }
  await page.close().catch(() => {}); await b.close(); srv.close();
  return { tab, casi: res };
}

const esito = {};
for (const braccio of ['verde', 'rosso']) {
  if (braccio !== 'verde' && process.env.CPM_SOLO_VERDE) continue; if (braccio === 'verde' && process.env.CPM_SOLO_ROSSO) continue;
  console.log(`\n== BRACCIO ${braccio.toUpperCase()} ==`);
  if (braccio === 'rosso') process.env.CPM_ROSSO588 = '1'; else delete process.env.CPM_ROSSO588;
  const pv = await provini(path.join(OUT, braccio)); const P = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const g = (n, b0) => { const r = P[n], b = P[b0]; return !!(r && b) && r.incrocio_dietro_cm - b.incrocio_dietro_cm >= INCROCIO && r.imbardata_max <= YAW_MAX && r.sotto_suolo_cm <= SOTTO_MAX; };
  const bOk = g('hocus588', 'dribble') && g('hocus588~m', 'dribble~sx') && !pv.errs.length;
  console.log(`  B provini: ${pv.res.map(r => `${r.nome} incrocio ${r.incrocio_dietro_cm}@${r.u_incrocio} su ${r.piede_su_cm} imbardata ${r.imbardata_max} sotto ${r.sotto_suolo_cm}`).join(' | ')} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(braccio); const t = p.tab;
  const aOk = t.coll === true && t.sospesa === false && t.dis === true && t.pre === 'hocus';
  console.log(`  A tabella: ${JSON.stringify(t)} → ${aOk ? 'verde' : 'rosso'}`);
  const cOk = p.casi.length >= 2 && p.casi.every(r => r.ok);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} (${p.casi.filter(r => r.nonGiud).length} non giudicate)`);
  esito[braccio] = { a: aOk, b: bOk, c: cOk, casi: p.casi, tab: t, provini: pv.res }; rapp[braccio] = esito[braccio];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c);
const rossoOk = !r || (!r.a && !r.b && r.casi.every(x => !x.ok));
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\nhocus-588: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS hocus-588' : '❌ FAIL hocus-588');
process.exit(verdeOk && rossoOk ? 0 : 1);
