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
const corri = (arm) => new Promise((ok) => { let out = '';
  const p = spawn(process.execPath, [new URL('./misura-719.mjs', import.meta.url).pathname], { env: { ...process.env, CPM_GLB: '1', CPM_SEMI: process.env.CPM_SEMI || '7', CPM_POL: 'seeded', CPM_FLAG: arm === 'rosso' ? '__CPM_NO_G719' : '' } });
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', (c) => ok({ arm, c, out })); });
const R = await Promise.all(ARMI.map(corri)); const g = [];
for (const { arm, c, out } of R) {
  const riga = out.split('\n').find(l => l.startsWith('CLIP '));
  if (!riga) { g.push(arm + ': sonda senza riepilogo (uscita ' + c + ') ' + out.slice(-300)); continue; }
  const C = JSON.parse(riga.slice(5));
  console.log(arm + ': tuffi con la clip ' + C.tuffiClip + ' · con la clip opposta ' + C.conOpposto + ' · fotogrammi opposti ' + C.opposti + ' su ' + C.fotogrammi + ' · rimontaggio ' + JSON.stringify(C.rimontaggio));
  if (C.tuffiClip < 3) { g.push(arm + ': solo ' + C.tuffiClip + ' tuffi con la clip (pavimento 3): non giudicato'); continue; }
  if (arm === 'verde') {
    if (C.rimontaggio.opposti < 1) g.push('verde: nessun tuffo nuovo su una clip del lato opposto: il caso non c\'e\' stato, non giudicato');
    if (C.conOpposto > 0) g.push('verde: ' + C.conOpposto + ' tuffi con la clip del lato opposto (' + C.opposti + ' fotogrammi)');
  } else if (C.conOpposto < 1) g.push('rosso: nessun tuffo con la clip opposta: il difetto non si vede');
}
if (g.length) { console.log('❌ tuffo-719'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ tuffo-719 (' + ARMI.join(' + ') + ')');
