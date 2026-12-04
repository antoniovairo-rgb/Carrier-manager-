#!/usr/bin/env node
/* GUARDIANO doppio-572 — giro 572, PO-505 (decisione PO 18/11 07:10: doppio passo «fatto da noi» a fotogrammi chiave, niente clip CMU).
   Copia adattata di sterzata-570 (giro 570, PO-525): stessa funzione _sterzata570, altra tabella (CHIAVI572).
   Prima del giro il doppio passo montava `change-direction` (giro su se stessi di 179 gradi), come rientro e finta: non si vedeva.
   Ora e' una clip costruita al caricamento a fotogrammi chiave sulla conduzione (_doppio572, src/12): due giri della gamba sopra il pallone.
   Tre parti, CORPI ACCESI (GLB), stesso strumento del banco dei dribbling (lib/dribbling-226.mjs, scene «Doppio passo …» del catalogo):
     A. TABELLA   __CPM_GESTI('dribble','double_step').clip === 'doppio'
     B. PROVINI   (provini-572.mjs, sorgente = src/12) la clip esiste destra e specchiata; nella propria meta' del gesto OGNI piede passa
                  dentro (oltre la linea del bacino verso l'altro piede) di almeno DENTRO_MIN cm e poi fuori: escursione dentro→fuori di
                  almeno ESC_MIN cm (la conduzione 12/20, change-direction 2/16), nessun vertice sotto il prato oltre 2 cm
     C. PARTITA   ogni scena di doppio passo provocata (destro e mancino forzato) monta sull'eroe la clip doppio572 (destro) o
                  doppio572~m (mancino) e mai change-direction come gesto «doppio»
   BRACCIO ROSSO (window.__CPM_NO_G572, CPM_ROSSO572=1 per i provini): la clip non si costruisce, la scena monta change-direction —
   il guardiano DEVE trovare la parte C rossa su tutte le scene e la B senza clip. Esce 0 solo con verde verde E rosso rosso.
   «Non giudicata» = rosso. Una scena rossa nel verde si ripete UNA volta su pagina nuova (dichiarato).
   USO: CPM_CHROME=/opt/pw-browsers/chromium node doppio-572.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, catalogo, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-572.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'doppio-572'); fs.mkdirSync(OUT, { recursive: true });
const DENTRO_MIN = 5, ESC_MIN = 35, SOTTO_MAX = 2;
const T0 = Date.now();
const rapp = {};

async function partita(rosso) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r) window.__CPM_NO_G572 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [rosso, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => { const g = window.__CPM_GESTI && window.__CPM_GESTI('dribble', 'double_step'); return g ? g.clip : null; });
  const cat = (await catalogo(page)).filter(x => x.pre === 'double_step');
  const TOT = await page.evaluate(() => SITUATIONS.length);
  const scelte = [cat[0], cat[2], cat[3]].filter(Boolean);
  const casi = []; for (const a of scelte) casi.push({ a, piede: 'R' }); if (scelte[1]) casi.push({ a: scelte[1], piede: 'L' }); if (scelte[2]) casi.push({ a: scelte[2], piede: 'L' });
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; });
    let r; try { r = await esegui(page, { ...c.a, out: 'success' }, { totale: TOT }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const v = await page.evaluate(() => JSON.parse(JSON.stringify((window.__CPM_VAR23 || {}).doppio || {}))).catch(() => ({}));
    const vc = await page.evaluate(() => JSON.parse(JSON.stringify((window.__CPM_VAR23 || {}).change || {}))).catch(() => ({}));
    const atteso = c.piede === 'L' ? 'doppio572~m' : 'doppio572';
    const montate = Object.keys(v), ok = page._glb && (v[atteso] || 0) > 0 && !montate.some(n => n !== atteso);
    return { gi: c.a.gi, label: c.a.label, piede: c.piede, glb: page._glb, doppio: v, change: vc, ok, nonGiud: !page._glb ? 'corpi spenti' : (!montate.length ? 'nessun gesto «doppio» montato' : null), errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && !rosso) { console.log(`  ↻ gi${r.gi} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.doppio)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una(c); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} gi${r.gi} «${r.label}» piede ${r.piede}: doppio=${JSON.stringify(r.doppio)} change=${JSON.stringify(r.change)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}`);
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
  if (rosso) process.env.CPM_ROSSO572 = '1'; else delete process.env.CPM_ROSSO572;
  const pv = await provini(path.join(OUT, nome));
  const pr = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const st = pr['doppio572'], sm = pr['doppio572~m'];
  const bOk = !!(st && sm) && [st, sm].every(r => r.giri.every(g => g.dentro_cm >= DENTRO_MIN && g.escursione_cm >= ESC_MIN) && r.sotto_suolo_cm <= SOTTO_MAX) && !pv.errs.length;
  console.log(`  B provini: ${pv.res.map(r => `${r.nome} ${r.giri.map(g => `${g.piede} dentro ${g.dentro_cm} fuori ${g.fuori_cm} esc ${g.escursione_cm} cm`).join(', ')} · sotto ${r.sotto_suolo_cm} cm`).join(' | ')}${pv.errs.length ? ' errori ' + pv.errs.join(' | ') : ''} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(rosso);
  const aOk = p.tab === 'doppio';
  console.log(`  A tabella: double_step → ${p.tab} → ${aOk ? 'verde' : 'rosso'}`);
  const cOk = p.casi.length >= 3 && p.casi.every(r => r.ok);
  const cTuttiRossi = p.casi.length >= 3 && p.casi.every(r => !r.ok && !r.nonGiud && (r.doppio['change-direction'] || 0) > 0);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} scene col doppio passo fatto da noi`);
  esito[nome] = { a: aOk, b: bOk, c: cOk, cTuttiRossi, provini: pv.res, casi: p.casi };
  rapp[nome] = esito[nome];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c), rossoOk = !r || (!r.b && r.cTuttiRossi);
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\ndoppio-572: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS doppio-572' : '❌ FAIL doppio-572');
process.exit(verdeOk && rossoOk ? 0 : 1);
