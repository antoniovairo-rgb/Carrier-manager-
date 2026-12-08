#!/usr/bin/env node
/* GUARDIANO [giro 801, PO-1043] — IL LATO DEI TIRI SI SEMINA COME LA SCENA (seguito dei giri 795 e 798 sul passaggio).
   Misurato: nei rami tiro e testa di src/12 il lato del bersaglio veniva da `_rz` (Math.random() non seedato della testa del
   dispatcher) e profondita', apertura del giro e lato dell'uno contro uno da altri Math.random(): la stessa scena, con lo stesso
   seme e lo stesso esito, mandava il pallone in un punto diverso dello specchio a ogni corsa. Ora vengono da un generatore locale
   seminato con chiave della scena + azione + qualita' decisa dal motore (`_rz801`/`_r801`).
   DUE CORSE per scena (pagina nuova per ogni corsa, pallone assestato prima della scelta, esito forzato), testimone
   `__CPM_TIRO801` al lancio:
     (A) il lato seminato e' identico fra le due corse;
     (B) il bersaglio finale dell'arco (x, z, quota) e' identico fra le due corse.
   Campione: le otto famiglie di tiro/testa di tiri-367 (da fuori, potenza, di prima, uno contro uno, a giro, pallonetto, volee, testa).
   Rosso CPM_ROSSO=1 (= __CPM_NO_G801, il sorteggio di prima): (A) diverso su almeno 6 scene su 8 e (B) diverso su almeno 6.
   Piu' di due scene senza tiro letto = NON GIUDICATO (uscita 2).
   [giro 802, PO-1047] UN BRACCIO PER FAMIGLIA: rigore, punizione, cross, contrasto e dribbling usano lo stesso generatore (sale della
   famiglia, rosso __CPM_NO_G802). Ogni famiglia e' giudicata a parte: verde = tutte le sue scene identiche fra le due corse; rosso =
   almeno meta' delle sue scene diverse. Il CONTRASTO e' dichiarato senza prova del rosso: nelle scene del catalogo e' sempre difensivo,
   e li' il bersaglio e' gia' deterministico (punto dell'eroe, poi resolveDefensiveOutcome); il ramo offensivo seminato non ha scene.
   Con CPM_FAM=tiri gira solo il campione del giro 801.
   [giro 805, PO-1052] BRACCIO COSTRUZIONE: anche il ramo `build` (lato e profondita' dell'appoggio) usa lo stesso generatore, sale
   «|build|lato805», rosso __CPM_NO_G805. Scene: gi118/2, gi140/0, gi60/2 (le sole del catalogo che armano l'arco di costruzione sul
   banco; la costruzione-gol diventa «chance» e la consegna allo smarcato gi158/gi37 non arma l'arco di costruzione: seminate ma non
   giudicabili qui). CPM_FAM=costruzione gira solo questo braccio; CPM_B805=g:a,... cambia il campione.
     CPM_CHROME=/opt/pw-browsers/chromium node tiro-801-test.mjs   [CPM_ROSSO=1]   [CPM_ESITO=success|fail]   [CPM_PAR=3]   [CPM_FAM=tiri] */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep, waitBallSettle } from './lib/harness.mjs';
const ROSSO = !!process.env.CPM_ROSSO, ESITO = process.env.CPM_ESITO || 'success', PAR = +(process.env.CPM_PAR || 3);
const TIRI = [[8, 0, 'da fuori'], [3, 1, 'potenza'], [62, 1, 'di prima'], [0, 0, 'uno contro uno'], [17, 2, 'a giro'], [0, 2, 'pallonetto'], [1, 0, 'volee'], [86, 0, 'testa']].map(x => [...x, 'tiri']);
const FAM802 = [[5, 0, 'rigore', 'rigore'], [58, 2, 'rigore 2', 'rigore'], [13, 0, 'punizione diretta', 'punizione'], [14, 1, 'punizione cross alto', 'punizione'], [14, 2, 'punizione corta', 'punizione'], [15, 0, 'punizione cross basso', 'punizione'],
  [63, 2, 'cross secondo palo', 'cross'], [16, 1, 'cross arretrato', 'cross'], [16, 0, 'cross teso', 'cross'], [46, 0, 'cross primo palo', 'cross'],
  [31, 0, 'contrasto', 'contrasto'], [54, 1, 'contrasto 2', 'contrasto'], [30, 0, 'dribbling', 'dribbling'], [174, 2, 'dribbling 2', 'dribbling']];
const FAM805 = (process.env.CPM_B805 || '118:2,140:0,60:2').split(',').map((x, i) => { const [g, a] = x.split(':').map(Number); return [g, a, 'costruzione ' + g + '/' + a, 'costruzione']; });
// col dribbling perso il gioco non arma nessun arco (src/12 «salta l'arco di tiro»): nessun sorteggio da seminare, la famiglia non si gioca con CPM_ESITO=fail
const SCENE = process.env.CPM_FAM === 'tiri' ? TIRI : process.env.CPM_FAM === 'costruzione' ? FAM805 : [...TIRI, ...FAM802.filter(x => !(ESITO === 'fail' && x[3] === 'dribbling')), ...FAM805];
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
async function una([gi, ai]) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  try {
    await installCdnRoutes(page);
    await page.addInitScript(r => { window.__CPM_GLB = false; if (r) { window.__CPM_NO_G801 = 1; window.__CPM_NO_G802 = 1; window.__CPM_NO_G805 = 1; } }, ROSSO);
    await openMatch(page, port); await sleep(600);
    await forceSituation(page, gi, { settle: 400, choose: true });
    await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
    await page.evaluate(([a, e]) => { window.__CPM_TIRO801 = []; window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(a); }, [ai, ESITO]);
    let p = null; for (let k = 0; k < 40 && !p; k++) { await sleep(100); p = await page.evaluate(() => (window.__CPM_TIRO801 || [])[0] || null); }
    return p;
  } catch (e) { return null; } finally { await page.close().catch(() => {}); }
}
const lavori = []; for (const sc of SCENE) { lavori.push([sc, 0], [sc, 1]); }
const esiti = new Map(); let idx = 0;
async function operaio() { while (idx < lavori.length) { const [sc, r] = lavori[idx++]; esiti.set(sc[2] + '|' + r, await una(sc)); } }
await Promise.all(Array.from({ length: PAR }, operaio));
await b.close(); srv.close();
const eq = (x, y) => Math.abs(x - y) < 0.01;
const F = {}; let ciechi = 0;
for (const [gi, ai, nome, fam] of SCENE) {
  const f = (F[fam] = F[fam] || { u: 0, d: 0, lU: 0, n: 0, ciechi: 0 }); f.n++;
  const a = esiti.get(nome + '|0'), z = esiti.get(nome + '|1');
  if (!a || !z) { ciechi++; f.ciechi++; console.log(`[${fam}] gi${gi}/${ai} ${nome}: nessun arco letto (${a ? 'si' : 'no'} / ${z ? 'si' : 'no'})`); continue; }
  const lOk = a.rz === z.rz; if (lOk) f.lU++;
  const tOk = eq(a.tx, z.tx) && eq(a.tz, z.tz) && eq(a.ty, z.ty);
  const ok = lOk && tOk; ok ? f.u++ : f.d++;
  console.log(`[${fam}] gi${gi}/${ai} ${nome} [${a.t} ${a.v || '—'} ${a.es || '—'} q ${a.q}/${z.q}]: lato ${a.rz} / ${z.rz} ${lOk ? 'uguale' : 'DIVERSO'} · bersaglio ${a.tx},${a.tz},${a.ty} / ${z.tx},${z.tz},${z.ty} ${tOk ? 'uguale' : 'DIVERSO'}`);
}
let verde = true, rossoOk = true, cieco = false;
for (const fam in F) {
  const f = F[fam], giud = f.n - f.ciechi;
  // tiri: la soglia del giro 801 (al piu' 2 scene cieche); altre famiglie: almeno una scena giudicata e non piu' di meta' cieche
  const ce = fam === 'tiri' ? f.ciechi > 2 : (giud < 1 || f.ciechi * 2 > f.n);
  if (ce) cieco = true;
  if (f.d > 0) verde = false;
  const soglia = fam === 'tiri' ? 6 : Math.ceil(giud / 2);
  const rOk = fam === 'contrasto' ? true : f.d >= soglia;
  if (!rOk) rossoOk = false;
  console.log(`${fam}: uguali ${f.u}/${giud} · diversi ${f.d} · non giudicate ${f.ciechi}${ce ? ' · CIECA' : ''}${ROSSO ? (fam === 'contrasto' ? ' · rosso non richiesto (dichiarato)' : ` · rosso ${rOk ? 'visto' : 'NON visto'} (serve >= ${soglia})`) : ''}`);
}
console.log(`esito ${ESITO} · braccio ${ROSSO ? 'ROSSO (__CPM_NO_G801 + __CPM_NO_G802 + __CPM_NO_G805)' : 'verde'} · scene non giudicate ${ciechi}`);
if (cieco) { console.log('❌ NON GIUDICATO: una famiglia senza abbastanza archi letti'); process.exit(2); }
if (ROSSO) {
  if (rossoOk) { console.log('✅ prova del rosso riuscita: col sorteggio lato e bersaglio cambiano fra due corse della stessa scena, famiglia per famiglia'); process.exit(0); }
  console.log('❌ PROVA DEL ROSSO FALLITA: il sorteggio non si vede in almeno una famiglia'); process.exit(2);
}
if (verde) { console.log('✅ lato e bersaglio seminati in ogni famiglia: identici fra due corse sullo stesso seme'); process.exit(0); }
console.log('❌ lato o bersaglio cambiano fra due corse sullo stesso seme'); process.exit(2);
