#!/usr/bin/env node
/* [giro 482, PO-709 — rosso __CPM_NO_G482] GUARDIANO «DOPO LA FINTA L'EROE TIENE I PIEDI SUL PRATO».
   PO (nota dal gioco 7.999.220, S.2 W.1 72', SIT [shot] «⚡ Dribbling riuscito, LAMB resta indietro!», azione «🌀 Punta il portiere e
   piazzala» → gol): «l'eroe era con le braccia alzate ed ha volato per tutta l'azione».
   Causa misurata (misura-482, catena vera, corpi GLB accesi): la finta riuscita arma la reazione dell'eroe (pugno «fist»: corpo alzato
   fino a 0,30 u, braccio destro su, 1,6 s di scena); all'uscita da hl_result (src/12, r. ~7566) la reazione veniva spenta SENZA azzerare
   quota, testa e braccia che scrive in assoluto: toccando CONTINUA a pugno in corso l'eroe restava alla quota di quel fotogramma per
   tutta la scena del tiro (radice 0,26-0,30 u, suola 0,18-0,47 u). Una sola sorgente: il testimone __CPM_VOLA366 (src/12: quota del corpo
   procedurale py, suola dei vertici disegnati su, testa, mani).
   Per ogni scelta del secondo tempo del dribbling (P6_SEGUITO.dopo_dribbling: corsa, piazzato, punta, pallonetto, scarico), pagina nuova:
   scena del motore «Finta e cambio di passo» riuscita → si ASPETTA il pugno al picco (heroPostT >= 0,75 s di scena, evento) → tocco del
   tasto vero CONTINUA → catena → si sceglie l'azione (riuscita) → si legge la scena del tiro fino all'esultanza esclusa.
     L'AZIONE = dalla scena del tiro alla fine del gesto (prima dell'esultanza, che dopo il gol e' giusta); LA CORSA = prima del contatto.
     VERDE  ogni scelta: quota del corpo py <= 0,02 u in ogni fotogramma dell'azione · suola mediana <= 0,08 u · nessuna mano sopra la
            testa nella corsa (il follow-through della clip del calcio porta il braccio in alto dopo il contatto: e' il gesto, non si giudica).
            Comprende il secondo scrittore trovato col guardiano: pallonetto (shot_chip, +0,38 u) e «piazzato basso» (shot_one_on_one,
            +0,10 u) alzavano ancora il corpo 3D durante il calcio; ora la quota la porta la clip (regola del giro 177).
     ROSSO  (__CPM_NO_G482) ogni scelta: py >= 0,15 u in almeno l'80% dei fotogrammi della CORSA (nel calcio di pallonetto e piazzato
            basso il gesto procedurale riscrive la quota in assoluto, quindi li' il congelamento non si vede: misurato, 47% sull'azione intera).
   Servono almeno 6 fotogrammi della scena del tiro e il tocco al picco: sotto, NON GIUDICATO = rosso. Una scelta rossa si rifa' UNA
   volta su pagina nuova (ripetizione dichiarata, PROCESSO «Controlli instabili»).
   [giro 503] Un campione con la scena nuova nelle props ma non ancora disegnata dal ciclo (lsk != sk) non e' della scena del tiro: e' il
   corpo dell'ultimo fotogramma della scena prima (pugno a 0,28 u). Era il rosso del runner (1-3% dei campioni, sempre il primo); si
   stampa a parte («non ancora disegnati»), non si giudica.
   Uso: node volo-482.mjs · CPM_SOLO=verde|rosso · CPM_SCELTE=punta,corsa · CPM_PAR=2 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { misura482 } from './misura-482.mjs';
const SCELTE = { corsa: '💥 Conclusione in corsa', piazzato: '🎯 Piazzato nell\'angolo basso', punta: '🌀 Punta il portiere e piazzala', pallonetto: '🎯 Pallonetto sul portiere', scarico: '↩️ Scarico a' };
const NOMI = (process.env.CPM_SCELTE || Object.keys(SCELTE).join(',')).split(','), SOLO = process.env.CPM_SOLO || '', PAR = +(process.env.CPM_PAR || 2);
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const f = (x, n = 3) => x == null ? '—' : (+x).toFixed(n);
function giudica(nome, rosso, R) {
  const m = []; if (R.errore) return { m: ['non giudicato: ' + R.errore], riga: '' };
  if (!R.finita) m.push(`non giudicato: catena non finita in ${Math.round((R.msCatena || 0) / 1000)} s (${R.vuoti | 0} campioni vuoti)`);
  if (R.errs && R.errs.length) m.push('errore di pagina: ' + R.errs[0]);
  if (!R.ch || !R.ch.acts || !R.ch.acts.length || String(R.ch.acts[0]).indexOf(SCELTE[nome]) !== 0) m.push('non giudicato: la catena non ha proposto la scelta');
  if (!R.tocco) m.push('non giudicato: pugno al picco non raggiunto');
  { const ul = (R.risolte || []).slice(-1)[0]; if (!ul || String(ul.label).indexOf(SCELTE[nome]) !== 0 || ul.key !== 'goal' && nome !== 'scarico') m.push(`non giudicato: risolta ${ul ? ul.label + ' → ' + ul.key : 'nessuna azione'}`); }
  /* l'azione: dalla scena del tiro alla fine del gesto (esultanza esclusa); le braccia si giudicano sulla corsa prima del contatto */
  const fr = [], corsa = []; let visto = false, cel0 = null; for (const r of R.righe) { if (!r.catena) continue; if (cel0 == null) cel0 = r.cel; if (String(r.fase).indexOf('hl_') !== 0 || r.g === 'lift' || r.cel > cel0) break;/* l'esultanza (contatore del gioco __CPM_CELN) chiude l'azione */
    if (r.at) visto = true; if (visto && !r.at && !r.g) break; fr.push(r); if (!visto) corsa.push(r); }
  const py = fr.map(r => r.py || 0), su = fr.map(r => r.su).filter(x => x != null);
  const mani = corsa.filter(r => r.mani && r.hdy != null).map(r => Math.max(...r.mani.filter(x => x != null)) - r.hdy);
  const nd = R.righe.filter(r => r.nd), ndAlti = nd.filter(r => (r.py || 0) >= 0.15).length, clic = R.righe.find(r => r.clic);
  const riga = `[corpi pronti in ${Math.round((R.msPronti || 0) / 1000)} s · catena ${Math.round((R.msCatena || 0) / 1000)} s · ${R.vuoti | 0} vuoti] ${fr.length} fotogrammi (+${nd.length} non ancora disegnati, ${ndAlti} col corpo alto; al clic ${clic ? (clic.nd ? 'scena nuova non disegnata, py ' + f(clic.py) : 'scena ' + (clic.catena ? 'nuova disegnata' : 'vecchia')) : '—'}) · tocco a py ${f(R.tocco && R.tocco.py)} · py max ${f(Math.max(...py, 0))} · py>=0,15 azione ${fr.length ? Math.round(100 * py.filter(x => x >= 0.15).length / fr.length) : 0}% corsa ${corsa.length ? Math.round(100 * corsa.filter(r => (r.py || 0) >= 0.15).length / corsa.length) : 0}% · suola mediana ${f(med(su))} max ${f(su.length ? Math.max(...su) : null)} · mano-testa (corsa, ${corsa.length}) max ${f(mani.length ? Math.max(...mani) : null)}`;
  if (fr.length < 6 || corsa.length < 3 || !visto) m.push(`non giudicato: ${fr.length} fotogrammi della scena del tiro, ${corsa.length} della corsa, gesto ${visto ? 'visto' : 'mai visto'} (servono 6 · 3 · visto)`);
  else if (!rosso) { if (Math.max(...py) > 0.02) m.push(`l'eroe vola: quota del corpo ${f(Math.max(...py))} u (tetto 0,02)`);
    if (med(su) > 0.08) m.push(`suola mediana ${f(med(su))} u (tetto 0,08)`); if (mani.length && Math.max(...mani) > 0) m.push(`una mano sopra la testa nella corsa (${f(Math.max(...mani))} u)`); }
  else { const pc = corsa.map(r => r.py || 0); if (pc.filter(x => x >= 0.15).length < 0.8 * corsa.length) m.push('il rosso non riproduce: quota del corpo >= 0,15 u in meno dell\'80% dei fotogrammi della corsa'); }
  return { m, riga };
}
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const finali = []; let esito = 0;
for (const braccio of ['verde', 'rosso']) { if (SOLO && SOLO !== braccio) continue; const rosso = braccio === 'rosso';
  const coda = [...NOMI]; const out = {};
  const lavora = async () => { while (coda.length) { const n = coda.shift(); let G, prove = 0;
    for (; prove < (rosso ? 1 : 2); prove++) { let R; try { R = await misura482(b, port, { gi: 40, scelta: SCELTE[n], attesa: 'picco', rosso }); } catch (e) { R = { errore: String(e.message || e).split('\n')[0].slice(0, 100), righe: [] }; }
      G = giudica(n, rosso, R); console.log(`  [${braccio}] ${n}${prove ? ' (ripetuta)' : ''}: ${G.riga}${G.m.length ? ' ✗ ' + G.m.join(' · ') : ' ✓'}`); if (G.m.some(x => /non giudicato/.test(x)) && R.traccia) console.log(`      traccia: ${String(R.traccia).slice(0, 600)}`); if (!G.m.length) break; }
    out[n] = { ...G, instabile: !G.m.length && prove > 0 }; } };
  await Promise.all(Array.from({ length: PAR }, lavora));
  const rossi = NOMI.filter(n => out[n].m.length), inst = NOMI.filter(n => out[n].instabile);
  finali.push(rossi.length ? `✗ braccio ${braccio}: ${rossi.map(n => n + ' — ' + out[n].m.join(' · ')).join(' | ')}` : `✓ braccio ${braccio}: ${rosso ? 'senza la riparazione l\'eroe vola in tutte le scelte' : 'piedi sul prato in tutte le scelte'}${inst.length ? ` (instabile, verde alla ripetizione: ${inst.join(', ')})` : ''}`);
  if (rossi.length) esito = 1; }
console.log('\n' + finali.join('\n')); console.log(esito ? '\n❌ volo-482 ROSSO' : '\n✅ volo-482 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
