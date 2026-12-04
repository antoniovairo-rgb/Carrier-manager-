#!/usr/bin/env node
/* GUARDIANO sterzata-570 — giro 570, PO-525 (decisione PO 18/11 16:40: sterzata «fatta da noi» come il doppio passo, niente clip CMU).
   Prima del giro la sterzata montava `change-direction`, la stessa clip di finta, rientro e doppio passo (giro 226): non si distingueva.
   Ora e' una clip costruita al caricamento a fotogrammi chiave sul corpo del gioco (_sterzata570, src/12), destra e specchiata.
   Tre parti, CORPI ACCESI (GLB), stesso strumento del banco dei dribbling (lib/dribbling-226.mjs, scene «Sterzata …» del catalogo):
     A. TABELLA   __CPM_GESTI('dribble','dribble_outside').clip === 'sterzata'
     B. PROVINI   (provini-570.mjs, sorgente = src/12) la clip esiste destra e specchiata; il piede che tocca va di lato oltre il bacino
                  di almeno LAT_MIN cm verso il lato del tocco (la conduzione ne fa 14), il bacino gira verso il nuovo lato di almeno
                  IMB_MIN gradi, nessun vertice sotto il prato oltre 2 cm
     C. PARTITA   ogni scena di sterzata provocata (destro e mancino forzato) monta sull'eroe la clip sterzata570 (destro) o
                  sterzata570~m (mancino) e mai change-direction come gesto «sterzata»
   BRACCIO ROSSO (window.__CPM_NO_G570, CPM_ROSSO570=1 per i provini): la clip non si costruisce, la scena monta change-direction —
   il guardiano DEVE trovare la parte C rossa su tutte le scene e la B senza clip. Esce 0 solo con verde verde E rosso rosso.
   «Non giudicata» = rosso. Una scena rossa nel verde si ripete UNA volta su pagina nuova (dichiarato).
   USO: CPM_CHROME=/opt/pw-browsers/chromium node sterzata-570.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, catalogo, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-570.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'sterzata-570'); fs.mkdirSync(OUT, { recursive: true });
const LAT_MIN = 25, IMB_MIN = 15, SOTTO_MAX = 2;
const T0 = Date.now();
const rapp = {};

async function partita(rosso) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r) window.__CPM_NO_G570 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [rosso, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => { const g = window.__CPM_GESTI && window.__CPM_GESTI('dribble', 'dribble_outside'); return g ? g.clip : null; });
  const cat = (await catalogo(page)).filter(x => x.pre === 'dribble_outside');
  const TOT = await page.evaluate(() => SITUATIONS.length);
  const scelte = [cat[0], cat[2], cat[3]].filter(Boolean);
  const casi = []; for (const a of scelte) casi.push({ a, piede: 'R' }); if (scelte[1]) casi.push({ a: scelte[1], piede: 'L' }); if (scelte[2]) casi.push({ a: scelte[2], piede: 'L' });
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; });
    let r; try { r = await esegui(page, { ...c.a, out: 'success' }, { totale: TOT }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const v = await page.evaluate(() => JSON.parse(JSON.stringify((window.__CPM_VAR23 || {}).sterzata || {}))).catch(() => ({}));
    const vc = await page.evaluate(() => JSON.parse(JSON.stringify((window.__CPM_VAR23 || {}).change || {}))).catch(() => ({}));
    const atteso = c.piede === 'L' ? 'sterzata570~m' : 'sterzata570';
    const montate = Object.keys(v), ok = page._glb && (v[atteso] || 0) > 0 && !montate.some(n => n !== atteso);
    return { gi: c.a.gi, label: c.a.label, piede: c.piede, glb: page._glb, sterzata: v, change: vc, ok, nonGiud: !page._glb ? 'corpi spenti' : (!montate.length ? 'nessun gesto «sterzata» montato' : null), errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && !rosso) { console.log(`  ↻ gi${r.gi} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.sterzata)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una(c); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} gi${r.gi} «${r.label}» piede ${r.piede}: sterzata=${JSON.stringify(r.sterzata)} change=${JSON.stringify(r.change)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}`);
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
  if (rosso) process.env.CPM_ROSSO570 = '1'; else delete process.env.CPM_ROSSO570;
  const pv = await provini(path.join(OUT, nome));
  const pr = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const st = pr['sterzata570'], sm = pr['sterzata570~m'];
  const bOk = !!(st && sm) && [st, sm].every(r => r.lat_max_cm >= LAT_MIN && r.imbardata_gradi >= IMB_MIN && r.sotto_suolo_cm <= SOTTO_MAX) && !pv.errs.length;
  console.log(`  B provini: ${pv.res.map(r => `${r.nome} lat ${r.lat_max_cm} cm · bacino ${r.imbardata_gradi}° · sotto ${r.sotto_suolo_cm} cm`).join(' | ')}${pv.errs.length ? ' errori ' + pv.errs.join(' | ') : ''} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(rosso);
  const aOk = p.tab === 'sterzata';
  console.log(`  A tabella: dribble_outside → ${p.tab} → ${aOk ? 'verde' : 'rosso'}`);
  const cOk = p.casi.length >= 3 && p.casi.every(r => r.ok);
  const cTuttiRossi = p.casi.length >= 3 && p.casi.every(r => !r.ok && !r.nonGiud && (r.sterzata['change-direction'] || 0) > 0);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} scene con la sterzata fatta da noi`);
  esito[nome] = { a: aOk, b: bOk, c: cOk, cTuttiRossi, provini: pv.res, casi: p.casi };
  rapp[nome] = esito[nome];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c), rossoOk = !r || (!r.b && r.cTuttiRossi);
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\nsterzata-570: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS sterzata-570' : '❌ FAIL sterzata-570');
process.exit(verdeOk && rossoOk ? 0 : 1);
