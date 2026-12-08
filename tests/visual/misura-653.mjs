#!/usr/bin/env node
/* SONDA giro 653 (PO-835) — DOPO «CONTINUA» LA RIPRESA C'E' SEMPRE, O PARTE UN'ALTRA SCENA PRIMA? Non giudica: stampa.
   Partite vere in autoplay (nome variato = partita diversa), registro acceso (__CPM_REC). Per ogni scena chiusa in gioco fluido
   (hl_result -> playing) guarda se la ripresa del motore (testimone __CPM_RIP202, una voce per ogni ripresa dopo una scena) arriva
   PRIMA della scena successiva (hl_intro). Le catene (hl_result -> hl_intro senza playing) sono contate a parte: li' la scena
   successiva e' la stessa azione.
   Uso: node misura-653.mjs · CPM_PARTITE=3 · CPM_FLAG=__CPM_NO_G653 · CPM_TETTO=240000 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
export async function partite653(b, port, { flags = '', partite = 3, tetto = 240000, nome = 'R653' } = {}) {
  const out = [];
  for (let i = 0; i < partite; i++) {
    const page = await b.newPage({ viewport: { width: 360, height: 360 } }); await installCdnRoutes(page);
    const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 140)));
    await page.addInitScript((fl) => { window.__CPM_GLB = false; window.__CPM_REC = true; try { localStorage.setItem('cpm-match-speed', '2'); } catch (e) {}
      (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
    await openMatch(page, port, { skipLoadAll: true, name: nome + i });
    await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 350 }), 1000 + i * 37);
    const t0 = Date.now(); let prev = '', chiusa = null, finita = false; const casi = []; let catene = 0;
    while (Date.now() - t0 < tetto) {
      await sleep(80);
      const s = await page.evaluate(() => ({ ph: window.__CPM_PHASE && window.__CPM_PHASE(), r: (window.__CPM_RIP202 || []).length, rb: (window.__CPM_RIPB716 || []).length, a: (window.__CPM_A653 || []).length, m: (window.__CPM_STATE && window.__CPM_STATE().minute) | 0, src: (() => { try { const E = (window.__CPM_EV && window.__CPM_EV()) || []; for (let k = E.length - 1; k >= 0; k--) if (E[k].ev === 'scena') return (E[k].src || '?') + '@' + E[k].min; } catch (e) {} return null; })() })).catch(() => null);
      if (!s) continue;
      if (s.ph === 'ended' || s.ph === 'ceremony') { finita = true; break; }
      if (prev === 'hl_result' && s.ph === 'playing') chiusa = { min: s.m, r0: s.r, rb0: s.rb, src: s.src };
      if (prev === 'hl_result' && /^hl_/.test(s.ph) && s.ph !== 'hl_result') catene++;
      if (chiusa && /^hl_(intro|move|choose)$/.test(s.ph)) { casi.push({ min: chiusa.min, apre: s.m, ripresa: s.r > chiusa.r0, battito: s.rb > chiusa.rb0, src: s.src, chiusaSrc: chiusa.src }); chiusa = null; }
      if (chiusa && s.r > chiusa.r0) { casi.push({ min: chiusa.min, apre: null, ripresa: true }); chiusa = null; }
      prev = s.ph;
    }
    const W = await page.evaluate(() => ({ a653: window.__CPM_A653 || [], r716: window.__CPM_R716 || [], ap716: window.__CPM_AP716 || [] })).catch(() => ({ a653: [], r716: [], ap716: [] }));
    out.push({ i, finita, casi, catene, errori, ...W });
    await page.close().catch(() => {});
  }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const R = await partite653(b, port, { flags: process.env.CPM_FLAG || '', partite: +(process.env.CPM_PARTITE || 3), tetto: +(process.env.CPM_TETTO || 240000) });
  let tot = 0, senza = 0;
  for (const p of R) { const s = p.casi.filter(c => !c.ripresa); tot += p.casi.length; senza += s.length;
    console.log(`partita ${p.i} ${p.finita ? 'finita' : 'NON finita'} · scene chiuse in gioco ${p.casi.length} · catene ${p.catene} · scena successiva PRIMA della ripresa ${s.length} ${s.map(c => c.min + "'->" + c.apre + "'").join(' ')} · errori ${p.errori.length} · A653 ${JSON.stringify(p.a653).slice(0, 300)} · R716 ${JSON.stringify(p.r716 || []).slice(0, 400)}`); }
  { const tutti = R.flatMap(p => p.casi); const sb = tutti.filter(c => c.battito === false).length; for (const c of tutti.filter(c => c.battito === false)) console.log(`  senza battito: scena ${c.chiusaSrc} -> ${c.src}`); console.log(`[giro 716] scene successive aperte SENZA il battito di ripresa del motore (__CPM_RIPB716): ${sb} su ${tutti.length}`); }
  { const A = R.flatMap(p => p.ap716 || []); console.log(`[giro 716] testimone nel gioco __CPM_AP716: scene aperte dal battito ${A.length} · aperte SENZA la ripresa dopo la precedente ${A.filter(a => a.senza).length}`); }
  console.log(`TOTALE: ${senza} scene su ${tot} chiuse in gioco senza ripresa prima della successiva`);
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
