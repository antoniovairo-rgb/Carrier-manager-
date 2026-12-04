#!/usr/bin/env node
/* sonda giro 556 (PO-743): elenco delle mappe del materiale della testa cotta e prova a esclusione */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta, vaiAllaFoto } from './misura-489.mjs';
import { passata } from './misura-532.mjs';
import fs from 'node:fs';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const { ctx, page } = await apriRitiro(b, port, { __CPM_GLB: true, __CPM_TOD: process.env.TOD || 'day' });
await attendiPronta(page);
await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
await vaiAllaFoto(page); await sleep(3000);
await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.every(u => { const U = u.av.userData.testa470; return !u.av.userData.chi240 || !u.av.userData.chi240.nome || (U && U.pronta); }); }, null, { timeout: 90000 }).catch(() => {});
const info = await page.evaluate(() => { const D = window.__CPM_R481_DBG; const out = []; const av = D.uomini[0].av; av.traverse(m => { if (!m.isMesh) return; const ms = Array.isArray(m.material) ? m.material : [m.material];
  ms.forEach(c => { if (!c) return; out.push({ mesh: m.name, mat: c.name, type: c.type, base: c.userData && c.userData.base225, maps: ['map','normalMap','aoMap','roughnessMap','metalnessMap','emissiveMap','bumpMap','lightMap','alphaMap','envMap','specularMap'].filter(k => c[k]), emissive: c.emissive && c.emissive.getHexString(), rough: c.roughness, metal: c.metalness, vc: c.vertexColors, geoAttr: Object.keys(m.geometry.attributes) }); }); }); return out; });
console.log(JSON.stringify(info.filter(x => x.base === 'Material.002' || /Head|head|002/.test(x.mat)), null, 0));
const st = await page.evaluate(() => { const D = window.__CPM_R481_DBG, G = TESTE470.geo, res = []; D.uomini.forEach(u => u.av.traverse(m => { if (!m.isMesh || !m.userData.chioma470) return;
  const g = m.geometry; let src = null; for (const l of ['lod0','lod1','lod2']) { const s = G[l]; if (s && s.isBufferGeometry && s.attributes.position.count === g.attributes.position.count) src = s; } if (!src) { res.push({ nosrc: 1 }); return; }
  const I = g.index.array, P = g.attributes.position.array, Q = src.attributes.position.array, UV = g.attributes.uv.array; const fn = (A, a, b, c) => { const e1 = [A[b*3]-A[a*3], A[b*3+1]-A[a*3+1], A[b*3+2]-A[a*3+2]], e2 = [A[c*3]-A[a*3], A[c*3+1]-A[a*3+1], A[c*3+2]-A[a*3+2]]; const n = [e1[1]*e2[2]-e1[2]*e2[1], e1[2]*e2[0]-e1[0]*e2[2], e1[0]*e2[1]-e1[1]*e2[0]]; const l = Math.hypot(...n) || 1; return n.map(v => v / l); };
  let flip = 0, giu = 0, giu0 = 0, tot = 0; const uvf = [];
  for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t+1], c = I[t+2]; const n1 = fn(P, a, b, c), n0 = fn(Q, a, b, c); tot++; const d = n1[0]*n0[0]+n1[1]*n0[1]+n1[2]*n0[2]; if (d < 0) { flip++; if (uvf.length < 6) uvf.push([+(UV[a*2]).toFixed(3), +(UV[a*2+1]).toFixed(3)]); } if (n1[1] < -0.5) giu++; if (n0[1] < -0.5) giu0++; }
  res.push({ tot, flip, giu, giu0, uvf }); })); return res.slice(0, 4); });
console.log('triangoli', JSON.stringify(st));
const PROVE = (process.env.PROVE || 'on,off,on,off').split(',');
for (let j = 0; j < PROVE.length; j++) { const p = PROVE[j];
  if (process.env.T556) await page.evaluate((t) => { _T556.value.x = t[0]; _T556.value.y = t[1]; }, process.env.T556.split(',').map(Number));
  await page.evaluate((k) => { _U556.value = k === 'off' || k === 'wmap' ? 0 : 1; if (k === 'wmap') { let r = window.__CPM_R481_DBG.uomini[0].av; while (r.parent) r = r.parent; r.traverse(o => { if (o.isHemisphereLight) { o.color.setRGB(1, 1, 1); o.groundColor.setRGB(0, 0, 0); o.intensity = 0.3; } else if (o.isLight) o.intensity = 0; }); } }, p);
  await sleep(800);
  const r = await passata(page, 'ritiro', 4);
  (r.foto || []).forEach((f, i) => { for (const t of ['resa', 'ritratto']) fs.writeFileSync(`/tmp/g556/ab${j}-${p}-${i}-${t}.png`, Buffer.from(f[t].split(',')[1], 'base64')); });
  console.log(p, (r.foto || []).length, (r.corpi || []).filter(c => c.cotta).slice(0, 4).map(c => c.nome.split(' ')[1]).join(','));
}
await ctx.close(); await b.close(); srv.close();
