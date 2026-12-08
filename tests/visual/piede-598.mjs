#!/usr/bin/env node
/* [giro 598 — PO-769] GUARDIANO «IL PIEDE DELLA SCIVOLATA ARRIVA AL PALLONE». Rosso __CPM_NO_G598 (src/12, blocco «giro 598» nella
   scivolata opp_tackle: bersaglio del piede, partenza in tempo sul volo lungo, vita fino all'arrivo del pallone; scelta del difensore sul
   passaggio perso dal pallone e non dall'eroe).
   Misura (sonda misura-598): scene forzate, corpi GLB accesi, teatro acceso, esito ok e fallito; per ogni scivolata di un avversario la
   distanza minima fra le ossa del piede e il centro del pallone (3D). Si GIUDICANO le scivolate che passano dalla scivolata opp_tackle:
   intercetto, passaggio perso, conduzione persa, muro, fallo (almeno 5 fotogrammi a peso >= 0,5).
     VERDE: almeno 8 scivolate giudicate, mediana <= 0,6 u, almeno il 75% entro 1,0 u; intercetto (almeno 4) mediana <= 0,8 u e in pianta <= 0,5 u (il pallone dell'intercetto
     arriva spesso ancora un po' alto: il centro sta a 0,3-0,5 u da terra, quindi in 3D il minimo possibile e' gia' 0,2-0,4 u).
     ROSSO: intercetto (almeno 4) mediana >= 1,5 u (prima del giro: 2,5-3,4 u, il piede fino a 3,3 u davanti alla radice).
     Meno scivolate del minimo: NON GIUDICATO = rosso.
   Dichiarati e NON giudicati (non passano da quel punto, voce nuova nel rapporto 598): la reazione al tiro (giro 519, il difensore
   scivola dove sta mentre il pallone parte) e l'allungo dell'eroe (allungo582).
   [giro 607 — PO-779] BRACCI verde607 / rosso607 (rosso __CPM_NO_G607: passo del taglio tappato a 9 u/s): gi158 con la clip
   mx-soccer-tackle-3 IMPOSTA (__CPM_VAR23_FORZA, pagina nuova; la clip la sceglie un contatore per corpo e una corsa sola ne misura una a
   caso), esito ok e fallito, piede-pallone dell'intercetto. VERDE: entrambi <= 0,5 u (misurato 0,01-0,18). ROSSO: il peggiore >= 0,7 u (misurato 0,91-1,93).
   [giro 626 — PO-789] L'INTERCETTO SI CHIUDE SUL PIEDE (rosso __CPM_NO_G626, src/12 accanto al giro 123): testimone __CPM_FIN626 = a fine
   arco del taglio, quanto manca dal pallone al bersaglio dove aspetta il piede. Nel braccio verde: almeno 3 scarti, il massimo <= 0,3 u
   (misurato 0,00-0,02). Braccio rosso626 (sequenza 18,47,111,158,47,47,47 col solo esito fallito): mediana degli scarti >= 0,4 u
   (misurato 0,38-1,09, mediana 0,96; intercetto 3D fino a 1,42-1,58 u su gi47 e gi18 col pallone a pallonetto).
   [giro 640 — PO-807] DOPO L'INTERCETTO IL PALLONE RESTA AL DIFENSORE (rosso __CPM_NO_G640, src/12 ramo del passaggio perso): testimone
   __CPM_INT640 (per ogni passaggio perso: intercettore, seconda scivolata, spinta data al pallone) + le ossa (interventi «passfail»).
   Sequenza 18,47,111,158,47,47,47 col solo esito fallito. VERDE640: almeno 5 intercetti, nessuna seconda scivolata (ne' nel testimone ne'
   nelle ossa), spinta al pallone 0 u/s su tutti. ROSSO640: seconda scivolata su almeno 5 e spinta di lato mediana >= 8 u/s (misurato prima:
   7 su 7, 8-14 u/s, piede-pallone della seconda scivolata fino a 1,41-3,91 u).
   [giro 663 — PO-827/850] IL GUARDIANO MISURA IN TEMPO DI SCENA. MISURATO (misura-663): sul banco il gioco gira a 4-7 fps, quindi ogni
   fotogramma vale 0,05 s di scena (tetto del dt) e la scena rallenta quando la macchina e' carica; la sonda aspettava in parete (2,4 s
   prima della scelta, 9 s d'esito = 3,2 s di scena da sola, 2,1 s col carico della catena) e sotto carico tagliava l'intervento prima che
   il piede arrivasse: rosso607 0,44/0,23 u da solo e 2,47/4,12 u con quattro processi a vuoto accanto, cioe' i rossi «a caso» della catena.
   Ora tutte le attese sono in secondi di scena (`tempoScena`, misura-598: 1,2 s prima della scelta, 3,5 s d'esito); una scena che non li
   raggiunge entro la rete di parete e' NON GIUDICATA. Il braccio rosso607 giudica l'ARRIVO (piede-bersaglio nell'ultimo fotogramma
   dell'arco del taglio, testimone __CPM_P598, `arrivi663` in misura-607) e non piu' il minimo su tutto l'intervento, che dal giro 640 il
   pallone rimasto al difensore riporta comunque vicino al piede (rosso607 0,71/0,25 contro verde 0,11/0,06; all'arrivo 2,44/1,13 contro
   0,23/0,32). Soglia invariata: il peggiore >= 0,7 u.
   Braccio rosso626: senza la riparazione l'arco finisce col pallone scritto all'u del fotogramma prima, quindi lo scarto e' la parte di
   passo che manca a u=1 — un numero fra 0 e un passo intero (~1,2 u) che dipende da dove cade l'ultimo fotogramma, cioe' a caso. MISURATO
   su 4 corse di main (21 archi): 9 scarti su 21 sotto 0,4 u, mediane per corsa 0,26 · 0,42 · 0,17 · 0,79 contro la soglia 0,4 (il «0,39»
   delle catene); massimi 0,63 · 1,25 · 1,16 · 1,10. Col verde lo scarto e' <= 0,3 per costruzione (sopra, l'arco dura un fotogramma in
   piu'). Ora: la sequenza due volte (~10 archi) e si giudica il MASSIMO >= 0,4 u (soglia invariata): un arco sopra 0,3 e' gia' il
   difetto. Con 9/21 sotto soglia, 10 archi tutti sotto capitano ~2 volte su 10.000 (con 5 archi e la mediana: circa una su due).
   CPM_NO_G663=1 = attese di parete, misura del giro 607, sequenza singola e mediana (il comportamento di prima).
   [giro 736 — PO-883] IL GIUDIZIO 626 HA IL SUO CAMPIONE. MISURATO (misura-736, 5 corse del braccio verde sulle sue 7 scene ok+fallito): gli
   archi del taglio contati erano 3 · 4 · 2 · 1 · 0 — su quelle scene solo gi18, gi47, gi111, gi158 e gi53 fanno un taglio, e se l'arco
   arriva alla fine dipende (a) dal bersaglio dell'arco del passaggio fallito, sorteggiato (Math.random pre-esistente: gi111 43,4 o 49,2, e
   col bersaglio corto il difensore non e' «sul taglio») e (b) dal piede che tocca il pallone PRIMA della fine dell'arco (gi158: tocco a
   1,46 s su 1,6, l'arco si chiude senza passare dalla fine). Quindi «2 archi su 3» era il campione, non il gioco. E lo «0,30 su soglia 0,3»
   non e' margine: la riparazione 626 aggiunge il fotogramma solo sopra 0,3 u, quindi un arco senza tocco finisce <= 0,3 per costruzione;
   sopra 0,3 ci vanno solo gli archi GIA' TOCCATI, su cui la riparazione per scelta non agisce (sequenza del rosso626 sul codice verde, 2
   corse: tocco=1 a 0,43 e 0,46 u — un falso rosso del braccio verde in attesa di capitare). Ora il giudizio 626 sta in un braccio suo,
   verde626, sullo STESSO campione del rosso626 (18,47,111,158,47,47,47 due volte, solo fallito: 8-10 archi a corsa). Un arco e' «chiuso sul
   piede» se il piede ha toccato il pallone (tocco del giro 598: piede a meno di 0,3 u dal pallone basso, la misura diretta) oppure se finisce
   a <= 0,3 u dal bersaglio dove aspetta il piede (soglia invariata). VERDE626: almeno 3 archi e tutti chiusi sul piede (la prima stesura,
   che scartava i toccati, e' rimasta con 2 archi su 8: i tocchi vanno da 2 a 6 su 10 secondo la corsa). ROSSO626: il massimo si giudica sugli
   archi SENZA tocco (almeno 3), cosi' non passa per un arco toccato. CPM_NO_G736=1 = il giudizio 626 dentro il
   braccio verde, su tutti gli archi (il comportamento di prima).
   [giro 781 — PO-988] verde607/rosso607 RIFANNO LA PAGINA se manca un intercetto (fino a 3 tentativi): non e' mai stato misurato un intercetto che
   manchi davvero (19 corse a carico normale e con 8 processi a vuoto: sempre 2/2, 19-32 fotogrammi, fps 3,5-5,5), quindi il «1 su 2» del giro 736 era
   una pagina sfortunata (il bersaglio del passaggio fallito e' sorteggiato) e non un difetto del piede. CPM_NO_G781=1 = un solo tentativo.
   Uso: node piede-598.mjs · CPM_SOLO=verde|rosso|verde607|rosso607|verde626|rosso626|verde640|rosso640 · CPM_SCENE=18,47,... */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
import { intercetti607 } from './misura-607.mjs';
import { sequenza640 } from './misura-640.mjs';
const SOLO = process.env.CPM_SOLO || '';
const NO736 = !!process.env.CPM_NO_G736; /* [giro 736] */
const NO781 = !!process.env.CPM_NO_G781; /* [giro 781] un solo tentativo (il comportamento di prima) */ const NO663 = !!process.env.CPM_NO_G663; const TS = NO663 ? {} : { tempoScena: true }; /* [giro 663] */
const tetti = R => (R.tetti || []).length ? `scene senza i loro secondi di scena: ${R.tetti.join(' ')} (non giudicato)` : null;
const SCENE = (process.env.CPM_SCENE || '18,47,111,158,30,150,53').split(',').map(Number);
const COPERTE = /^(intercetto|passfail|persa|muro|fallo)$/;
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  const R = await scene598(b, port, { flags: rosso ? '__CPM_NO_G598' : '', scene: SCENE, nome: 'Piede598' + nome, ...TS });
  const I = interventi598(R.righe);
  const giud = I.filter(x => !x.e && COPERTE.test(x.src) && x.n >= 5), inter = giud.filter(x => x.src === 'intercetto');
  const tiro = I.filter(x => !x.e && x.src === '519' && x.n >= 5), allungo = I.filter(x => x.e && x.clip.indexOf('allungo582') === 0);
  const L = giud.map(x => x.min), Li = inter.map(x => x.min), Lh = inter.map(x => x.hmin).filter(x => x != null), entro1 = L.filter(x => x <= 1.0).length;
  console.log(`\n[${nome}] scene: ${R.giri.join(' ')} · corpi accesi ${R.glb} · errori ${R.errori.length}`);
  for (const x of giud) console.log(`[${nome}]   ${x.g.padEnd(11)} ${x.src.padEnd(10)} ${x.clip.padEnd(19)} piede-pallone ${f(x.min)} u (in pianta ${f(x.hmin)}, pallone a y ${f(x.pyMin)})`);
  console.log(`[${nome}] giudicate ${giud.length}: mediana ${f(med(L))} u · entro 1,0 u ${entro1}/${giud.length} · intercetto ${inter.length}: mediana ${f(med(Li))} u, in pianta ${f(med(Lh))} u`);
  console.log(`[${nome}] dichiarato, non giudicato — reazione al tiro (519): ${tiro.map(x => f(x.min)).join(' ') || '—'} · allungo dell'eroe: ${allungo.map(x => f(x.min)).join(' ') || '—'}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (R.err) motivi.push('testimone: ' + R.err); if (tetti(R)) motivi.push(tetti(R));
  const sc626 = (R.fin626 || []).map(x => x.scarto); console.log(`[${nome}] scarto pallone-bersaglio a fine arco del taglio (giro 626): ${sc626.map(x => f(x)).join(' ') || '—'}`);
  if (!rosso && NO736) { if (sc626.length < 3) motivi.push(`giro 626 non giudicato: ${sc626.length} archi del taglio (servono 3)`); else if (Math.max(...sc626) > 0.3) motivi.push(`giro 626: arco del taglio chiuso a ${f(Math.max(...sc626))} u dal piede > 0,3`); }
  if (giud.length < 8 || inter.length < 4) motivi.push(`non giudicato: ${giud.length} scivolate (servono 8), ${inter.length} sull'intercetto (servono 4)`);
  else if (!rosso) { if (med(L) > 0.6) motivi.push(`mediana ${f(med(L))} u > 0,6`); if (entro1 < 0.75 * giud.length) motivi.push(`entro 1,0 u solo ${entro1}/${giud.length}`); if (med(Li) > 0.8) motivi.push(`intercetto mediana ${f(med(Li))} u > 0,8`); if (med(Lh) > 0.5) motivi.push(`intercetto in pianta mediana ${f(med(Lh))} u > 0,5`); }
  else if (med(Li) < 1.5) motivi.push(`il rosso non riproduce: intercetto mediana ${f(med(Li))} u (attesa >= 1,5)`);
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione il piede della scivolata resta lontano dal pallone' : 'il piede della scivolata arriva al pallone'}`);
  if (motivi.length) esito = 1; }
for (const nome of [...(NO736 ? [] : ['verde626']), 'rosso626']) { if (SOLO && SOLO !== nome) continue; const motivi = []; const r626 = nome === 'rosso626';
  const SEQ626 = [18, 47, 111, 158, 47, 47, 47]; const R = await scene598(b, port, { flags: r626 ? '__CPM_NO_G626' : '', scene: NO663 ? SEQ626 : [...SEQ626, ...SEQ626], esiti: ['fail'], nome: 'Piede626', ...TS }); /* [giro 663] la sequenza due volte: ~10 archi invece di 5 */
  const tutti = R.fin626 || [], sc = (NO736 ? tutti : tutti.filter(x => !x.tocco)).map(x => x.scarto), toccati = tutti.filter(x => x.tocco).map(x => x.scarto); /* [giro 736] gli archi gia' toccati dal piede non passano dalla riparazione: stampati, non giudicati */
  const I = interventi598(R.righe).filter(x => !x.e && x.src === 'intercetto' && x.n >= 5);
  console.log(`\n[${nome}] scarto a fine arco del taglio${NO736 ? '' : ' (archi senza tocco)'}: ${sc.map(x => f(x)).join(' ') || '—'}${NO736 ? '' : ` · toccati dal piede prima della fine (${r626 ? 'non giudicati' : 'chiusi sul piede'}): ${toccati.map(x => f(x)).join(' ') || '—'}`} · intercetto piede-pallone: ${I.map(x => x.g + ' ' + f(x.min)).join(' · ') || '—'} · errori ${R.errori.length}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato'); if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]); if (tetti(R)) motivi.push(tetti(R));
  if (!r626) { if (tutti.length < 3) motivi.push(`non giudicato: ${tutti.length} archi del taglio (servono 3)`); else if (sc.length && Math.max(...sc) > 0.3) motivi.push(`giro 626: arco del taglio senza tocco chiuso a ${f(Math.max(...sc))} u dal piede > 0,3`); } /* [giro 736] braccio verde626: un arco toccato dal piede e' chiuso sul piede */
  else if (sc.length < 3) motivi.push(`non giudicato: ${sc.length} archi del taglio${NO736 ? '' : ' senza tocco'} (servono 3)`);
  else if (NO663 && med(sc) < 0.4) motivi.push(`il rosso non riproduce: mediana ${f(med(sc))} u (attesa >= 0,4)`);
  else if (!NO663 && Math.max(...sc) < 0.4) motivi.push(`il rosso non riproduce: nessun arco chiuso a >= 0,4 u dal piede (massimo ${f(Math.max(...sc))} u)`); /* [giro 663] vedi la testata: lo scarto di un arco e' un pezzo di passo a caso, la mediana no, il massimo si' */
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : !r626 ? `✓ braccio ${nome}: l'arco dell'intercetto si chiude sul piede (${tutti.length} archi: ${toccati.length} toccati dal piede, ${sc.length} senza tocco col massimo ${sc.length ? f(Math.max(...sc)) : '—'} u)` : `✓ braccio ${nome}: senza la riparazione l'arco dell'intercetto si chiude prima del piede (massimo ${f(Math.max(...sc))} u, mediana ${f(med(sc))} u)`);
  if (motivi.length) esito = 1; }
for (const nome of ['verde607', 'rosso607']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso607'; const motivi = [];
  /* [giro 781 PO-988] un intercetto che manca si PROVOCA: la pagina nuova rifa' le due scene (fino a 3 tentativi in tutto) finche' gli intercetti
     giudicabili (n >= 5 fotogrammi a peso >= 0,5) sono 2; soglie invariate, e se dopo 3 pagine ne mancano ancora resta NON GIUDICATO col conto. */
  let R = null; const tent607 = []; for (let t = 0; t < (NO781 ? 1 : 3); t++) { R = await intercetti607(b, port, { flags: rosso ? '__CPM_NO_G607' : '', scene: [158], clip: ['mx-soccer-tackle-3'], ...TS });
    const nI = R.righe.filter(x => x.clip === 'mx-soccer-tackle-3').length, nA = (R.arrivi || []).length; tent607.push(`${nI} intercetti/${nA} archi`); if (nI >= 2 && (!rosso || nA >= 2 || NO663)) break; }
  if (tent607.length > 1) console.log(`[${nome}] tentativi (giro 781): ${tent607.join(' · ')}`);
  const A = (R.arrivi || []).map(x => x.fd), pegA = A.length ? Math.max(...A) : null; /* [giro 663] piede-bersaglio all'arrivo del pallone */
  const L = R.righe.filter(x => x.clip === 'mx-soccer-tackle-3'); const peg = L.length ? Math.max(...L.map(x => x.min)) : null;
  console.log(`\n[${nome}] gi158 con mx-soccer-tackle-3 imposta: ${L.map(x => x.g + ' ' + f(x.min) + ' u').join(' · ') || '—'} · all'arrivo del pallone ${A.map(x => f(x) + ' u').join(' · ') || '—'} · errori ${R.errori.length}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato'); if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (tetti(R)) motivi.push(tetti(R));
  if (L.length < 2) motivi.push(`non giudicato: ${L.length} intercetti con tackle-3 (servono 2)`);
  else if (!rosso && peg > 0.5) motivi.push(`intercetto gi158 a ${f(peg)} u > 0,5`);
  else if (rosso && NO663 && peg < 0.7) motivi.push(`il rosso non riproduce: peggiore ${f(peg)} u (atteso >= 0,7)`);
  else if (rosso && !NO663 && A.length < 2) motivi.push(`non giudicato: ${A.length} archi del taglio col testimone (servono 2)`);
  else if (rosso && !NO663 && pegA < 0.7) motivi.push(`il rosso non riproduce: all'arrivo del pallone il peggiore ${f(pegA)} u (atteso >= 0,7)`);
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'col passo tappato a 9 u/s il piede arriva in ritardo sul pallone di gi158' : "l'intercetto di gi158 arriva al pallone anche con mx-soccer-tackle-3"}`);
  if (motivi.length) esito = 1; }
for (const nome of ['verde640', 'rosso640']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso640'; const motivi = [];
  const { R, pf, int } = await sequenza640(b, port, { flags: rosso ? '__CPM_NO_G640' : '', ...TS });
  const sec = int.filter(x => x.sec).length, vz = int.map(x => Math.abs(+x.vz || 0)), vy = int.map(x => Math.abs(+x.vy || 0));
  console.log(`\n[${nome}] intercetti ${int.length} · seconde scivolate ${sec} (ossa: ${pf.map(x => x.g + ' ' + f(x.min)).join(' · ') || 'nessuna'}) · spinta di lato ${vz.map(x => f(x, 1)).join(' ')} u/s · in alto ${vy.map(x => f(x, 1)).join(' ')} · di lato max ${int.map(x => f(x.dz || 0)).join(' ')} u · errori ${R.errori.length}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato'); if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (tetti(R)) motivi.push(tetti(R));
  if (int.length < 5) motivi.push(`non giudicato: ${int.length} intercetti (servono 5)`);
  else if (!rosso) { if (sec || pf.length) motivi.push(`seconda scivolata dopo l'intercetto: ${sec} nel testimone, ${pf.length} nelle ossa`); if (Math.max(...vz, ...vy) > 0) motivi.push(`il pallone riceve ancora una spinta (${f(Math.max(...vz, ...vy), 1)} u/s)`); }
  else { if (sec < 5) motivi.push(`il rosso non riproduce: seconde scivolate ${sec} (attese >= 5)`); if (med(vz) < 8) motivi.push(`il rosso non riproduce: spinta di lato mediana ${f(med(vz), 1)} u/s (attesa >= 8)`); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione dopo l\'intercetto parte la seconda scivolata e il pallone devia a caso' : 'dopo l\'intercetto il pallone resta al difensore, nessuna seconda scivolata'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ piede-598 ROSSO' : '\n✅ piede-598 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
