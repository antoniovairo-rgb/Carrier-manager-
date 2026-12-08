#!/usr/bin/env node
/* [giro 818 PO-1062] SONDA (non guardiano): in partite VERE (autoplay fino al fischio) quante volte il live chiama il ponte
   `registra` del motore, per tipo, e quanti falli arrivano al tabellino dal ponte (testimone __CPM_FALLI818).
   Registro delle chiamate: __CPM_REG202 (src/14, avvolge registra). CPM_NOB2=1 spegne il dado B2 (__CPM_NO_B2): e' l'unico
   ramo in cui il live usa ancora `registra` per gli esiti degli highlight. CPM_PARTITE (3). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, matchPhase } from './lib/harness.mjs';
const N = +(process.env.CPM_PARTITE || 3), NOB2 = process.env.CPM_NOB2 === '1', TETTO = +(process.env.CPM_TETTO || 300000);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const errs = [];
for (let i = 0; i < N; i++) {
  const seed = 1000 + i * 37; const page = await b.newPage({ viewport: { width: 360, height: 360 } }); await installCdnRoutes(page);
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await page.addInitScript(([nb]) => { window.__CPM_GLB = false; window.__CPM_REG202 = {}; window.__CPM_FALLI818 = []; if (nb) window.__CPM_NO_B2 = 1; try { localStorage.setItem('cpm-match-speed', '2'); } catch (e) {} }, [NOB2]);
  await openMatch(page, port, { skipLoadAll: true, name: 'Falli818' + seed });
  await page.evaluate(s => { window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 350 }); }, seed);
  const t0 = Date.now(); let fine = false;
  while (Date.now() - t0 < TETTO) { await sleep(1000); const ph = await matchPhase(page); if (ph === 'ended' || ph === 'ceremony') { fine = true; break; } }
  const d = await page.evaluate(() => { const L = (window.__CPM_REG202 && window.__CPM_REG202.log) || []; const per = {};
    for (const [n, a] of L) if (n === 'registra') { const k = a[0] + '/' + a[1]; per[k] = (per[k] || 0) + 1; }
    return { reg: per, regTot: L.filter(x => x[0] === 'registra').length, logLen: L.length, falli818: window.__CPM_FALLI818 || [] }; });
  console.log(`partita ${seed}${NOB2 ? ' [__CPM_NO_B2]' : ''} · fischio ${fine ? 'si' : 'NO'} in ${Math.round((Date.now() - t0) / 1000)} s · log motore ${d.logLen} · registra ${d.regTot} ${JSON.stringify(d.reg)} · testimone falli818 ${JSON.stringify(d.falli818)}`);
  await page.close();
}
await b.close(); srv.close(); for (const e of [...new Set(errs)].slice(0, 5)) console.log('  pageerror: ' + e);
