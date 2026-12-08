#!/usr/bin/env node
/* GUARDIANO giro 525 (PO-676) — LE PARATE NELLE PARTITE VERE, corpi GLB accesi.
   Il giro 410 ha corretto «il portiere si butta prima» e lo giudica su scene forzate (portiere-410). Qui lo stesso difetto si giudica
   sulle PARTITE VERE (sonda misura-410-vere.mjs: salvataggio S5, pilota automatico, __CPM_PRESENT + __CPM_CINE + __CPM_REALWAIT).
   Il difetto misurato in questo giro: il motore del possesso consegnava l'evento `parata` della scena prima del tiro e il portiere
   avversario montava il tuffo intero durante la costruzione (src/12, lettore del brain P1-b; correzione giro 525).
   Difetto su una parata col contatto: clip di parata montata nella scena PRIMA della reazione al tiro; tuffo gia' A TERRA al contatto
   (clip >= 1,25 s); pallone lontano dal BACINO VISIBILE (> 1,0 u su un tiro centrale, lato < 2; > 1,6 u su un laterale); corpo steso
   (bacino < 0,4) sotto un pallone a mezz'altezza (> 0,6).
   VERDE: 0 difetti su almeno 3 parate giudicate. ROSSO (__CPM_NO_G525: il brain torna a montare la parata nella scena): almeno 3 parate
   giudicate e il tuffo prima del tiro visto in almeno una. Meno di 3 parate = NON GIUDICATO = rosso.
   Il seme 13 porta la scena che lo riproduce (scena 4, tre corse su tre prima della correzione).
     CPM_CHROME=… node portiere-525.mjs   (CPM_SEMI per cambiare le partite) */
import { spawnSync } from 'node:child_process';
/* [giro 625 PO-800] VIVAIO di semi: dalla 7.999.250 i quattro semi danno sul treno 0 parate giudicate nel verde e sul banco 2 nel
   rosso (ne servono 3): non giudicato (treno grande del 5/12, giro 612). Come il giro 603: ogni braccio gioca il vivaio a gruppi di
   CPM_PAR semi finche' le parate giudicate bastano (rosso: e il tuffo prima del tiro e' visto); il rosso gioca PRIMA i semi che nel
   verde hanno dato parate. Soglie invariate. CPM_SEMI=... gioca solo quei semi (comportamento di prima). */
const VIVAIO = (process.env.CPM_SEMI || '13,2021,101,404,7,31,55,77,909,1234,3131,4242,5150,6060,7070,8080').split(',').map(Number);
const FERMA = !process.env.CPM_SEMI, GRUPPO = +(process.env.CPM_PAR || 4);
/* [giro 754 PO-924] NEI TEMPI SUL RUNNER. Due terzi della parete di ogni partita stavano in hl_result ad aspettare, in tempo DI SCENA, il
   post-arco e la finestra di lettura (a ~1/10 del reale con quattro pagine GLB accese): sul runner tutte le partite arrivavano al tetto di
   540 s prima del fischio. Ora la sonda tocca «Continua» (lo skip manuale) quando la scena ha finito cio' che il guardiano misura: 0,6 s di
   scena dopo l'inizio del post-arco, contatto col portiere gia' registrato, clip di parata finita (vedi misura-410-vere.mjs). Soglie e
   tetto invariati. __CPM_NO_G754=1 = la sonda aspetta come prima (braccio rosso: partite piu' lunghe, sul runner fermate dal tetto). */
const NO754 = !!(process.env.__CPM_NO_G754 || process.env.CPM_NO_G754);
function gruppo(flag, semi) {
  const r = spawnSync(process.execPath, ['misura-410-vere.mjs'], { cwd: new URL('.', import.meta.url).pathname, encoding: 'utf8', maxBuffer: 64 << 20,
    env: { ...process.env, CPM_SEMI: semi.join(','), CPM_PAR: String(GRUPPO), CPM_FLAG: flag, ...(NO754 ? { CPM_SALTA754: '0' } : {}) } });
  const riga = (r.stdout || '').split('\n').find(l => l.startsWith('JSON525 '));
  if (!riga) { console.log((r.stdout || '').slice(-2000), (r.stderr || '').slice(-2000)); return null; }
  return JSON.parse(riga.slice(8));
}
const SEMI_GIOCATI = {};
function braccio(flag, ordine, basta) {
  const parate = []; let g525 = 0, giocati = []; const partite = [];
  for (let i = 0; i < ordine.length; i += FERMA ? GRUPPO : ordine.length) {
    const semi = ordine.slice(i, FERMA ? i + GRUPPO : ordine.length); const J = gruppo(flag, semi); giocati.push(...semi);
    if (!J) return null; parate.push(...J.parate); g525 += J.g525 | 0; partite.push(...(J.partite690 || []));
    if (FERMA && basta(parate)) break;
  }
  SEMI_GIOCATI[flag || 'verde'] = giocati;
  console.log(`    (semi giocati ${giocati.join(',')} · parate del brain trattenute dal giro 525 nelle scene: ${g525})`);
  /* [giro 690 PO-801] come e' finita ogni partita: una partita fermata dal tetto di parete della sonda (CPM_TETTO, 540 s) ha giocato meno
     scene, e sul treno lento e' la ragione per cui un braccio arriva a meno di 3 parate. Si stampa per sapere, sul runner, se il vivaio
     basta o se le partite vengono tagliate. */
  const tagliate = partite.filter(x => x.ph !== 'ended' && x.ph !== 'ceremony');
  const hlr = partite.map(x => x.fasi && x.fasi.hl_result).filter(x => x != null).sort((a, b) => a - b); /* [giro 754] la parete spesa in hl_result */
  console.log(`    (giro 754: chiusura da utente della finestra d'esito ${NO754 ? 'SPENTA (__CPM_NO_G754)' : 'accesa'} · parete in hl_result mediana ${hlr.length ? Math.round(hlr[Math.floor(hlr.length / 2)]) : '—'} s · minuto mediano raggiunto ${partite.length ? partite.map(x => x.mi | 0).sort((a, b) => a - b)[Math.floor(partite.length / 2)] : '—'})`);
  console.log(`    (partite: ${partite.length} · durata mediana ${partite.length ? partite.map(x => x.sec).sort((a, b) => a - b)[Math.floor(partite.length / 2)] : '—'} s · fermate dal tetto di parete prima del fischio: ${tagliate.length}${tagliate.length ? ' (' + tagliate.map(x => x.sd + ':' + x.ph + '@' + x.sec + 's').join(' ') + ')' : ''})`);
  const difetti = parate.map(o => { const d = [];
    if (o.pre > 0) d.push(`il portiere si butta PRIMA del tiro (${o.pre} fotogrammi di clip di parata nella scena prima della reazione)`);
    if (o.terra) d.push(`tuffo gia' a terra al contatto (clip ${o.ct})`);
    if (o.vis != null && o.vis > (o.lato < 2 ? 1.0 : 1.6)) d.push(`pallone a ${o.vis} u dal bacino visibile (lato ${o.lato})`);
    if (o.vy != null && o.vy < 0.4 && o.by > 0.6) d.push(`corpo steso (bacino ${o.vy}) sotto un pallone a ${o.by}`);
    return { o, d }; });
  for (const { o, d } of difetti) console.log(`    ${d.length ? '✗' : '✓'} seme ${o.sd} scena ${o.hk} ${o.ht} · ${o.act} clip ${o.cur} ${o.ct} · lato ${o.lato} · pallone a ${o.vis} u dal bacino (quota ${o.vy}, pallone ${o.by})${d.length ? ' → ' + d.join('; ') : ''}`);
  return { n: parate.length, k: difetti.filter(x => x.d.length).length, pre: difetti.filter(x => x.o.pre > 0).length, semi: parate.map(o => o.sd) };
}
const rossoFlag = process.env.__CPM_NO_G525 || process.env.CPM_NO_G525 ? '__CPM_NO_G525' : '';
console.log(`portiere-525 · partite vere (vivaio ${VIVAIO.join(',')}) · braccio VERDE${rossoFlag ? ' (interruttore acceso: atteso rosso)' : ''}`);
const V = braccio(rossoFlag, VIVAIO, (P) => P.length >= 3);
console.log(`portiere-525 · braccio ROSSO (__CPM_NO_G525)`);
const conParate = V ? [...new Set(V.semi)] : [];
const R = braccio('__CPM_NO_G525', [...conParate, ...VIVAIO.filter(x => !conParate.includes(x))], (P) => P.length >= 3 && P.some(o => o.pre > 0));
const okV = V && V.n >= 3 && V.k === 0, okR = R && R.n >= 3 && R.pre >= 1;
console.log(`VERDE: ${V ? `${V.k} difetti su ${V.n} parate giudicate` : 'sonda senza esito'}${V && V.n < 3 ? ' — NON GIUDICATO (meno di 3 parate)' : ''}`);
console.log(`ROSSO: ${R ? `tuffo prima del tiro in ${R.pre} parate, difetto in ${R.k} su ${R.n} (atteso il tuffo prima del tiro in almeno 1, almeno 3 parate)` : 'sonda senza esito'}`);
if (okV && okR) { console.log('\n✅ portiere-525 VERDE (verde col verde, rosso col rosso): nelle partite vere la parata si chiude sul corpo visibile al contatto.'); process.exit(0); }
console.log('\n❌ portiere-525 ROSSO'); process.exit(1);
