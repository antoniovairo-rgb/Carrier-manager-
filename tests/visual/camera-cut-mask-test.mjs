#!/usr/bin/env node
/* GUARDIANO — «LA CAMERA SALTA» (codice 007), direttiva PO: «e' gravissimo, non e' tollerabile».

   COSA SI E' CAPITO. Il 7.456 aveva cercato il difetto come TREMOLIO — il passo della camera fra due
   fotogrammi — e si era arreso dichiarandolo non riproducibile in headless («la camera qui si muove al
   massimo di 1,6u»). Era la misura sbagliata: un TELETRASPORTO non e' un passo grande, e' un `set()`.
   Nel render-loop c'e' UN SOLO punto in cui la camera si sposta di colpo — `camera.position.set(...)`
   dentro `if(_cutSnap||_sceneCut)` — e quella riga non ha frame-rate: la geometria del salto e' la
   stessa a 8 fps e a 60. Misurata li', si riproduce headless senza fatica.

   COSA MISURA. Ogni volta che quel `set()` sta per partire, il testimone `__CPM_CAM471` registra:
   quanto e' LONTANO il bersaglio dalla camera attuale (`d`, unita'), se in quell'istante c'e' uno
   STACCO NERO vivo che lo mascheri (`mask`) e da cosa e' armato lo snap (`src`: apertura di scena o
   esito drammatico). Un salto grande NON mascherato e' il difetto: il giocatore lo vede.

   VIOLAZIONE = `d >= SOGLIA` con `mask` falso e senza attesa (`held` falso).

   PROVA DEL ROSSO: `CPM_NO471=1` rimette il comportamento precedente (nessuna attesa, nessuna
   richiesta di stacco) — con quello il guardiano deve diventare rosso, altrimenti non sta guardando
   niente.

   [giro 797 PO-1040] IL GIUDICE E' IL NERO VERO, NON LA MASCHERA. `mask` e' un orologio di parete (max(300, durata) ms dal
   timbro dello stacco): conta come coperti anche i ms prima che l'animazione CSS parta, la salita e la dissolvenza d'uscita.
   Ora ogni salto oltre soglia si giudica con l'OPACITA' VERA dello stacco (`getComputedStyle` su `data-cut758`) nel fotogramma
   in cui la camera scatta: lo scatto immediato dalla riga di `__CPM_CAM471` (`op`), lo scatto dopo un'attesa dalla riga di
   `__CPM_CAM792` (`op`). Coperto = nero >= 0,9. L'apertura nascosta del giro 261 (`nascosto`) resta esente: la scena di
   partenza non era a schermo. CPU rallentata con CPM_CPU (default 4: e' sui fotogrammi lenti che l'animazione parte tardi).
   ROSSO `CPM_NO_G797=1` = lo scatto immediato sotto la maschera di parete (7.471): deve uscire 1.

     CPM_CHROME=… PLAYWRIGHT_BROWSERS_PATH=… node camera-cut-mask-test.mjs [--verbose]              */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, matchPhase } from './lib/harness.mjs';

const VERB = process.argv.includes('--verbose');
const SCENE_TARGET = +(process.env.CPM_SCENES || 22);
/* 6 unita' = poco piu' della meta' campo in larghezza percepita a questa focale. Il censimento
   (`camera-step-census-test.mjs`) aveva misurato la banda SANA del movimento continuo a 2,07u di passo
   massimo: sopra 6 non si e' piu' nella banda del movimento, si e' in un altro punto del campo. */
const SOGLIA = +(process.env.CPM_SNAP || 6);

const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 915 } });
await installCdnRoutes(page);
const CPU = +(process.env.CPM_CPU || 4), NO797 = process.env.CPM_NO_G797 === '1';
if (CPU > 1) { const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
await page.addInitScript(n => {
  window.__CPM_GLB = false; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1;
  if (n[0]) window.__CPM_NO471 = 1;   /* prova del rosso: nessuna attesa, nessuno stacco richiesto */
  if (n[1]) window.__CPM_NO_G797 = 1; /* [giro 797] rosso: scatto immediato sotto la maschera di parete */
}, [process.env.CPM_NO471 ? 1 : 0, NO797 ? 1 : 0]);
/* [giro 797] PROVOCAZIONE (CPM_RITARDO ms, default 200; 0 = gioco com'e'): l'animazione dello stacco parte in ritardo, con
   opacita' 0 nell'attesa, come sui fotogrammi lenti dove l'animazione CSS parte al ricalcolo degli stili dopo il commit
   (giro 758: 100-250 ms). Senza provocazione il caso capita 2 volte su 15 scatti immediati (rosso solo in 2 corse su 3). */
const RITARDO = +(process.env.CPM_RITARDO ?? 200);
if (RITARDO > 0) await page.addInitScript(r => { const f = () => { const st = document.createElement('style'); st.textContent = `[data-cut758]{animation-delay:${r}ms!important;animation-fill-mode:both!important}`; (document.head || document.documentElement).appendChild(st); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); }, RITARDO);
await openMatch(page, port, { skipLoadAll: true });
await sleep(700);

const snaps = [], attese = [];
let secchi = 0, scene = 0;
const BUDGET = +(process.env.CPM_BUDGET_MS || 450000), T0 = Date.now();/* [giro 797] tetto di tempo (default 7,5 min): a CPU 4x una scena vera costa ~65 s */
for (let round = 0; round < SCENE_TARGET * 4 && scene < SCENE_TARGET && !(BUDGET && Date.now() - T0 > BUDGET); round++) {
  const inPlay = (await matchPhase(page)) === 'playing';/* [giro 797] la fase da __CPM_PHASE, mai da __CPM_STATE (7.494) */
  if (!inPlay) {
    if (++secchi >= 12) { secchi = 0; try { await openMatch(page, port, { skipLoadAll: true }); await sleep(700); } catch (e) { break; } }
    else await sleep(700);
    continue;
  }
  secchi = 0;
  await page.evaluate(() => { window.__CPM_CAM471 = []; window.__CPM_CAM792 = []; window.__CPM_QUEUE_REACTIVE && window.__CPM_QUEUE_REACTIVE(); });
  const ok = await page.waitForFunction(() => {
    try { return window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose'; } catch (e) { return false; }
  }, { timeout: 30000 }).then(() => true).catch(() => false);
  if (!ok) { await sleep(600); continue; }
  await page.evaluate(() => window.__CPM_RESOLVE && window.__CPM_RESOLVE(0)).catch(() => {});
  /* ⚠️ si aspetta l'USCITA dalla scena, non un tempo fisso: una sonda che dorme N secondi e poi
     fotografa misura il proprio cronometro (lezione 7.460). */
  await page.waitForFunction(() => { try { return !window.__CPM_PHASE || window.__CPM_PHASE() !== 'hl_result'; } catch (e) { return true; } }, { timeout: 25000 }).catch(() => {});
  await sleep(300);
  const w = await page.evaluate(() => ({ a: (window.__CPM_CAM471 || []).slice(), h: (window.__CPM_CAM792 || []).slice() }));
  for (const r of w.a) snaps.push({ ...r, sc: scene });
  for (const r of w.h) attese.push({ ...r, sc: scene });
  scene++;
}
await b.close(); srv.close();

if (!snaps.length) { console.log('❌ nessuno snap di camera osservato: il guardiano e\' cieco, non verde'); process.exit(2); }
const nero = v => v != null && v >= 0.9;
const grandi = snaps.filter(s => s.d >= SOGLIA);
/* scatto IMMEDIATO oltre soglia: giudicato col nero vero del suo fotogramma (l'apertura nascosta del giro 261 e' esente) */
const subito = grandi.filter(s => !s.held && !s.nascosto);
const violSubito = subito.filter(s => !nero(s.op));
/* scatto dopo l'ATTESA (giro 792, e giro 797 sotto la maschera): giudicato col nero vero del fotogramma dello scatto */
const attGrandi = attese.filter(s => s.d >= SOGLIA);
const violAttesa = attGrandi.filter(s => !nero(s.op));
const viol = violSubito.concat(violAttesa);
const perSrc = {};
for (const s of snaps) { const k = s.src || '?'; (perSrc[k] = perSrc[k] || { n: 0, g: 0, sub: 0, nudi: 0, mascheraMente: 0, dmax: 0 }); perSrc[k].n++; if (s.d >= SOGLIA) { perSrc[k].g++; if (!s.held && !s.nascosto) { perSrc[k].sub++; if (!nero(s.op)) { perSrc[k].nudi++; if (s.mask) perSrc[k].mascheraMente++; } } } if (s.d > perSrc[k].dmax) perSrc[k].dmax = s.d; }
console.log(`\n=== ${snaps.length} snap di camera su ${scene} scene (soglia ${SOGLIA}u, CPU ${CPU}x, ritardo provocato ${RITARDO} ms${NO797 ? ', BRACCIO ROSSO 797: maschera di parete' : ''}) ===`);
for (const k of Object.keys(perSrc)) {
  const v = perSrc[k];
  console.log(`  ${k.padEnd(6)} · ${v.n} snap · ${v.g} oltre soglia · ${v.sub} immediati · ${v.nudi} SCOPERTI al nero vero (${v.mascheraMente} dei quali «coperti» per la maschera di parete) · salto max ${v.dmax.toFixed(1)}u`);
}
console.log(`  attese (792/797) · ${attese.length} scatti dopo attesa · ${attGrandi.length} oltre soglia · ${violAttesa.length} SCOPERTI · sotto la maschera ${attese.filter(a => a.so).length}`);
const riga = s => `   sc${s.sc} · ${s.d}u · ${s.src} · ${s.ph}/${s.kind || '—'} · maschera=${!!s.mask} · nero ${s.op} · animazione ${s.ag}/${s.dur} ms · fotogramma ${s.fd} ms`;
if (VERB) { for (const s of subito.slice(0, 40)) console.log(riga(s) + (nero(s.op) ? '' : ' · SCOPERTO')); for (const a of attGrandi.slice(0, 40)) console.log(`   sc${a.sc} attesa${a.so ? ' (sotto maschera)' : ''} · ${a.d}u · nero ${a.op} · animazione ${a.ag}/${a.dur} · attesa ${a.att} ms · richieste ${a.r + 1}${a.forz ? ' FORZATO' : ''}`); }
else for (const s of violSubito.slice(0, 8)) console.log(riga(s) + ' · SCOPERTO');
for (const e of errs.slice(0, 3)) console.log('  ⚠ pageerror: ' + e);
const giudicati = subito.length + attGrandi.length;
if (giudicati < 3) { console.log(`\n❌ CIECO — solo ${giudicati} salti oltre soglia giudicati (minimo 3): non e' un verde`); process.exit(2); }

if (viol.length) {
  console.log(`\n❌ FAIL — ${viol.length} teletrasporti di camera oltre ${SOGLIA}u senza NERO VERO (opacita' < 0,9) sopra: ${violSubito.length} immediati, ${violAttesa.length} dopo attesa.`);
  console.log(`   il peggiore: ${Math.max(...viol.map(v => v.d)).toFixed(1)}u (${viol[0].src}, nero ${viol[0].op})`);
  process.exit(1);
}
console.log(`\n✅ PASS — ${giudicati} salti oltre soglia giudicati (${subito.length} immediati, ${attGrandi.length} dopo attesa), tutti sotto il nero vero (>= 0,9).`);
