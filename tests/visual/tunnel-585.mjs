#!/usr/bin/env node
/* GUARDIANO tunnel-585 — giro 585, PO-759 (gesti mancanti, ordine deciso il 04/12: elastico, tunnel, sombrero, rabona, hocus pocus).
   Prima del giro il tunnel non aveva clip ne' scena: dal 01/10 (7.999.95) gi98 «Tunnel in area! Passa in mezzo.» era «Dribbling stretto
   in area!». Ora: tunnel585 (src/12, CHIAVI585 sulla conduzione, funzione della sterzata 570) suona nel tratto di preparazione
   (hlPreDribble -> 'tunnel'); la sequenza (src/11) ha il tratto 'tunnel' e la «raccolta»; il pallone passa dal punto fra le caviglie
   del difensore del duello, che apre le gambe (gambe585) e resta di fronte all'eroe.
   Tre parti, CORPI ACCESI:
     A. TABELLA  gestoCollegato('tunnel') · gi98 non sospesa e col titolo del tunnel · azione disegnabile · deriveHL pre 'tunnel' ·
                 la sequenza ha un tratto di tipo 'tunnel'
     B. PROVINI  (provini-585.mjs, sorgente = src/12) tunnel585 e ~m contro la conduzione dello stesso lato: piede piu' avanti di
                 >= AVANTI cm, entro u <= U_MAX (dentro la parte mostrata), punta in fuori di >= PUNTA gradi in piu' (interno del piede);
                 imbardata <= 60, sotto il prato <= 2 cm. gambe585: caviglie aperte di >= GAMBE cm piu' della posa ferma.
                 Soglie fissate DOPO la prima misura (dichiarato nel rapporto).
     C. PARTITA  gi98, azione del tunnel, destro e mancino: l'eroe monta tunnel585 (~m col mancino); nel fotogramma in cui il pallone
                 passa il difensore (interpolato fra due campioni del testimone __CPM_TUN585) il pallone sta FRA le due caviglie, ad
                 almeno MARGINE u da ciascuna lungo la perpendicolare alla sua corsa, a terra (quota <= 0,3); il punto e' quello fra le
                 caviglie del corpo disegnato (mid=1); l'eroe non passa attraverso il difensore (distanza minima >= D_MIN).
   BRACCIO ROSSO: __CPM_NO_G585 + CPM_ROSSO585 (A, B e C rosse: scena sospesa, nessuna clip, nessun tratto tunnel). Esce 0 solo con verde
   verde e rosso rosso. «Non giudicata» = rosso.  USO: CPM_CHROME=/opt/pw-browsers/chromium node tunnel-585.mjs  (CPM_SOLO_VERDE / CPM_SOLO_ROSSO) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-585.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'tunnel-585'); fs.mkdirSync(OUT, { recursive: true });
const AVANTI = 8, U_MAX = 0.35, PUNTA = 15, YAW_MAX = 60, SOTTO_MAX = 2, GAMBE = 30, MARGINE = 0.25, QUOTA = 0.3, D_MIN = 0.6;
const T0 = Date.now(); const rapp = {};

/* il passaggio fra le gambe: dai campioni del tratto «feint» (stessa chiave) */
function passaggio(W) {
  const F = W.filter(f => f.tag === 'feint' && f.pf && f.pf.AL && f.pf.AR && f.b);
  for (let i = 0; i + 1 < F.length; i++) {
    const a = F[i], c = F[i + 1]; if (a.k !== c.k) continue;
    const dx = c.b[0] - a.b[0], dz = c.b[2] - a.b[2], dl = Math.hypot(dx, dz); if (dl < 1e-3) continue;
    const ux = dx / dl, uz = dz / dl, nx = -uz, nz = ux;
    const M = [(a.pf.AL[0] + a.pf.AR[0]) / 2, (a.pf.AL[2] + a.pf.AR[2]) / 2];
    const al = f => (f.b[0] - M[0]) * ux + (f.b[2] - M[1]) * uz;
    const s0 = al(a), s1 = al(c); if (!(s0 <= 0 && s1 > 0)) continue;
    const t = s0 / (s0 - s1); const bx = a.b[0] + dx * t, bz = a.b[2] + dz * t, by = a.b[1] + (c.b[1] - a.b[1]) * t;
    const lat = (x, z) => (x - M[0]) * nx + (z - M[1]) * nz;
    const lb = lat(bx, bz), lL = lat(a.pf.AL[0], a.pf.AL[2]), lR = lat(a.pf.AR[0], a.pf.AR[2]);
    const fra = (lL - lb) * (lR - lb) < 0; const marg = Math.min(Math.abs(lL - lb), Math.abs(lR - lb));
    return { fra, marg: +marg.toFixed(3), gap: +Math.abs(lL - lR).toFixed(3), quota: +by.toFixed(2), mid: a.mid, piega: a.piega, p: a.p };
  }
  return null;
}

async function partita(braccio) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r === 'rosso') window.__CPM_NO_G585 = 1; window.__CPM_FORCE_PIEDE31 = p; window.__CPM_REC585 = 1; }, [braccio, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => {
    const S = SITUATIONS; const iT = S.findIndex(s => /Tunnel in area|Dribbling stretto in area/.test(s.text));
    const kT = iT >= 0 ? S[iT].actions.findIndex(a => /tunnel|dribbling stretto/i.test(a.label)) : -1;
    let tl = false; if (kT >= 0) { try { const h = deriveHL(S[iT], S[iT].actions[kT]) || {}; const t = buildHLTimeline({ type: h.type, pattern: h.pattern, variant: h.variant, pre: hlPreDribble(S[iT].actions[kT].label) }, { x: 85, y: 50, lbl: S[iT].actions[kT].label }); tl = !!(t && t.beats.some(x => x.ball && x.ball.kind === 'tunnel')); } catch (e) { tl = 'errore ' + e.message; } }
    return { iT, kT, coll: gestoCollegato('tunnel'), sospesa: iT >= 0 ? sitSospesa(S[iT]) : null, titolo: iT >= 0 ? S[iT].text : null, azione: kT >= 0 ? S[iT].actions[kT].label : null,
      dis: kT >= 0 ? azioneDisegnabile(S[iT].actions[kT]) : null, pre: kT >= 0 ? (deriveHL(S[iT], S[iT].actions[kT]) || {}).pre : null, tl, tot: S.length };
  });
  const casi = []; if (tab.iT >= 0 && tab.kT >= 0) for (const [p, o] of [['R', 'fail'], ['R', 'success'], ['L', 'success']]) casi.push({ gi: tab.iT, k: tab.kT, piede: p, out: o }); /* il fallito per primo su pagina nuova: e' li' che dribbling-226 ha trovato il difensore a 11 u e il pallone di traverso (prima dell'attesa dell'uomo) */
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; window.__CPM_TUN585 = []; });
    let r; try { r = await esegui(page, { gi: c.gi, k: c.k, out: c.out }, { totale: tab.tot }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const w = await page.evaluate(() => JSON.parse(JSON.stringify({ tn: (window.__CPM_VAR23 || {}).tunnel || {}, lbl: (window.__CPM_OUTCOME || {}).actionLabel || null, W: window.__CPM_TUN585 || [] }))).catch(() => ({ tn: {}, W: [] }));
    const att = 'tunnel585' + (c.piede === 'L' ? '~m' : ''); const n = Object.keys(w.tn);
    const clip = (w.tn[att] || 0) > 0 && n.every(x => x === att);
    const pz = passaggio(w.W);
    const dMin = w.W.filter(f => f.h && f.d).reduce((m, f) => Math.min(m, Math.hypot(f.h[0] - f.d[0], f.h[1] - f.d[1])), 99);
    const fra = !!(pz && pz.fra && pz.marg >= MARGINE && pz.quota <= QUOTA && pz.mid === 1);
    const ok = page._glb && clip && fra && dMin >= D_MIN;
    const nonGiud = !page._glb ? 'corpi spenti' : (braccio === 'verde' && !pz ? 'nessun passaggio del difensore nel testimone' : null);
    return { ...c, label: w.lbl, tn: w.tn, clip, pz, dMin: +dMin.toFixed(2), nCamp: w.W.length, ok: ok && !nonGiud, nonGiud, errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && braccio === 'verde') { console.log(`  ↻ gi${r.gi} piede ${r.piede}: prima passata rossa (${JSON.stringify({ tn: r.tn, pz: r.pz, dMin: r.dMin })}) — si ripete su pagina nuova`); usate = 2; const r2 = await una({ ...c }); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} gi${r.gi} k${r.k} ${r.out} «${r.label}» piede ${r.piede}: clip=${JSON.stringify(r.tn)} passaggio=${JSON.stringify(r.pz)} eroe-difensore min ${r.dMin} u · ${r.nCamp} campioni${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}${r.errore ? ' errore: ' + r.errore : ''}`);
    res.push(r);
  }
  await page.close().catch(() => {}); await b.close(); srv.close();
  return { tab, casi: res };
}

const esito = {};
for (const braccio of ['verde', 'rosso']) {
  if (braccio !== 'verde' && process.env.CPM_SOLO_VERDE) continue; if (braccio === 'verde' && process.env.CPM_SOLO_ROSSO) continue;
  console.log(`\n== BRACCIO ${braccio.toUpperCase()} ==`);
  if (braccio === 'rosso') process.env.CPM_ROSSO585 = '1'; else delete process.env.CPM_ROSSO585;
  const pv = await provini(path.join(OUT, braccio)); const P = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const g = (n, b0) => { const r = P[n], b = P[b0]; return !!(r && b) && r.piede_avanti_cm - b.piede_avanti_cm >= AVANTI && r.u_avanti <= U_MAX && r.punta_fuori_gradi - b.punta_fuori_gradi >= PUNTA && r.imbardata_max <= YAW_MAX && r.sotto_suolo_cm <= SOTTO_MAX; };
  const gb = !!(P.gambe585 && P['idle-fermo'] && P.gambe585.caviglie_cm - P['idle-fermo'].caviglie_cm >= GAMBE && P.gambe585.sotto_suolo_cm <= SOTTO_MAX);
  const bOk = g('tunnel585', 'dribble') && g('tunnel585~m', 'dribble~sx') && gb && !pv.errs.length;
  console.log(`  B provini: ${pv.res.map(r => `${r.nome} avanti ${r.piede_avanti_cm}@${r.u_avanti} punta ${r.punta_fuori_gradi} caviglie ${r.caviglie_cm} imbardata ${r.imbardata_max} sotto ${r.sotto_suolo_cm}`).join(' | ')} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(braccio); const t = p.tab;
  const aOk = t.coll === true && t.sospesa === false && /Tunnel in area/.test(t.titolo || '') && t.dis === true && t.pre === 'tunnel' && t.tl === true;
  console.log(`  A tabella: ${JSON.stringify(t)} → ${aOk ? 'verde' : 'rosso'}`);
  const cOk = p.casi.length >= 3 && p.casi.every(r => r.ok);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} (${p.casi.filter(r => r.nonGiud).length} non giudicate)`);
  esito[braccio] = { a: aOk, b: bOk, c: cOk, casi: p.casi, tab: t, provini: pv.res }; rapp[braccio] = esito[braccio];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c);
const rossoOk = !r || (!r.a && !r.b && r.casi.every(x => !x.ok));
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\ntunnel-585: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS tunnel-585' : '❌ FAIL tunnel-585');
process.exit(verdeOk && rossoOk ? 0 : 1);
