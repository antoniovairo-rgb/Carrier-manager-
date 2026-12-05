#!/usr/bin/env node
/* [giro 620 · PO-773] GUARDIANO «la basetta non e' piu' scura del resto della barba» (barbe piene, corpi accesi).
   Sonda misura-589.mjs (banco teste-470.html, cottura vera, luce piatta, profilo a ±90°), campione deterministico: una barba piena del manifest
   ogni cinque (27 teste).
     B6 basetta piu' scura della guancia barbuta accanto, alla stessa quota: mediana in L* <= soglia (giro 599 24,6 · giro 620 15,7)  ← cade col rosso
     B5 striscia di pelle fra barba e capelli davanti all'orecchio: mediana in mm <= soglia (la basetta resta, non torna la striscia di main)
     B1 basetta di profilo: quota di pelo mediana >= soglia (stessa soglia di barba-589)
   Braccio verde: tutto verde. Braccio rosso (CPM_NO620=1 → window.__CPM_NO_G620, la basetta del giro 599): deve cadere B6, B1 e B5 verdi → «ROSSO come atteso».
   «Non giudicato» (teste non cotte, errori di pagina) = rosso. Soglie in basetta-620-soglie.json, fissate dopo aver visto i due bracci. */
import fs from 'node:fs';
const M = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const F = JSON.parse(fs.readFileSync(new URL('../../assets/teste470/figurine.json', import.meta.url))).t;
const piene = M.filter(m => m.categoria === 'giocatore' && /piena/.test(m.barba) && F[+m.id.replace(/\D/g, '') + '']).map(m => +m.id.replace(/\D/g, ''));
process.env.CPM_CAMP = piene.filter((_, i) => i % 5 === 0).join(',');
const { misura589 } = await import('./misura-589.mjs');
const ROSSO = process.env.CPM_NO620 === '1';
const S = JSON.parse(fs.readFileSync(new URL('./basetta-620-soglie.json', import.meta.url)));
const { righe, err } = await misura589({ no620: ROSSO, log: false });
const med = a => { const s = a.filter(v => v !== null && v !== undefined && !Number.isNaN(v)).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
const v = { B6: med(righe.map(r => r.dL)), B5: med(righe.map(r => r.S)), B1: med(righe.map(r => r.P)) };
const ok = { B6: v.B6 !== null && v.B6 <= S.B6_scarto_max, B5: v.B5 !== null && v.B5 <= S.B5_striscia_max, B1: v.B1 !== null && v.B1 >= S.B1_min };
const giudicato = righe.length >= S.teste_min && righe.filter(r => !Number.isNaN(r.dL)).length >= S.teste_min && !err.length;
console.log(`basetta-620 · ${ROSSO ? 'braccio ROSSO (__CPM_NO_G620)' : 'braccio verde'} · barbe piene ${righe.length}${err.length ? ' · errori di pagina: ' + err.slice(0, 2).join(' | ') : ''}`);
console.log(`  B6 basetta piu' scura della guancia barbuta ${v.B6} L* (<= ${S.B6_scarto_max}) ${ok.B6 ? '✓' : '✗'}`);
console.log(`  B5 striscia di pelle barba-capelli ${v.B5} mm (<= ${S.B5_striscia_max}) ${ok.B5 ? '✓' : '✗'}`);
console.log(`  B1 basetta di profilo ${v.B1} (>= ${S.B1_min}) ${ok.B1 ? '✓' : '✗'}`);
if (process.env.CPM_V620) console.log('  per testa:', righe.map(r => `${r.n}:${r.dL}/${r.S}`).join(' '));
if (!giudicato) { console.log('NON GIUDICATO (= rosso): campione incompleto o errori di pagina'); process.exit(1); }
if (ROSSO) { const atteso = !ok.B6 && ok.B5 && ok.B1; console.log(atteso ? 'ROSSO come atteso (cade B6, restano verdi B5 e B1)' : 'ROSSO NON come atteso'); process.exit(atteso ? 0 : 1); }
const tutto = ok.B6 && ok.B5 && ok.B1; console.log(tutto ? 'VERDE' : 'ROSSO'); process.exit(tutto ? 0 : 1);
