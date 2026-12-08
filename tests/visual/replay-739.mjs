#!/usr/bin/env node
/* GUARDIANO giro 739 (PO-984) — «il vecchio replay 3D non torna».
   Decisione PO 08/12 01:08: «Cancella il codice dormiente». Il riavvolgimento a fine esito (Sprint 3D-8b:
   ring buffer, driveReplay, camera alta laterale, letterbox «REPLAY») era spento dalla 6.38 e restava come
   macchina morta in src/12 (23 guardie `!replaying` sempre vere). Statico, ~1 s: src/12 e la pagina ricomposta
   non contengono piu' nessun simbolo di quella macchina. «Rivedi l'intro» e il controllo `npm run replay`
   (replay DATI del banco, lib/replay.mjs) non c'entrano e non sono guardati qui.
   Rosso: CPM_NO_G739=1 rimette in memoria un pezzo della vecchia macchina e il guardiano deve vederlo. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ROSSO = process.env.CPM_NO_G739 === '1';
const SIMBOLI = ['replaying', 'replayDone', 'replayOn', 'setReplayOn', 'driveReplay', 'recordSnap', 'repRing', 'REP_CAP', 'REPLAY_DUR', 'repFrames', 'repStart', '_applyFrame', '_legFromSpeed'];
const VECCHIO = 'let repHead=0,repCount=0,replaying=false,replayDone=false;const driveReplay=(dt)=>{};';
const file = { 'src/12-three-match-view.jsx': fs.readFileSync(path.join(R, 'src/12-three-match-view.jsx'), 'utf8'), 'CARRIER-MANAGER-AV.html': fs.readFileSync(path.join(R, 'CARRIER-MANAGER-AV.html'), 'utf8') };
if (ROSSO) file['src/12-three-match-view.jsx'] += '\n' + VECCHIO;
let trovati = [];
for (const [n, s] of Object.entries(file)) for (const k of SIMBOLI) { const c = (s.match(new RegExp('\\b' + k + '\\b', 'g')) || []).length; if (c) trovati.push(`${n}: ${k} ×${c}`); }
const overlay = /⏺<\/span> REPLAY/.test(file['CARRIER-MANAGER-AV.html']); if (overlay) trovati.push('overlay «REPLAY» nella pagina');
console.log(`\n=== VECCHIO REPLAY 3D CANCELLATO${ROSSO ? ' · BRACCIO ROSSO (CPM_NO_G739)' : ''} ===`);
console.log(trovati.length ? trovati.map(x => '  ' + x).join('\n') : `  nessuno dei ${SIMBOLI.length} simboli in src/12 e nella pagina ricomposta`);
const verde = trovati.length === 0;
if (ROSSO) { console.log(verde ? '❌ ROSSO NON VISTO: il guardiano non guarda' : '✅ rosso visto (atteso)'); process.exit(verde ? 1 : 0); }
console.log(verde ? '✅ VERDE' : '❌ ROSSO'); process.exit(verde ? 0 : 1);
