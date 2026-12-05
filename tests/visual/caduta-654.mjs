#!/usr/bin/env node
/* [giro 654 — PO-837] GUARDIANO «LA CADUTA FERMA L'EROE». Decisione PO 5/12 19:43 («Si', la caduta lo ferma»): dopo il fallo subito l'eroe
   non scorre piu' in avanti mentre cade. Rosso __CPM_NO_G654 (src/12, prima del ciclo dei corpi: dall'inizio della caduta a fine rialzata
   la posizione dell'eroe e' fissata al punto di caduta + scivolata breve, velocita' x 0,12 s, tetto 0,6 u).
   Misura: scena 150 «Dribbling provocatorio — il fallo c'e'!» RIUSCITA (win_freekick), corpi GLB accesi, teatro acceso, una pagina nuova
   per ognuna delle quattro clip della scivolata (pilota misura-598, come fallo-631). Il GIOCO scrive (__CPM_G654, in entrambi i bracci)
   quanto si sposta in pianta la radice dell'eroe dal fotogramma in cui comincia a cadere fino a fine «a terra» (orologio 2,45 s), la sua
   velocita' in quel fotogramma e il punto dell'orologio raggiunto. Tempo di scena, non di parete.
     VERDE: su 4 clip su 4 caduta registrata con l'orologio oltre 1,0 s, e spostamento <= 0,8 u.
     ROSSO: spostamento >= 2,0 u su almeno 3 clip (giro 631: ~5 u).
     Meno di 4 cadute misurate (orologio oltre 1,0 s): NON GIUDICATO = rosso.
   Uso: node caduta-654.mjs · CPM_SOLO=verde|rosso · CPM_CLIP=slide-tackle,... */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598 } from './misura-598.mjs';
import { CLIP631 } from './misura-631.mjs';
const SOLO = process.env.CPM_SOLO || '';
const CLIP = process.env.CPM_CLIP ? process.env.CPM_CLIP.split(',') : CLIP631;
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
export async function cadute654(b, port, { flags = '', clip = CLIP } = {}) {
  const out = []; const errori = []; let glb = true;
  for (const c of clip) {
    const R = await scene598(b, port, { flags, scene: [150], esiti: ['success'], nome: 'Caduta654', forza: { tackle: c }, attesa: 20000 });
    glb = glb && R.glb; errori.push(...R.errori);
    const C = (R.g654 || []).filter(x => x.k != null); const u = C.length ? C[C.length - 1] : null;
    out.push({ clip: c, n: C.length, d: u ? u.d : null, dp: u ? u.dp : null, v: u ? u.v : null, c: u ? u.c : null });
  }
  return { righe: out, errori, glb };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
    const R = await cadute654(b, port, { flags: rosso ? '__CPM_NO_G654' : '' });
    for (const x of R.righe) console.log(`[${nome}] ${x.clip.padEnd(19)} cadute ${x.n} · velocita' all'inizio ${f(x.v)} u/s · spostamento radice ${f(x.d)} u · bacino ${f(x.dp)} u · orologio fino a ${f(x.c)} s`);
    const mis = R.righe.filter(x => x.n >= 1 && x.c != null && x.c >= 1.0);
    if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
    if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
    if (mis.length < CLIP.length) motivi.push(`non giudicato: ${mis.length} cadute misurate oltre 1,0 s (servono ${CLIP.length})`);
    else if (!rosso) { const sc = mis.filter(x => x.d > 0.8); if (sc.length) motivi.push(`l'eroe scorre mentre cade: ${sc.map(x => x.clip + ' ' + f(x.d)).join(', ')}`); }
    else { const sc = mis.filter(x => x.d >= 2.0); if (sc.length < 3) motivi.push(`il rosso non riproduce: scorrimento >= 2 u solo su ${sc.length}/4`); }
    righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? "senza la riparazione l'eroe scorre in avanti mentre cade" : "la caduta ferma l'eroe"}`);
    if (motivi.length) esito = 1; }
  console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ caduta-654 ROSSO' : '\n✅ caduta-654 VERDE (verde + rosso)');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
}
