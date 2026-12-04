#!/usr/bin/env node
/* GUARDIANO rientro-575 — giro 575, PO-755 (censimento gesti PO-754, 04/12: rientro e finta di corpo «fatti da noi» come sterzata e
   doppio passo). Copia adattata di doppio-572 (giro 572): stessa funzione _sterzata570, due tabelle nuove (CHIAVI575R, CHIAVI575F).
   Prima del giro rientro (`dribble_inside`) e finta di corpo (`dribble_feint`) montavano `change-direction`: un giro su se stessi di
   179,5 gradi (misurato qui, provini-575). Ora sono clip costruite al caricamento sulla conduzione (_rientro575/_finta575, src/12).
   Tre parti, CORPI ACCESI (GLB), stesso strumento del banco dei dribbling (lib/dribbling-226.mjs, scene del catalogo):
     A. TABELLA   __CPM_GESTI('dribble','dribble_inside').clip === 'rientro' e ('dribble','dribble_feint').clip === 'finta'
     B. PROVINI   (provini-575.mjs, sorgente = src/12) le quattro clip esistono (destre e specchiate) e:
                  tutte: imbardata del bacino <= YAW_MAX gradi (change-direction 179,5) e nessun vertice sotto il prato oltre 2 cm;
                  rientro: il bacino gira verso DENTRO almeno DENTRO_YAW gradi (piu' che verso fuori) e il piede del tocco passa oltre il
                           bacino verso l'altro piede di almeno PIEDE_DENTRO cm (conduzione -1,7);
                  finta: il busto va prima dal lato della finta (>= BUSTO_MIN gradi) e POI dal lato dell'uscita (>= BUSTO_MIN; conduzione 3,1)
                  Soglie fissate DOPO la prima misura (dichiarato nel rapporto): rientro 23,4/37,8 gradi e 18,4/26,9 cm, finta 17,2/10,2
                  e 9,6/12,2 gradi.
     C. PARTITA   ogni scena di rientro e di finta provocata (destro e mancino forzato) monta sull'eroe la clip nostra (rientro575 /
                  finta575, ~m per il mancino) e mai change-direction come gesto «rientro»/«finta»
   BRACCIO ROSSO (window.__CPM_NO_G575, CPM_ROSSO575=1 per i provini): le clip non si costruiscono, le scene montano change-direction —
   il guardiano DEVE trovare la C rossa su tutte le scene e la B senza clip. Esce 0 solo con verde verde E rosso rosso.
   «Non giudicata» = rosso. Una scena rossa nel verde si ripete UNA volta su pagina nuova (dichiarato).
   USO: CPM_CHROME=/opt/pw-browsers/chromium node rientro-575.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { INIT, catalogo, esegui, sleep } from './lib/dribbling-226.mjs';
import { provini } from './provini-575.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'rientro-575'); fs.mkdirSync(OUT, { recursive: true });
const YAW_MAX = 60, DENTRO_YAW = 15, PIEDE_DENTRO = 10, BUSTO_MIN = 8, SOTTO_MAX = 2;
const T0 = Date.now();
const rapp = {};

async function partita(rosso) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async piede => {
    for (let i = 0; i < 3; i++) { try {
      const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
      page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
      await page.addInitScript(INIT);
      await page.addInitScript(([r, p]) => { if (r) window.__CPM_NO_G575 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [rosso, piede]);
      await openMatch(page, port);
      await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
      page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page;
    } catch (e) { console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } }
    throw new Error('pagina non aperta');
  };
  let page = await apri('R');
  const tab = await page.evaluate(() => { const g = (v) => { const x = window.__CPM_GESTI && window.__CPM_GESTI('dribble', v); return x ? x.clip : null; }; return { rientro: g('dribble_inside'), finta: g('dribble_feint') }; });
  const catAll = await catalogo(page);
  const TOT = await page.evaluate(() => SITUATIONS.length);
  const casi = [];
  for (const [g, pre] of [['rientro', 'dribble_inside'], ['finta', 'dribble_feint']]) {
    const cat = catAll.filter(x => x.pre === pre && x.fam !== 'dribbling'); const sc = [cat[0], cat[Math.floor(cat.length / 2)]].filter(Boolean);
    console.log(`  catalogo ${g}: ${cat.length} azioni (scelte gi${sc.map(x => x.gi).join(', gi')})`);
    for (const a of sc) casi.push({ a, piede: 'R', g }); if (sc[0]) casi.push({ a: sc[0], piede: 'L', g });
  }
  casi.sort((x, y) => x.piede.localeCompare(y.piede) * -1);
  const res = []; let pag = 'R', usate = 0;
  const una = async c => {
    if (c.piede !== pag || usate >= 2) { await page.close().catch(() => {}); page = await apri(c.piede); pag = c.piede; usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; });
    let r; try { r = await esegui(page, { ...c.a, out: 'success' }, { totale: TOT }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const v = await page.evaluate(g => JSON.parse(JSON.stringify((window.__CPM_VAR23 || {})[g] || {})), c.g).catch(() => ({}));
    const vc = await page.evaluate(() => JSON.parse(JSON.stringify((window.__CPM_VAR23 || {}).change || {}))).catch(() => ({}));
    const atteso = c.g + '575' + (c.piede === 'L' ? '~m' : '');
    const montate = Object.keys(v), ok = page._glb && (v[atteso] || 0) > 0 && !montate.some(n => n !== atteso);
    return { g: c.g, gi: c.a.gi, label: c.a.label, piede: c.piede, glb: page._glb, gesto: v, change: vc, ok, nonGiud: !page._glb ? 'corpi spenti' : (!montate.length ? `nessun gesto «${c.g}» montato` : null), errs: page._errs.slice(0, 3), errore: r && r.errore || null };
  };
  for (const c of casi) {
    let r = await una(c);
    if (!r.ok && !rosso) { console.log(`  ↻ gi${r.gi} piede ${r.piede}: prima passata rossa (${JSON.stringify(r.gesto)}) — si ripete su pagina nuova`); usate = 2; const r2 = await una(c); r2.instabile = r2.ok; r = r2; }
    console.log(`  ${r.ok ? '✓' : '✗'} ${r.g} gi${r.gi} «${r.label}» piede ${r.piede}: ${r.g}=${JSON.stringify(r.gesto)} change=${JSON.stringify(r.change)}${r.nonGiud ? ' — NON GIUDICATA: ' + r.nonGiud : ''}${r.errs.length ? ' errori: ' + r.errs.join(' | ') : ''}`);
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
  if (rosso) process.env.CPM_ROSSO575 = '1'; else delete process.env.CPM_ROSSO575;
  const pv = await provini(path.join(OUT, nome));
  const pr = Object.fromEntries(pv.res.map(r => [r.nome, r]));
  const quattro = ['rientro575', 'rientro575~m', 'finta575', 'finta575~m'].map(n => pr[n]);
  const tutte = quattro.every(Boolean) && quattro.every(r => r.imbardata_max <= YAW_MAX && r.sotto_suolo_cm <= SOTTO_MAX);
  const rOk = quattro.slice(0, 2).every(r => r && r.imbardata_dentro >= DENTRO_YAW && r.imbardata_dentro > r.imbardata_fuori && r.piede_dentro_cm >= PIEDE_DENTRO);
  const fOk = quattro.slice(2).every(r => r && r.busto_finta >= BUSTO_MIN && r.busto_uscita >= BUSTO_MIN && r.u_finta < r.u_uscita);
  const bOk = tutte && rOk && fOk && !pv.errs.length;
  console.log(`  B provini: ${pv.res.map(r => `${r.nome} imbardata ${r.imbardata_max}° (dentro ${r.imbardata_dentro} fuori ${r.imbardata_fuori}) piede dentro ${r.piede_dentro_cm} cm busto finta ${r.busto_finta}°@${r.u_finta} uscita ${r.busto_uscita}°@${r.u_uscita} sotto ${r.sotto_suolo_cm} cm`).join(' | ')}${pv.errs.length ? ' errori ' + pv.errs.join(' | ') : ''} → ${bOk ? 'verde' : 'rosso'}`);
  const p = await partita(rosso);
  const aOk = p.tab.rientro === 'rientro' && p.tab.finta === 'finta';
  console.log(`  A tabella: dribble_inside → ${p.tab.rientro}, dribble_feint → ${p.tab.finta} → ${aOk ? 'verde' : 'rosso'}`);
  const cOk = p.casi.length >= 6 && p.casi.every(r => r.ok);
  const cTuttiRossi = p.casi.length >= 6 && p.casi.every(r => !r.ok && !r.nonGiud && (r.gesto['change-direction'] || 0) > 0);
  console.log(`  C partita: ${p.casi.filter(r => r.ok).length}/${p.casi.length} scene col rientro/finta fatti da noi`);
  esito[nome] = { a: aOk, b: bOk, c: cOk, cTuttiRossi, provini: pv.res, casi: p.casi };
  rapp[nome] = esito[nome];
}
const v = esito.verde, r = esito.rosso;
const verdeOk = !v || (v.a && v.b && v.c), rossoOk = !r || (!r.b && r.cTuttiRossi);
fs.writeFileSync(path.join(OUT, 'rapporto.json'), JSON.stringify(rapp, null, 1) + '\n');
console.log(`\nrientro-575: verde ${v ? (verdeOk ? 'VERDE' : 'ROSSO') : '—'} · rosso ${r ? (rossoOk ? 'ROSSO come atteso' : 'NON ROSSO (cieco)') : '—'} · ${Math.round((Date.now() - T0) / 1000)} s`);
console.log(verdeOk && rossoOk ? '✅ PASS rientro-575' : '❌ FAIL rientro-575');
process.exit(verdeOk && rossoOk ? 0 : 1);
