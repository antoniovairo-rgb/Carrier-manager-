#!/usr/bin/env node
/* GUARDIANO passaggi-576 — giro 576, PO-756 (censimento gesti PO-754, 04/12: passaggio corto, lancio, cross e tacco «fatti da noi»).
   Prima del giro: compagni, passaggio corto e tacco suonavano `pass` (calcio da fermo, quasi solo la gamba che si sposta: misurato
   qui, provini-576: caricamento 0 cm, busto dritto); lancio e cross dell'eroe il tiro in corsa (decisione «rincorsa», 7.999.144),
   cioe' lo stesso gesto del tiro. Ora ognuno ha la sua clip, costruita al caricamento con la funzione della sterzata (_passo576, src/12).
   Tre parti, CORPI ACCESI (GLB):
     A. TABELLA   __CPM_GESTI: pass_ground → shortPass, pass_lofted → longPass, cross → cross (le chiavi su cui sono montati i gesti nuovi)
     B. PROVINI   (provini-576.mjs, sorgente = src/12) le clip esistono destre e specchiate, con le misure al contatto CONTRO LA LORO
                  BASE (stesso corpo, stessa base): corto punta aperta >= APRE gradi; lancio caricamento OPPURE gamba che sale dopo il contatto
                  >= +CARICA cm, e busto indietro >= +INDIETRO gradi (sul tiro in corsa la gamba e' gia' tutta dietro: li' conta la salita); cross busto lontano dal pallone >= +LONTANO gradi e accompagnamento incrociato >= +INCROCIO cm;
                  tacco piede dietro il corpo al contatto (<= -DIETRO cm). Tutte: niente sotto il prato oltre 2 cm, piede d'appoggio che
                  non sale piu' della base (+1 cm). Specchio = stesse misure (entro 0,5).
     C. PARTITA   scene di passaggio a terra, lancio e cross provocate (destro e mancino forzato): l'eroe suona (testimone __CPM_G576,
                  dopo lo scambio col tiro in corsa) solo clip nostre per shortPass/longPass/cross, del piede giusto.
   BRACCIO ROSSO (window.__CPM_NO_G576, CPM_ROSSO576=1 per i provini): le clip non si costruiscono, le scene suonano `pass` e il tiro in
   corsa — il guardiano DEVE trovare la C rossa su tutte le scene giudicate e la B senza clip. Esce 0 solo con verde verde E rosso rosso.
   «Non giudicata» = rosso. Una scena rossa nel verde si ripete UNA volta su pagina nuova (dichiarato).
   Soglie fissate DOPO la prima misura (dichiarato nel rapporto).
   USO: CPM_CHROME=/opt/pw-browsers/chromium node passaggi-576.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-576.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'passaggi-576'); fs.mkdirSync(OUT, { recursive: true });
const APRE = 30, CARICA = 15, INDIETRO = 5, LONTANO = 5, INCROCIO = 15, DIETRO = 20, SOTTO_MAX = 2;
const T0 = Date.now();
const rapp = {};
const NOSTRE = { shortPass: /^corto576/, longPass: /^lancio576/, cross: /^cross576/ };

async function partita(rosso) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r) window.__CPM_NO_G576 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [rosso, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => { const g = (f, v) => { const x = window.__CPM_GESTI && window.__CPM_GESTI(f, v); return x ? x.clip : null; };
    return { pass_ground: g('pass', 'pass_ground'), pass_lofted: g('pass', 'pass_lofted'), cross: g('cross', 'cross_far_post') }; });
  /* catalogo: azioni dell'eroe che deriveHL traduce in passaggio a terra, lancio o cross (scene offensive) */
  const cat = await page.evaluate(() => { const out = []; SITUATIONS.forEach((s, gi) => { if (s.type === 'def') return; (s.actions || []).forEach((a, k) => {
    let h = {}; try { h = deriveHL(s, a) || {}; } catch (e) {} const v = h.variant || 'base';
    const g = h.type === 'cross' && v !== 'cross_cutback' ? 'cross' : (h.type === 'pass' && (v === 'pass_ground' || v === 'one_two') ? 'shortPass' : (h.type === 'pass' && v === 'pass_lofted' ? 'longPass' : null));
    if (g) out.push({ gi, k, label: a.label, g, fam: h.type }); }); }); return out; });
  const TOT = await page.evaluate(() => SITUATIONS.length);
  const casi = [];
  for (const g of ['shortPass', 'longPass', 'cross']) { const c = cat.filter(x => x.g === g); const sc = [c[0], c[Math.floor(c.length / 2)]].filter(Boolean);
    console.log(`  catalogo ${g}: ${c.length} azioni (scelte gi${sc.map(x => x.gi).join(', gi')})`);
    for (const a of sc) casi.push({ a, piede: 'R' }); if (sc[0]) casi.push({ a: sc[0], piede: 'L' }); }
  casi.sort((x, y) => x.piede.localeCompare(y.piede) * -1);
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_G576 = {}; });
    let r; try { r = await esegui(page, { ...c.a, out: 'success' }, { totale: TOT }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const T = await page.evaluate(() => JSON.parse(JSON.stringify(window.__CPM_G576 || {}))).catch(() => ({}));
    const voci = []; for (const w of ['shortPass', 'longPass', 'cross']) for (const n in (T[w] || {})) voci.push([w, n]);
    const piedeOk = n => c.piede === 'R' ? (/-corsa$/.test(n) || /~m$/.test(n) && !/-corsa~m$/.test(n)) : (/-corsa~m$/.test(n) || !/~m$/.test(n) && !/-corsa/.test(n));
    const nostra = voci.filter(([w, n]) => NOSTRE[w].test(n) && piedeOk(n)).length, altre = voci.filter(([w, n]) => !(NOSTRE[w].test(n) && piedeOk(n)));
    const ok = page._glb && voci.length > 0 && nostra > 0 && !altre.length;
    return { g: c.a.g, gi: c.a.gi, label: c.a.label, piede: c.piede, glb: page._glb, suonate: T, ok, altre: altre.map(x => x.join(':')),
      nonGiud: !page._glb ? 'corpi spenti' : (!voci.length ? 'nessun passaggio/cross suonato dall\'eroe' : null), errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && !rosso) { console.log(`  ↻ gi${r.gi} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.suonate)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una(c); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} ${r.g} gi${r.gi} «${r.label}» piede ${r.piede}: ${JSON.stringify(r.suonate)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}`);
    res.push(r);
  }
  await page.close().catch(() => {}); await b.close(); srv.close();
  return { tab, casi: res };
}

const esito = {};
for (const rosso of [false, true]) {
  if (rosso && process.env.CPM_SOLO_VERDE) continue; if (!rosso && process.env.CPM_SOLO_ROSSO) continue;
  const nome = rosso ? 'rosso' : 'verde';
  console.log(`\n== BRACCIO ${nome.toUpperCase()} ==`);
  if (rosso) process.env.CPM_ROSSO576 = '1'; else delete process.env.CPM_ROSSO576;
  const pv = await provini(path.join(OUT, nome));
  const P = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const base = n => /-corsa/.test(n) ? P['mx-strike-foward-jog'] : P['pass'];
  const giud = [];
  const chk = (n, f) => { const r = P[n], b = base(n); const ok = !!(r && !r.mancante && b) && r.sotto_suolo_cm <= SOTTO_MAX && r.appoggio_su_cm <= b.appoggio_su_cm + 1 /* fino al contatto */ && f(r, b); giud.push([n, ok]); return ok; };
  for (const s of ['', '~m']) {
    chk('corto576' + s, (r, b) => r.apertura_piede - b.apertura_piede >= APRE);
    for (const x of ['', '-corsa']) {
      chk('lancio576' + x + s, (r, b) => (r.carica_cm - b.carica_cm >= CARICA || r.piede_su_cm - b.piede_su_cm >= CARICA) && r.busto_indietro - b.busto_indietro >= INDIETRO);
      chk('cross576' + x + s, (r, b) => r.busto_lontano - b.busto_lontano >= LONTANO && r.incrocio_cm - b.incrocio_cm >= INCROCIO);
    }
    chk('tacco576' + s, (r) => r.piede_avanti_cm <= -DIETRO);
  }
  const spec = Object.keys(P).filter(n => /576/.test(n) && !/~m$/.test(n)).every(n => { const a = P[n], m = P[n + '~m']; return a && m && ['apertura_piede', 'carica_cm', 'busto_indietro', 'busto_lontano', 'incrocio_cm', 'piede_avanti_cm', 'piede_su_cm'].every(k => Math.abs(a[k] - m[k]) <= 0.5); });
  const bOk = giud.every(x => x[1]) && spec && !pv.errs.length;
  console.log(`  B provini: ${giud.map(([n, o]) => `${n} ${o ? 'ok' : 'NO'}`).join(' · ')} · specchio ${spec ? 'ok' : 'NO'}${pv.errs.length ? ' errori ' + pv.errs.join(' | ') : ''} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(rosso);
  const aOk = p.tab.pass_ground === 'shortPass' && p.tab.pass_lofted === 'longPass' && p.tab.cross === 'cross';
  console.log(`  A tabella: ${JSON.stringify(p.tab)} → ${aOk ? 'verde' : 'rosso'}`);
  const g = p.casi.filter(r => !r.nonGiud);
  const cOk = p.casi.length >= 6 && p.casi.every(r => r.ok);
  const cTuttiRossi = g.length >= 6 && g.every(r => !r.ok);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} scene coi gesti nostri (${p.casi.length - g.length} non giudicate)`);
  esito[nome] = { a: aOk, b: bOk, c: cOk, cTuttiRossi, provini: pv.res, casi: p.casi };
  rapp[nome] = esito[nome];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c), rossoOk = !r || (!r.b && r.cTuttiRossi);
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\npassaggi-576: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS passaggi-576' : '❌ FAIL passaggi-576');
process.exit(verdeOk && rossoOk ? 0 : 1);
