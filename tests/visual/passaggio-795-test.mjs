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
   (C) [giro 798] il compagno ancora in arrivo sul suo punto si serve sul punto: vedi il blocco (C) qui sotto.
   (D)/(E) [giro 810] la sponda di testa gi126 e il ricevente di gi38 con le scene in fila: vedi il blocco [giro 810] qui sotto.
   (F) [giro 824] l'esultanza della scena prima non entra nella lettura di quella dopo: vedi il blocco [giro 824] qui sotto. */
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
/* [giro 798, PO-1042] (C) IL COMPAGNO IN ARRIVO SI SERVE SUL SUO PUNTO. Scena aperta come in partita (__CPM_PRESENT=1),
   due corse per scena: nella seconda il banco mette ogni compagno gia' arrivato a 0,5 u dal suo bersaglio
   (__CPM_SPOSTA798), cioe' «gli manca l'ultimo passo», come misurato con le scene in fila (0,22-0,61 u).
   Verde: il punto del passaggio e il ricevente non cambiano. Rosso CPM_ROSSO=1 (anche __CPM_NO_G798): cambiano. */
const SCENE_C = [121, 152, 27];
async function scenaC(gi, sposta) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = false; window.__CPM_PRESENT = 1; if (r) { window.__CPM_NO_G795 = 1; window.__CPM_NO_G798 = 1; } }, ROSSO);
  await openMatch(page, port); await sleep(600);
  await forceSituation(page, gi, { settle: 400, choose: true });
  await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
  await page.evaluate(s => { window.__CPM_PASS795 = []; window.__CPM_SPOSTATI798 = 0; window.__CPM_SPOSTA798 = s; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); }, sposta);
  let p = null; for (let k = 0; k < 30 && !p; k++) { await sleep(100); p = await page.evaluate(() => (window.__CPM_PASS795 || [])[0] || null); }
  if (p) p.spostati = await page.evaluate(() => window.__CPM_SPOSTATI798 | 0);
  await page.close(); return p;
}
let cUguali = 0, cDiversi = 0, cCiechi = 0;
for (const gi of SCENE_C) {
  const a = await scenaC(gi, 0), z = await scenaC(gi, 0.5);
  if (!a || !z || a.ri < 0 || z.ri < 0 || !z.spostati) { cCiechi++; console.log(`(C) gi${gi}: non giudicata (${a ? '#' + a.ri : '—'} / ${z ? '#' + z.ri + ' spostati ' + z.spostati : '—'})`); continue; }
  const ok = a.ri === z.ri && Math.abs(a.tx - z.tx) < 0.05 && Math.abs(a.tz - z.tz) < 0.05; ok ? cUguali++ : cDiversi++;
  console.log(`(C) gi${gi}: ricevente #${a.ri}/#${z.ri} · punto ${a.tx},${a.tz} / ${z.tx},${z.tz} (compagni a 0,5 u: ${z.spostati}) ${ok ? 'uguale' : 'DIVERSO'}`);
}
/* [giro 810, PO-1054 + PO-1046] IL COMPAGNO PRIMA DEL CONTATTO, FUORI DAL SEME.
   (D) gi126 «sponda di testa», pagina nuova: due corse, nella seconda ogni compagno gia' arrivato e' messo a 0,5 u dal suo punto
       (__CPM_SPOSTA798, come nel braccio C). Verde: bersaglio della sponda uguale. Rosso (__CPM_NO_G810): la sponda segue il corpo.
   (E) scene in fila sulla stessa pagina col teatro acceso (__CPM_PRESENT=1), gi27 -> gi38, tre corse:
       (E1) nel fotogramma dello snap il ricevente di gi38 viene messo sul punto in cui lo si serve (traccia __CPM_TR810, entro 0,1 u),
            non sul punto calcolato dall'eroe della scena prima. Rosso: lo snap lo mette altrove in ogni corsa (e' l'ordine del codice, non il caso).
       (E2) punto del passaggio di gi38 uguale fra le corse. Il rosso qui e' dichiarato senza soglia: col codice di prima diverge
            solo quando manca il secondo snap (1 corsa su 4 misurata), quindi non si pretende.
       gi126 in fila e' giudicato nel braccio (F) del giro 824: i ~4 s erano l'esultanza del gol di gi38 che partiva nella lettura di gi126. */
async function sponda(sposta) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G810 = 1; }, ROSSO);
  await openMatch(page, port); await sleep(600);
  await forceSituation(page, 126, { settle: 400, choose: true });
  await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
  await page.evaluate(s => { window.__CPM_TIRO801 = []; window.__CPM_SPOSTATI798 = 0; window.__CPM_SPOSTA798 = s; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); }, sposta);
  let p = null; for (let k = 0; k < 40 && !p; k++) { await sleep(100); p = await page.evaluate(() => (window.__CPM_TIRO801 || [])[0] || null); }
  if (p) p.spostati = await page.evaluate(() => window.__CPM_SPOSTATI798 | 0);
  await page.close(); return p;
}
const dA = await sponda(0), dZ = await sponda(0.5);
let dEsito = 'cieco';
if (dA && dZ && dA.v === 'header_flick' && dZ.spostati) { dEsito = Math.abs(dA.tx - dZ.tx) < 0.02 && Math.abs(dA.tz - dZ.tz) < 0.02 ? 'uguale' : 'diverso';
  console.log(`(D) gi126 sponda: ${dA.tx},${dA.tz} / ${dZ.tx},${dZ.tz} (compagni a 0,5 u: ${dZ.spostati}) ${dEsito.toUpperCase()}`); }
else console.log(`(D) gi126: non giudicata (${dA ? dA.v : '—'} / ${dZ ? dZ.v + ' spostati ' + dZ.spostati : '—'})`);
async function fila() {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = false; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G810 = 1; }, ROSSO);
  await openMatch(page, port); await sleep(600);
  const o = {};
  for (const gi of [27, 38]) {
    if (gi === 38) await page.evaluate(() => { window.__CPM_TR810 = []; window.__CPM_TR810I = null; });
    await forceSituation(page, gi, { settle: 400, choose: true });
    await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
    await page.evaluate(() => { window.__CPM_PASS795 = []; window.__CPM_TIRO801 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
    let p = null; for (let k = 0; k < 40 && !p; k++) { await sleep(100); p = await page.evaluate(() => (window.__CPM_PASS795 || [])[0] || (window.__CPM_TIRO801 || [])[0] || null); }
    if (p && gi === 38) { const tr = await page.evaluate(() => { const t = window.__CPM_TR810 || []; window.__CPM_TR810 = null; return t; });
      const i = tr.findIndex(r => r[6] === 'snap'); p.snap = i >= 0 ? [tr[i][2], tr[i][3]] : null; }
    o[gi] = p;
  }
  await page.close(); return o;
}
const F = [await fila(), await fila(), await fila()];
let e1Ok = 0, e1No = 0, e1Cieco = 0, e2Diversi = 0, e2Cieco = 0;
for (const o of F) { const p = o[38];
  if (!p || !p.snap || p.ri < 0) { e1Cieco++; continue; }
  const ok = Math.hypot(p.snap[0] - p.tx, p.snap[1] - p.tz) < 0.1; ok ? e1Ok++ : e1No++;
  console.log(`(E1) gi38: snap ${p.snap[0]},${p.snap[1]} · servito ${p.tx},${p.tz} (#${p.ri}) ${ok ? 'sul punto' : 'ALTROVE'}`); }
for (const gi of [38]) { const v = F.map(o => o[gi]);
  if (v.some(x => !x)) { e2Cieco++; console.log(`(E2) gi${gi}: non giudicata`); continue; }
  const ok = v.every(x => Math.abs(x.tx - v[0].tx) < 0.02 && Math.abs(x.tz - v[0].tz) < 0.02); if (!ok) e2Diversi++;
  console.log(`(E2) gi${gi}: ${v.map(x => x.tx + ',' + x.tz).join(' / ')} ${ok ? 'uguale' : 'DIVERSO'}`); }
/* [giro 824, PO-1057 + PO-1058] (F) L'ESULTANZA DI UNA SCENA NON ENTRA NELLA LETTURA DELLA SCENA DOPO. Scene in fila gi27 -> gi38 -> gi126 sulla
   stessa pagina, teatro acceso, e 3,5 s di attesa nella scelta di gi38 (in gi126 un'attesa cosi' la chiude da sola): il ripiego a 5,2 s che conferma il gol della scena prima (fireGoalCeleb('timer'))
   scatta nella lettura della scena dopo. Tre corse.
     (F1) fotogrammi di lettura con un'esultanza viva (testimone __CPM_CEL824, nei due bracci): verde 0, rosso > 0.
     (F2) al lancio di gi126 il ricevente sta sul suo bersaglio (entro 0,1 u) e mesh e bersaglio della sponda sono uguali fra le corse.
     (F3) chi riceve in gi38 e' lo stesso nelle tre corse.
   Rosso CPM_ROSSO=1 (= __CPM_NO_G824, l'esultanza si arma in ogni scena): F1 > 0 in ogni corsa e F2 fallisce. */
async function fila824() {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = false; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G824 = 1; }, ROSSO);
  await openMatch(page, port); await sleep(600);
  const o = { cel: 0 };
  for (const gi of [27, 38, 126]) {
    await page.evaluate(() => { window.__CPM_CEL824 = 0; });
    await forceSituation(page, gi, { settle: 400, choose: true });
    await waitBallSettle(page, { maxMs: 6000, quietMs: 600, minMs: 0, pollMs: 110 });
    if (gi === 38) await sleep(3500);
    await page.evaluate(() => { window.__CPM_PASS795 = []; window.__CPM_TIRO801 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
    let p = null; for (let k = 0; k < 40 && !p; k++) { await sleep(100); p = await page.evaluate(() => (window.__CPM_PASS795 || [])[0] || (window.__CPM_TIRO801 || [])[0] || null); }
    if (gi !== 27) o.cel += await page.evaluate(() => window.__CPM_CEL824 | 0);
    o[gi] = p;
  }
  await page.close(); return o;
}
const G = [await fila824(), await fila824(), await fila824()];
let f1Viva = 0, f2Ok = 0, f2No = 0, fCieco = 0;
const f2 = [], f3 = [];
for (const o of G) { const p = o[126], q = o[38];
  if (!p || !q || p.ri == null || p.ri < 0 || q.ri == null) { fCieco++; console.log('(F) corsa non giudicata'); continue; }
  if (o.cel > 0) f1Viva++;
  const r = (p.c810 || []).find(c => c[0] === p.ri);
  const sul = !!(r && r[3] != null && Math.hypot(r[1] - r[3], r[2] - r[4]) < 0.1); sul ? f2Ok++ : f2No++;
  f2.push([p.tx, p.tz, r ? r[1] : null, r ? r[2] : null]); f3.push(q.ri);
  console.log(`(F) esultanza viva in lettura ${o.cel} fotogrammi · gi38 riceve #${q.ri} · gi126 #${p.ri} a ${r ? r[1] + ',' + r[2] : '—'} (bersaglio ${r ? r[3] + ',' + r[4] : '—'}) ${sul ? 'sul punto' : 'FUORI'} · sponda ${p.tx},${p.tz}`); }
const f2Uguali = f2.length === 3 && f2.every(v => v.every((x, i) => x != null && Math.abs(x - f2[0][i]) < 0.05));
const f3Uguali = f3.length === 3 && f3.every(x => x === f3[0]);
console.log(`(F1) corse con esultanza in lettura ${f1Viva}/3 · (F2) ricevente sul punto ${f2Ok}, fuori ${f2No}, mesh e sponda uguali fra le corse ${f2Uguali ? 'si' : 'NO'} · (F3) ricevente di gi38 uguale ${f3Uguali ? 'si' : 'NO'} (${f3.join('/')})`);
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
console.log(`(C) compagno in arrivo: punto uguale ${cUguali}, diverso ${cDiversi}, non giudicate ${cCiechi}`);
console.log(`(D) sponda ${dEsito} · (E1) snap sul punto ${e1Ok}, altrove ${e1No}, ciechi ${e1Cieco} · (E2) diversi ${e2Diversi}, ciechi ${e2Cieco}`);
if (fCieco) { console.log('❌ NON GIUDICATO: braccio F senza misura'); process.exit(2); }
if (dEsito === 'cieco' || e1Ok + e1No < 2 || e2Cieco) { console.log('❌ NON GIUDICATO: bracci D/E senza misura'); process.exit(2); }
if (ciechi > 1 || ripUguali + ripDiversi === 0 || cUguali + cDiversi < 2) { console.log('❌ NON GIUDICATO: mancano passaggi o coppie di ripiego'); process.exit(2); }
if (ROSSO) {
  if (rzDiversi >= 3 && ripDiversi >= 1 && cUguali === 0 && dEsito === 'diverso' && e1Ok === 0 && f1Viva === 3 && f2No >= 1) { console.log('✅ prova del rosso riuscita: col sorteggio il lato e il bersaglio di ripiego cambiano fra due corse, e il punto del compagno in arrivo segue il suo corpo (__CPM_NO_G798), la sponda di testa e lo snap del ricevente col punto vecchio (__CPM_NO_G810), l\'esultanza della scena prima nella lettura di quella dopo (__CPM_NO_G824)'); process.exit(0); }
  console.log('❌ PROVA DEL ROSSO FALLITA: il sorteggio non si vede'); process.exit(2);
}
if (rzDiversi === 0 && ripDiversi === 0 && cDiversi === 0 && dEsito === 'uguale' && e1No === 0 && e2Diversi === 0 && f1Viva === 0 && f2No === 0 && f2Uguali && f3Uguali) { console.log('✅ bersaglio del passaggio seminato: stesso lato e stesso ripiego fra due corse, compagno in arrivo servito sul suo punto'); process.exit(0); }
console.log('❌ il bersaglio del passaggio cambia fra due corse sullo stesso seme'); process.exit(2);
