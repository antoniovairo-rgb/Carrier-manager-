#!/usr/bin/env node
/* [giro 719 PO-949] GUARDIANO «la clip del tuffo va dal lato in cui il portiere si tuffa»: quando un secondo tuffo si arma mentre la clip
   del primo e' ancora montata, la clip si rimonta dal lato nuovo. Gira misura-719 a CORPI ACCESI su una partita vera S12 (seme 7, pilota
   «seeded»: la scena col doppio tuffo c'e' in tutte le corse misurate), braccio verde (gioco) e rosso (__CPM_NO_G719) in parallelo.
     verde: almeno 3 tuffi con la clip a schermo · il caso c'e' stato (un tuffo nuovo su una clip del lato opposto, rimontata) ·
            zero fotogrammi con la clip del lato opposto a quello deciso;
     rosso: almeno un tuffo con la clip del lato opposto (il difetto deve vedersi).
   Misurato (giro 719): verde 0 fotogrammi opposti su 303 · rosso 44 su 307. Vedi docs/sviluppo/RAPPORTO-giro719.md.
   Uso: node tuffo-719.mjs [CPM_ARMI=verde,rosso] */
import { spawn } from 'node:child_process';
const ARMI = (process.env.CPM_ARMI || 'verde,rosso').split(',');
/* [giro 779 PO-985] «ridare la vista al rosso»: sotto carico la scena col doppio tuffo (tuffo d'incornata e subito dopo il tuffo sul tiro del
   compagno) non arrivava: il rosso vedeva 0 fotogrammi opposti. Ora (1) il passaggio arrivato diventa SEMPRE un tiro del compagno parato
   (CPM_ESITO=saved, la stessa provocazione di parata-710, uguale nei due bracci) col pilota «assist», cosi' il secondo tuffo c'e' a ogni
   passaggio arrivato; (2) un braccio che non ha avuto il caso (rosso: nessuna clip opposta · verde: nessun rimontaggio) rigioca con un
   seme in piu', fino a TENTATIVI corse: «non giudicato» dopo l'ultima e' rosso. Gioco e soglie non toccati. */
const SEMI = (process.env.CPM_SEMI779 || '7,1234,99').split(','); const TENT = Math.min(+(process.env.CPM_TENT || 3), SEMI.length);
const una = (arm, seme) => new Promise((ok) => { let out = '';
  const p = spawn(process.execPath, [new URL('./misura-719.mjs', import.meta.url).pathname], { env: { ...process.env, CPM_GLB: '1', CPM_SEMI: seme, CPM_POL: 'assist', CPM_ESITO: process.env.CPM_NO_E779 ? '' : 'saved', CPM_FLAG: arm === 'rosso' ? '__CPM_NO_G719' : '' } });
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', (c) => ok({ arm, c, out, seme })); });
const visto = ({ arm, out }) => { const l = out.split('\n').find(x => x.startsWith('CLIP ')); if (!l) return false; const C = JSON.parse(l.slice(5)); return C.tuffiClip >= 3 && (arm === 'rosso' ? C.conOpposto >= 1 : C.rimontaggio.opposti >= 1); };
const corri = async (arm) => { let r; const prove = []; for (let i = 0; i < TENT; i++) { r = await una(arm, SEMI[i]); prove.push(r.seme); if (visto(r)) break; } r.prove = prove; return r; };
const R = await Promise.all(ARMI.map(corri)); const g = [];
for (const { arm, c, out } of R) {
  const riga = out.split('\n').find(l => l.startsWith('CLIP '));
  if (!riga) { g.push(arm + ': sonda senza riepilogo (uscita ' + c + ') ' + out.slice(-300)); continue; }
  const C = JSON.parse(riga.slice(5));
  console.log(arm + ' (semi provati ' + (R.find(x => x.arm === arm).prove || []).join(',') + '): tuffi con la clip ' + C.tuffiClip + ' · con la clip opposta ' + C.conOpposto + ' · fotogrammi opposti ' + C.opposti + ' su ' + C.fotogrammi + ' · rimontaggio ' + JSON.stringify(C.rimontaggio));
  if (C.tuffiClip < 3) { g.push(arm + ': solo ' + C.tuffiClip + ' tuffi con la clip (pavimento 3): non giudicato'); continue; }
  if (arm === 'verde') {
    if (C.rimontaggio.opposti < 1) g.push('verde: nessun tuffo nuovo su una clip del lato opposto: il caso non c\'e\' stato, non giudicato');
    if (C.conOpposto > 0) g.push('verde: ' + C.conOpposto + ' tuffi con la clip del lato opposto (' + C.opposti + ' fotogrammi)');
  } else if (C.conOpposto < 1) g.push('rosso: nessun tuffo con la clip opposta: il difetto non si vede');
}
if (g.length) { console.log('❌ tuffo-719'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ tuffo-719 (' + ARMI.join(' + ') + ')');
