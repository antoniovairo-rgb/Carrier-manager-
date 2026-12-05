#!/usr/bin/env node
/* SONDA giro 607 (PO-779) — «l'intercetto arriva al pallone con OGNI clip della scivolata?». La clip la sceglie un contatore per corpo
   (_gN23, src/12): cambia con le scene giocate prima, quindi una corsa sola misura una clip a caso (gi158 a 1,4 u solo con
   mx-soccer-tackle-3). Qui la clip si IMPONE (__CPM_VAR23_FORZA), una pagina nuova per clip, e si misura l'intercetto (piede-pallone 3D).
   Uso: node misura-607.mjs · CPM_SCENE=18,47,111,158 · CPM_CLIP=slide-tackle,mx-soccer-tackle,... · CPM_FLAG=__CPM_NO_G607 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
export const CLIP607 = ['slide-tackle', 'mx-soccer-tackle', 'mx-soccer-tackle-2', 'mx-soccer-tackle-3'];
export async function intercetti607(b, port, { flags = '', scene, clip = CLIP607, esiti = ['fail', 'fail'] }) {
  /* [giro 626] erano ['ok', 'fail'], ma 'ok' il gioco lo legge come fallito (giro 619): le due misure del giro 607 erano due esiti FALLITI.
     Dal giro 619 'ok' vale 'success', che non produce intercetti: si tengono due falliti, con etichette distinte (gi158/fail, gi158/fail#2). */
  const out = []; const errori = []; let glb = true;
  for (const c of clip) { const R = await scene598(b, port, { flags, scene, esiti, nome: 'Piede607', forza: { tackle: c } });
    glb = glb && R.glb; errori.push(...R.errori);
    for (const x of interventi598(R.righe)) if (!x.e && x.src === 'intercetto' && x.n >= 5) out.push({ forzata: c, g: x.g, clip: x.clip, min: x.min, hmin: x.hmin }); }
  return { righe: out, errori, glb };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const b = await launchBrowser();
  const R = await intercetti607(b, srv.address().port, { flags: process.env.CPM_FLAG || '', scene: (process.env.CPM_SCENE || '18,47,111,158').split(',').map(Number), clip: process.env.CPM_CLIP ? process.env.CPM_CLIP.split(',') : CLIP607 });
  for (const x of R.righe) console.log(`  ${x.forzata.padEnd(19)} ${x.g.padEnd(11)} suonata ${x.clip.padEnd(19)} piede-pallone ${x.min.toFixed(2)} u (in pianta ${x.hmin})`);
  console.log('errori', R.errori.length, R.errori[0] || '', '| glb', R.glb);
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
