#!/usr/bin/env node
/* [giro 667 · PO-774] GUARDIANO «il pizzetto arriva al mento come nella figurina», corpi accesi (lod0), banco teste-470.html (cottura vera, luce piatta,
   rendering software headless: NON e' il telefono). Sonda misura-589.mjs con la camera piu' bassa (dy −0,04: di fronte il mento 3D sta tutto nel quadro),
   campione deterministico del 589 (un volto per tipo di barba × taglio, 40 teste: 8 pizzetti, 8 rasati, 8 baffi, 16 barbe corte/piene).
   Regola uguale per figurina e resa (pelo = 16 L* piu' scuro della guancia alta o 16 di tinta lontano), quota di pelo:
     F1 fondo del mento della testa 3D (1,36-1,48 u sotto gli occhi, centro ±0,3 u; il contorno del mento 3D sta a ~1,52)
     F2 fondo del mento della figurina (1,55-1,75 u; il suo contorno sta a ~1,7-1,8)
     P1 pizzetti: mediana di F1 resa >= soglia e rapporto mediano F1 resa / F2 figurina >= soglia   ← cade col rosso
     P2 rasati e baffi: mediana di F1 resa <= soglia (nessun pizzetto inventato)
     P3 nessuna testa senza pizzetto nel catalogo cambia (il testimone __CPM_T667 elenca solo pizzetti; fattore k = 1 per gli altri)
     P4 baffi davanti dei pizzetti invariati (B >= soglia: la correzione sta sotto la bocca)
     P5 [giro 685 · PO-869] pizzetti chiari o radi (45, 68, 113), sonda misura-685.mjs, luce «piatta» e «notte» (+ RESA240.partita.night):
        CONTRASTO del fondo del pizzetto (L* guancia − L* medio della fascia sopra il contorno del mento) della resa / quello della figurina,
        il MINIMO delle tre teste per luce >= soglia
   Braccio verde: tutto verde. Braccio rosso 667 (CPM_NO667=1 → window.__CPM_NO_G667, che spegne anche il 685): cadono P1 e P5, restano verdi P2-P4.
   Braccio rosso 685 (CPM_NO685=1 → window.__CPM_NO_G685 = il giro 667): cade solo P5, restano verdi P1-P4 → «ROSSO come atteso».
   «Non giudicato» (teste non cotte, gruppi vuoti, errori di pagina) = rosso. Soglie in pizzetto-667-soglie.json, fissate dopo aver visto i due bracci.
   CPM_JSON=<file> salva le righe · CPM_FOGLIO=<png> foto (figurina · davanti · profilo dx · sx). */
import fs from 'node:fs';
import { misura589 } from './misura-589.mjs';
import { misura685, CAMP685 } from './misura-685.mjs';
const ROSSO = process.env.CPM_NO667 === '1', ROSSO685 = process.env.CPM_NO685 === '1';
const S = JSON.parse(fs.readFileSync(new URL('./pizzetto-667-soglie.json', import.meta.url)));
const FIG = JSON.parse(fs.readFileSync(new URL('../../assets/teste470/figurine.json', import.meta.url))).t;
const { righe, err, t667 } = await misura589({ no667: ROSSO, win: ROSSO685 ? { __CPM_NO_G685: 1 } : null, dy: -0.04, log: !!process.env.CPM_LOG, foglio: process.env.CPM_FOGLIO || null });
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify({ righe, t667 }, null, 1));
const med = a => { const s = a.filter(v => v !== null && v !== undefined && !Number.isNaN(v)).sort((x, y) => x - y); return s.length ? +s[s.length >> 1].toFixed(3) : null; };
const pz = righe.filter(r => r.tipo === 'pizzetto'), ras = righe.filter(r => r.tipo === 'rasato' || r.tipo === 'baffi');
const v = { F1: med(pz.map(r => r.resa?.F1)), F2: med(pz.map(r => r.fig?.F2)), rap: med(pz.map(r => r.resa?.F1 / Math.max(0.02, r.fig?.F2))), R: med(ras.map(r => r.resa?.F1)), B: med(pz.map(r => r.resa?.B)) };
const m685 = await misura685({ no667: ROSSO, no685: ROSSO685, foto: process.env.CPM_FOTO685 || null });/* [giro 685] P5 */
const p5 = {}; for (const l of ['piatta', 'notte']) { const rs = m685.righe.filter(r => r.luce === l); p5[l] = rs.length === CAMP685.length && rs.every(r => r.rapF !== null) ? Math.min(...rs.map(r => r.rapF)) : null; }
const estranei = (t667 || []).filter(x => !(FIG[x.n] && FIG[x.n][11] === 1)).length, kPz = med((t667 || []).map(x => x.k));
const ok = { P1: v.F1 !== null && v.rap !== null && v.F1 >= S.P1_F1_min && v.rap >= S.P1_rapporto_min, P2: v.R !== null && v.R <= S.P2_max, P3: estranei === 0, P4: v.B !== null && v.B >= S.P4_baffi_min, P5: p5.piatta !== null && p5.notte !== null && p5.piatta >= S.P5_min && p5.notte >= S.P5_min };
const giudicato = righe.length >= S.teste_min && pz.length >= 7 && ras.length >= 14 && !err.length && !m685.err.length && p5.piatta !== null && p5.notte !== null && (ROSSO || (t667 || []).length >= 7) && (ROSSO || ROSSO685 || (m685.t685 || []).length >= CAMP685.length);
console.log(`pizzetto-667 · ${ROSSO ? 'braccio ROSSO (__CPM_NO_G667)' : ROSSO685 ? 'braccio ROSSO 685 (__CPM_NO_G685)' : 'braccio verde'} · teste ${righe.length} (pizzetti ${pz.length}, rasati+baffi ${ras.length}) · testimone ${t667 ? t667.length : 0} voci, k mediano ${kPz}${err.length ? ' · errori di pagina: ' + err.slice(0, 2).join(' | ') : ''}`);
for (const r of pz) console.log(`    ${r.n} ${r.cls}: fondo resa ${r.resa?.F1} · figurina ${r.fig?.F2} · baffi ${r.resa?.B}`);
console.log(`  P1 pizzetti, fondo del mento resa ${v.F1} (>= ${S.P1_F1_min}) · resa/figurina ${v.rap} (>= ${S.P1_rapporto_min}; figurina ${v.F2}) ${ok.P1 ? '✓' : '✗'}`);
console.log(`  P2 rasati e baffi, fondo del mento ${v.R} (<= ${S.P2_max}) ${ok.P2 ? '✓' : '✗'}`);
console.log(`  P3 teste toccate senza pizzetto nel catalogo: ${estranei} ${ok.P3 ? '✓' : '✗'}`);
console.log(`  P4 baffi davanti dei pizzetti ${v.B} (>= ${S.P4_baffi_min}) ${ok.P4 ? '✓' : '✗'}`);
for (const r of m685.righe) console.log(`    ${r.n} ${r.luce}: contrasto del fondo resa ${r.resa?.F} · figurina ${r.fig?.F} · rapporto ${r.rapF}`);
console.log(`  P5 pizzetti chiari o radi (${CAMP685.join(', ')}), contrasto del fondo resa/figurina, minimo: piatta ${p5.piatta} · notte ${p5.notte} (>= ${S.P5_min}; testimone 685 ${(m685.t685 || []).length} voci) ${ok.P5 ? '✓' : '✗'}`);
if (!giudicato) { console.log('NON GIUDICATO (= rosso): campione incompleto, testimone vuoto o errori di pagina'); process.exit(1); }
if (ROSSO) { const atteso = !ok.P1 && ok.P2 && ok.P3 && ok.P4 && !ok.P5; console.log(atteso ? 'ROSSO come atteso (cadono P1 e P5, restano verdi P2-P4)' : 'ROSSO NON come atteso'); process.exit(atteso ? 0 : 1); }
if (ROSSO685) { const atteso = ok.P1 && ok.P2 && ok.P3 && ok.P4 && !ok.P5; console.log(atteso ? 'ROSSO 685 come atteso (cade P5, restano verdi P1-P4)' : 'ROSSO 685 NON come atteso'); process.exit(atteso ? 0 : 1); }
const tutto = ok.P1 && ok.P2 && ok.P3 && ok.P4 && ok.P5; console.log(tutto ? 'VERDE' : 'ROSSO'); process.exit(tutto ? 0 : 1);
