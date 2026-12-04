#!/usr/bin/env node
/* [giro 554 · PO-696] LA LINEA DEI CAPELLI GIRANDO ATTORNO ALLA TESTA (diagnosi, modello del gioco). Per ogni figurina: copertura M.cop sui
   punti dell'atlante della testa, per lato e per fascia d'azimut (4°, 0-112° dal davanti), quota dell'attaccatura = soglia che separa meglio
   capelli (sopra) e pelle (sotto). Stampa la curva (mm sopra gli occhi) e il GRADINO: massimo calo della linea in 8° fra 36° e 100°.
   Uso: node linea-554.mjs · CPM_CAMP=29,63 · CPM_NO554=1 */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
const NO = process.env.CPM_NO554 === '1';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const man = n => MAN.find(x => +x.id.replace(/\D/g, '') === +n);
export async function linee(camp, no) { const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: 300, height: 300 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(([no, k, k8, x8, n8]) => { if (no) window.__CPM_NO_G554 = 1; if (k) window.__CPM_K554 = JSON.parse(k); /* [giro 568] */ if (k8) window.__CPM_K568 = JSON.parse(k8); if (x8) window.__CPM_X568 = x8; if (n8) window.__CPM_NO_G568 = 1; }, [no, process.env.CPM_K554 || '', process.env.CPM_K568 || '', process.env.CPM_X568 || '', process.env.CPM_NO568 === '1']);
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  await p.evaluate(() => new Promise(r => _prep470(r)));
  const out = {};
  for (const n of camp) { const mm = man(n); if (!mm) continue;
    out[n] = await p.evaluate(async ([n, file]) => { const S = TESTE470, riga = S.dati.t[n + ''], R = await new Promise(res => _leggi470(n, file, riga, null, res)), M = _modello470(R); delete S.rit[n + ''];
      const A = S.atl, Lz = A.lista, B = 28, bins = [[], []].map(() => Array.from({ length: B }, () => []));
      for (let a = 0; a < Lz.length; a++) { const i = Lz[a], px = A.pos[i * 3], py = A.pos[i * 3 + 1], pz = A.pos[i * 3 + 2]; if (py < 1.585 || py > 1.80 || A.or[i] > 0.1) continue; const dx = px - S.CX, dz = pz - S.CZ, az = Math.atan2(Math.abs(dx), dz) * 180 / Math.PI, k = Math.floor(az / 4); if (k >= B) continue;
        bins[dx > 0 ? 1 : 0][k].push([py, M.cop(px, py, pz, A.sc[i], A.or[i]) > 0.5 ? 1 : 0]); }
      const soglia = L2 => { if (L2.length < 12) return null; L2.sort((p, q) => p[0] - q[0]); let sotto = 0, sopraPelle = 0; for (const e of L2) if (!e[1]) sopraPelle++; if (sopraPelle === L2.length) return null; let best = sopraPelle, s = L2[0][0] - 0.001; for (let k = 0; k < L2.length; k++) { if (L2[k][1]) sotto++; else sopraPelle--; const er = sotto + sopraPelle; if (er < best) { best = er; s = k + 1 < L2.length ? (L2[k][0] + L2[k + 1][0]) / 2 : L2[k][0]; } } return +((s - S.EY) * 1000).toFixed(1); };
      return { cls: M.cls, dT: M.dTemp ? M.dTemp.map(v => +(v * 1000).toFixed(1)) : null, lati: bins.map(L => L.map(soglia)) }; }, [n, '../../' + mm.file]); }
  await ctx.close(); await b.close(); srv.close(); if (err.length) console.log('errori di pagina:', err.slice(0, 3)); return out; }
export function gradino(curva) { let g = 0, dove = null; for (let k = 9; k + 2 < curva.length && k <= 25; k++) { const a = curva[k], c = curva[k + 2]; if (a === null || c === null) continue; if (a - c > g) { g = a - c; dove = k * 4; } } return { g: +g.toFixed(1), dove }; }
if (import.meta.url === `file://${process.argv[1]}`) { const camp = (process.env.CPM_CAMP || '29,63,36,14,24,31,1,13').split(',').map(Number); const O = await linee(camp, NO);
  for (const n of camp) { const o = O[n]; if (!o) continue; o.lati.forEach((c, s) => { const gr = gradino(c); console.log(`${n} ${o.cls} ${s ? 'dx' : 'sx'} dT ${o.dT && o.dT[s]} gradino ${gr.g} mm a ${gr.dove}° · ` + c.map((v, k) => k % 2 ? '' : `${k * 4}:${v === null ? '-' : v}`).filter(Boolean).join(' ')); }); } }
