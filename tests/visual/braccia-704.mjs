#!/usr/bin/env node
/* [giro 704, PO-908] GUARDIANO «l'eroe in diverse azioni consecutive fino al termine aveva le braccia alzate e volava invece che correre».
   Due bracci, ciascuno su pagina nuova, corpi GLB accesi (sonda-704-rigori): gol con esultanza a braccia al cielo (`arms_up`) e,
   mentre l'eroe ha le braccia al cielo, fine partita 1-1 → serie dei rigori, osservata per 40 s.
   VERDE: >= 10 campioni nella serie, 0 fotogrammi «orfani» (braccia al cielo chieste senza esultanza ne' cerimonia, testimone __CPM_W704),
          0 campioni con le mani sopra la testa (ossa disegnate), quota del corpo <= 0,05 u.
   ROSSO (__CPM_NO_G704): deve tornare il difetto — fotogrammi orfani > 0 e mani sopra la testa in almeno meta' dei campioni.
   Un braccio senza campioni nella serie = NON GIUDICATO = rosso.  Uso: npm run braccia-704 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { rigori704 } from './sonda-704-rigori.mjs';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const [V, R] = await Promise.all([rigori704(b, port, { rosso: false }), rigori704(b, port, { rosso: true })]);
const riga = (n, x) => x.errore ? `${n}: NON GIUDICATO (${x.errore})` : `${n}: ${x.campioni} campioni nella serie · orfani ${x.orf} · mani sopra la testa ${x.braccia} · quota max ${x.yMax} u · suola max ${x.suolaMax} u · clip ${JSON.stringify(x.clip)}${x.errs && x.errs.length ? ' · errori ' + x.errs.length : ''}`;
const okV = !V.errore && V.campioni >= 10 && V.orf === 0 && V.braccia === 0 && V.yMax <= 0.05 && !(V.errs || []).length;
const okR = !R.errore && R.campioni >= 10 && R.orf > 0 && R.braccia >= R.campioni / 2;
console.log(riga('verde', V)); console.log(riga('rosso __CPM_NO_G704', R));
console.log(`\n  braccia-704: verde ${okV ? 'OK' : 'KO'} · rosso ${okR ? 'il difetto torna (OK)' : 'CIECO (KO)'}`);
console.log(okV && okR ? '✅ PASS braccia-704' : '❌ FAIL braccia-704');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(okV && okR ? 0 : 1), 200);
