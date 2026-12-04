#!/usr/bin/env node
/* [giro 455, PO-665 «niente corsa sul posto», opzione A del giro 451] GUARDIANO della riga «ferma» della sonda pattinamento-451.
   GLB acceso, notte, banco (scene forzate, __CPM_PRESENT=1 + __CPM_CINE=1), famiglie tiro · piazzati · difesa, esito successo e
   fallimento, due bracci sulle STESSE scene: verde (gioco) e rosso (window.__CPM_NO_G455 = locomozione di prima).
   Ogni famiglia e' una sonda 451 a se' (pagina nuova ogni 3 esecuzioni, 7.483); qui si aggregano i fotogrammi a RADICE FERMA
   (spostamento vero sotto 0,3 m/s di scena, scala 1,80 m = testa-dita) dei corpi visibili sullo schermo.
   GIUDICA (A = la correzione del giro 455):
     corsa sul posto  quota dei corpi-fotogrammi a radice ferma con la locomozione (corsa/passo/scatto) a peso > 0,3 E cadenza > 0
                      verde <= 3% (riferimento: arbitro fermo nel walkout, 2,2% di scivolamento, giro 451) · rosso >= 5% (cinque misure del rosso: 8,7-9,9%)
     appoggi in corsa appoggi a radice ferma iniziati con la corsa accesa (peso > 0,5, cadenza > 0): verde mediana < 5 cm o nessuno
     non peggiora     scivolamento a radice ferma del verde <= rosso + 3 punti
   DICHIARA (senza giudicare, bersaglio del PO non ancora raggiunto da A da sola): scivolamento e appoggio mediano a radice ferma
   per tutte le cause, scivolate escluse per nome della clip (tackle/slide), e la ripartizione per causa (gesto · clip · lod · rotazione).
   «Non giudicato» = rosso: un braccio senza fotogrammi a radice ferma esce 2.
   USO: node ferma-455.mjs            (CPM_SCENE=n scene per famiglia, default 2) · CPM_FAM=tiro,piazzati,difesa
   USCITA: 0 verde · 1 rosso · 2 non giudicato.                                                                                     */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(DIR, 'out', 'pattinamento-451');
const FAM = (process.env.CPM_FAM || 'tiro,piazzati,difesa').split(',');
const SCENE = process.env.CPM_SCENE || '2';
const q = (a, p) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const SCIV = /tackle|slide|scivol/i;
function braccio(nome, env) {
  const A = { fr: 0, loco: 0, sul: 0, cont: 0, sk: 0, ep: [], epCorsa: [], cause: {}, fam: {} };
  for (const f of FAM) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [path.join(DIR, 'pattinamento-451.mjs'), f], { cwd: DIR, env: { ...process.env, ...env, CPM_SCENE: SCENE, CPM_TAG: 'g455-' + nome }, encoding: 'utf8', maxBuffer: 1 << 26 });
    const file = path.join(OUT, `${f}-cpu1-g455-${nome}.json`);
    if (r.status !== 0 || !fs.existsSync(file)) { console.log(`  ${nome} ${f}: sonda uscita ${r.status} ${(r.stderr || '').split('\n').filter(Boolean).slice(-2).join(' | ')}`); continue; }
    const j = JSON.parse(fs.readFileSync(file)); fs.unlinkSync(file);
    const Ff = A.fam[f] = { fr: 0, sul: 0, cont: 0, sk: 0 };
    for (const e of j.esec) { if (!e.v) continue; const g = e.v.f455;
      if (g) { A.fr += g.n; A.loco += g.loco; A.sul += (g.sul | 0); Ff.fr += g.n; Ff.sul += (g.sul | 0);
        for (const [k, z] of Object.entries(g.cause || {})) { if (SCIV.test(k)) continue; const c = A.cause[k] || (A.cause[k] = { c: 0, sk: 0, d: 0 }); c.c += z.c; c.sk += z.sk; c.d += z.d; } }
      for (const [k, B] of Object.entries(e.v.b)) if (k.endsWith('|ferma')) { A.cont += B.cont; A.sk += B.sk; Ff.cont += B.cont; Ff.sk += B.sk; }
      for (const p of e.v.ep) { if (p[10] !== 'ferma' || SCIV.test(p[6] || '')) continue; A.ep.push(p[3]); if (p[11] != null && p[11] > 0.5 && p[12] != null && p[12] > 0.05) { A.epCorsa.push(p[3]); (A.epCD || (A.epCD = [])).push({ fam: f, gi: e.gi, out: e.out, hl: p[0], clip: p[1], fase: p[2], cm: p[3], gesto: p[6], lod: p[7], corsa: p[11], cad: p[12] }); } } }
    console.log(`  ${nome.padEnd(5)} ${f.padEnd(9)} corpi-fotogrammi a radice ferma ${Ff.fr} · corsa sul posto ${Ff.fr ? (100 * Ff.sul / Ff.fr).toFixed(1) : '—'}% · scivola ${Ff.cont ? (100 * Ff.sk / Ff.cont).toFixed(1) : '—'}% (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  return A;
}
const C469 = JSON.stringify({ __CPM_CAUSA469: 1 });
const V = braccio('verde', { CPM_X455: C469 }), R = braccio('rosso', { CPM_NO_G455: '1', CPM_X455: C469 });
/* [giro 469, PO-697] terzo braccio: rosso __CPM_NO_G469 (piedi della clip, nessuna presa ne' passo) sulle stesse scene */
const R9 = process.env.CPM_SOLO455 === '1' ? null : braccio('r469', { CPM_X455: JSON.stringify({ __CPM_NO_G469: 1, __CPM_CAUSA469: 1 }) });
const pct = (a, b) => b ? 100 * a / b : null, f1 = x => x == null ? '—' : (+x).toFixed(1);
for (const [n, A] of [['verde', V], ['rosso', R], ...(R9 ? [['r469', R9]] : [])]) {
  console.log(`\n── ${n}: radice ferma ──  corpi-fotogrammi ${A.fr} · corsa sul posto ${f1(pct(A.sul, A.fr))}% · scivola ${f1(pct(A.sk, A.cont))}% · appoggi ${A.ep.length} mediana ${f1(q(A.ep, 0.5))} cm (p90 ${f1(q(A.ep, 0.9))}) · appoggi con la corsa accesa ${A.epCorsa.length} mediana ${f1(q(A.epCorsa, 0.5))} cm`);
  const T = Object.values(A.cause).reduce((a, c) => a + c.d, 0);
  { const L = {}; for (const [k, c] of Object.entries(A.cause)) { const l = (k.match(/lod\d/) || ['—'])[0]; const z = L[l] || (L[l] = { c: 0, sk: 0, d: 0 }); z.c += c.c; z.sk += c.sk; z.d += c.d; } console.log('     per dettaglio: ' + Object.entries(L).sort().map(([l, z]) => `${l} ${z.c} piede-fotogrammi · scivola ${f1(pct(z.sk, z.c))}% · ${(z.d * 100).toFixed(0)} cm`).join(' | ')); }
  Object.entries(A.cause).sort((a, b) => b[1].d - a[1].d).slice(0, 8).forEach(([k, c]) => console.log(`     ${k.padEnd(26)} ${String(c.c).padStart(5)} piede-fotogrammi · scivola ${f1(pct(c.sk, c.c))}% · ${(c.d * 100).toFixed(0)} cm (${f1(pct(c.d, T))}%)`));
}
const giud = V.fr > 0 && R.fr > 0 && V.cont > 0 && R.cont > 0;
if (!giud) { console.log('\n❌ NON GIUDICATO: un braccio senza fotogrammi a radice ferma'); process.exit(2); }
const sulV = pct(V.sul, V.fr), sulR = pct(R.sul, R.fr), skV = pct(V.sk, V.cont), skR = pct(R.sk, R.cont), medC = q(V.epCorsa, 0.5);
const c1 = sulV <= 3, c2 = sulR >= 5, c3 = !V.epCorsa.length || medC < 5, c4 = skV <= skR + 3;
console.log(`\n  [${c1 ? 'ok' : 'NO'}] verde: corsa sul posto ${f1(sulV)}% <= 3%`);
console.log(`  [${c2 ? 'ok' : 'NO'}] rosso __CPM_NO_G455: corsa sul posto ${f1(sulR)}% >= 5% (il guardiano vede il difetto)`);
/* [giro 534] notte del 04/12: UN appoggio da 55 cm (su 192) e nessun dettaglio per cercarlo; sul banco 0 su 236/189/210 (CPU x1/x4/x6). Ora il
   guardiano stampa scena, clip, gesto e dettaglio di ogni appoggio con la corsa accesa del verde, cosi' il prossimo si puo' riprodurre. */
if (V.epCD && V.epCD.length) V.epCD.slice(0, 8).forEach(d => console.log('  (verde, appoggio con la corsa accesa) ' + JSON.stringify(d)));
console.log(`  [${c3 ? 'ok' : 'NO'}] verde: appoggi a radice ferma con la corsa accesa ${V.epCorsa.length}, mediana ${f1(medC)} cm < 5 cm`);
console.log(`  [${c4 ? 'ok' : 'NO'}] verde non peggiora: scivola a radice ferma ${f1(skV)}% <= rosso ${f1(skR)}% + 3`);
console.log(`  (dichiarato, non giudicato: bersaglio PO «~2-3% e appoggio mediano < 5 cm» per TUTTE le cause — verde ${f1(skV)}% · ${f1(q(V.ep, 0.5))} cm)`);
/* [giro 469] le cause nuove: piedi piantati e passi a radice ferma (GESTI esclusi: hanno la loro voce, dichiarata sotto) */
const noG = A => { const z = { c: 0, sk: 0, d: 0 }; for (const [k, c] of Object.entries(A.cause)) { if (/^g:/.test(k)) continue; z.c += c.c; z.sk += c.sk; z.d += c.d; } return z; };
let c5 = true, c6 = true, c7 = true;
if (R9) {
  if (!R9.fr || !R9.cont) { console.log('\n❌ NON GIUDICATO: il braccio r469 senza fotogrammi a radice ferma'); process.exit(2); }
  const gV = noG(V), g9 = noG(R9), skgV = pct(gV.sk, gV.c), skg9 = pct(g9.sk, g9.c), medV = q(V.ep, 0.5), med9 = q(R9.ep, 0.5);
  c5 = medV != null && medV < 5; c6 = skgV <= 0.6 * skg9; c7 = med9 != null && med9 >= 5;
  console.log(`  [${c5 ? 'ok' : 'NO'}] verde: appoggio mediano a radice ferma ${f1(medV)} cm < 5 cm (bersaglio PO, giro 469)`);
  console.log(`  [${c6 ? 'ok' : 'NO'}] verde: scivola a radice ferma senza gesti ${f1(skgV)}% <= 0,6 x r469 ${f1(skg9)}% (piedi piantati e passi)`);
  console.log(`  [${c7 ? 'ok' : 'NO'}] r469 __CPM_NO_G469: appoggio mediano ${f1(med9)} cm >= 5 cm (il guardiano vede il difetto)`);
  console.log(`  (dichiarato: gesti a radice ferma — verde ${f1(pct(V.cause && Object.entries(V.cause).filter(([k]) => /^g:/.test(k)).reduce((a, [, c]) => a + c.sk, 0), Object.entries(V.cause).filter(([k]) => /^g:/.test(k)).reduce((a, [, c]) => a + c.c, 0)))}% dei piede-fotogrammi)`);
}
const ok = c1 && c2 && c3 && c4 && c5 && c6 && c7; console.log(ok ? '✅ ferma-455 VERDE' : '❌ ferma-455 ROSSO'); process.exit(ok ? 0 : 1);
