#!/usr/bin/env node
/* GUARDIANO giro 750 (PO-990/995) — IL TIRO FUORI ARRIVA SUL PUNTO DECISO, ANCHE A FOTOGRAMMI LUNGHI.
   Difetto (tiri-367 instabile sotto carico: gi17 «a giro» 4,32 m contro 4,35, gi62 «di prima» 0,41 m dal bersaglio contro 0,35): il blocco 367
   sceglie sempre lo stesso punto, ma l'arco si chiudeva col pallone all'u del fotogramma prima (meccanismo del giro 123) e il post-arco portava
   la x sulla linea prima che la z arrivasse sul punto. Succedeva solo sui tiri NON deviati (628), e quali lo fossero cambiava col carico.
   Qui la deviazione e' spenta (__CPM_NO_G628: l'arco semplice, sempre) e si misura la DISTANZA DAL BERSAGLIO DELL'ARCO NEL PRIMO FOTOGRAMMA DOPO
   L'ARCO (pallone e bersaglio letti dal testimone __CPM_GK229, tempo di scena, corpi accesi, un browser per tiro, esito forzato «wide»).
   CAMPIONE: gi17 a giro (±11 provocato), gi62 di prima (provocato e naturale), gi3 potenza, gi8 da fuori, gi86 testa.
   VERDE: ogni tiro chiude l'arco a <= 0,05 m dal bersaglio e arriva sul fondo a <= 0,05 m da esso.
   ROSSO (window.__CPM_NO_G750): almeno 4 tiri su 7 chiudono l'arco a piu' di 0,05 m dal bersaglio. Un tiro non giudicabile e' ROSSO.
     CPM_CHROME=… node arrivo-750.mjs   CPM_SOLO=verde|rosso   CPM_PAR=n (default 3) */
import { startServer } from './lib/harness.mjs';
import { tiro, misura } from './misura-367.mjs';
const SOLO = process.env.CPM_SOLO || '', PAR = +(process.env.CPM_PAR || 3), SOGLIA = 0.05;
const CAMP = [['17', '2', 'a-giro', 11], ['17', '2', 'a-giro', -11], ['62', '1', 'di-prima', -11], ['62', '1', 'di-prima', null], ['3', '1', 'tiro-potenza', 11], ['8', '0', 'tiro-da-fuori', null], ['86', '0', 'testa', -11]].map(([gi, ai, fam, pz]) => ({ sc: { gi, ai, fam }, pz }));
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
async function braccio(port, nome) { const ris = []; let nx = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (nx < CAMP.length) { const L = CAMP[nx++];
    const op = { pz: L.pz, tempoScena: true, prima: 0.3, giri: 4, no628: true, no750: nome === 'rosso' };
    let o = await tiro(null, port, L.sc, op); if (o.skip && /^errore/.test(o.skip)) o = await tiro(null, port, L.sc, op);
    const m = misura(o); let chiusura = null, nonG = m.nonGiud || (m.nonLinea ? 'il pallone non arriva alla linea' : null);
    if (!nonG) { const R = o.R; const iK = R.findIndex(r => r.at && r.aT >= 0); const T = R.slice(iK); const iA = T.findIndex(r => !r.at);
      if (iA <= 0) nonG = 'arco non chiuso'; else chiusura = Math.hypot(T[iA].bx - T[0].atx, T[iA].bz - T[0].atz); }
    ris.push({ L, m, chiusura, nonG });
    console.log(`  [${nome}] gi${L.sc.gi} ${L.sc.fam.padEnd(13)} ${L.pz == null ? 'naturale ' : 'pz ' + String(L.pz).padEnd(6)} ` + (nonG ? 'NON GIUDICATO: ' + nonG : `arco chiuso a ${f(chiusura, 3)} m dal bersaglio · arrivo sul fondo a ${f(m.daBersaglio)} m · esce a ${f(m.lato)} m dal palo · fps ${o.sc680 && o.sc680.fps}`)); } }));
  return ris; }
const srv = await startServer(); const port = srv.address().port; let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue;
  const ris = await braccio(port, nome); const motivi = [];
  for (const r of ris) { const chi = `gi${r.L.sc.gi} ${r.L.sc.fam}`; if (r.nonG) { motivi.push(`${chi}: non giudicato (${r.nonG})`); continue; }
    if (nome === 'verde') { if (r.chiusura > SOGLIA) motivi.push(`${chi}: arco chiuso a ${f(r.chiusura, 3)} m dal bersaglio (tetto ${SOGLIA})`); if (r.m.daBersaglio > SOGLIA) motivi.push(`${chi}: arriva sul fondo a ${f(r.m.daBersaglio)} m dal bersaglio (tetto ${SOGLIA})`); } }
  if (nome === 'rosso') { const n = ris.filter(r => !r.nonG && r.chiusura > SOGLIA).length; if (n < 4) motivi.push(`il rosso non riproduce: ${n} tiri su ${ris.length} chiudono l'arco oltre ${SOGLIA} m dal bersaglio (servono 4)`); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${nome === 'rosso' ? 'senza la correzione l\'arco del tiro fuori si chiude prima del bersaglio' : 'ogni tiro fuori chiude l\'arco e arriva sul fondo sul punto deciso'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ arrivo-750 ROSSO' : '\n✅ arrivo-750 VERDE (verde + rosso)');
srv.close(); setTimeout(() => process.exit(esito), 200);
