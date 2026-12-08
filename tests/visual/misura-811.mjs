/* [giro 811 PO-1055 / PO-1056] SONDA-GUARDIANO a due bracci, stessa scena e stesso banco della misura-807 (gi6 su PAGINA NUOVA a ogni
   corsa, esito fallito CPM_RIP volte, CPU 4x, corpi spenti).
   CPM_BRACCIO=A (PO-1055): lo stacco chiesto non arriva mai a schermo (provocato: dalla prima richiesta del ri-taglio di ogni scena, per 300 ms
     ogni richiesta del render-loop si perde, `__CPM_PROV811A`; e' l'effetto del caso del giro 807, che con NO_G807+PROV807 capita solo in 1 corsa su 2-3). Il ri-taglio di staging del giro 758 deve accorgersene
     (`persa758`), richiedere e scattare a NERO PIENO. Verde = 0 ri-tagli scoperti (`__CPM_P758` pieno=0) con almeno CPM_MINRETE (2)
     interventi della rete; meno = cieco, esce 2. Rosso __CPM_NO_G811A (CPM_NO_G811A=1): aspetta il tetto di 2,5 s e scatta a vista.
   CPM_BRACCIO=B (PO-1056): a ogni richiesta del render-loop ne arriva una seconda, piu' corta, nello stesso fotogramma (`__CPM_PROV811`).
     Lo stacco montato deve avere la durata della PIU' LUNGA. Verde = 0 accorciati su almeno CPM_MIN (4) coppie giudicate (sotto = cieco, 2).
     Rosso __CPM_NO_G811B (CPM_NO_G811B=1): vince l'ultima. Variabili: CPM_CORSE (4), CPM_CPU (4), CPM_RIP (3), CPM_GI (6). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, forceSituation } from './lib/harness.mjs';
const BR = (process.env.CPM_BRACCIO || 'A').toUpperCase();
const CORSE = +(process.env.CPM_CORSE || 4), RIP = +(process.env.CPM_RIP || 3), GI = +(process.env.CPM_GI || 6), CPU = +(process.env.CPM_CPU || 4);
const MIN = +(process.env.CPM_MIN || 4), MINRETE = +(process.env.CPM_MINRETE || 2);
const NOA = process.env.CPM_NO_G811A === '1', NOB = process.env.CPM_NO_G811B === '1';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const tot = { rete: 0, rit: 0, scop: 0, coppie: 0, corte: 0, scop792: 0 }; const errs = [];
for (let c = 1; c <= CORSE; c++) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage();
  await installCdnRoutes(page); page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  if (CPU > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
  await page.addInitScript(([br, noa, nob]) => { window.__CPM_GLB = false; window.__CPM_P758 = []; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1; window.__CPM_CAM792 = []; window.__CPM_CUT807 = [];
    if (br === 'A') window.__CPM_PROV811A = 1; else window.__CPM_PROV811 = 1;
    if (noa) window.__CPM_NO_G811A = 1; if (nob) window.__CPM_NO_G811B = 1;
    try { localStorage.setItem('cpm-devtools', '1'); localStorage.setItem('cpm-match-speed', '2'); } catch (e) {} }, [BR, NOA, NOB]);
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
    const rete = L.filter(e => e.e === 'persa758').length, scop = S.filter(x => !x.pieno).length, scop792 = C.filter(x => !(x.op != null && x.op >= 0.9)).length;
    /* coppie: richieste consecutive a meno di 40 ms l'una dall'altra; si giudica il primo montaggio dopo il gruppo e prima della richiesta seguente */
    let coppie = 0, corte = 0;
    for (let i = 0; i < L.length; i++) { if (L[i].e !== 'req') continue; let j = i; const g = [L[i]]; while (true) { let k = j + 1; while (k < L.length && L[k].e !== 'req' && L[k].e !== 'com') k++; if (k < L.length && L[k].e === 'req' && L[k].t - L[j].t < 40) { g.push(L[k]); j = k; } else break; }
      if (g.length >= 2 && new Set(g.map(x => x.d)).size > 1) { let k = j + 1; while (k < L.length && L[k].e !== 'req' && L[k].e !== 'com') k++; const cm = L[k]; if (cm && cm.e === 'com') { coppie++; const mx = Math.max(...g.map(x => x.d)); if (cm.d < mx) { corte++; console.log('      accorciato', JSON.stringify({ chieste: g.map(x => x.d), montato: cm.d })); } } }
      i = j; }
    Object.assign(tot, { rete: tot.rete + rete, scop: tot.scop + scop, rit: tot.rit + S.length, coppie: tot.coppie + coppie, corte: tot.corte + corte, scop792: tot.scop792 + scop792 });
    console.log(`corsa ${c} · ri-tagli 758 ${S.length} (attese ${S.map(x => x.att + 'ms' + (x.pieno ? '' : ' A VISTA')).join(', ') || '-'}) · rete 811 ${rete} · scatti 792 scoperti ${scop792}/${C.length} · coppie ${coppie} · accorciate ${corte}`);
  } catch (e) { console.log(`corsa ${c}: errore ${String(e.message).slice(0, 100)}`); }
  await ctx.close();
}
await b.close(); srv.close();
if (BR === 'A') {
  console.log(`\nBRACCIO A${NOA ? ' ROSSO' : ''} · corse ${CORSE} · ri-tagli 758 ${tot.rit} · SCOPERTI ${tot.scop} · interventi della rete ${tot.rete} · (792 scoperti ${tot.scop792}) · errori ${errs.length}`);
  process.exit(tot.scop ? 1 : ((tot.rete < MINRETE || tot.rit < 1) ? 2 : 0));
} else {
  console.log(`\nBRACCIO B${NOB ? ' ROSSO' : ''} · corse ${CORSE} · coppie giudicate ${tot.coppie} · ACCORCIATE ${tot.corte} · errori ${errs.length}`);
  process.exit(tot.corte ? 1 : (tot.coppie < MIN ? 2 : 0));
}
