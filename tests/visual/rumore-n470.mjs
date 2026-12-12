#!/usr/bin/env node
/* [fluidita' 12/12] Guardiano statico (node, ~1 s): la cache degli angoli di _n470 (src/16) da' numeri IDENTICI bit per bit al calcolo
   di prima e chiama _h470 molte meno volte. Percorso di prova simile alla cottura: punti a passo piccolo, tre rumori sfalsati come _ciocche474 e tre ottave fini come _cuoci470g.
   Rosso: CPM_ROSSO=1 (=__CPM_NO_N470C, il calcolo di prima): stesse cifre ma 8 seni per chiamata → il guardiano lo dichiara. */
import fs from 'fs'; import vm from 'vm';
const src = fs.readFileSync(new URL('../../src/16-scene-3d-cerimonie.jsx', import.meta.url), 'utf8');
const h = src.match(/const _h470=\(x,y,z\)=>\{[^\n]*\};/)[0];
const i0 = src.indexOf('const _nc470='), i1 = src.indexOf('return (a+(b-a)*fx)', i0), i2 = src.indexOf('}', src.indexOf('*fz;', i1));
if (i0 < 0 || i1 < 0) { console.log('❌ cache di _n470 non trovata in src/16'); process.exit(1); }
const n = src.slice(i0, i2 + 1);
const prova = (no) => { const ctx = { window: { __CPM_NO_N470C: no }, Math, Float64Array, conta: 0 };
  vm.runInNewContext(h.replace('const _h470=(x,y,z)=>{', 'var _h470=(x,y,z)=>{conta++;') + '\n' + n.replace('const _nc470=', 'var _nc470=').replace('function _n470', 'var _n470=function') + '\nvar _n470o=(x,y,z)=>{const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let fx=x-ix,fy=y-iy,fz=z-iz;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);const H=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);};const a=H(ix,iy,iz),b=H(ix+1,iy,iz),c=H(ix,iy+1,iz),d=H(ix+1,iy+1,iz),e=H(ix,iy,iz+1),f=H(ix+1,iy,iz+1),g=H(ix,iy+1,iz+1),h=H(ix+1,iy+1,iz+1);return (a+(b-a)*fx)*(1-fy)*(1-fz)+(c+(d-c)*fx)*fy*(1-fz)+(e+(f-e)*fx)*(1-fy)*fz+(g+(h-g)*fx)*fy*fz;};', ctx);
  let diff = 0, N = 0; for (let t = 0; t < 200000; t++) { const c = t % 500, rr = Math.floor(t / 500), px = -0.1 + 0.0004 * c, py = 1.45 + 0.0004 * rr, pz = 0.08 + 0.03 * Math.sin(c / 80); /* righe di texel: ~0,4 mm per texel, come una testa da 0,2 m su 512 */
    for (const [ox, oy, oz, sc] of [[0, 0, 0, 38], [7.1, 3.3, 1.9, 38], [2.7, 9.4, 5.2, 38], [0, 0, 0, 140], [0, 0, 0, 260], [0, 0, 0, 420]]) { const X = px * sc + ox, Y = py * sc + oy, Z = pz * sc + oz; /* le ottave della cottura */ if (!Object.is(ctx._n470(X, Y, Z), ctx._n470o(X, Y, Z))) diff++; N++; } }
  return { diff, N, perChiamata: ctx.conta / N }; };
const ROSSO = !!process.env.CPM_ROSSO, r = prova(ROSSO);
const ok = ROSSO ? (r.diff === 0 && r.perChiamata >= 7.9) : (r.diff === 0 && r.perChiamata < 3);
console.log(`${ok ? '✅' : '❌'} ${ROSSO ? (ok ? 'ROSSO come atteso (calcolo di prima)' : 'il rosso non riproduce') : (ok ? 'PASS rumore-n470' : 'FAIL rumore-n470')}: ${r.N} rumori · diversi ${r.diff} · seni per rumore ${r.perChiamata.toFixed(2)} (prima 8)`);
process.exit(ok ? 0 : 1);
