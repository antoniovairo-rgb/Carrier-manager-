#!/usr/bin/env node
/* GUARDIANO sombrero-586 — giro 586, PO-759 (gesti mancanti, ordine deciso il 04/12: elastico, tunnel, sombrero, rabona, hocus pocus).
   Prima del giro il sombrero non aveva ne' clip ne' scena (le parole erano in GESTI_PROMESSI ma nessuna azione le usava). Ora:
   sombrero586 (src/12, tabella CHIAVI586 sulla conduzione, funzione della sterzata 570) suona nel tratto «feint» di DRIBBLE_SHOT
   (hlPreDribble -> 'sombrero'), il pallone in quel tratto fa una parabola sopra il difensore che resta fermo, e in «Roulette sul
   difensore!» la seconda azione e' «Sombrero sul difensore e tiro» (era «Finta, scatto e tiro», stesse stat ed esiti).
   Tre parti, CORPI ACCESI:
     A. TABELLA  gestoCollegato('sombrero') · azione disegnabile · hlPreDribble = 'sombrero' · copione: tratto feint di 0,7 s
     B. PROVINI  (provini-586.mjs) sombrero586 e ~m contro la conduzione dello stesso lato: il piede sale >= SU cm in piu', DAVANTI
                 al corpo (>= AVANTI cm al massimo della quota), busto indietro >= BUSTO gradi, sotto il prato <= 2 cm.
     C. PARTITA  la scena, azione del sombrero, destro e mancino: l'eroe monta sombrero586 (~m col mancino) E il pallone passa SOPRA
                 la testa del difensore (testimone __CPM_SOMB586: nei fotogrammi col pallone entro 1 u dal difensore in pianta, quota
                 del pallone >= testa + 0,3) e a fine tratto e' al piede dell'eroe (<= 1,2 u).
   BRACCIO ROSSO: __CPM_NO_G586 + CPM_ROSSO586 (A, B e C rosse). Esce 0 solo con verde verde e rosso rosso. «Non giudicata» = rosso.
   USO: CPM_CHROME=/opt/pw-browsers/chromium node sombrero-586.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-586.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'sombrero-586'); fs.mkdirSync(OUT, { recursive: true });
const SU = 20, AVANTI = 40, BUSTO = 10, SOTTO_MAX = 2, MARGINE = 0.3, VICINO = 1.0, FINE = 1.2;
const T0 = Date.now(); const rapp = {};

async function partita(braccio) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r === 'rosso') window.__CPM_NO_G586 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [braccio, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => {
    const S = SITUATIONS; const iE = S.findIndex(s => /Roulette sul difensore/.test(s.text));
    const kE = iE >= 0 ? S[iE].actions.findIndex(a => /sombrero/i.test(a.label)) : -1; const a = kE >= 0 ? S[iE].actions[kE] : null;
    let feint = null; try { const h = deriveHL(S[iE], a); const tl = buildHLTimeline({ type: h.type, pattern: h.pattern, variant: h.variant, pre: hlPreDribble(a.label) }, { x: 70, y: 50, lbl: a.label }); const f = tl.beats.find(b => b.tag === 'feint'); feint = f ? f.dur : null; } catch (e) { feint = 'errore ' + e.message; }
    return { iE, kE, coll: gestoCollegato('sombrero'), titolo: iE >= 0 ? S[iE].text : null, label: a ? a.label : null,
      dis: a ? azioneDisegnabile(a) : null, pre: a ? hlPreDribble(a.label) : null, feint, tot: S.length };
  });
  const casi = []; if (tab.iE >= 0 && tab.kE >= 0) for (const p of ['R', 'L']) casi.push({ gi: tab.iE, k: tab.kE, piede: p });
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; window.__CPM_SOMB586 = []; });
    let r; try { r = await esegui(page, { gi: c.gi, k: c.k, out: 'success' }, { totale: tab.tot }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const w = await page.evaluate(() => JSON.parse(JSON.stringify({ el: (window.__CPM_VAR23 || {}).sombrero || {}, W: (window.__CPM_SOMB586 || []).slice(), lbl: (window.__CPM_OUTCOME || {}).actionLabel || null }))).catch(() => ({ el: {} }));
    const att = 'sombrero586' + (c.piede === 'L' ? '~m' : ''); const n = Object.keys(w.el);
    /* il pallone sopra il difensore: fotogrammi col pallone entro VICINO u in pianta dal difensore, quota contro la sua testa */
    const W = w.W || []; const sopra = W.filter(x => x.dx != null && x.hy != null && Math.hypot(x.bx - x.dx, x.bz - x.dz) <= VICINO);
    const scarto = sopra.length ? Math.min(...sopra.map(x => x.by - x.hy)) : null; const picco = W.length ? Math.max(...W.map(x => x.by)) : null;
    const ult = W.length ? W[W.length - 1] : null; const fine = ult ? Math.hypot(ult.bx - ult.hx, ult.bz - ult.hz) : null;
    const testa = sopra.length ? Math.max(...sopra.map(x => x.hy)) : null;
    w.mis = { fotogrammi: W.length, sopra: sopra.length, picco: picco == null ? null : +picco.toFixed(2), testa: testa == null ? null : +testa.toFixed(2), scarto: scarto == null ? null : +scarto.toFixed(2), fine: fine == null ? null : +fine.toFixed(2), pmax: ult ? ult.p : null };
    if (process.env.CPM_DEBUG586) console.log('    W ' + JSON.stringify(W.filter((x, i) => i % 2 === 0)));
    delete w.W;
    const palla = sopra.length >= 1 && scarto >= MARGINE && fine != null && fine <= FINE;
    const ok = page._glb && (w.el[att] || 0) > 0 && n.every(x => x === att) && palla; const nonGiud = page._glb ? null : 'corpi spenti';
    return { ...c, label: w.lbl, w, ok, nonGiud, errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && braccio === 'verde') { console.log(`  ↻ gi${r.gi} k${r.k} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.w)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una({ ...c }); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} gi${r.gi} k${r.k} «${r.label}» piede ${r.piede}: sombrero=${JSON.stringify(r.w.el)} pallone=${JSON.stringify(r.w.mis)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}${r.errore ? ' errore: ' + r.errore : ''}`);
    res.push(r);
  }
  await page.close().catch(() => {}); await b.close(); srv.close();
  return { tab, casi: res };
}

const esito = {};
for (const braccio of ['verde', 'rosso']) {
  if (braccio !== 'verde' && process.env.CPM_SOLO_VERDE) continue; if (braccio === 'verde' && process.env.CPM_SOLO_ROSSO) continue;
  console.log(`\n== BRACCIO ${braccio.toUpperCase()} ==`);
  if (braccio === 'rosso') process.env.CPM_ROSSO586 = '1'; else delete process.env.CPM_ROSSO586;
  const pv = await provini(path.join(OUT, braccio)); const P = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const g = (n, b0) => { const r = P[n], b = P[b0]; return !!(r && b) && r.piede_su_cm - b.piede_su_cm >= SU && r.avanti_su_cm >= AVANTI && r.busto_indietro >= BUSTO && r.sotto_suolo_cm <= SOTTO_MAX; };
  const bOk = g('sombrero586', 'dribble') && g('sombrero586~m', 'dribble~sx') && !pv.errs.length;
  console.log(`  B provini: ${pv.res.map(r => `${r.nome} su ${r.piede_su_cm}@${r.u_su} avanti ${r.avanti_su_cm} busto ${r.busto_indietro} sotto ${r.sotto_suolo_cm}`).join(' | ')} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(braccio); const t = p.tab;
  const aOk = t.coll === true && t.dis === true && t.pre === 'sombrero' && t.feint === 0.7;
  console.log(`  A tabella: ${JSON.stringify(t)} → ${aOk ? 'verde' : 'rosso'}`);
  const cOk = p.casi.length >= 2 && p.casi.every(r => r.ok);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} (${p.casi.filter(r => r.nonGiud).length} non giudicate)`);
  esito[braccio] = { a: aOk, b: bOk, c: cOk, casi: p.casi, tab: t, provini: pv.res }; rapp[braccio] = esito[braccio];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c);
const rossoOk = !r || (!r.a && !r.b && r.casi.every(x => !x.ok));
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\nsombrero-586: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS sombrero-586' : '❌ FAIL sombrero-586');
process.exit(verdeOk && rossoOk ? 0 : 1);
