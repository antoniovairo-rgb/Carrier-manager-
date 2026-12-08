#!/usr/bin/env node
/* [giro 670 — PO-838] GUARDIANO «SUL FALLO CON mx-soccer-tackle-3 IL TOCCO ARRIVA IN TEMPO E COL PIEDE BASSO». Rosso __CPM_NO_G670
   (src/12: sul fallo il blocco 598/631 punta sulla caviglia dell'eroe solo le ossa basse del difensore e conta il tocco solo col piede
   entro _BASSO670 = 0,3 u da terra; se nessun osso e' basso, nel volo di tackle-3, punta con tutte come prima).
   Misura: scena 150 RIUSCITA (fallo cercato, win_freekick), corpi GLB accesi, teatro acceso, clip imposta mx-soccer-tackle-3, tempo di
   scena a 1/60 per fotogramma (__CPM_DT60: l'aritmetica del telefono; col passo del banco, 0,05, il difetto del tempo si vede di rado),
   una pagina nuova per distanza del difensore all'armo della scivolata (gancio di banco __CPM_D670, default 4 · 5 · 6 u:
   le distanze in cui il volo di tackle-3 arriva sulle gambe dell'eroe; CPM_DIST per cambiarle). Per la scivolata del fallo:
     tocco   = tempo di scivolata e quota da terra dell'osso del difensore che tocca la gamba (testimone __CPM_G631, scritto dal gioco);
     volo    = quota massima dei due piedi del difensore (testimone fyL/fyR di __CPM_SCIV381) prima del tocco: dichiarato, non giudicato
               (il volo e' la clip, 1,3-1,6 u in entrambi i bracci; il tocco deve cadere all'atterraggio).
   VERDE: su ogni pagina tocco registrato, quota del piede che tocca <= 0,3 u, tocco entro 0,6 s.
   ROSSO: su almeno 2 pagine su 3 il difetto c'e' (tocco oltre 0,6 s, o piede che tocca sopra 0,4 u, o nessun tocco).
   Meno pagine misurate del dovuto o corpi spenti: NON GIUDICATO = rosso.
   Uso: node tocco-670.mjs · CPM_SOLO=verde|rosso · CPM_DIST=4,5,6 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598 } from './misura-598.mjs';
const SOLO = process.env.CPM_SOLO || '';
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
export const DIST670 = (process.env.CPM_DIST || '4,5,6').split(',').map(Number);
export async function tocchi670(b, port, { rosso = false, dist = DIST670 } = {}) {
  const out = [], errori = []; let glb = true;
  for (const d of dist) {
    const R = await scene598(b, port, { flags: '__CPM_DT60' + (rosso ? ',__CPM_NO_G670' + (process.env.CPM_NO_T771 ? '' : ',__CPM_T771') : ''), scene: [150], esiti: ['success'], nome: 'Tocco670', forza: { tackle: 'mx-soccer-tackle-3' }, attesa: 25000, valori: { __CPM_D670: d } });
    glb = glb && R.glb; errori.push(...R.errori);
    const L = R.righe.filter(r => !r.e && !r.gk && r.src === 'fallo' && r.w >= 0.5 && r.clip === 'mx-soccer-tackle-3');
    const T = (R.g631 || []).filter(x => !x.caduta)[0] || null;
    const prima = L.filter(r => !(r.cad > 0)); let volo = null; for (const r of prima) for (const y of [r.fyL, r.fyR]) if (y != null && (volo == null || y > volo)) volo = y;
    out.push({ d, n: L.length, tocco: T ? T.t : null, fy: T && T.fy != null ? T.fy : null, volo, t0: L.length ? L[0].t : null });
  }
  return { righe: out, errori, glb };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
    const R = await tocchi670(b, port, { rosso });
    R.righe.forEach((x, i) => console.log(`[${nome}] difensore a ${x.d} u: clip da ${f(x.t0)} · fotogrammi ${x.n} · tocco ${x.tocco == null ? 'nessuno' : f(x.tocco, 3) + ' s col piede a ' + f(x.fy) + ' u'} · volo prima del tocco ${f(x.volo)} u`));
    const mis = R.righe.filter(x => x.n >= 5);
    if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
    if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
    if (mis.length < R.righe.length || !mis.length) motivi.push(`non giudicato: ${mis.length} scivolate misurate su ${R.righe.length}`);
    else if (!rosso) { const bad = mis.filter(x => x.tocco == null || x.fy == null || x.fy > 0.3 || x.tocco > 0.6);
      if (bad.length) motivi.push(`${bad.length}/${mis.length} pagine fuori soglia (tocco <= 0,6 s, piede <= 0,3 u)`); }
    else { const dif = mis.filter(x => x.tocco == null || (x.fy != null && x.fy > 0.4) || x.tocco > 0.6);
      if (dif.length < Math.min(2, mis.length)) motivi.push(`il rosso non riproduce: difetto su ${dif.length}/${mis.length} pagine`); }
    righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione il difensore tocca la gamba col piede alto (in volo) o tardi' : 'il difensore tocca la gamba entro 0,6 s, col piede basso'}`);
    if (motivi.length) esito = 1; }
  console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ tocco-670 ROSSO' : '\n✅ tocco-670 VERDE (verde + rosso)');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
}
