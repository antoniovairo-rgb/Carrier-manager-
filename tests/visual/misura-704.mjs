#!/usr/bin/env node
/* [giro 704, PO-908] SONDA «l'eroe in diverse azioni consecutive fino al termine aveva le braccia alzate e volava invece di correre».
   Partite VERE dai salvataggi di collaudo (come partite-367), corpi GLB accesi, regime «gioco» (__CPM_PRESENT + __CPM_CINE +
   __CPM_REALWAIT), pilota automatico seedato. Ogni ~300 ms legge il testimone __CPM_VOLA366 (ossa DISEGNATE dell'eroe: mani, testa,
   suola, clip in corsa col loro peso) e lo riassume PER SCENA (chiave hlSitKey): quanti campioni a braccia sopra la testa, suola alta,
   quale clip comandava. Non giudica: stampa. Uso: CPM_CHROME=… node misura-704.mjs (CPM_COPPIE=s5:7,s12:2021 · CPM_TETTO=900 ·
   CPM_ROSSO=1 → __CPM_NO_G704 · CPM_OUT=file.json · CPM_POL=seeded|re) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const FX = (f) => JSON.parse(fs.readFileSync(new URL('./fixtures/' + f, import.meta.url)));
const SALVA = { s1: 'save-c177-s1w15.json', s5: 'save-c177-s5w20.json', s12: 'save-190-s12-ovr93.json' };
const TETTO = +(process.env.CPM_TETTO || 900) * 1000, ROSSO = !!process.env.CPM_ROSSO, PAR = +(process.env.CPM_PAR || 2);
const RE = 'Tir|Conclu|Piazz|testa|Vol[eé]e|Pallonetto|Botta|Punta';

export async function gioca704(port, sk, sd, { rosso = false, tetto = TETTO, pol = process.env.CPM_POL || 're', extra = null } = {}) {
  let b = null;
  try {
    b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 915, height: 412 } }); const page = await ctx.newPage(); await installCdnRoutes(page); const errs = []; page.on('pageerror', e => { if (errs.length < 40) errs.push(String(e.message).slice(0, 200) + ' @' + String(e.stack || '').split('\n')[1]); });
    const raw = FX(SALVA[sk]); let ls;
    if (raw['cpm-v3']) { ls = { ...raw }; const sv = JSON.parse(ls['cpm-v3']); (sv.player || sv).name += ' ' + sd; ls['cpm-v3'] = JSON.stringify(sv); delete ls['cpm-v3-riserva']; delete ls['cpm-match-resume']; }
    else { const sv = JSON.parse(JSON.stringify(raw)); (sv.player || sv).name += ' ' + sd; ls = { 'cpm-v3': JSON.stringify(sv) }; }
    ls['cpm-match-speed'] = '2';
    await page.addInitScript(([s, r, x]) => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_REALWAIT = 1; window.__CPM_PARETE103 = 150000; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; if (r) window.__CPM_NO_G704 = 1; if (x) for (const k of Object.keys(x)) window[k] = x[k];
      if (!sessionStorage.getItem('__m704')) { for (const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__m704', '1'); } }, [ls, rosso, extra]);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 90000 }).catch(() => {});
    await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 300000, polling: 500 }).catch(() => {});
    await page.evaluate(([s, re, p]) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: p, re, tickMs: 150 }), [sd, RE, pol]);
    const t0 = Date.now(); let ph = ''; const S = [];
    while (Date.now() - t0 < tetto) {
      const r = await page.evaluate(() => { try { const ph = window.__CPM_PHASE && window.__CPM_PHASE(); const s = window.__CPM_VOLA366 && window.__CPM_VOLA366(); const st = window.__CPM_STATE && window.__CPM_STATE();
        const e = s && s.corpi ? s.corpi.find(c => c.eroe) : null; const m = e && e.mani ? Math.max(e.mani[0] ?? -9, e.mani[1] ?? -9) : null;
        return { ph, sk: s ? s.sk : null, hp: s ? s.hp : null, min: st ? (st.clock ?? st.min ?? st.minute ?? null) : null, cel: window.__CPM_CELN | 0, x: e ? e.r[0] : null, z: e ? e.r[2] : null, y: e ? e.r[1] : null, su: e ? e.su : null, hd: e && e.hd ? e.hd[1] : null, ma: m, g: e ? e.g : null, gw: e ? e.gw : null, run: e ? e.run : null, cl: e ? e.cl : null, vis: e ? e.vis : null, w: window.__CPM_W704 || null }; } catch (e) { return { ph: 'x' }; } }).catch(() => ({ ph: 'x' }));
      r.t = Date.now() - t0; S.push(r); ph = r.ph; if (ph === 'ended' || ph === 'ceremony' || ph === 'x') break; await sleep(300); }
    await b.close();
    return { S, ph, errs, sec: Math.round((Date.now() - t0) / 1000) };
  } catch (e) { try { if (b) await b.close(); } catch (_e) {} return { err: String(e.message || e).split('\n')[0].slice(0, 160) }; }
}

/* per scena: campioni in hl_*, braccia sopra la testa (mani oltre la testa), suola oltre 0,15 u, clip dominante */
export function riassumi(S) {
  const sc = []; let cur = null;
  for (const r of S) { if (!r.ph || r.ph.indexOf('hl_') !== 0 || r.sk == null) continue; if (!cur || cur.sk !== r.sk) { cur = { sk: r.sk, min: r.min, n: 0, su: 0, vola: 0, cel0: r.cel, cel: false, clip: {}, g: {} }; sc.push(cur); }
    if (r.cel > cur.cel0) cur.cel = true; if (cur.cel || r.ma == null || r.hd == null) continue;
    cur.n++; const su = r.ma > r.hd + 0.02; if (su) { cur.su++; for (const c of String(r.cl || '').split(' ').filter(Boolean)) { const nm = c.split(':')[0]; cur.clip[nm] = (cur.clip[nm] | 0) + 1; } if (r.g) cur.g[r.g] = (cur.g[r.g] | 0) + 1; }
    if ((r.su ?? 0) > 0.15) cur.vola++; }
  return sc;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port;
  const lavori = (process.env.CPM_COPPIE || 's5:7,s12:2021').split(',').map(c => { const [sk, sd] = c.split(':'); return [sk, +sd]; });
  const tutti = []; let nx = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (nx < lavori.length) { const [sk, sd] = lavori[nx++]; const G = await gioca704(port, sk, sd, { rosso: ROSSO });
    if (G.err) { console.log(`  ${sk}:${sd} NON GIOCATA (${G.err})`); continue; }
    const sc = riassumi(G.S); tutti.push({ sk, sd, G, sc });
    const minMax = Math.max(...G.S.map(r => r.min || 0));
    console.log(`  ${sk}:${sd} fase finale ${G.ph} in ${G.sec} s · ${sc.length} scene · errori pagina ${G.errs.length}`); for (const e of [...new Set(G.errs)].slice(0, 6)) console.log('    ERR ' + e);
    for (const s of sc) console.log(`    ${s.min}' sk=${s.sk} n=${s.n} braccia-su=${s.su} suola>0,15=${s.vola}${s.cel ? ' (esultanza)' : ''} ${Object.entries(s.clip).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ':' + v).join(' ')} ${JSON.stringify(s.g)}`); } }));
  if (process.env.CPM_OUT) fs.writeFileSync(process.env.CPM_OUT, JSON.stringify(tutti));
  srv.close(); process.exit(0);
}
