#!/usr/bin/env node
/* GUARDIANO corpi-657 — giro 657, PO-797 (con PO-772): «dribbling-226, corpi compenetrati nel fallo da dietro e nel velo».
   Stesso strumento di dribbling-226 (lib/dribbling-226.mjs, testimone __CPM_G226W di src/12), GLB ACCESO, pagina nuova per azione.
   Scene nominate dal treno (RAPPORTO-giro612):
     A. gi120 k2 FALLITO  («fallo da dietro», trip→fallen): eroe e avversario piu' vicino mai coi centri sotto 0,5u, in nessun
        fotogramma (piu' severa della pretesa 2 di dribbling-226). Prima: 0,05u per 0,38 s.
     B. gi110 k0 RIUSCITO (velo): il tratto della finta si vede: al massimo il 25% dei suoi fotogrammi sotto lo stacco nero, duello GIUDICATO (almeno 3 fotogrammi di
        finta fuori dal nero, avversario entro 3,5u) e corpi come in A. Prima: «duello non giudicato», 8 fotogrammi di velo su 9 al buio.
     C. gi110 k0 FALLITO  (velo, tiro murato): corpi come in A. Prima: 0,42u (sotto soglia di tempo, ma il muro entrava nell'eroe).
   RIPETIZIONE DICHIARATA: un'esecuzione rossa del verde si rifa' UNA volta su pagina nuova (voli non seedati).
   BRACCIO ROSSO (window.__CPM_NO_G657): deve tornare il difetto in A (corpi) E in B (velo al buio / duello non giudicato), senza ripetizioni.
   USO: CPM_CHROME=/opt/pw-browsers/chromium node corpi-657.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1; CPM_FOTO=1 foto del campo in out/corpi-657/) */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { S, INIT, esegui, rigaBreve, sleep } from './lib/dribbling-226.mjs';

const OUT = path.join(LIBDIR, '..', 'out', 'corpi-657'); fs.mkdirSync(OUT, { recursive: true });
const T0 = Date.now();
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function nuovaPagina(rosso) { let err; for (let i = 0; i < 3; i++) { try { return await nuovaPagina0(rosso); } catch (e) { err = e; console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } } throw err; }
async function nuovaPagina0(rosso) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
  await page.addInitScript(INIT);
  if (rosso) await page.addInitScript(() => { window.__CPM_NO_G657 = 1; });
  await openMatch(page, port);
  await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
  await sleep(600);
  return page;
}
const SCENE = [
  { id: 'A', gi: 120, k: 2, out: 'fail', fam: 'dribbling', tipo: 'dribble', label: 'fallo da dietro', velo: false },
  { id: 'B', gi: 110, k: 0, out: 'success', fam: 'drib+tiro', tipo: 'shot', label: 'velo', velo: true },
  { id: 'C', gi: 110, k: 0, out: 'fail', fam: 'drib+tiro', tipo: 'shot', label: 'velo', velo: true },
];
/* fotogrammi della finta in hl_result: quanti sotto lo stacco nero */
function finta(r) { const W = (r.grezzo || []).filter(f => f.ph === 'hl_result' && f.tl && f.tl[1] === 'feint' && !f.hold); return { n: W.length, buio: W.filter(f => f.cut).length }; }
function difetti(sc, r) {
  if (!r.giudicata) return { corpi: null, velo: null, v: ['NON GIUDICATA: ' + (r.nonGiud || r.errore || '?')] };
  const v = []; const m = r.m;
  /* piu' severa di dribbling-226 (che tollera 0,15 s sotto 0,5u): qui NESSUN fotogramma coi centri sotto 0,5u. La durata dipende dai
     fotogrammi al secondo del banco (il rosso misurava 0,15 s a una passata e 0,38 s a un'altra), la distanza minima no. */
  const corpi = m.comp.dMin != null && m.comp.dMin < S.D_COMP; if (corpi) v.push(`corpi compenetrati: centri a ${m.comp.dMin}u (sotto ${S.D_COMP}u, per ${m.comp.t}s)`);
  let velo = false;
  if (sc.velo && sc.out === 'success') {
    const f = finta(r);
    /* la quota al buio e' la misura del difetto: il duello resta «giudicabile» anche con 3 fotogrammi su 9 visibili (misurato nel
       rosso del giro del runner: 3/9 fuori dal nero, duello 2,45u, ma due terzi del velo non si vedono). Verde misurato: 0/9 al buio. */
    if (f.n >= 3 && f.buio / f.n > 0.25) { velo = true; v.push(`velo al buio: ${f.buio}/${f.n} fotogrammi della finta sotto lo stacco nero (max 25%)`); }
    if (m.duello == null) { velo = true; v.push(`velo non giudicato: ${f.buio}/${f.n} fotogrammi della finta sotto lo stacco nero`); }
    else if (m.duello > S.D_DUELLO) { velo = true; v.push(`velo nel vuoto: avversario a ${m.duello}u`); }
  }
  return { corpi, velo, v };
}
async function una(sc, rosso) {
  const page = await nuovaPagina(rosso);
  const TOT = await page.evaluate(() => SITUATIONS.length);
  const foto = process.env.CPM_FOTO ? { base: path.join(OUT, `${rosso ? 'prima' : 'dopo'}-${sc.id}-gi${sc.gi}k${sc.k}-${sc.out}`), passo: 0.12, max: 30 } : null;
  let r; try { process.env.CPM_GREZZO = '1'; r = await esegui(page, { gi: sc.gi, k: sc.k, out: sc.out, fam: sc.fam, tipo: sc.tipo, label: sc.label, v: sc.label }, { totale: TOT, foto }); } catch (e) { r = { errore: String(e.message || e).slice(0, 160) }; }
  r.giudicata = !r.nonGiud && !r.errore && !!r.m;
  const sep = await page.evaluate(() => window.__CPM_SEP657 | 0).catch(() => 0);
  await page.close().catch(() => {});
  const f = finta(r); const d = difetti(sc, r);
  console.log(`  ${d.v.length ? '❌' : '✅'} ${sc.id} gi${sc.gi}k${sc.k} ${sc.out.padEnd(7)} ${sc.label.padEnd(15)} corpi min ${r.m ? r.m.comp.dMin : '—'}u per ${r.m ? r.m.comp.t : '—'}s · duello ${r.m ? r.m.duello : '—'}u · finta ${f.n - f.buio}/${f.n} fuori dal nero · spinte ${sep} · ${r.m ? r.m.gesti.clip : ''}`);
  for (const x of d.v) console.log('      ✗ ' + x);
  return { sc, d, m: r.m || null, finta: f, sep };
}

let rc = 0; const rapporto = { quando: new Date().toISOString() };
if (!process.env.CPM_SOLO_ROSSO) {
  console.log('== VERDE ==');
  const E = [];
  for (const sc of SCENE) { let e = await una(sc, false); if (e.d.v.length) { console.log('      ↻ si ripete una volta su pagina nuova'); const e2 = await una(sc, false); e2.instabile = !e2.d.v.length; e = e2; } E.push(e); }
  const rossi = E.filter(e => e.d.v.length);
  rapporto.verde = E.map(e => ({ id: e.sc.id, v: e.d.v, comp: e.m && e.m.comp, duello: e.m && e.m.duello, finta: e.finta, instabile: !!e.instabile }));
  console.log(`VERDE: ${E.length - rossi.length}/${E.length} senza difetti · instabili ${E.filter(e => e.instabile).length}`);
  if (rossi.length) rc = 1;
}
if (!process.env.CPM_SOLO_VERDE) {
  console.log('\n== ROSSO (__CPM_NO_G657) ==');
  const E = []; for (const sc of SCENE.slice(0, 2)) E.push(await una(sc, true));
  rapporto.rosso = E.map(e => ({ id: e.sc.id, v: e.d.v, comp: e.m && e.m.comp, duello: e.m && e.m.duello, finta: e.finta }));
  const vistoA = E[0].d.corpi === true, vistoB = E[1].d.velo === true;
  console.log(`ROSSO: corpi compenetrati in A ${vistoA ? 'visti' : 'NON visti'} · velo al buio in B ${vistoB ? 'visto' : 'NON visto'}`);
  if (!vistoA || !vistoB) { console.log('  ✗ il braccio rosso NON e\' rosso: il guardiano non vede il difetto che dichiara di guardare'); rc = 1; }
}
await b.close(); srv.close();
fs.writeFileSync(path.join(OUT, 'guardiano.json'), JSON.stringify(rapporto, null, 1));
console.log(`\n${rc ? '❌ corpi-657 ROSSO' : '✅ corpi-657 VERDE (verde col verde, rosso col rosso)'} · ${Math.round((Date.now() - T0) / 1000)} s`);
process.exit(rc);
