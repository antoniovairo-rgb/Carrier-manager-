#!/usr/bin/env node
/* [giro 589 · PO-686] GUARDIANO «barba e taglio dalla figurina»: corrispondenza figurina ↔ testa 3D per tipo di barba (manifest), corpi accesi.
   Sonda misura-589.mjs (banco teste-470.html, cottura vera, luce piatta), campione deterministico: un volto per (tipo di barba × taglio), ~40.
     B1 basetta di profilo, barba corta/piena: mediana >= soglia (la barba sale fino ai capelli, come nella figurina)  ← cade col rosso
     B2 basetta di profilo, rasato/baffi/pizzetto: mediana <= soglia (nessuna basetta inventata)
     B3 mandibola di profilo: barbuti >= soglia · gli altri <= soglia (la barba di lato c'e' solo dove la figurina la porta)
     B4 davanti: i baffi ci sono su chi li ha (resa >= soglia) e non su chi e' rasato (<= soglia)
     B5 [giro 599] striscia di pelle fra barba e capelli davanti all'orecchio, barbuti: mediana in mm <= soglia (main 54,5)  ← cade col rosso
   Braccio verde: tutto verde. Braccio rosso (CPM_NO589=1 → window.__CPM_NO_G589): devono cadere B1 e B5 e restare verdi B2-B4 → «ROSSO come atteso».
   «Non giudicato» (teste non cotte, gruppi vuoti) = rosso. Soglie in barba-589-soglie.json, fissate dopo aver visto i due bracci. */
import fs from 'node:fs';
import { misura589, riassunto } from './misura-589.mjs';
const ROSSO = process.env.CPM_NO589 === '1';
const S = JSON.parse(fs.readFileSync(new URL('./barba-589-soglie.json', import.meta.url)));
const { righe, err } = await misura589({ no589: ROSSO, log: false });
const R = riassunto(righe), T = R.perTipo, med = a => { const s = a.filter(v => v !== null && !Number.isNaN(v)).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
const barb = righe.filter(r => r.tipo === 'corta' || r.tipo === 'piena'), altri = righe.filter(r => r.tipo !== 'corta' && r.tipo !== 'piena');
const v = { B1: med(barb.map(r => r.P)), B2: med(altri.map(r => r.P)), B3a: med(barb.map(r => r.J)), B3b: med(altri.map(r => r.J)), B4a: T.baffi.resaB, B4b: T.rasato.resaB, B5: med(barb.map(r => r.S)) };
const ok = { B1: v.B1 !== null && v.B1 >= S.B1_min, B2: v.B2 !== null && v.B2 <= S.B2_max, B3: v.B3a !== null && v.B3b !== null && v.B3a >= S.B3_barbuti_min && v.B3b <= S.B3_altri_max, B4: v.B4a !== null && v.B4b !== null && v.B4a >= S.B4_baffi_min && v.B4b <= S.B4_rasati_max, B5: v.B5 !== null && v.B5 <= S.B5_striscia_max };
const giudicato = righe.length >= S.teste_min && barb.length >= 8 && altri.length >= 12 && !err.length;
console.log(`barba-589 · ${ROSSO ? 'braccio ROSSO (__CPM_NO_G589)' : 'braccio verde'} · teste ${righe.length} (barbute ${barb.length}, altre ${altri.length})${err.length ? ' · errori di pagina: ' + err.slice(0, 2).join(' | ') : ''}`);
console.log(`  B1 basetta barbuti ${v.B1} (>= ${S.B1_min}) ${ok.B1 ? '✓' : '✗'}`);
console.log(`  B2 basetta altri ${v.B2} (<= ${S.B2_max}) ${ok.B2 ? '✓' : '✗'}`);
console.log(`  B3 mandibola barbuti ${v.B3a} (>= ${S.B3_barbuti_min}) · altri ${v.B3b} (<= ${S.B3_altri_max}) ${ok.B3 ? '✓' : '✗'}`);
console.log(`  B4 baffi davanti: chi li ha ${v.B4a} (>= ${S.B4_baffi_min}) · rasati ${v.B4b} (<= ${S.B4_rasati_max}) ${ok.B4 ? '✓' : '✗'}`);
console.log(`  B5 striscia di pelle barba-capelli, barbuti ${v.B5} mm (<= ${S.B5_striscia_max}) ${ok.B5 ? '✓' : '✗'}`);
if (!giudicato) { console.log('NON GIUDICATO (= rosso): campione incompleto o errori di pagina'); process.exit(1); }
if (ROSSO) { const atteso = !ok.B1 && !ok.B5 && ok.B2 && ok.B3 && ok.B4; console.log(atteso ? 'ROSSO come atteso (cadono B1 e B5, restano verdi B2-B4)' : 'ROSSO NON come atteso'); process.exit(atteso ? 0 : 1); }
const tutto = ok.B1 && ok.B2 && ok.B3 && ok.B4 && ok.B5; console.log(tutto ? 'VERDE' : 'ROSSO'); process.exit(tutto ? 0 : 1);
