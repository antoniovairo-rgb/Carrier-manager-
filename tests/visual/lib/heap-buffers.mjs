/* [giro 53 PO-275] Percorso piu' corto dalle radici del GC agli oggetti di un costruttore dato, da uno snapshot .heapsnapshot di
   Chromium. Lettura a flusso dei numeri (lo snapshot di una pagina da 500 MB supera la stringa massima di V8). Archi deboli esclusi.
   Uso: node lib/heap-retainers.mjs <file.heapsnapshot> <NomeCostruttore> [maxPercorsi] */
import fs from 'fs';
const [file, minKB = "64", righe = "25"] = process.argv.slice(2);
const buf = fs.readFileSync(file);
const find = (s, from = 0) => buf.indexOf(Buffer.from(s), from);
const iN = find('"nodes":['), iE = find('"edges":[', iN), iS = find('"strings":[', iE);
const meta = JSON.parse(buf.slice(0, iN).toString().replace(/,\s*$/, '') + '}').snapshot.meta;
function nums(start, end) { /* [giro rallentamenti] due passate su un Uint32Array: un Array oltre ~1,3e8 voci da' «Invalid array length» (snapshot da 1 GB) */
  let k = 0, inNum = false; for (let i = start; i < end; i++) { const c = buf[i]; if (c >= 48 && c <= 57) inNum = true; else if (inNum) { k++; inNum = false; } if (c === 93) break; }
  const out = new Uint32Array(k); let v = 0; k = 0; inNum = false; for (let i = start; i < end; i++) { const c = buf[i]; if (c >= 48 && c <= 57) { v = v * 10 + (c - 48); inNum = true; } else if (inNum) { out[k++] = v; v = 0; inNum = false; } if (c === 93) break; } return out; }
const nodes = nums(iN + 9, iE), edges = nums(iE + 9, iS);
let sEnd = buf.lastIndexOf(Buffer.from(']')); const strings = JSON.parse(buf.slice(iS + 10, sEnd + 1).toString());
const NF = meta.node_fields.length, EF = meta.edge_fields.length;
const nT = meta.node_fields.indexOf('type'), nN = meta.node_fields.indexOf('name'), nEC = meta.node_fields.indexOf('edge_count'), nId = meta.node_fields.indexOf('id');
const eT = meta.edge_fields.indexOf('type'), eNm = meta.edge_fields.indexOf('name_or_index'), eTo = meta.edge_fields.indexOf('to_node');
const nTypes = meta.node_types[nT], eTypes = meta.edge_types[eT];
const N = nodes.length / NF; const first = new Uint32Array(N + 1); for (let i = 0, e = 0; i < N; i++) { first[i] = e; e += nodes[i * NF + nEC]; first[N] = e; }
const ESCL = process.env.CPM_ESCL ? new RegExp(process.env.CPM_ESCL) : null; /* archi da ignorare (per scoprire il trattenitore successivo) */
const ESID = process.env.CPM_ESCLID ? new Set(process.env.CPM_ESCLID.split(',').map(Number)) : null; /* nodi (id dello snapshot) da non attraversare */
const WEAK = eTypes.indexOf('weak'), SHORT = eTypes.indexOf('shortcut');
const par = new Int32Array(N).fill(-1), parE = new Int32Array(N).fill(-1); par[0] = 0;
const q = new Uint32Array(N); let h = 0, t = 0; q[t++] = 0;
while (h < t) { const n = q[h++]; for (let e = first[n]; e < first[n + 1]; e++) { const ty = edges[e * EF + eT]; if (ty === WEAK || ty === SHORT) continue; if (ESCL && (ty === eTypes.indexOf('property') || ty === eTypes.indexOf('context')) && ESCL.test(String(strings[edges[e * EF + eNm]]))) continue; const to = edges[e * EF + eTo] / NF; if (ESID && ESID.has(nodes[to * NF + nId])) continue; if (par[to] === -1) { par[to] = n; parE[to] = e; q[t++] = to; } } }
const label = n => `${nTypes[nodes[n * NF + nT]]}:${strings[nodes[n * NF + nN]].slice(0, 50)}@${nodes[n * NF + nId]}`;
/* [indagine degrado 12/12] i dati dei buffer grandi (JSArrayBufferData) raggruppati per percorso dalle radici: chi tiene i MB */
const nS = meta.node_fields.indexOf('self_size');
const nome = n => `${nTypes[nodes[n * NF + nT]]}:${String(strings[nodes[n * NF + nN]]).slice(0, 30)}`;
const en = e => { const ty = eTypes[edges[e * EF + eT]]; const v = edges[e * EF + eNm]; return ty === 'element' || ty === 'hidden' ? '[]' : `${ty === 'context' ? 'ctx:' : ''}${String(strings[v]).slice(0, 30)}`; };
const gruppi = new Map(); let tot = 0;
for (let i = 0; i < N; i++) { const BERS = process.env.CPM_BERSAGLIO; if (strings[nodes[i * NF + nN]] !== (BERS || 'system / JSArrayBufferData')) continue; const sz = BERS ? 1e6 : nodes[i * NF + nS]; if (!BERS && sz < +minKB * 1024) continue; /* CPM_BERSAGLIO: un altro nome di nodo (es. una tela), contato a 1 «MB» l'una */ tot += sz;
  const path = []; let c = i; if (par[c] === -1) { path.push('IRRAGGIUNGIBILE'); } else while (c !== 0) { path.push(`${nome(c)} ⇐${en(parE[c])}`); c = par[c]; }
  const firma = path.slice(0, 14).reverse().join('  →  '); const g = gruppi.get(firma) || [0, 0]; g[0]++; g[1] += sz; gruppi.set(firma, g); }
console.log(`buffer >= ${minKB} KB: ${(tot / 1e6).toFixed(1)} MB`);
for (const [f, [n, s]] of [...gruppi].sort((a, b) => b[1][1] - a[1][1]).slice(0, +righe)) console.log(`\n${(s / 1e6).toFixed(1)} MB · ${n} buffer\n   ${f}`);
