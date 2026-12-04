#!/usr/bin/env node
/* [giro 568 · PO-753] GUARDIANO dei punti aperti del 554 (banco teste-470.html, corpi accesi, cottura vera).
   S1 · stempiati: gradino della linea dei capelli dietro la tempia (linea-554.mjs, modello del gioco), MEDIA sui lati stempiati
        (spostamento > 8 mm) delle 10 figurine del guardiano 554 <= soglia.
   S2 · capelli pieni (4 figurine): stesso gradino, mediana <= soglia (non peggiorare).
   N1 · nuca dei ricci (classi C/M, chiome chiare e medie: nuca-568.mjs, luce piatta, regola del 554): resa − figurina, dL mediana >= soglia.
   N2 · controlli (tagli lisci e ricci corti, il giro non li tocca): dL mediana dentro [−4, 0].
   Verde = giro 568. Rosso = window.__CPM_NO_G568 (CPM_NO568=1): devono cadere S1 e N1 e restare verdi S2 e N2 («non giudicato» = rosso).
   Uso: npm run teste-568 */
import { linee, gradino } from './linea-554.mjs';
import { nuche } from './nuca-568.mjs';
import fs from 'node:fs';
const NO = process.env.CPM_NO568 === '1', SG = JSON.parse(fs.readFileSync(new URL('./teste-568-soglie.json', import.meta.url)));
const STEMP = [29, 63, 36, 24, 58, 143, 206, 37, 48, 88], PIENI = [1, 13, 15, 28], RICCI = [16, 530, 244, 330, 5, 43, 44, 83, 150, 151], CONTR = [1, 2, 3, 28, 47];
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; }, mea = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
let rossi = 0, nonGiud = 0; const esiti = {};
const prova = (g, nome, val, ok, nota) => { const giud = val !== null && val !== undefined && !Number.isNaN(val); if (!giud) nonGiud++; const e = giud && ok; if (!e) rossi++; esiti[g] = e; console.log(`  ${e ? '·' : '✗'} ${g} ${nome}: ${giud ? val : 'non giudicato'}${nota ? ' · ' + nota : ''}`); };
if (NO) process.env.CPM_NO568 = '1';
const [O, N] = await Promise.all([linee([...STEMP, ...PIENI], false), nuche([...RICCI, ...CONTR], { no: NO })]);
const gs = [], gp = []; for (const n of STEMP) { const o = O[n]; if (o) o.lati.forEach((c, s) => { if (o.dT && o.dT[s] > 8) gs.push(gradino(c).g); }); }
for (const n of PIENI) { const o = O[n]; if (o) o.lati.forEach(c => gp.push(gradino(c).g)); }
console.log(`  gradini stempiati (mm): ${gs.join(' ')} · pieni: ${gp.join(' ')}`);
prova('S1', 'gradino dietro la tempia, stempiati, media (mm)', gs.length >= 12 ? mea(gs) : null, mea(gs) <= SG.gStemp, `${gs.length} lati · soglia <= ${SG.gStemp}`);
prova('S2', 'gradino, capelli pieni, mediana (mm, non peggiorare)', gp.length >= 6 ? med(gp) : null, med(gp) <= SG.gPieni, `soglia <= ${SG.gPieni}`);
const dr = RICCI.map(n => N[n] && N[n].dL).filter(v => typeof v === 'number'), dc = CONTR.map(n => N[n] && N[n].dL).filter(v => typeof v === 'number');
console.log(`  nuca dL ricci: ${dr.join(' ')} · controlli: ${dc.join(' ')}`);
prova('N1', 'nuca dei ricci, resa − figurina, dL mediana', dr.length >= 8 ? med(dr) : null, med(dr) >= SG.nRicci, `${dr.length} teste · soglia >= ${SG.nRicci}`);
prova('N2', 'nuca dei controlli, dL mediana (non toccati)', dc.length >= 4 ? med(dc) : null, med(dc) >= SG.nContrMin && med(dc) <= SG.nContrMax, `soglia [${SG.nContrMin}, ${SG.nContrMax}]`);
if (NO) { const ok = esiti.S1 === false && esiti.N1 === false && esiti.S2 && esiti.N2 && nonGiud === 0; console.log(`braccio ROSSO 568 (window.__CPM_NO_G568): ${ok ? 'cadono S1 e N1, il resto verde → ROSSO come atteso ✅' : 'NON e\' rosso come atteso ❌'}`); process.exit(ok ? 0 : 1); }
console.log(`braccio VERDE (giro 568): prove fallite ${rossi}, non giudicate ${nonGiud} → ${rossi === 0 ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(rossi === 0 ? 0 : 1);
