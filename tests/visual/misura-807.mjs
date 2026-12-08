/* [giro 807 PO-1041] SONDA-GUARDIANO: la richiesta di stacco (onCutNeeded) che non arriva a schermo.
   Ogni corsa apre una PAGINA NUOVA (lezione 7.483), forza la scena CPM_GI (6) con esito fallito CPM_RIP volte, CPU 4x, corpi spenti.
   Testimoni: `__CPM_CUT807` (richiesta / montaggio / spegnimento dello stacco, e «persa» dalla macchina del giro 792) , `__CPM_CAM792` e `__CPM_P758`
   (opacita' vera nel fotogramma dello scatto; ri-taglio di staging: nero pieno o no). Una richiesta e' PERSA se nessun montaggio la segue prima della richiesta successiva.
   CPM_PROVOCA=1: quando una richiesta arriva con uno stacco ancora vivo, lo stacco vivo scade in quell'istante (`__CPM_PROV807`),
   fra la richiesta e il suo effetto: e' il caso misurato a gioco com'e' (1 corsa su 7), reso certo. Le provocazioni si contano
   (`prov`); provocato con meno di CPM_MINPROV (3) provocazioni = cieco, esce 2. Verde = 0 perse e 0 scatti scoperti, con almeno
   CPM_MIN (4) richieste giudicate (sotto = cieco, esce 2). Rosso __CPM_NO_G807 (CPM_NO_G807=1). Variabili: CPM_CORSE (20), CPM_CPU (4). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, forceSituation } from './lib/harness.mjs';
import fs from 'node:fs';
const CORSE = +(process.env.CPM_CORSE || 20), RIP = +(process.env.CPM_RIP || 3), GI = +(process.env.CPM_GI || 6), CPU = +(process.env.CPM_CPU || 4);
const LAT_MAX = +(process.env.CPM_LAT_MAX || 2500), NO = process.env.CPM_NO_G807 === '1', MIN = +(process.env.CPM_MIN || 4), PROV = process.env.CPM_PROVOCA === '1', MINPROV = +(process.env.CPM_MINPROV || 3);
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
let tot = { prov: 0, req: 0, persa: 0, persa792: 0, scop: 0, scatti: 0, forz: 0 }; const errs = []; const dett = [];
for (let c = 1; c <= CORSE; c++) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage();
  await installCdnRoutes(page); page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  if (CPU > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
  await page.addInitScript(([no, prov, lag]) => { window.__CPM_GLB = false; window.__CPM_P758 = []; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1; window.__CPM_CAM792 = []; window.__CPM_CUT807 = []; if (no) window.__CPM_NO_G807 = 1; if (prov) window.__CPM_PROV807 = 1; try { localStorage.setItem('cpm-devtools', '1'); localStorage.setItem('cpm-match-speed', '2'); } catch (e) {} }, [NO, PROV, 0]);
  try {
    await openMatch(page, port, { skipLoadAll: true }); await sleep(700);
    for (let r = 0; r < RIP; r++) {
      await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'fail'; }).catch(() => {});
      await forceSituation(page, GI, { settle: 300, choose: true }).catch(() => {});
      await page.waitForFunction(() => { try { return window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose'; } catch (e) { return false; } }, { timeout: 20000 }).catch(() => {});
      await sleep(500);
      await page.evaluate(() => window.__CPM_RESOLVE && window.__CPM_RESOLVE(0)).catch(() => {});
      await page.waitForFunction(() => { try { return (window.__CPM_CAM792 || []).length > 0; } catch (e) { return false; } }, { timeout: 9000 }).catch(() => {});
      await sleep(1500);
    }
    const { L, C, S } = await page.evaluate(() => ({ L: (window.__CPM_CUT807 || []).slice(), C: (window.__CPM_CAM792 || []).slice(), S: (window.__CPM_P758 || []).slice() }));
    /* Una richiesta e' PERSA se lo spegnimento di uno stacco vecchio la toglie (`uccide`) o se non viene mai montata prima della
       richiesta successiva. Due richieste nello stesso fotogramma (< 40 ms) si fondono: conta l'ultima. */
    let req = 0, persa = 0; const lat = [];
    for (let i = 0; i < L.length; i++) { const e = L[i]; if (e.e !== 'req') continue; let j = i + 1; while (j < L.length && L[j].e !== 'req') j++; const nx = L[j]; if (nx && nx.t - e.t < 40) continue; req++;
      const cm = L.slice(i + 1, j).find(x => x.e === 'com'); if (cm) lat.push(cm.t - e.t);
      const ucc = cm && L.slice(i + 1).find(x => x.e === 'uccide' && x.k === cm.k);
      if (!cm || ucc) { persa++; e.persa = !cm ? 'mai montata' : 'spenta dallo stacco vecchio'; } }
    persa += 0;    tot.lat = (tot.lat || []).concat(lat); const prov = L.filter(e => e.e === 'prov').length; tot.prov += prov;
    const p792 = L.filter(e => e.e === 'persa').length, s758 = S.filter(x => !x.pieno).length, scop = C.filter(x => !(x.op != null && x.op >= 0.9)).length + s758, forz = C.filter(x => x.forz).length;
    tot.req += req; tot.persa += persa; tot.persa792 += p792; tot.scop += scop; tot.scatti += C.length + S.length; tot.forz += forz;
    console.log(`corsa ${String(c).padStart(2)} · richieste ${req} · ritardo massimo ${lat.length ? Math.max(...lat) : '-'} ms · PERSE ${persa} · «persa» del 792 ${p792} · scatti ${C.length + S.length} · scoperti ${scop} · forzati ${forz}${PROV ? ' · provocazioni ' + prov : ''}`);
    if (persa || p792 || scop) { dett.push({ c, L, C }); for (const e of L) console.log('     ', JSON.stringify(e)); for (const x of C) console.log('      cam792', JSON.stringify(x)); for (const x of S) console.log('      p758', JSON.stringify(x)); }
  } catch (e) { console.log(`corsa ${c}: errore ${String(e.message).slice(0, 100)}`); }
  await ctx.close();
}
await b.close(); srv.close();
const LS = (tot.lat || []).sort((a, b) => a - b); console.log(`\nritardo richiesta->montaggio: mediana ${LS[LS.length >> 1]} · massimo ${LS[LS.length - 1]} ms`);
console.log(`\ncorse ${CORSE} · richieste ${tot.req} · PERSE ${tot.persa} · «persa» del 792 ${tot.persa792} · scatti dopo attesa ${tot.scatti} · scoperti ${tot.scop} · forzati ${tot.forz}${PROV ? ` · PROVOCATO (${tot.prov} provocazioni)` : ''}${NO ? ' · BRACCIO ROSSO' : ''} · errori ${errs.length}${errs.length ? ' · ' + errs.slice(0, 3).join(' | ') : ''}`);
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(dett));
process.exit((tot.req < MIN || (PROV && tot.prov < MINPROV)) ? 2 : ((tot.persa || tot.scop) ? 1 : 0));
