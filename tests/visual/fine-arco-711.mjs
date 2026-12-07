#!/usr/bin/env node
/* [giro 711 PO-930] GUARDIANO: a fine arco il pallone non salta quando lo prende lo scrittore `vincitore` (contrasto difensivo,
   giro 31) o `esito:deflect` (post-arco dei fallimenti). Gira la sonda misura-711 col tempo di scena del gioco (tetto 0,05 s, niente
   __CPM_DTREAL: e' il tempo che il gioco usa anche sul telefono) e la CPU rallentata 3x, su tre scene difensive (vincitore) e quattro
   tiri falliti (deflect), varco a soglia 0,15 u. Per ogni fotogramma di quei due scrittori fuori dallo stacco la velocita' di scena
   d/dt deve restare <= 30 u/s (un salto da 2,3 u in un fotogramma da 0,05 s vale 46 u/s; conduzione e respinta misurate 6-22 u/s),
   con almeno 5 fotogrammi di `vincitore` e 1 di `esito:deflect` (altrimenti cieco = rosso).
   Rosso: CPM_NO_G711=1 accende __CPM_NO_G711 (solo banco), che provoca il salto da 2,3 u nel primo fotogramma di ciascuno dei due
   scrittori: deve uscire 1. */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const NO = process.env.CPM_NO_G711 === '1', VMAX = 30;
const out = `out/fine-arco-711${NO ? '-rosso' : ''}.json`; fs.mkdirSync('out', { recursive: true });
const env = { ...process.env, CPM_CASI: process.env.CPM_CASI711 || '31:0:s,139:0:f,45:0:s,9:0:f,26:0:f,1:0:f,69:0:f', CPM_BJMIN: '0.15', CPM_CPU: '3', CPM_JSON: out, CPM_ARMI: NO ? '__CPM_NO_G711' : '' };
delete env.CPM_DTREAL;
const r = spawnSync(process.execPath, ['misura-711.mjs'], { env, encoding: 'utf8', maxBuffer: 64 << 20 });
const log = (r.stdout || '') + (r.stderr || '');
console.log(log.split('\n').filter(l => /^gi|RIEPILOGO|ERRORE/.test(l)).join('\n'));
let righe = []; try { righe = JSON.parse(fs.readFileSync(out, 'utf8')); } catch (e) {}
const v = x => x.d / Math.max(x.dt || 0.05, 0.001);
const vin = righe.filter(x => /vincitore/.test(x.src + ' ' + (x.tutti || ''))), dfl = righe.filter(x => /esito:deflect/.test(x.src + ' ' + (x.tutti || '')));
const top = righe.slice().sort((a, b) => v(b) - v(a)).slice(0, 5);
console.log(`\nfotogrammi: vincitore ${vin.length} · esito:deflect ${dfl.length} · velocita' max ${righe.length ? v(top[0]).toFixed(1) : '-'} u/s (tetto ${VMAX})${NO ? ' · BRACCIO ROSSO __CPM_NO_G711 (salto provocato da 2,3 u)' : ''}`);
for (const x of top) console.log(`  ${x.caso} · ${x.d} u in ${x.dt} s = ${v(x).toFixed(1)} u/s · ${x.src}${x.tutti ? ' (' + x.tutti + ')' : ''}`);
const motivi = [];
if (vin.length < 5) motivi.push(`cieco: ${vin.length} fotogrammi di vincitore (minimo 5)`);
if (dfl.length < 1) motivi.push('cieco: nessun fotogramma di esito:deflect');
const oltre = righe.filter(x => v(x) > VMAX);
if (oltre.length) motivi.push(`${oltre.length} fotogrammi oltre ${VMAX} u/s (salto del pallone)`);
if (motivi.length) { console.log('❌ fine-arco-711: ' + motivi.join(' · ')); process.exit(1); }
console.log('✅ fine-arco-711: nessun salto a fine arco da vincitore ed esito:deflect');
