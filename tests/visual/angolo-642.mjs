#!/usr/bin/env node
/* [giro 642 — PO-825 + PO-826] GUARDIANO «IL TIRO DEVIATO DICE CHE E' DEVIATO E, SE ESCE, DA' CALCIO D'ANGOLO». Rosso __CPM_NO_G642
   (src/12 chiama onDev642 nel fotogramma del tocco del giro 628; src/15 scrive la riga «🔀 …deviato…» dopo quella dell'esito e, chiusa la
   scena, chiede al motore chiedi.angolo (src/14) invece di dare il pallone all'avversario).
   Misura (sonda misura-642): partita vera avviata (minuto >= 3), scene di tiro forzate con esito fallito, corpi GLB accesi, teatro acceso;
   la scena si chiude con «Continua» come in partita. Per ogni scena: testimone del tocco (__CPM_DEV628), righe di cronaca (__CPM_CRO802),
   ripresa del motore (__CPM_A642: fermo dopo riprendi).
     VERDE: almeno 2 tiri deviati e usciti: tutti ripartono con «corner:home» e hanno in cronaca una riga «Deviazione … calcio d'angolo»
            DOPO la riga dell'esito; almeno 1 tiro deviato e non uscito (parata/palo/gol): riga «deviato» e nessun angolo per la deviazione.
            Nessun tiro NON deviato riparte con l'angolo della deviazione.
     ROSSO: almeno 2 tiri deviati e usciti, nessuno riparte con l'angolo e nessuna riga «🔀».
     Meno del minimo: NON GIUDICATO = rosso.
   [giro 672 — PO-866] attese in SECONDI DI SCENA come piede-598 (giro 663): sul banco il gioco gira a 4-7 fps, la scena rallenta sotto carico
   e le attese di parete tagliavano l'esito. Una scena che non raggiunge i suoi secondi di scena e' NON GIUDICATA. Soglie invariate (misura-642: 1,2 s prima della scelta, esito fra 0,9 e 3,5 s). CPM_NO_G672=1 = attese di parete.
   Uso: node angolo-642.mjs · CPM_SOLO=verde|rosso · CPM_SCENE=22,2,62,145 · CPM_RIP=5 (giri massimi sulla lista; si ferma prima appena ha i casi) */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene642 } from './misura-642.mjs';
const SOLO = process.env.CPM_SOLO || '';
const NO672 = !!process.env.CPM_NO_G672; /* [giro 672 PO-866] attese della scena in secondi di scena (misura-642) */
const SCENE = (process.env.CPM_SCENE || '22,145,22,145,62,2').split(',').map(Number), RIP = +(process.env.CPM_RIP || 6);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  const passo = (kind, basta) => scene642(b, port, { kind, flags: rosso ? '__CPM_NO_G642' : '', scene: SCENE, esiti: ['fail'], ripeti: RIP, nome: 'Ang642' + nome, tempoScena: !NO672, /* [giro 814 PO-1051] le scene dove il 628 arriva (gi22 e gi145; gi2 e gi62 finiscono spesso «lontano» per il 628) vengono per prime, e i giri massimi sono 6 (36 scene, tetto: il guardiano si ferma appena ha i casi). Dal giro 817 il tipo d'esito si forza davvero con __CPM_FORCE_KIND (passi wide/saved sotto) */
    /* la deviazione dipende da dove stanno i corpi: si gioca finche' ci sono 2 tiri deviati e usciti (+1 deviato non uscito nel verde), al massimo RIP giri */
    basta });
  /* [giro 817 PO-1061] LA PROVOCAZIONE E' PIENA: __CPM_FORCE_KIND ora forza anche il tiro (src/15, rosso __CPM_NO_G817). Primo passo kind «wide»: il tiro
     esce, quindi se un difensore lo tocca e' angolo; secondo passo (solo verde) kind «saved»: il tiro e' parato, quindi se lo tocca e' «deviato e non uscito».
     La deviazione resta del gioco (dipende da dove stanno i corpi): non si forza. */
  const conta = (out) => { let f = 0, a = 0; for (const o of out) { const d = (o.dev || []).find(x => !x.no && x.fd != null); if (!d) continue; if (!(o.a642 || []).length) continue; /* ripresa non scritta (la partita e' entrata in un altro highlight): non conta */ if (/^(wide|fuori|miss|out)$/.test(d.kind)) f++; else a++; } return { f, a }; };
  const R1 = await passo('wide', (out) => conta(out).f >= 2);
  const R2 = rosso ? { out: [], tetti: [], attese: [] } : await passo('saved', (out) => conta(out).a >= 1);
  const R = { ...R1, out: [...R1.out, ...R2.out], tetti: [...(R1.tetti || []), ...(R2.tetti || [])], attese: [...(R1.attese || []), ...(R2.attese || [])], errori: [...R1.errori, ...(R2.errori || [])] };
  const fu = [], al = [], nd = [], ns = [];
  console.log(`\n[${nome}] corpi accesi ${R.glb} · errori ${R.errori.length}`);
  for (const o of R.out) { const d = (o.dev || []).find(x => !x.no && x.fd != null); const a = (o.a642 || [])[0] || null;
    const iE = o.cro.findIndex(t => /^(😬|😔|❌|🧤|⚽|🥅|💥|🎯|✅|😱|🚀|⛔|🙈|😤|😩|🤦|🫣|😮)/u.test(t) && !/^🔀/.test(t)), iD = o.cro.findIndex(t => /^🔀/.test(t));
    const r = { gi: o.gi, kind: d ? d.kind : null, fermo: a ? a.fermo : null, ang: a ? a.ang : null, riga: iD >= 0 ? o.cro[iD] : null, dopo: iD >= 0 && (iE < 0 || iD > iE) };
    console.log(`[${nome}]   gi${o.gi} ${d ? 'deviato ' + d.kind : 'non deviato (' + ((o.dev || [])[0] ? (o.dev[0].no || 'senza tocco') : '—') + ')'} · ripresa ${r.fermo || '—'}${a ? '' : ' (non scritta: fasi ' + (o.fasi || []).join('>') + ')'} · ${r.riga ? (r.dopo ? '' : '[PRIMA dell\'esito] ') + r.riga : 'nessuna riga di deviazione'}`);
    if (d && !a) { ns.push(r); continue; } /* ripresa non scritta entro 20 s: la partita e' passata a un altro highlight prima del battito di ripresa, non si giudica */
    if (!d) nd.push(r); else if (/^(wide|fuori|miss|out)$/.test(d.kind)) fu.push(r); else al.push(r); }
  console.log(`[${nome}] fps ${R.fps ?? '—'} · esito in s di scena ${(R.attese || []).join(' ') || '—'}`);
  if ((R.tetti || []).length) motivi.push(`scene senza i loro secondi di scena: ${R.tetti.join(' ')} (non giudicato)`);
  console.log(`[${nome}] deviati e usciti ${fu.length} · deviati altri ${al.length} · non deviati ${nd.length} · deviati senza ripresa scritta (non giudicati) ${ns.length}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (fu.length < 2) motivi.push(`non giudicato: ${fu.length} tiri deviati e usciti (servono 2)`);
  else if (!rosso) { const noA = fu.filter(r => r.fermo !== 'corner:home'), noR = fu.filter(r => !r.riga || !/calcio d'angolo/.test(r.riga) || !r.dopo);
    if (noA.length) motivi.push(`${noA.length} tiri deviati e usciti non ripartono con l'angolo (${noA.map(r => 'gi' + r.gi + ':' + (r.fermo || '—')).join(' ')})`);
    if (noR.length) motivi.push(`${noR.length} tiri deviati e usciti senza la riga «Deviazione … calcio d'angolo» dopo l'esito`);
    if (al.length < 1) motivi.push('non giudicato: nessun tiro deviato e non uscito'); else { const x = al.filter(r => !r.riga || !/deviat/i.test(r.riga) || r.ang); if (x.length) motivi.push(`${x.length} tiri deviati non usciti senza riga «deviato» o con l'angolo`); }
    if (nd.some(r => r.ang)) motivi.push('un tiro non deviato riparte con l\'angolo della deviazione'); }
  else { if (fu.some(r => r.fermo === 'corner:home')) motivi.push('col rosso un tiro deviato riparte con l\'angolo: l\'interruttore non spegne'); if ([...fu, ...al].some(r => r.riga)) motivi.push('col rosso esce la riga «🔀»'); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione il tiro deviato e uscito va all\'avversario e la cronaca tace la deviazione' : 'il tiro deviato e uscito da\' calcio d\'angolo e la cronaca dice la deviazione'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ angolo-642 ROSSO' : '\n✅ angolo-642 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
