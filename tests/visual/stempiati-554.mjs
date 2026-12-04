#!/usr/bin/env node
/* [giro 554 · PO-693/PO-696] GUARDIANO DEGLI STEMPIATI. «Le figurine mostrano tempie scoperte e fronte alta»: girando attorno alla testa la
   linea dei capelli di uno stempiato non deve cadere a scalino dietro la tempia (la chioma di lato che torna avanti come un blocco).
   G1 · modello del gioco (linea-554.mjs, copertura M.cop sui punti della testa): GRADINO = massimo calo della linea in 8° fra 36° e 100°,
        MEDIA sui lati stempiati (spostamento della tempia > 8 mm) di 10 figurine stempiate: <= soglia.
   G2 · capelli pieni (4 figurine): stesso gradino, mediana <= soglia (non peggiorare: il giro non li tocca).
   F1/F2 · foto di fronte (misura-554.mjs, cottura vera, luce piatta, regola indipendente dal gioco) su 6 stempiate: attaccatura al centro
        resa contro figurina, |Δ| mediana <= 0,08 u (occhi→bocca); stempiatura (tempie − centro) resa − figurina, mediana >= −0,08 u.
   Verde = giro 554. Rosso = window.__CPM_NO_G554 (CPM_NO554=1): deve cadere G1 e restare verdi G2/F1/F2 («non giudicato» = rosso). */
import { linee, gradino } from './linea-554.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const NO = process.env.CPM_NO554 === '1', S = JSON.parse(fs.readFileSync(new URL('./stempiati-554-soglie.json', import.meta.url)));
const STEMP = [29, 63, 36, 24, 58, 143, 206, 37, 48, 88], PIENI = [1, 13, 15, 28];
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
let rossi = 0, nonGiud = 0; const esiti = {};
const prova = (g, nome, val, ok, nota) => { const giud = val !== null && val !== undefined && !Number.isNaN(val); if (!giud) nonGiud++; const e = giud && ok; if (!e) rossi++; esiti[g] = e; console.log(`  ${e ? '·' : '✗'} ${g} ${nome}: ${giud ? val : 'non giudicato'}${nota ? ' · ' + nota : ''}`); };
const O = await linee([...STEMP, ...PIENI], NO);
const gs = [], gp = []; for (const n of STEMP) { const o = O[n]; if (!o) continue; o.lati.forEach((c, s) => { if (o.dT && o.dT[s] > 8) gs.push(gradino(c).g); }); }
for (const n of PIENI) { const o = O[n]; if (o) o.lati.forEach(c => gp.push(gradino(c).g)); }
console.log(`  gradini stempiati (mm): ${gs.join(' ')} · pieni: ${gp.join(' ')}`);
const mea = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
prova('G1', 'gradino della linea dietro la tempia, stempiati, media (mm)', gs.length >= 12 ? mea(gs) : null, mea(gs) <= S.gStemp, `${gs.length} lati · soglia <= ${S.gStemp}`);
prova('G2', 'gradino, capelli pieni, mediana (mm, non peggiorare)', gp.length >= 6 ? med(gp) : null, med(gp) <= S.gPieni, `soglia <= ${S.gPieni}`);
const js = new URL('./out/g554-foto.json', import.meta.url).pathname; fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
try { execFileSync('node', [new URL('./misura-554.mjs', import.meta.url).pathname], { env: { ...process.env, CPM_CAMP: '29,63,24,58,143,206', CPM_JSON: js, CPM_FOGLIO: '' }, stdio: 'ignore', timeout: 480000 }); } catch (e) { console.log('  misura-554 non riuscita:', String(e.message).slice(0, 200)); }
let F = []; try { F = JSON.parse(fs.readFileSync(js, 'utf8')); fs.unlinkSync(js); } catch (_e) {}
const dac = F.filter(r => r.ACf !== null && r.ACr !== null).map(r => Math.abs(r.ACr - r.ACf)), dsr = F.filter(r => r.SRf !== null && r.SRr !== null).map(r => r.SRr - r.SRf);
prova('F1', 'foto di fronte: attaccatura al centro |resa − figurina|, mediana (u)', dac.length >= 5 ? +med(dac).toFixed(3) : null, med(dac) <= S.fAtt, `${dac.length} figurine · soglia <= ${S.fAtt}`);
prova('F2', 'foto di fronte: stempiatura resa − figurina, mediana (u)', dsr.length >= 5 ? +med(dsr).toFixed(3) : null, med(dsr) >= -S.fStemp, `soglia >= −${S.fStemp}`);
if (NO) { const ok = esiti.G1 === false && esiti.G2 && esiti.F1 && esiti.F2 && nonGiud === 0; console.log(`braccio ROSSO 554 (window.__CPM_NO_G554): ${ok ? 'cade G1, il resto verde → ROSSO come atteso ✅' : 'NON e\' rosso come atteso ❌'}`); process.exit(ok ? 0 : 1); }
console.log(`braccio VERDE (giro 554): prove fallite ${rossi}, non giudicate ${nonGiud} → ${rossi === 0 ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(rossi === 0 ? 0 : 1);
