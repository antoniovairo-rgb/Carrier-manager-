#!/usr/bin/env node
/* [giro 577 PO-757 — ESULTANZE FATTE DA NOI, COMPAGNI CHE PARTECIPANO] Guardiano, CORPI 3D ACCESI.
   A. SCELTA (pura, pickCelebration): su 4 intensita' x 40 semi le voci con una clip nostra escono tutte e cinque; due gol di fila
      mai la stessa esultanza. Rosso: nessuna voce con clip nostra.
   B. POSE (provini-577, stessa sorgente di src/12, corpo lod1): per ogni clip nostra piedi mai sopra la posa ferma (<= 1 cm) e
      niente sotto il prato (<= 2 cm); ogni posa tenuta dell'eroe dista >= 20 cm (somma delle due mani) dalle altre e dalle tre del
      pacchetto; e il suo gesto si legge: aeroplano mani a quote diverse >= 25 cm · orecchie mani a <= 30 cm dalla testa · stemma mano
      destra a <= 18 cm dal petto sinistro e l'altra sopra la testa · applauso e pugni ritmo >= 10 cm · abbraccio mani avanti >= 25 cm
      e fra loro <= 45 cm · cinque una mano a non piu' di 10 cm sotto la testa. Soglie fissate DOPO la prima misura (dichiarato nel
      rapporto del giro 577).
   C. PARTITA (gol forzati con l'esultanza imposta, una per voce nostra, poi una festa che parte con l'esultanza ancora in corso):
      testimone __CPM_G577W (fotogrammi con una clip nostra tenuta, per eroe / compagni / cerimonia). Verde: l'eroe suona la clip
      chiesta in almeno 4 voci su 5, i compagni suonano abbraccio o cinque, e nella cerimonia l'eroe NON resta sulla clip
      d'esultanza (<= 2 fotogrammi: PO-764, la cerimonia non deve trovare l'esultanza montata). Rosso __CPM_NO_G577: niente di tutto
      questo (zero fotogrammi). «Non giudicato» = rosso. Braccio e motivo stampati per ultimi.
   Uso: node esultanze-577.mjs  ·  CPM_BRACCI=verde|rosso (corsa parziale) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { provini } from './provini-577.mjs';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const QUI = path.dirname(fileURLToPath(import.meta.url));
const VOCI = { airplane: 'aereo577', cup_ears: 'orecchie577', badge_tap: 'petto577', applause: 'applauso577', fists_roar: 'pugni577' };
const BR = (process.env.CPM_BRACCI || 'verde,rosso').split(',');
const why = []; const ok = (c, m) => { console.log((c ? 'ok   ' : 'NO   ') + m); if (!c) why.push(m); return c; };

/* ---------- B. pose (fuori dalla partita) */
async function pose(rosso) {
  if (rosso) process.env.CPM_ROSSO577 = '1'; else delete process.env.CPM_ROSSO577;
  const r = await provini(path.join(QUI, 'out', 'provini-577' + (rosso ? '-rosso' : '')), false);
  const M = Object.fromEntries(r.res.filter(x => !x.mancante).map(x => [x.nome, x]));
  return { M, errs: r.errs };
}
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function giudicaPose(M) {
  const e = [];
  const nostre = Object.keys(M).filter(n => /577$/.test(n));
  if (nostre.length < 7) e.push(`clip nostre costruite ${nostre.length}/7`);
  for (const n of nostre) { const x = M[n]; if (x.piedi_su_cm > 1) e.push(`${n}: piedi su ${x.piedi_su_cm} cm`); if (x.sotto_suolo_cm > 2) e.push(`${n}: sotto il prato ${x.sotto_suolo_cm} cm`); }
  const eroe = ['aereo577', 'orecchie577', 'petto577', 'applauso577', 'pugni577'].filter(n => M[n]);
  const conf = eroe.concat(['mx-victory-jump', 'mx-victory', 'mx-fist-pump'].filter(n => M[n]));
  let dmin = 1e9, cop = '';
  for (const a of eroe) for (const b of conf) { if (a === b) continue; const d = d3(M[a].manoL, M[b].manoL) + d3(M[a].manoR, M[b].manoR); if (d < dmin) { dmin = d; cop = a + '/' + b; } }
  if (eroe.length && dmin < 20) e.push(`due pose troppo simili: ${cop} ${dmin.toFixed(1)} cm`);
  const c = (n, f, m) => { if (M[n] && !f(M[n])) e.push(`${n}: ${m}`); };
  c('aereo577', x => Math.abs(x.manoL[2] - x.manoR[2]) >= 25, 'mani alla stessa quota (niente virata)');
  c('orecchie577', x => x.mano_orecchio_cm <= 30, 'mani lontane dalla testa');
  c('petto577', x => x.mano_petto_cm <= 18 && x.mani_testa_cm > 0, 'mano non sul petto o braccio non al cielo');
  c('applauso577', x => x.ritmo_cm >= 10, 'niente ritmo');
  c('pugni577', x => x.ritmo_cm >= 10, 'niente ritmo');
  c('abbraccio577', x => x.manoL[0] >= 25 && x.manoR[0] >= 25 && Math.abs(x.manoL[1] - x.manoR[1]) <= 45, 'braccia non avanti a chiudersi');
  c('cinque577', x => x.mani_testa_cm >= -10, 'mano non alzata');
  return { e, dmin: +dmin.toFixed(1) };
}

/* ---------- A + C. scelta e partita */
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function partita(rosso) {
  const page = await b.newPage({ viewport: { width: 380, height: 300 } }); await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_G577W = {}; if (r) window.__CPM_NO_G577 = 1; }, rosso);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 140)));
  await openMatch(page, port, { name: rosso ? 'Esulta577r' : 'Esulta577' }); await sleep(1400);
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 60000 }).catch(() => {});
  const scelta = await page.evaluate(() => {
    const gc = window.goalContext, pc = window.pickCelebration; const visti = {}; let doppie = 0;
    for (const h of [[10, 0, 0], [70, 0, 1], [86, 1, 1], [88, 1, 1]]) { let rec = [], prev = null;
      for (let sd = 0; sd < 40; sd++) { const c = gc({ by: 'hero', minute: h[0], usBefore: h[1], themBefore: h[2] });
        const p = pc(c, { clips: { lift: true }, space: { toCrowd: 30, toCorner: 30, toMates: 6, matesNear: 3 }, recent: rec, seed: sd * 7 + 1 });
        if (p.gesto) visti[p.gesto] = (visti[p.gesto] | 0) + 1; if (prev === p.id) doppie++; prev = p.id; rec.push(p.id); if (rec.length > 3) rec.shift(); } }
    return { visti, doppie };
  });
  const gis = await page.evaluate(L => { const o = [], S = window.__CPM_SITS || []; for (let i = 0; i < S.length && o.length < L; i++) { const s = S[i]; if (s && s.actions && s.actions[0] && s.actions[0].rew === 'goal' && !s.def) o.push(i); } return o; }, 6);
  /* l'intensita' si IMPONE (2 = gol decisivo): dal secondo gol forzato il punteggio farebbe una goleada (intensita' 0), dove i compagni per
     regola non reagiscono, e il braccio dei compagni resterebbe non giudicato */
  await page.evaluate(() => { const g = window.goalContext; window.goalContext = function (c) { const r = g(c); return r && r.tier !== 'OWN_GOAL' ? { ...r, heat: 2, tier: 'DECISIVE' } : r; }; });
  await page.evaluate(() => { const o = window.pickCelebration; window.pickCelebration = function (c, opt) { const id = window.__G577_PICK; const x = id && (window.CELEBRATIONS || []).find(y => y.id === id && !(y.gesto && window.__CPM_NO_G577)); return x || o(c, opt); }; });
  const voci = Object.keys(VOCI); const ris = [];
  for (let k = 0; k < voci.length && k < gis.length; k++) {
    const id = voci[k];
    await page.evaluate(([g, p]) => { window.__CPM_G577W = {}; window.__G577_PICK = p; window.__CPM_CELEB = null; window.__CPM_CELDONE84 = 0; window.__CPM_FORCED_MODE = true; window.__CPM_FORCE_SIT(g, true); }, [gis[k], id]);
    await sleep(700);
    await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; try { window.__CPM_RESOLVE(0); } catch (e) {} });
    await page.waitForFunction(() => window.__CPM_CELDONE84 === 1, null, { timeout: 150000 }).catch(() => {});
    const W = await page.evaluate(() => ({ w: window.__CPM_G577W, c: window.__CPM_CELEB && window.__CPM_CELEB.pick }));
    ris.push({ id, scelta: W.c, w: W.w }); console.log(`  ${rosso ? 'rosso' : 'verde'} gi${gis[k]} ${id} (scelta ${W.c}) ${JSON.stringify(W.w)}`);
  }
  /* PO-764: la festa parte con l'esultanza ancora in corso */
  let cer = null;
  if (gis.length > voci.length) {
    await page.evaluate(([g]) => { window.__G577_PICK = 'badge_tap'; window.__CPM_CELEB = null; window.__CPM_CELDONE84 = 0; window.__CPM_FORCED_MODE = true; window.__CPM_FORCE_SIT(g, true); }, [gis[voci.length]]);
    await sleep(700);
    await page.evaluate(() => { window.__CPM_G577W = {}; window.__CPM_FORCE_OUTCOME = 'success'; try { window.__CPM_RESOLVE(0); } catch (e) {} });
    await page.waitForFunction(() => Object.keys(window.__CPM_G577W || {}).some(k => /^eroe:/.test(k)) || window.__CPM_CELDONE84 === 1, null, { timeout: 120000 }).catch(() => {});
    const prima = await page.evaluate(() => JSON.stringify(window.__CPM_G577W));
    await page.evaluate(() => { window.__CPM_CER_HOLD = 1; window.__CPM_FORCE_CEREMONY({ light: true }); });
    await page.waitForFunction(() => (window.__CPM_CERT || 0) > 3, null, { timeout: 120000, polling: 500 }).catch(() => {});
    cer = await page.evaluate(() => Object.entries(window.__CPM_G577W || {}).filter(([k]) => /^cer:eroe:/.test(k)).reduce((a, [, v]) => a + v, 0));
    const t = await page.evaluate(() => window.__CPM_CERT || 0);
    console.log(`  ${rosso ? 'rosso' : 'verde'} festa dopo esultanza in corso: prima ${prima} · cerimonia ${t.toFixed ? t.toFixed(1) : t}s di scena · fotogrammi eroe con clip nostra ${cer}`);
  }
  await page.close();
  return { scelta, ris, cer, errors };
}

const out = {};
for (const br of BR) {
  const rosso = br === 'rosso';
  console.log(`\n── ${rosso ? 'ROSSO __CPM_NO_G577' : 'VERDE'} ──`);
  const P = await pose(rosso); const G = giudicaPose(P.M); const Pa = await partita(rosso);
  console.log(`  pose: distanza minima fra pose ${G.dmin} cm · ${G.e.length ? G.e.join(' · ') : 'tutte leggibili'}`);
  console.log(`  scelta: ${JSON.stringify(Pa.scelta)}`);
  const eroeOk = Pa.ris.filter(r => (r.w['eroe:' + VOCI[r.id]] | 0) > 0).length;
  const comp = Pa.ris.reduce((a, r) => a + Object.entries(r.w).filter(([k]) => /^comp:/.test(k)).reduce((s, [, v]) => s + v, 0), 0);
  const nostreFr = Pa.ris.reduce((a, r) => a + Object.values(r.w).reduce((s, v) => s + v, 0), 0);
  out[br] = { G, Pa, eroeOk, comp, nostreFr, errs: P.errs.concat(Pa.errors) };
}
await Promise.race([b.close(), sleep(5000)]); srv.close();
console.log('');
if (out.verde) { const v = out.verde;
  ok(Object.keys(v.Pa.scelta.visti).length === 5 && v.Pa.scelta.doppie === 0, `VERDE scelta: cinque esultanze nostre escono (${JSON.stringify(v.Pa.scelta.visti)}), due di fila uguali ${v.Pa.scelta.doppie}`);
  ok(!v.G.e.length, `VERDE pose: ${v.G.e.length ? v.G.e.join(' · ') : 'ogni posa si legge, distanza minima ' + v.G.dmin + ' cm'}`);
  ok(v.Pa.ris.length >= 5 && v.eroeOk >= 4, `VERDE partita: l'eroe suona la clip chiesta in ${v.eroeOk}/${v.Pa.ris.length} gol`);
  ok(v.comp > 0, `VERDE partita: fotogrammi dei compagni con abbraccio o cinque ${v.comp}`);
  ok(v.Pa.cer != null && v.Pa.cer <= 2, `VERDE cerimonia dopo esultanza in corso: eroe sulla clip d'esultanza ${v.Pa.cer} fotogrammi (<= 2)`);
  ok(!v.errs.length, `VERDE pageerror ${v.errs.length}${v.errs.length ? ': ' + v.errs[0] : ''}`); }
if (out.rosso) { const r = out.rosso;
  ok(Object.keys(r.Pa.scelta.visti).length === 0 && r.nostreFr === 0 && r.comp === 0 && Object.keys(r.G.e).length > 0, `ROSSO cade: voci nostre ${Object.keys(r.Pa.scelta.visti).length}, fotogrammi con clip nostra ${r.nostreFr}, compagni ${r.comp}, pose ${r.G.e.length ? 'assenti' : 'presenti'}`);
  ok(r.Pa.ris.length >= 5, `ROSSO giudicato: ${r.Pa.ris.length} gol`); }
const tutti = BR.includes('verde') && BR.includes('rosso');
console.log(why.length ? '\n❌ ESULTANZE-577: FALLITO' : '\n✅ ESULTANZE-577: verde e rosso come attesi');
console.log(`BRACCI ${BR.join('+')} · MOTIVO ${why.length ? why.join(' · ') : 'nessuno'}${tutti ? '' : ' · corsa PARZIALE: non vale come verdetto'}`);
process.exit(tutti && !why.length ? 0 : 1);
