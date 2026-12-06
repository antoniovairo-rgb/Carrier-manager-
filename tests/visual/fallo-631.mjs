#!/usr/bin/env node
/* [giro 631 — PO-793] GUARDIANO «LA SCIVOLATA DEL FALLO VA SULLE GAMBE DELL'EROE, E L'EROE CADE AL TOCCO». Decisione PO 5/12 (questionario,
   scelta A): sul fallo di gi150 la scivolata si misura sulle GAMBE dell'eroe, non sul pallone. Rosso __CPM_NO_G631 (src/12: punto di contatto
   del blocco 598 = caviglia dell'eroe sul fallo, passo 15 u/s, scivolata viva fino al tocco; orologio della caduta 7.999.8 fermo finche' la
   scivolata del fallo e' in viaggio).
   Misura (sonda misura-631): scena 150 RIUSCITA (win_freekick), corpi GLB accesi, teatro acceso, una pagina nuova per ognuna delle quattro
   clip della scivolata (imposta con __CPM_VAR23_FORZA). Per la scivolata del fallo: distanza fra le ossa del piede del difensore e le gambe
   dell'eroe (segmenti anca-ginocchio-caviglia-punta) nel fotogramma in cui l'eroe COMINCIA A CADERE, e la minima su tutta la scivolata.
     La distanza «alla caduta» la scrive il GIOCO nel fotogramma in cui l'orologio della caduta parte (__CPM_G631, voce caduta): la MINIMA
     degli ultimi 0,15 s di scena (il tocco sta nel fotogramma prima della caduta; a pochi fotogrammi al secondo fra i due il piede scorre
     fino a ~1 u). Misurata dalla sonda, fra due campioni l'eroe fa 0,2-1,4 u sotto carico (primo giro della catena: 1,44 u su una clip col
     tocco registrato): per questo non si giudica sulla sonda.
     VERDE: su tutte e 4 le clip tocco registrato e, alla caduta, piede-gambe <= 0,5 u; minima della scivolata <= 0,3 u su almeno 3 clip
       (l'osso del piede sta dentro la scarpa e quello della gamba al centro dello stinco: sotto ~0,3 u e' contatto).
     ROSSO: alla caduta piede-gambe >= 2,0 u, o nessuna scivolata del fallo ancora partita, su almeno 3 clip (prima del giro: 4,5-6,0 u, l'eroe cadeva all'esito col difensore lontano).
     Meno di 4 scivolate del fallo misurate: NON GIUDICATO = rosso.
   [giro 672 — PO-866] attese in SECONDI DI SCENA come piede-598 (giro 663): sul banco il gioco gira a 4-7 fps, la scena rallenta sotto carico
   e le attese di parete tagliavano l'esito. Una scena che non raggiunge i suoi secondi di scena e' NON GIUDICATA. Soglie invariate. CPM_NO_G672=1 = attese di parete.
   Uso: node fallo-631.mjs · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { falli631, CLIP631 } from './misura-631.mjs';
const SOLO = process.env.CPM_SOLO || '';
const NO672 = !!process.env.CPM_NO_G672; /* [giro 672 PO-866] attese in secondi di scena (misura-598, giro 663) */
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  const R = await falli631(b, port, { flags: rosso ? '__CPM_NO_G631' : '', clip: CLIP631, tempoScena: !NO672 });
  for (const x of R.righe) console.log(`[${nome}] ${x.forzata.padEnd(19)} suonata ${String(x.clip).padEnd(19)} alla caduta piede-gambe ${x.cadutaRec && x.cadutaGioco == null ? 'nessuna scivolata ancora' : f(x.cadutaGioco) + ' u'} (gioco; sonda ${f(x.pgCaduta)}) · minima ${f(x.gmin)} u · tocco ${x.tocchi.length ? 'si' : 'no'}`);
  const mis = R.righe.filter(x => x.n >= 5 && x.cadutaRec);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if ((R.tetti || []).length) motivi.push(`scene senza i loro secondi di scena: ${R.tetti.join(' ')} (non giudicato)`);
  console.log(`[${nome}] fps ${(R.fps || []).join(' ') || '—'}`);
  if (mis.length < CLIP631.length) motivi.push(`non giudicato: ${mis.length} scivolate del fallo misurate (servono ${CLIP631.length})`);
  else if (!rosso) { const lont = mis.filter(x => x.cadutaGioco == null || x.cadutaGioco > 0.5), sen = mis.filter(x => !x.tocchi.length), vic = mis.filter(x => x.gmin != null && x.gmin <= 0.3);
    if (lont.length) motivi.push(`alla caduta il piede e' lontano dalle gambe: ${lont.map(x => x.forzata + ' ' + f(x.cadutaGioco)).join(', ')}`);
    if (sen.length) motivi.push(`nessun tocco: ${sen.map(x => x.forzata).join(', ')}`);
    if (vic.length < 3) motivi.push(`minima <= 0,3 u solo su ${vic.length}/4`); }
  else { const lont = mis.filter(x => x.cadutaGioco == null || x.cadutaGioco >= 2.0); if (lont.length < 3) motivi.push(`il rosso non riproduce: piede lontano alla caduta solo su ${lont.length}/4`); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? "senza la riparazione l'eroe cade col difensore lontano dalle sue gambe" : "il piede della scivolata arriva sulle gambe dell'eroe e l'eroe cade al tocco"}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ fallo-631 ROSSO' : '\n✅ fallo-631 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
