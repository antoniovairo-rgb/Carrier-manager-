#!/usr/bin/env node
/* [giro 740 PO-986] GUARDIANO «sul tiro del compagno fuori il portiere non si tuffa, sul palo si tuffa a meta' volo ed e' battuto».
   Gira misura-740 con i tiri del compagno FUORI e PALO provocati a rotazione (CPM_ESITO=fp), partite vere S12, semi 7 e 2021,
   corpi accesi (GLB), braccio verde e rosso in parallelo.
     verde: almeno 4 tiri in scena, almeno 1 fuori e 1 palo · fuori: nessun gesto del portiere armato e clip di tuffo sempre < 0,05 ·
            palo: tuffo in ogni tiro, mai prima di u 0,4 del volo (il tuffo del giro 726, a u 0,55) · mostrati come deciso >= 85%;
     rosso (__CPM_NO_G740, comportamento del giro 735): almeno 2 tiri col tuffo gia' armato a inizio volo (u <= 0,2).
   Misurato (giro 740): vedi docs/sviluppo/RAPPORTO-giro740.md.   Uso: node tuffo-740.mjs [CPM_ARMI=verde,rosso] */
import { spawn } from 'node:child_process';
const ARMI = (process.env.CPM_ARMI || 'verde,rosso').split(',');
const corri = (arm) => new Promise((res) => {
  const env = { ...process.env, CPM_GLB: '1', CPM_ESITO: 'fp', CPM_SEMI: process.env.CPM_SEMI || '7,2021', CPM_FLAG: arm === 'rosso' ? '__CPM_NO_G740' : '' };
  const p = spawn(process.execPath, [new URL('./misura-740.mjs', import.meta.url).pathname], { env }); let out = '', err = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d); p.on('close', (c) => res({ arm, c, out, err }));
});
const g = [];
for (const r of await Promise.all(ARMI.map(corri))) {
  const L = r.out.split('\n'); const rr = L.find(l => l.startsWith('RIEPILOGO ')), rt = L.find(l => l.startsWith('TUFFI740 '));
  if (!rr || !rt) { g.push(r.arm + ': sonda senza riepilogo (uscita ' + r.c + ') ' + r.err.slice(-300)); continue; }
  const R = JSON.parse(rr.slice(10)), T = JSON.parse(rt.slice(9)); const F = T.fuori, Pa = T.palo; const n = F.n + Pa.n;
  const presto = [...F.uGk, ...Pa.uGk].filter(u => u <= 0.2).length, prestoPalo = Pa.uGk.filter(u => u < 0.4).length + Pa.uGw.filter(u => u < 0.4).length;
  const visti = R.perEsito.wide.visti + R.perEsito.post.visti, nv = R.perEsito.wide.n + R.perEsito.post.n;
  console.log(r.arm + ': fuori ' + F.n + ' (col tuffo ' + F.conTuffo + ') · palo ' + Pa.n + ' (col tuffo ' + Pa.conTuffo + ', primo u del tuffo ' + JSON.stringify(Pa.uGk) + ') · tuffo a inizio volo ' + presto + ' · armamenti ' + JSON.stringify([...F.tag, ...Pa.tag]) + ' · mostrati come deciso ' + visti + ' su ' + nv);
  if (r.arm === 'verde') {
    if (n < 4 || F.n < 1 || Pa.n < 1) g.push('verde: tiri in scena fuori ' + F.n + ' palo ' + Pa.n + ' (servono 4, almeno uno per esito): non giudicato');
    else {
      if (F.conTuffo > 0) g.push('verde: ' + F.conTuffo + ' tiri fuori col portiere in tuffo');
      if (Pa.conTuffo < Pa.n) g.push('verde: ' + (Pa.n - Pa.conTuffo) + ' tiri sul palo senza tuffo');
      if (prestoPalo > 0) g.push('verde: tuffo sul palo prima di u 0,4 (' + JSON.stringify(Pa.uGk) + ' / ' + JSON.stringify(Pa.uGw) + ')');
      if (visti / Math.max(1, nv) < 0.85) g.push('verde: mostrati come deciso ' + visti + ' su ' + nv + ' (pavimento 85%)');
    }
  } else {
    if (n < 3) g.push('rosso: solo ' + n + ' tiri in scena: non giudicato');
    else if (presto < 2) g.push('rosso: il difetto non si vede (' + presto + ' tiri col tuffo a inizio volo, servono 2)');
  }
}
if (g.length) { console.log('❌ tuffo-740'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ tuffo-740 (' + ARMI.join(' + ') + ')');
