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
   Braccio verde: tutto verde. Braccio rosso (CPM_NO667=1 → window.__CPM_NO_G667): cade P1, restano verdi P2-P4 → «ROSSO come atteso».
   «Non giudicato» (teste non cotte, gruppi vuoti, errori di pagina) = rosso. Soglie in pizzetto-667-soglie.json, fissate dopo aver visto i due bracci.
   CPM_JSON=<file> salva le righe · CPM_FOGLIO=<png> foto (figurina · davanti · profilo dx · sx). */
import fs from 'node:fs';
import { misura589 } from './misura-589.mjs';
const ROSSO = process.env.CPM_NO667 === '1';
const S = JSON.parse(fs.readFileSync(new URL('./pizzetto-667-soglie.json', import.meta.url)));
const FIG = JSON.parse(fs.readFileSync(new URL('../../assets/teste470/figurine.json', import.meta.url))).t;
const { righe, err, t667 } = await misura589({ no667: ROSSO, dy: -0.04, log: !!process.env.CPM_LOG, foglio: process.env.CPM_FOGLIO || null });
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify({ righe, t667 }, null, 1));
const med = a => { const s = a.filter(v => v !== null && v !== undefined && !Number.isNaN(v)).sort((x, y) => x - y); return s.length ? +s[s.length >> 1].toFixed(3) : null; };
const pz = righe.filter(r => r.tipo === 'pizzetto'), ras = righe.filter(r => r.tipo === 'rasato' || r.tipo === 'baffi');
const v = { F1: med(pz.map(r => r.resa?.F1)), F2: med(pz.map(r => r.fig?.F2)), rap: med(pz.map(r => r.resa?.F1 / Math.max(0.02, r.fig?.F2))), R: med(ras.map(r => r.resa?.F1)), B: med(pz.map(r => r.resa?.B)) };
const estranei = (t667 || []).filter(x => !(FIG[x.n] && FIG[x.n][11] === 1)).length, kPz = med((t667 || []).map(x => x.k));
const ok = { P1: v.F1 !== null && v.rap !== null && v.F1 >= S.P1_F1_min && v.rap >= S.P1_rapporto_min, P2: v.R !== null && v.R <= S.P2_max, P3: estranei === 0, P4: v.B !== null && v.B >= S.P4_baffi_min };
const giudicato = righe.length >= S.teste_min && pz.length >= 7 && ras.length >= 14 && !err.length && (ROSSO || (t667 || []).length >= 7);
console.log(`pizzetto-667 · ${ROSSO ? 'braccio ROSSO (__CPM_NO_G667)' : 'braccio verde'} · teste ${righe.length} (pizzetti ${pz.length}, rasati+baffi ${ras.length}) · testimone ${t667 ? t667.length : 0} voci, k mediano ${kPz}${err.length ? ' · errori di pagina: ' + err.slice(0, 2).join(' | ') : ''}`);
for (const r of pz) console.log(`    ${r.n} ${r.cls}: fondo resa ${r.resa?.F1} · figurina ${r.fig?.F2} · baffi ${r.resa?.B}`);
console.log(`  P1 pizzetti, fondo del mento resa ${v.F1} (>= ${S.P1_F1_min}) · resa/figurina ${v.rap} (>= ${S.P1_rapporto_min}; figurina ${v.F2}) ${ok.P1 ? '✓' : '✗'}`);
console.log(`  P2 rasati e baffi, fondo del mento ${v.R} (<= ${S.P2_max}) ${ok.P2 ? '✓' : '✗'}`);
console.log(`  P3 teste toccate senza pizzetto nel catalogo: ${estranei} ${ok.P3 ? '✓' : '✗'}`);
console.log(`  P4 baffi davanti dei pizzetti ${v.B} (>= ${S.P4_baffi_min}) ${ok.P4 ? '✓' : '✗'}`);
if (!giudicato) { console.log('NON GIUDICATO (= rosso): campione incompleto, testimone vuoto o errori di pagina'); process.exit(1); }
if (ROSSO) { const atteso = !ok.P1 && ok.P2 && ok.P3 && ok.P4; console.log(atteso ? 'ROSSO come atteso (cade P1, restano verdi P2-P4)' : 'ROSSO NON come atteso'); process.exit(atteso ? 0 : 1); }
const tutto = ok.P1 && ok.P2 && ok.P3 && ok.P4; console.log(tutto ? 'VERDE' : 'ROSSO'); process.exit(tutto ? 0 : 1);
