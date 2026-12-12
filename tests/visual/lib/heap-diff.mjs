/* [indagine degrado 12/12] Confronto di due istantanee .heapsnapshot per costruttore: quanti oggetti e quanti byte propri in piu'.
   Uso: node lib/heap-diff.mjs <prima.heapsnapshot> <dopo.heapsnapshot> [righe] */
import fs from 'fs';
function aggrega(file) {
  const buf = fs.readFileSync(file); const find = (s, f = 0) => buf.indexOf(Buffer.from(s), f);
  const iN = find('"nodes":['), iE = find('"edges":[', iN), iS = find('"strings":[', iE);
  const meta = JSON.parse(buf.slice(0, iN).toString().replace(/,\s*$/, '') + '}').snapshot.meta;
  const NF = meta.node_fields.length, nT = meta.node_fields.indexOf('type'), nN = meta.node_fields.indexOf('name'), nS = meta.node_fields.indexOf('self_size');
  const sEnd = buf.lastIndexOf(Buffer.from(']')); const strings = JSON.parse(buf.slice(iS + 10, sEnd + 1).toString());
  const types = meta.node_types[nT]; const m = new Map();
  let f = 0, v = 0, inNum = false, rec = new Array(NF);
  for (let i = iN + 9; i < iE; i++) { const c = buf[i];
    if (c >= 48 && c <= 57) { v = v * 10 + (c - 48); inNum = true; continue; }
    if (inNum) { rec[f++] = v; v = 0; inNum = false;
      if (f === NF) { f = 0; const ty = types[rec[nT]]; const k = ty === 'object' || ty === 'native' ? ty + ':' + String(strings[rec[nN]]).slice(0, 60) : ty;
        const e = m.get(k) || [0, 0]; e[0]++; e[1] += rec[nS]; m.set(k, e); } }
    if (c === 93) break; }
  return m;
}
const [a, b, righe = '40'] = process.argv.slice(2); const A = aggrega(a), B = aggrega(b);
const tot = m => [...m.values()].reduce((s, e) => s + e[1], 0);
console.log(`totale byte propri: ${(tot(A) / 1e6).toFixed(1)} MB → ${(tot(B) / 1e6).toFixed(1)} MB`);
const d = [...new Set([...A.keys(), ...B.keys()])].map(k => { const x = A.get(k) || [0, 0], y = B.get(k) || [0, 0]; return [k, y[0] - x[0], y[1] - x[1], y[0]]; })
  .sort((p, q) => q[2] - p[2]).slice(0, +righe);
for (const [k, dn, db, n] of d) console.log(`${(db / 1e6).toFixed(2).padStart(8)} MB  ${String(dn).padStart(8)} ogg (ora ${n})  ${k}`);
