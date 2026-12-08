#!/usr/bin/env node
/* [giro 735 PO-980] GUARDIANO «sul tiro murato del compagno il portiere non finisce un tuffo partito prima, e il difensore arriva sul
   pallone». Gira misura-735 con i tiri del compagno MURATI provocati (CPM_ESITO=blocked), partite vere S12, semi 7 e 2021, corpi accesi
   (GLB), braccio verde e rosso in parallelo.
     verde: almeno 4 tiri murati in scena · nessuno col portiere in tuffo (gesto armato nel volo o clip di tuffo a peso >= 0,05) ·
            murati mostrati come murati (rimbalzo addosso al difensore) >= 85%;
     rosso (__CPM_NO_G735 + __CPM_NO_G735B, comportamento del giro 726): almeno 2 tiri murati col portiere in tuffo.
   Misurato (giro 735): vedi docs/sviluppo/RAPPORTO-giro735.md.   Uso: node muro-735.mjs [CPM_ARMI=verde,rosso] */
import { spawn } from 'node:child_process';
const ARMI = (process.env.CPM_ARMI || 'verde,rosso').split(',');
const corri = (arm) => new Promise((res) => {
  const env = { ...process.env, CPM_GLB: '1', CPM_ESITO: 'blocked', CPM_SEMI: process.env.CPM_SEMI || '7,2021', CPM_FLAG: arm === 'rosso' ? '__CPM_NO_G735,__CPM_NO_G735B' : '' };
  const p = spawn(process.execPath, [new URL('./misura-735.mjs', import.meta.url).pathname], { env }); let out = '', err = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d); p.on('close', (c) => res({ arm, c, out, err }));
});
const g = [];
for (const r of await Promise.all(ARMI.map(corri))) {
  const rr = r.out.split('\n').find(l => l.startsWith('RIEPILOGO ')), rt = r.out.split('\n').find(l => l.startsWith('TUFFI735 '));
  if (!rr || !rt) { g.push(r.arm + ': sonda senza riepilogo (uscita ' + r.c + ') ' + r.err.slice(-300)); continue; }
  const R = JSON.parse(rr.slice(10)), T = JSON.parse(rt.slice(9)); const b = R.perEsito.blocked;
  console.log(r.arm + ': tiri murati in scena ' + T.murati + ' · col portiere in tuffo ' + T.conTuffo + ' (peso massimo clip ' + T.gwMax + ', armamenti ' + JSON.stringify(T.tag) + ') · mostrati come murati ' + b.visti + ' su ' + b.n);
  if (r.arm === 'verde') {
    if (T.murati < 4 || b.n < 4) g.push('verde: solo ' + T.murati + ' tiri murati in scena (servono 4): non giudicato');
    else {
      if (T.conTuffo > 0) g.push('verde: ' + T.conTuffo + ' tiri murati col portiere in tuffo');
      if (b.visti / b.n < 0.85) g.push('verde: mostrati come murati ' + b.visti + ' su ' + b.n + ' (pavimento 85%)');
    }
  } else {
    if (T.murati < 3) g.push('rosso: solo ' + T.murati + ' tiri murati in scena: non giudicato');
    else if (T.conTuffo < 2) g.push('rosso: il difetto non si vede (' + T.conTuffo + ' tiri murati col portiere in tuffo, servono 2)');
  }
}
if (g.length) { console.log('❌ muro-735'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ muro-735 (' + ARMI.join(' + ') + ')');
