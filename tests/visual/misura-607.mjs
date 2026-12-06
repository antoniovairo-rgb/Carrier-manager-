#!/usr/bin/env node
/* SONDA giro 607 (PO-779) — «l'intercetto arriva al pallone con OGNI clip della scivolata?». La clip la sceglie un contatore per corpo
   (_gN23, src/12): cambia con le scene giocate prima, quindi una corsa sola misura una clip a caso (gi158 a 1,4 u solo con
   mx-soccer-tackle-3). Qui la clip si IMPONE (__CPM_VAR23_FORZA), una pagina nuova per clip, e si misura l'intercetto (piede-pallone 3D).
   Uso: node misura-607.mjs · CPM_SCENE=18,47,111,158 · CPM_CLIP=slide-tackle,mx-soccer-tackle,... · CPM_FLAG=__CPM_NO_G607 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
/* [giro 663 PO-850] ARRIVO DEL PALLONE SUL TAGLIO: dal testimone __CPM_P598 (src/12, blocco 598), per ogni arco del taglio, la distanza in
   pianta fra il piede del difensore e il bersaglio dell'arco nell'ULTIMO fotogramma con l'arco in volo (fd), cioe' dove sta il piede quando
   il pallone arriva. MISURATO (misura-663, gi158, tackle-3 imposta, attese in tempo di scena): il minimo piede-pallone su tutto l'intervento
   (la misura del giro 607) non separa piu' i bracci, perche' dal giro 640 dopo l'intercetto il pallone resta al difensore e gli finisce
   comunque vicino al piede — rosso607 0,71/0,25 u contro verde 0,11/0,06; all'arrivo invece rosso 2,44/1,13 u contro verde 0,23/0,32. */
export function arrivi663(p598) { const per = new Map(); for (const x of p598 || []) if (x.taglio && x.act) per.set(x.k, x); return [...per.entries()].map(([k, x]) => ({ k, fd: x.fd, tocco: x.tocco })); }
export const CLIP607 = ['slide-tackle', 'mx-soccer-tackle', 'mx-soccer-tackle-2', 'mx-soccer-tackle-3'];
export async function intercetti607(b, port, { flags = '', scene, clip = CLIP607, esiti = ['fail', 'fail'], ...extra }) { /* [giro 663] extra: tempoScena/prima/tetto passano a scene598 */
  /* [giro 626] erano ['ok', 'fail'], ma 'ok' il gioco lo legge come fallito (giro 619): le due misure del giro 607 erano due esiti FALLITI.
     Dal giro 619 'ok' vale 'success', che non produce intercetti: si tengono due falliti, con etichette distinte (gi158/fail, gi158/fail#2). */
  const out = []; const errori = []; const tetti = []; const arrivi = []; let glb = true;
  for (const c of clip) { const R = await scene598(b, port, { flags, scene, esiti, nome: 'Piede607', forza: { tackle: c }, ...extra });
    glb = glb && R.glb; errori.push(...R.errori); tetti.push(...(R.tetti || []));
    for (const x of interventi598(R.righe)) if (!x.e && x.src === 'intercetto' && x.n >= 5) out.push({ forzata: c, g: x.g, clip: x.clip, min: x.min, hmin: x.hmin });
    arrivi.push(...arrivi663(R.p598).map(x => ({ forzata: c, ...x }))); }
  return { righe: out, errori, glb, tetti, arrivi };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const b = await launchBrowser();
  const R = await intercetti607(b, srv.address().port, { flags: process.env.CPM_FLAG || '', scene: (process.env.CPM_SCENE || '18,47,111,158').split(',').map(Number), clip: process.env.CPM_CLIP ? process.env.CPM_CLIP.split(',') : CLIP607 });
  for (const x of R.righe) console.log(`  ${x.forzata.padEnd(19)} ${x.g.padEnd(11)} suonata ${x.clip.padEnd(19)} piede-pallone ${x.min.toFixed(2)} u (in pianta ${x.hmin})`);
  console.log('errori', R.errori.length, R.errori[0] || '', '| glb', R.glb);
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
