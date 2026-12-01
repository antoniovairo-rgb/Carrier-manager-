#!/usr/bin/env node
/* [giro 496 · PO-713] SONDA: la cottura a fette (_cuoci470g + _cotto496) da' la STESSA trama della cottura in un colpo solo del giro 493?
   Banco teste-470.html; braccio «493» = src/16 di un commit dato (CPM_BASE, default HEAD) servito al posto del corrente. Impronta dei pixel
   della trama cotta (R.cotta.cv, __LAB_TIENI470) e della geometria della testa e dei ricci per un elenco di figurine. Uso: node identita-496.mjs · CPM_FIG=858,84 · CPM_BASE=<commit> */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import crypto from 'node:crypto'; import { execSync } from 'node:child_process';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const FIG = (process.env.CPM_FIG || '858,84,129,773,575,664,12,3').split(',').map(Number), BASE = process.env.CPM_BASE || 'HEAD';
const vecchio = execSync(`git show ${BASE}:src/16-scene-3d-cerimonie.jsx`, { maxBuffer: 1 << 28 }).toString();
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(old) { const ctx = await b.newContext({ viewport: { width: 520, height: 520 } }); await installCdnRoutes(ctx);
  if (old) await ctx.route('**/src/16-scene-3d-cerimonie.jsx', r => r.fulfill({ status: 200, contentType: 'text/plain', body: vecchio }));
  const p = await ctx.newPage(); await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  const out = {}; for (const n of FIG) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n); if (!v) continue;
    const r = await p.evaluate(async ([n, file, pelle]) => { const c = await LAB.corpo('lod0'); via470(c.av); const t0 = performance.now(); testa470(c.av, { n, file, p: pelle });
      while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta) && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 20));
      const U = c.av.userData.testa470; if (!U || !U.pronta) return { err: window.__CPM_ERR470 || 'non pronta' }; const cv = U.rit.cotta.cv; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; const geo = []; c.av.traverse(m => { if (m.isMesh && m.userData && (m.userData.chioma470 != null || m.userData.ricci478)) { const a = m.geometry.attributes.position.array; for (let i = 0; i < a.length; i++) geo.push(Math.round(a[i] * 1e6)); } }); return { px: Array.from(d), geo, ms: Math.round(performance.now() - t0) }; }, [n, '../../' + v.file, PELLE[n] || null]);
    out[n] = r.err ? { err: r.err } : { h: crypto.createHash('sha1').update(Buffer.from(r.px)).update(JSON.stringify(r.geo)).digest('hex').slice(0, 12), nGeo: r.geo.length, ms: r.ms }; }
  await ctx.close(); return out; }
const A = await braccio(true), B = await braccio(false); await b.close(); srv.close();
let ug = 0; for (const n of FIG) { const ok = A[n] && B[n] && A[n].h && A[n].h === B[n].h; if (ok) ug++; console.log(n, JSON.stringify(A[n]), JSON.stringify(B[n]), ok ? 'IDENTICA' : 'DIVERSA'); }
console.log(`trame identiche ${ug}/${FIG.length} (${BASE} contro codice corrente)`); process.exit(ug === FIG.length ? 0 : 1);
