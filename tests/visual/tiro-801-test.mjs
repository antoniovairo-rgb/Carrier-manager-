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
     CPM_CHROME=/opt/pw-browsers/chromium node tiro-801-test.mjs   [CPM_ROSSO=1]   [CPM_ESITO=success|fail]   [CPM_PAR=3] */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep, waitBallSettle } from './lib/harness.mjs';
const ROSSO = !!process.env.CPM_ROSSO, ESITO = process.env.CPM_ESITO || 'success', PAR = +(process.env.CPM_PAR || 3);
const SCENE = [[8, 0, 'da fuori'], [3, 1, 'potenza'], [62, 1, 'di prima'], [0, 0, 'uno contro uno'], [17, 2, 'a giro'], [0, 2, 'pallonetto'], [1, 0, 'volee'], [86, 0, 'testa']];
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
async function una([gi, ai]) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  try {
    await installCdnRoutes(page);
    await page.addInitScript(r => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G801 = 1; }, ROSSO);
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
let latoU = 0, latoD = 0, tgtU = 0, tgtD = 0, ciechi = 0;
const eq = (x, y) => Math.abs(x - y) < 0.01;
for (const [gi, ai, nome] of SCENE) {
  const a = esiti.get(nome + '|0'), z = esiti.get(nome + '|1');
  if (!a || !z) { ciechi++; console.log(`gi${gi}/${ai} ${nome}: nessun tiro letto (${a ? 'si' : 'no'} / ${z ? 'si' : 'no'})`); continue; }
  const lOk = a.rz === z.rz; lOk ? latoU++ : latoD++;
  const tOk = eq(a.tx, z.tx) && eq(a.tz, z.tz) && eq(a.ty, z.ty); tOk ? tgtU++ : tgtD++;
  console.log(`gi${gi}/${ai} ${nome} [${a.t} ${a.v || '—'} ${a.es || '—'} q ${a.q}/${z.q}]: lato ${a.rz} / ${z.rz} ${lOk ? 'uguale' : 'DIVERSO'} · bersaglio ${a.tx},${a.tz},${a.ty} / ${z.tx},${z.tz},${z.ty} ${tOk ? 'uguale' : 'DIVERSO'}`);
}
const giud = SCENE.length - ciechi;
console.log(`lato uguale ${latoU}/${giud} · bersaglio uguale ${tgtU}/${giud} · non giudicate ${ciechi} · esito ${ESITO} · braccio ${ROSSO ? 'ROSSO (__CPM_NO_G801)' : 'verde'}`);
if (ciechi > 2) { console.log('❌ NON GIUDICATO: troppe scene senza tiro letto'); process.exit(2); }
if (ROSSO) {
  if (latoD >= 6 && tgtD >= 6) { console.log('✅ prova del rosso riuscita: col sorteggio lato e bersaglio del tiro cambiano fra due corse della stessa scena'); process.exit(0); }
  console.log('❌ PROVA DEL ROSSO FALLITA: il sorteggio non si vede'); process.exit(2);
}
if (latoD === 0 && tgtD === 0) { console.log('✅ lato e bersaglio dei tiri seminati: identici fra due corse sullo stesso seme'); process.exit(0); }
console.log('❌ lato o bersaglio del tiro cambiano fra due corse sullo stesso seme'); process.exit(2);
