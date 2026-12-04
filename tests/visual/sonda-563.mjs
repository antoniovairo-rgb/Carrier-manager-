/* [giro 563, ripresa del giro 396] GUARDIANO «uno 0-0 e' una partita giudicabile» per gol-eroe-154 (npm run gol-zero-563, ~1 min).
   Il registro gol del motore (_S._golLog) nasce al primo gol (src/14 case 'gol'): su uno 0-0 non esiste e gol-eroe-154 dichiarava la
   partita «misura non valida (dato mancante)». La sonda apre una partita vera e PROVOCA la condizione invece di aspettarla: la legge a
   inizio gara (motore vivo, tabellone 0-0, nessun gol) con la STESSA funzione del guardiano (registro-gol-563.mjs, importata, non
   copiata). Quattro letture sulla stessa pagina:
     A verde  — 0-0 senza registro: [] (partita giudicabile, vuoto=true);
     B rosso  — stessa pagina con la regola di prima (no563): null (= «non valida»): prova che il caso 0-0 e' davvero quello;
     C tabellone NON a 0-0 e registro assente (gol finto scritto nel tabellone, dichiarato): null — la regola non maschera un dato mancante;
     D registro presente (gol finto nel registro, dichiarato): letto com'e' (1 voce).
   CPM_NO_G563=1: la lettura A usa la regola di prima e la sonda deve uscire ROSSA. Verde e rosso stampati per ultimi. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { leggiRegistro563 } from './registro-gol-563.mjs';
const NO563 = !!process.env.CPM_NO_G563;
const d = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url))); const SV = typeof d['cpm-v3'] === 'string' ? JSON.parse(d['cpm-v3']) : d['cpm-v3'];
const t0 = Date.now();
const srv = await startServer(); const url = `http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); const page = await ctx.newPage(); await installCdnRoutes(page);
const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
await page.addInitScript((s) => { window.__CPM_GLB = false; window.__CPM_REC = true; window.__CPM_PRESENT = 1; localStorage.setItem('cpm-match-speed', '4'); localStorage.setItem('cpm-v3', JSON.stringify(s)); }, SV);
await page.goto(url, { waitUntil: 'load', timeout: 90000 }); await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
await page.evaluate(() => window.__CPM_CAREER.playMatch());
await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
/* autoplay come il guardiano (il motore nasce con lui); si legge appena il motore e' vivo, a inizio gara: 0-0 e senza registro (condizione provocata, non attesa; se fosse gia' arrivato un gol la sonda lo dichiara NON GIUDICATO) */
await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 7, policy: 'seeded', tickMs: 150 }));
await page.waitForFunction(() => window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ() && window.__CPM_MOTORE_OBJ()._S, null, { timeout: 60000 });
const fase = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE());
const A = await page.evaluate(leggiRegistro563, NO563);
const B = await page.evaluate(leggiRegistro563, true);
const C = await page.evaluate((f) => { const S = window.__CPM_MOTORE_OBJ()._S; const g0 = S.tab.home.gol, l0 = S._golLog; S._golLog = undefined; S.tab.home.gol = 1; const r = (0, eval)('(' + f + ')')(false); S.tab.home.gol = g0; S._golLog = l0; return r; }, leggiRegistro563.toString());
const D = await page.evaluate((f) => { const S = window.__CPM_MOTORE_OBJ()._S; const l0 = S._golLog; S._golLog = [{ min: 1, lato: 'home', scena: false, chi: 'X' }]; const r = (0, eval)('(' + f + ')')(false); S._golLog = l0; return r; }, leggiRegistro563.toString());
await b.close(); srv.close();
const sec = Math.round((Date.now() - t0) / 1000);
const err = [];
if (!B.motore || !B.tab || B.haLog || !B.zero) err.push(`NON GIUDICATO: condizione 0-0 senza registro non provocata (motore ${B.motore} · tabellone ${JSON.stringify(B.tab)} · registro ${B.haLog})`);
if (errori.length) err.push('pageerror ' + errori.join(' | '));
if (!Array.isArray(A.log) || A.log.length || !A.vuoto) err.push(`A: lo 0-0 senza registro non si legge come registro vuoto (log ${JSON.stringify(A.log)})${NO563 ? ' — rosso CPM_NO_G563 acceso' : ''}`);
if (B.log !== null) err.push('B: con la regola di prima lo 0-0 non torna «dato mancante» (la sonda non guarda il caso giusto)');
if (C.log !== null) err.push(`C: tabellone ${JSON.stringify(C.tab)} senza registro letto come ${JSON.stringify(C.log)} (deve restare dato mancante)`);
if (!Array.isArray(D.log) || D.log.length !== 1) err.push('D: un registro presente non si legge com\'e\'');
console.log(`A (regola del giro${NO563 ? ', ROSSO CPM_NO_G563' : ''}): ${JSON.stringify(A)}`);
console.log(`B (regola di prima): ${JSON.stringify(B)}`);
console.log(`C (tabellone 1-0 finto, registro assente): ${JSON.stringify(C)}`);
console.log(`D (registro con un gol finto): ${JSON.stringify(D)}`);
console.log(`fase alla lettura ${fase} · durata ${sec}s`);
if (err.length) { console.error('❌ sonda-563: ' + err.join(' · ')); process.exit(1); }
console.log('✅ sonda-563: lo 0-0 si giudica, il dato mancante resta mancante');
