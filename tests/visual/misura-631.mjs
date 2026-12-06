#!/usr/bin/env node
/* SONDA giro 631 (PO-793) — «la scivolata del FALLO su gi150 arriva sulle GAMBE dell'eroe?» (decisione PO 5/12, scelta A: si misura sulle
   gambe, non sul pallone). Scena 150 «Dribbling provocatorio — il fallo c'e'!» RIUSCITA (__CPM_FORCE_OUTCOME='success': esito
   win_freekick, ramo del fallo cercato di src/12, etichetta _src598 «fallo»), corpi GLB accesi, teatro acceso, una pagina nuova per clip
   della scivolata imposta (__CPM_VAR23_FORZA). Per la scivolata del fallo tiene: distanza minima fra le ossa del piede del difensore e le
   GAMBE dell'eroe (segmenti anca-ginocchio-caviglia-punta, testimone __CPM_SCIV381.piedeGambe), il tempo della clip a cui avviene, e per
   confronto la distanza piede-pallone.
   Uso: node misura-631.mjs · CPM_CLIP=mx-soccer-tackle,... · CPM_FLAG=__CPM_NO_G631 · CPM_RIP=1 (ripetizioni per clip) */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598 } from './misura-598.mjs';
export const CLIP631 = ['slide-tackle', 'mx-soccer-tackle', 'mx-soccer-tackle-2', 'mx-soccer-tackle-3'];
export async function falli631(b, port, { flags = '', clip = CLIP631, rip = 1, tempoScena = false } = {}) {
  const out = []; const errori = []; let glb = true; const tetti = [], fps = []; /* [giro 672 PO-866] tempoScena passa a scene598 (giro 663) */
  for (const c of clip) for (let k = 0; k < rip; k++) {
    const R = await scene598(b, port, { flags, scene: [150], esiti: ['success'], nome: 'Fallo631', forza: { tackle: c }, tempoScena });
    glb = glb && R.glb; errori.push(...R.errori); tetti.push(...(R.tetti || []).map(t => c + ':' + t)); if (R.fps != null) fps.push(R.fps);
    const L = R.righe.filter(r => !r.e && !r.gk && r.src === 'fallo' && r.w >= 0.5);
    const g = L.filter(r => r.pg != null); let m = null; for (const r of g) if (!m || r.pg < m.pg) m = r;
    /* il fotogramma in cui l'eroe comincia a cadere (orologio della caduta 7.999.8): il primo da cui l'orologio non torna piu' a zero */
    let i0 = -1; for (let i = L.length - 1; i >= 0; i--) { if (L[i].cad != null && L[i].cad > 0) i0 = i; else break; } const c0 = i0 >= 0 ? L[i0] : null, cPrima = i0 > 0 ? L[i0 - 1] : null; /* il fotogramma prima (ultimo con l'orologio fermo) e' quello del tocco: fra due campioni l'eroe fa ~0,2-0,5 u */
    const pm = L.filter(r => r.pp != null).reduce((a, r) => Math.min(a, r.pp), 1e9);
    out.push({ forzata: c, clip: L.length ? L[0].clip : null, n: L.length, gmin: m ? m.pg : null, tG: m ? m.t : null, pmin: pm < 1e9 ? pm : null,
      entro03: g.filter(r => r.pg <= 0.3).length, pgCaduta: c0 ? Math.min(c0.pg, cPrima && cPrima.pg != null ? cPrima.pg : 1e9) : null, tCaduta: c0 ? c0.t : null, tocchi: (R.g631 || []).filter(x => !x.caduta).map(x => x.t), cadutaRec: (R.g631 || []).some(x => x.caduta), cadutaGioco: (() => { const C = (R.g631 || []).filter(x => x.caduta); return C.length ? C[C.length - 1].pg : null; })(), /* null con cadutaRec: nessuna scivolata del fallo negli ultimi 0,15 s */ /* [giro 631] l'ultimo inizio di caduta registrato dal gioco nel fotogramma in cui avviene */ righe: L }); }
  return { righe: out, errori, glb, tetti, fps };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const b = await launchBrowser();
  const R = await falli631(b, srv.address().port, { flags: process.env.CPM_FLAG || '', clip: process.env.CPM_CLIP ? process.env.CPM_CLIP.split(',') : CLIP631, rip: +(process.env.CPM_RIP || 1) });
  for (const x of R.righe) { console.log(`  ${x.forzata.padEnd(19)} suonata ${String(x.clip).padEnd(19)} fotogrammi ${String(x.n).padEnd(3)} piede-gambe min ${x.gmin == null ? '—' : x.gmin.toFixed(2)} u (clip a ${x.tG}) · fotogrammi entro 0,3 u ${x.entro03} · piede-pallone min ${x.pmin == null ? '—' : x.pmin.toFixed(2)} u · tocco a ${x.tocchi.join(',') || '—'} s · quando l'eroe cade piede-gambe ${x.pgCaduta == null ? '—' : x.pgCaduta.toFixed(2)} u (sonda, clip a ${x.tCaduta}) · ${x.cadutaGioco == null ? '—' : x.cadutaGioco.toFixed(2)} u (gioco)`);
    if (process.env.CPM_DUMP) for (const r of x.righe) console.log('     cad', r.cad, 't', r.t, 'w', r.w, 'pg', r.pg, 'gfy', r.gfy, 'L', r.fyL, 'R', r.fyR, 'pp', r.pp, 'piede', r.fpx, r.fpz, r.fpy, 'gamba', r.ex, r.ez, 'pallone', r.bx, r.bz); }
  console.log('errori', R.errori.length, R.errori[0] || '', '| glb', R.glb);
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
