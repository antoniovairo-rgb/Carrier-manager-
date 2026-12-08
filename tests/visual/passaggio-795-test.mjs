#!/usr/bin/env node
/* GUARDIANO [giro 795, PO-1037] — IL BERSAGLIO DEL PASSAGGIO SI SEMINA COME LA SCENA.
   Misurato (misura-795.mjs): il ramo del passaggio (src/12) prendeva il LATO dei suoi tre ripieghi (punto
   cieco +9, muro del dai-e-vai senza compagno, filtrante senza uomo) da `_rz`, un Math.random() non seedato
   della testa del dispatcher: la stessa scena con lo stesso seme mandava il pallone da un lato diverso a ogni
   corsa. Ora il lato viene da chiave della scena + azione + qualita' decisa dal motore (`_rz795`).
   DUE CORSE sulla stessa sequenza (pagina nuova per ogni scena, pallone assestato prima della scelta, esito
   forzato «success»), testimone `__CPM_PASS795` al lancio:
     (A) il lato seminato e' identico fra le due corse su ogni scena;
     (B) dove entrambe le corse vanno al ripiego (nessun uomo) dalla stessa origine, il bersaglio e' identico.
   Rosso `CPM_ROSSO=1` (= `__CPM_NO_G795`, il sorteggio di prima): (A) diverso su almeno 3 scene su 4 e (B)
   diverso. Nessuna coppia di ripiego = NON GIUDICATO (uscita 2).
   ⚠️ Fuori da qui (dichiarato nel rapporto): il bersaglio che e' un UOMO segue la posizione viva del corpo al
   lancio, che sul banco dipende dal ritmo dei fotogrammi — non e' un sorteggio e il seme non lo copre. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep, waitBallSettle } from './lib/harness.mjs';
const ROSSO = !!process.env.CPM_ROSSO;
const SCENE = [111, 121, 186, 38];
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
async function corsa() {
  const out = {};
  for (const gi of SCENE) {
    const page = await b.newPage({ viewport: { width: 412, height: 915 } });
    await installCdnRoutes(page);
    await page.addInitScript(r => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G795 = 1; }, ROSSO);
    await openMatch(page, port); await sleep(600);
    await forceSituation(page, gi, { settle: 400, choose: true });
    await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
    await page.evaluate(() => { window.__CPM_PASS795 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
    let p = null; for (let k = 0; k < 30 && !p; k++) { await sleep(100); p = await page.evaluate(() => (window.__CPM_PASS795 || [])[0] || null); }
    out[gi] = p; await page.close();
  }
  return out;
}
const c1 = await corsa(), c2 = await corsa();
await b.close(); srv.close();
let rzUguali = 0, rzDiversi = 0, ripUguali = 0, ripDiversi = 0, ciechi = 0;
for (const gi of SCENE) {
  const a = c1[gi], z = c2[gi];
  if (!a || !z) { ciechi++; console.log(`gi${gi}: nessun passaggio letto`); continue; }
  const rzOk = a.rz === z.rz; rzOk ? rzUguali++ : rzDiversi++;
  let rip = '';
  if (a.ri === -1 && z.ri === -1 && Math.abs(a.bx - z.bx) < 0.05 && Math.abs(a.bz - z.bz) < 0.05) {
    const ok = Math.abs(a.tx - z.tx) < 0.05 && Math.abs(a.tz - z.tz) < 0.05; ok ? ripUguali++ : ripDiversi++;
    rip = ` · ripiego ${a.tx},${a.tz} / ${z.tx},${z.tz} ${ok ? 'uguale' : 'DIVERSO'}`;
  }
  console.log(`gi${gi}: lato ${a.rz} / ${z.rz} ${rzOk ? 'uguale' : 'DIVERSO'} · ricevente #${a.ri}/#${z.ri} · durata ${a.dur}/${z.dur}${rip}`);
}
console.log(`lato uguale ${rzUguali}/${SCENE.length} · coppie di ripiego uguali ${ripUguali}, diverse ${ripDiversi} · braccio ${ROSSO ? 'ROSSO (__CPM_NO_G795)' : 'verde'}`);
if (ciechi > 1 || ripUguali + ripDiversi === 0) { console.log('❌ NON GIUDICATO: mancano passaggi o coppie di ripiego'); process.exit(2); }
if (ROSSO) {
  if (rzDiversi >= 3 && ripDiversi >= 1) { console.log('✅ prova del rosso riuscita: col sorteggio il lato e il bersaglio di ripiego cambiano fra due corse'); process.exit(0); }
  console.log('❌ PROVA DEL ROSSO FALLITA: il sorteggio non si vede'); process.exit(2);
}
if (rzDiversi === 0 && ripDiversi === 0) { console.log('✅ bersaglio del passaggio seminato: stesso lato e stesso ripiego fra due corse'); process.exit(0); }
console.log('❌ il bersaglio del passaggio cambia fra due corse sullo stesso seme'); process.exit(2);
