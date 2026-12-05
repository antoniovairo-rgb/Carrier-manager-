#!/usr/bin/env node
/* GUARDIANO chiusura-665 — giro 665, PO-857: «gi30 Dribbling centrale fallito: nessun difensore va a chiudere, l'eroe fa la finta nel
   vuoto con l'avversario a circa 5 u».
   Stesso strumento del banco che ha preso la decisione (lib/dribbling-226.mjs, testimone __CPM_G226W di src/12), GLB ACCESO, una pagina
   nuova per esecuzione. Prova TUTTI i dribbling puri del catalogo (deriveHL → tipo dribble) con esito FALLITO — il ramo del contrasto
   in cui vive la correzione — e pretende per ognuno:
     1. DUELLO   l'avversario piu' vicino arriva entro 3,5u dall'eroe mentre il gesto del dribbling e' vivo (S.D_DUELLO del giro 226)
     2. CORPI    mai compenetrati: centri sotto 0,5u per non piu' di 0,15 s di scena (S.T_COMP)
     3. CONTATTO se la regia _c665 ha fatto partire la corsa a chiudere, il testimone __CPM_C665 registra anche il contrasto
   «Non giudicata» = ROSSO. Ripetizione dichiarata (PROCESSO «Controlli instabili»): un'esecuzione rossa del braccio verde si rifa' UNA
   volta su pagina nuova (verde alla ripetizione = «instabile», stampato).
   BRACCIO ROSSO (window.__CPM_NO_G665, la corsa a chiudere spenta = comportamento di prima): su gi30 fallito il guardiano DEVE vedere la
   finta nel vuoto (duello oltre 3,5u). Esce 0 solo con verde verde E rosso rosso.
   USO: CPM_CHROME=/opt/pw-browsers/chromium node chiusura-665.mjs   (CPM_SOLO_VERDE=1 / CPM_SOLO_ROSSO=1)                            */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, __dirname as LIBDIR } from './lib/harness.mjs';
import { S, INIT, catalogo, esegui, rigaBreve, sleep } from './lib/dribbling-226.mjs';

const OUT = path.join(LIBDIR, '..', 'out', 'chiusura-665'); fs.mkdirSync(OUT, { recursive: true });
const T0 = Date.now();
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function nuovaPagina(rosso) { let err; for (let i = 0; i < 3; i++) { try { return await nuovaPagina0(rosso); } catch (e) { err = e; console.log('  (apertura pagina fallita — riprovo)'); await sleep(2000); } } throw err; }
async function nuovaPagina0(rosso) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
  await page.addInitScript(INIT);
  await page.addInitScript(() => { window.__CPM_C665 = []; });
  if (rosso) await page.addInitScript(() => { window.__CPM_NO_G665 = 1; });
  await openMatch(page, port);
  await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
  page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true);
  await sleep(600);
  return page;
}
async function una(a, rosso, TOT) {
  const page = await nuovaPagina(rosso);
  let r; try { r = await esegui(page, { ...a, out: 'fail' }, { totale: TOT }); } catch (e) { r = { ...a, out: 'fail', errore: String(e.message || e).slice(0, 160) }; }
  r.c665 = await page.evaluate(() => (window.__CPM_C665 || []).slice()).catch(() => []);
  r.glb = page._glb; r.errs = page._errs.slice(0, 3);
  await page.close().catch(() => {});
  return r;
}
function violazioni(r) {
  if (!r.giudicata) return ['NON GIUDICATA: ' + (r.nonGiud || r.errore || '?')];
  if (!r.glb) return ['NON GIUDICATA: corpi GLB non pronti'];
  const m = r.m, v = [];
  if (m.duello == null) v.push('1 duello NON GIUDICATO');
  else if (m.duello > S.D_DUELLO) v.push(`1 nessuno chiude: avversario piu' vicino a ${m.duello}u (soglia ${S.D_DUELLO}u)`);
  if (m.comp.t > S.T_COMP) v.push(`2 corpi compenetrati per ${m.comp.t}s (minimo ${m.comp.dMin}u)`);
  const corsa = r.c665.filter(e => e.k != null && e.ev === 'corsa').length, contr = r.c665.filter(e => e.ev === 'contrasto').length;
  if (corsa && !contr) v.push('3 corsa a chiudere partita ma contrasto mai armato');
  return v;
}
const p0 = await nuovaPagina(false);
const TOT = await p0.evaluate(() => SITUATIONS.length);
const puri = (await catalogo(p0)).filter(a => a.tipo === 'dribble');
await p0.close();
console.log(`[chiusura-665] dribbling puri nel catalogo: ${puri.map(a => `gi${a.gi}k${a.k}`).join(' ')} (esito fallito)`);
let rc = 0; const rap = { quando: new Date().toISOString() };
if (!process.env.CPM_SOLO_ROSSO) {
  console.log('\n== VERDE ==');
  const E = [];
  for (const a of puri) {
    let r = await una(a, false, TOT), v = violazioni(r), inst = false;
    if (v.length) { console.log(`  ↻ ${rigaBreve(r)}\n      prima passata rossa: ${v.join(' · ')} — si ripete una volta`); r = await una(a, false, TOT); const v2 = violazioni(r); inst = !v2.length; v = v2; }
    E.push({ gi: a.gi, k: a.k, v, inst, duello: r.m ? r.m.duello : null, c665: r.c665 });
    console.log(`  ${v.length ? '❌' : (inst ? '⚠️' : '✅')} ${r.m ? rigaBreve(r) : `gi${a.gi}`} · regia ${JSON.stringify(r.c665)}`); for (const x of v) console.log('      ✗ ' + x);
  }
  const rossi = E.filter(e => e.v.length);
  console.log(`\nVERDE: ${E.length - rossi.length}/${E.length} senza violazioni · instabili ${E.filter(e => e.inst).length}`);
  rap.verde = E; if (rossi.length || !E.length) rc = 1;
}
if (!process.env.CPM_SOLO_VERDE) {
  console.log('\n== ROSSO (__CPM_NO_G665) ==');
  const a = puri.find(x => x.gi === 30) || puri[0];
  const r = await una(a, true, TOT); const v = violazioni(r);
  console.log(`  ${r.m ? rigaBreve(r) : 'gi' + a.gi} · regia ${JSON.stringify(r.c665)}`); for (const x of v) console.log('      ✗ ' + x);
  const visto = v.some(x => x.startsWith('1 nessuno chiude'));
  rap.rosso = { gi: a.gi, v, duello: r.m ? r.m.duello : null };
  console.log(`ROSSO: finta nel vuoto ${visto ? 'VISTA' : 'NON vista'} su gi${a.gi} fallito`);
  if (!visto) { console.log('  ✗ il braccio rosso NON e\' rosso: il guardiano non vede il difetto che dichiara di guardare'); rc = 1; }
}
await b.close(); srv.close();
fs.writeFileSync(path.join(OUT, 'guardiano.json'), JSON.stringify(rap, null, 1));
console.log(`\n${rc ? '❌ chiusura-665 ROSSO' : '✅ chiusura-665 VERDE (verde col verde, rosso col rosso)'} · ${Math.round((Date.now() - T0) / 1000)} s`);
process.exit(rc);
