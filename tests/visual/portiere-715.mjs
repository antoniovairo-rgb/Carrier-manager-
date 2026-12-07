#!/usr/bin/env node
/* GUARDIANO giro 715 (PO-942, voce nata dal giro 702): sull'incornata del compagno da cross che finisce in gol il portiere avversario
   restava fermo per tutto il volo del cross e al contatto era ancora in piedi (clip del tuffo a 0,36 s, stacco della clip a 0,8 s).
   Scene di cross forzate a gol (sonda misura-715.mjs: corpi GLB accesi, teatro armato). Per ogni scena col contatto:
     A) tuffo VISIBILE al contatto: clip >= 0,8 s (in volo) e bacino visibile sotto quota 0,85;
     B) PIAZZAMENTO: se all'inizio del volo il portiere era ad almeno 3 u (di lato) da dove arriva l'incornata e il suo posto dentro i pali
        (0,55 x z dell'incornata, fra -2,5 e 2,5) e' ad almeno 1 u, ha guadagnato almeno 1 u;
     C) il pallone non gli passa attraverso (giro 702): almeno 0,5 u dal bacino visibile.
   VERDE: almeno 3 scene giudicate, nessun difetto. ROSSO (__CPM_NO_G715): almeno 3 scene giudicate e almeno un difetto A o B.
   Meno di 3 scene giudicate = NON GIUDICATO = rosso.   CPM_CHROME=… node portiere-715.mjs */
import { spawnSync } from 'node:child_process';
const SCENE = process.env.CPM_SCENE || '63:2,72:2,46:0,165:1,173:2';
function corsa(flag) {
  const r = spawnSync(process.execPath, ['misura-715.mjs', SCENE], { cwd: new URL('.', import.meta.url).pathname, encoding: 'utf8', maxBuffer: 64 << 20, env: { ...process.env, CPM_FLAG: flag } });
  const riga = (r.stdout || '').split('\n').find(l => l.startsWith('JSON715 '));
  if (!riga) { console.log((r.stdout || '').slice(-1500), (r.stderr || '').slice(-1500)); return null; }
  return JSON.parse(riga.slice(8)).filter(o => !o.nc && o.opp === 'gk_dive');
}
const difetti = o => { const d = []; if (!(o.ct >= 0.8 && o.vy < 0.85)) d.push(`in piedi al contatto (clip ${o.ct} s, bacino a ${o.vy})`); if (o.gap0 >= 3 && o.ragg >= 1 && !(o.guadagno >= 1)) d.push(`fermo nel volo (lontano ${o.gap0} u, guadagno ${o.guadagno} u)`); if (o.vis != null && o.vis < 0.5) d.push(`pallone attraverso il corpo (${o.vis} u)`); return d; };
function braccio(nome, flag) {
  console.log(`portiere-715 · braccio ${nome}`); const S = corsa(flag); if (!S) return null; let k = 0;
  for (const o of S) { const d = difetti(o); if (d.length) k++; console.log(`    ${d.length ? '✗' : '✓'} gi${o.gi}:${o.ai} · clip ${o.ct} s · bacino ${o.vy} · portiere da z ${o.pzCross} a ${o.pzTesta} (incornata a z ${o.bzTesta}, guadagno ${o.guadagno} u, raggiungibile ${o.ragg} u) · pallone a ${o.vis} u${d.length ? ' → ' + d.join(' · ') : ''}`); }
  return { n: S.length, k };
}
const V = braccio('VERDE', ''), R = braccio('ROSSO (__CPM_NO_G715)', '__CPM_NO_G715');
const okV = V && V.n >= 3 && V.k === 0, okR = R && R.n >= 3 && R.k >= 1;
console.log(`VERDE: ${V ? `${V.k} difetti su ${V.n} scene` : 'sonda senza esito'}${V && V.n < 3 ? ' — NON GIUDICATO' : ''}`);
console.log(`ROSSO: ${R ? `${R.k} difetti su ${R.n} scene (atteso almeno 1)` : 'sonda senza esito'}`);
if (okV && okR) { console.log('\n✅ portiere-715 VERDE (verde col verde, rosso col rosso): sull\'incornata da cross il portiere si piazza nel volo ed e\' in tuffo al contatto.'); process.exit(0); }
console.log('\n❌ portiere-715 ROSSO'); process.exit(1);
