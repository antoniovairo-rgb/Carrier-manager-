#!/usr/bin/env node
/* [giro 710 PO-922] GUARDIANO «la parata del tiro del compagno si vede»: dopo il passaggio arrivato dell'eroe, se il compagno si fa parare
   il tiro, il pallone va A LATO del portiere e il portiere si tuffa (parte prima del contatto e si sposta di lato). Gira misura-710 con le
   parate PROVOCATE (CPM_PARATA=1: ogni passaggio arrivato diventa tiro parato, come highlight-95 CPM_G138PARATA), partite vere S12,
   semi 1234 e 99, pagina nuova per partita, due alla volta; braccio verde (gioco) e rosso (__CPM_NO_G710).
     verde: almeno 3 parate col contatto visto · tuffo armato prima del contatto in tutte · spostamento laterale del portiere al
            contatto, mediana >= 1,5 u;
     rosso: mediana dello spostamento < 0,6 u (il portiere para da fermo, il difetto deve vedersi).
   Misurato (giro 710): vedi docs/sviluppo/RAPPORTO-giro710.md.   Uso: node parata-710.mjs [CPM_ARMI=verde,rosso] */
import { spawnSync } from 'node:child_process';
const ARMI = (process.env.CPM_ARMI || 'verde,rosso').split(',');
const med = (v) => { v = v.slice().sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
const g = [];
for (const arm of ARMI) {
  const env = { ...process.env, CPM_PARATA: '1', CPM_SEMI: process.env.CPM_SEMI || '1234,99', CPM_FLAG: arm === 'rosso' ? '__CPM_NO_G710' : '' };
  const r = spawnSync(process.execPath, [new URL('./misura-710.mjs', import.meta.url).pathname], { env, encoding: 'utf8', maxBuffer: 64 << 20 });
  const riga = (r.stdout || '').split('\n').find(l => l.startsWith('RIEPILOGO '));
  if (!riga) { g.push(arm + ': sonda senza riepilogo (uscita ' + r.status + ') ' + String(r.stderr || '').slice(-300)); continue; }
  const R = JSON.parse(riga.slice(10)); const m = med(R.dzContatto);
  console.log(arm + ': parate ' + R.parate + ' (provocate ' + R.forzate + ') · col contatto ' + R.conContatto + ' · tuffo prima del contatto ' + R.tuffoPrima + ' · spostamento al contatto ' + JSON.stringify(R.dzContatto) + ' mediana ' + m);
  if (arm === 'verde') {
    if (R.conContatto < 3) g.push('verde: solo ' + R.conContatto + ' parate col contatto visto (pavimento 3): non giudicato');
    if (R.tuffoPrima < R.conContatto) g.push('verde: tuffo armato prima del contatto ' + R.tuffoPrima + ' su ' + R.conContatto);
    if (!(m >= 1.5)) g.push('verde: spostamento del portiere al contatto, mediana ' + m + ' u (pavimento 1,5)');
  } else {
    if (R.conContatto < 2) g.push('rosso: solo ' + R.conContatto + ' parate col contatto visto: non giudicato');
    else if (!(m < 0.6)) g.push('rosso: il difetto non si vede (mediana ' + m + ' u, attesa < 0,6)');
  }
}
if (g.length) { console.log('❌ parata-710'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ parata-710 (' + ARMI.join(' + ') + ')');
