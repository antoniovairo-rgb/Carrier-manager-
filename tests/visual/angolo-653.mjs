#!/usr/bin/env node
/* [giro 653 — PO-835] GUARDIANO «L'ANGOLO DEL TIRO DEVIATO SI DA' ANCHE SE DOPO "CONTINUA" E' PRONTA UN'ALTRA SCENA». Rosso __CPM_NO_G653
   (src/15: con l'angolo della deviazione del giro 642 in sospeso, la scena pronta al primo battito aspetta un battito, in cui il motore
   riprende con chiedi.angolo; l'occasione del battito prima si lascia cadere).
   Misura (sonda misura-642 col gancio __CPM_APRI653 armato sul tocco di «Continua»: al primo battito la scena successiva trova un fatto,
   come quando l'occasione del battito prima e' rimasta valida; in partita vera e' successo 1 volta su 11 scene, sonda misura-653):
   scene di tiro forzate con esito fallito, corpi accesi, deviazione provocata (__CPM_DEV642_LARGO, giro 642).
     VERDE: almeno 2 tiri deviati e usciti con la scena pronta: tutti rinviati (testimone __CPM_A653 rinv) e ripartiti con «corner:home»
            (testimone __CPM_A642); la riga «Deviazione … calcio d'angolo» in cronaca.
     ROSSO: almeno 2 tiri deviati e usciti con la scena pronta: nessuno rinviato, nessuna ripresa con l'angolo (la scena nuova parte prima).
     Meno del minimo: NON GIUDICATO = rosso.
   Uso: node angolo-653.mjs · CPM_SOLO=verde|rosso · CPM_SCENE=2 · CPM_RIP=30 (si ferma appena ha 2 casi) */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene642 } from './misura-642.mjs';
const SOLO = process.env.CPM_SOLO || '';
const SCENE = (process.env.CPM_SCENE || '2').split(',').map(Number), RIP = +(process.env.CPM_RIP || 30);
/* la scena forzata mette hlIdx all'indice della scena: solo una scena di indice basso (gi2) lascia il posto libero alla scena successiva
   (hlIdx < posti in calendario), come in partita. Misurato: con gi72/gi145 hlIdx 73-146 contro 3-5 posti, la scena pronta non c'e' mai. */
const devUscito = (o) => { const d = (o.dev || []).find(x => !x.no && x.fd != null); return d && /^(wide|fuori|miss|out)$/.test(d.kind) ? d : null; };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  const R = await scene642(b, port, { flags: rosso && !process.env.CPM_PROVA767 ? '__CPM_NO_G653' : '', scene: SCENE, esiti: ['fail'], ripeti: RIP, nome: 'Ang653' + nome, continua: '__CPM_APRI653',
    basta: (out) => out.filter(o => devUscito(o) && (o.a653 || []).length).length >= 2 });
  const casi = [];
  console.log(`\n[${nome}] corpi accesi ${R.glb} · errori ${R.errori.length}`);
  for (const o of R.out) { const d = devUscito(o); const a = (o.a642 || [])[0] || null, p = (o.a653 || [])[0] || null;
    const riga = o.cro.find(t => /^🔀/.test(t)) || null;
    console.log(`[${nome}]   gi${o.gi} ${d ? 'deviato e uscito' : 'non deviato e uscito'} · scena pronta ${p ? (p.rinv ? 'rinviata' : 'NON rinviata') : 'no'} · ripresa ${a ? (a.fermo || '—') : 'non scritta'} · fasi ${(o.fasi || []).join('>')} · ${riga || 'nessuna riga 🔀'}`);
    if (d && p) casi.push({ gi: o.gi, rinv: !!p.rinv, fermo: a ? a.fermo : null, riga }); }
  console.log(`[${nome}] tiri deviati e usciti con la scena pronta: ${casi.length}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (casi.length < 2) motivi.push(`non giudicato: ${casi.length} tiri deviati e usciti con la scena pronta (servono 2)`);
  else if (!rosso) { const no = casi.filter(c => !c.rinv || c.fermo !== 'corner:home'); if (no.length) motivi.push(`${no.length} senza l'angolo (${no.map(c => 'gi' + c.gi + ':' + (c.rinv ? 'rinviata' : 'non rinviata') + '/' + (c.fermo || '—')).join(' ')})`);
    const nr = casi.filter(c => !c.riga || !/calcio d'angolo/.test(c.riga)); if (nr.length) motivi.push(`${nr.length} senza la riga «Deviazione … calcio d'angolo»`); }
  /* [giro 767] il rosso giudica SOLO il testimone dell'interruttore (rinv: la scena ha aspettato). Prima giudicava anche «ripresa corner:home»,
     ma senza la riparazione l'angolo puo' arrivare comunque per un'altra strada (la scena pronta che non si apre, il motore che riprende
     da se'): da 7.999.266 era rosso anche su main senza difetto. L'angolo del braccio verde resta giudicato per intero. */
  else { if (casi.some(c => c.rinv)) motivi.push('col rosso la scena aspetta ancora (rinv): l\'interruttore __CPM_NO_G653 non spegne la riparazione');
    const ang = casi.filter(c => c.fermo === 'corner:home').length; if (ang) console.log(`[${nome}] nota: ${ang} su ${casi.length} con l'angolo arrivato per un'altra strada (non giudicato)`); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione la scena nuova parte prima della ripresa e l\'angolo non viene dato' : 'con la scena pronta il tiro deviato e uscito da\' comunque calcio d\'angolo'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ angolo-653 ROSSO' : '\n✅ angolo-653 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
