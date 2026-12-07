#!/usr/bin/env node
/* GUARDIANO giro 702 (PO-906, «occhio alla sincronizzazione dei tuffi del portiere, in alcune scene ancora non lo e'») — I GOL NELLE
   PARTITE VERE, corpi GLB accesi (sonda misura-410-vere.mjs: salvataggio S5, pilota automatico, __CPM_PRESENT + __CPM_CINE + __CPM_REALWAIT).
   Difetto misurato su main 7.999.265: sul GOL il portiere avversario si tuffava SUL pallone e il pallone gli entrava attraverso il corpo
   (al contatto 0,08 · 0,09 · 0,26 u dal bacino visibile, a quota del corpo). Correzione in src/12: il corpo disteso resta a una mano dalla
   traiettoria, o il portiere e' spiazzato (ramo dell'eroe e guardia del driver per i gol del compagno).
   Difetto su un gol col contatto (pallone sotto quota 2 sul piano del portiere): pallone a meno di 0,9 u dal bacino visibile; sul cross
   (incornata a due passi, il tuffo parte col colpo di testa) a meno di 0,5 u (residuo dichiarato nel rapporto).
   VERDE: 0 difetti su almeno 3 gol giudicati. ROSSO (__CPM_NO_G702): almeno 3 gol giudicati e almeno 1 difetto. Meno di 3 = NON GIUDICATO = rosso.
     CPM_CHROME=… node portiere-702.mjs   (CPM_SEMI=... gioca solo quei semi) */
import { spawnSync } from 'node:child_process';
const VIVAIO = (process.env.CPM_SEMI || '13,2021,31,404,101,7,55,77,909,1234').split(',').map(Number);
const FERMA = !process.env.CPM_SEMI, GRUPPO = +(process.env.CPM_PAR || 3);
function gruppo(flag, semi) {
  const r = spawnSync(process.execPath, ['misura-410-vere.mjs'], { cwd: new URL('.', import.meta.url).pathname, encoding: 'utf8', maxBuffer: 64 << 20,
    env: { ...process.env, CPM_SEMI: semi.join(','), CPM_PAR: String(GRUPPO), CPM_FLAG: flag } });
  const riga = (r.stdout || '').split('\n').find(l => l.startsWith('JSON702 '));
  if (!riga) { console.log((r.stdout || '').slice(-2000), (r.stderr || '').slice(-2000)); return null; }
  return JSON.parse(riga.slice(8));
}
const difetto = o => o.vis < (o.ht === 'cross' ? 0.5 : 0.9);
function braccio(flag, ordine, basta) {
  const gol = [], giocati = [];
  for (let i = 0; i < ordine.length; i += FERMA ? GRUPPO : ordine.length) {
    const semi = ordine.slice(i, FERMA ? i + GRUPPO : ordine.length); const J = gruppo(flag, semi); giocati.push(...semi);
    if (!J) return null; gol.push(...J.gol);
    if (FERMA && basta(gol)) break;
  }
  console.log(`    (semi giocati ${giocati.join(',')})`);
  for (const o of gol) console.log(`    ${difetto(o) ? '✗' : '✓'} seme ${o.sd} scena ${o.hk} ${o.ht} · ${o.act} clip ${o.cur} ${o.ct} · lato ${o.lato} · pallone a ${o.vis} u dal bacino visibile (bacino ${o.vy}, pallone ${o.by})${difetto(o) ? ' → il pallone entra ATTRAVERSO il portiere' : ''}`);
  return { n: gol.length, k: gol.filter(difetto).length, semi: gol.map(o => o.sd) };
}
console.log(`portiere-702 · partite vere (vivaio ${VIVAIO.join(',')}) · braccio VERDE`);
const V = braccio('', VIVAIO, G => G.length >= 3);
console.log('portiere-702 · braccio ROSSO (__CPM_NO_G702)');
const prima = V ? [...new Set(V.semi)] : [];
const R = braccio('__CPM_NO_G702', [...prima, ...VIVAIO.filter(x => !prima.includes(x))], G => G.length >= 3 && G.some(difetto));
const okV = V && V.n >= 3 && V.k === 0, okR = R && R.n >= 3 && R.k >= 1;
console.log(`VERDE: ${V ? `${V.k} difetti su ${V.n} gol giudicati` : 'sonda senza esito'}${V && V.n < 3 ? ' — NON GIUDICATO (meno di 3 gol)' : ''}`);
console.log(`ROSSO: ${R ? `${R.k} difetti su ${R.n} gol (atteso almeno 1, almeno 3 gol)` : 'sonda senza esito'}`);
if (okV && okR) { console.log('\n✅ portiere-702 VERDE (verde col verde, rosso col rosso): sul gol il pallone non attraversa il portiere.'); process.exit(0); }
console.log('\n❌ portiere-702 ROSSO'); process.exit(1);
