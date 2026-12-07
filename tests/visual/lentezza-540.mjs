/* [giro 540 PO-524, porto del giro 384] GUARDIANO «la partita non rallenta dentro la stessa partita».
   Causa misurata (misura-540.mjs, RAPPORTO-giro540 e RAPPORTO-giro384 sul ramo sviluppo/giro384-lentezza): il velo caldo del campo 2D (src/15, Campo2D, heat map 23/09) faceva UNA
   SFOCATURA PER CELLA a ogni fotogramma; le celle crescono col tempo di gioco e il fotogramma del banco passava da 17 a 396 ms in 28'.
   Correzione: una sola sfocatura per fotogramma (tela fuori schermo). Rosso __CPM_NO_G540 = una sfocatura per cella.
   SOGLIE SCRITTE PRIMA DELLA MISURA (non si abbassano):
     S1  fotogramma mediano in gioco fluido: mediana degli ultimi 8 minuti campionati / mediana dei primi 8 (dal 2') <= 1,5
     S2  secondi di parete per minuto di gioco (solo coppie di minuti consecutivi senza highlight in mezzo): ultimi 8 / primi 8 <= 1,5
     S3  sfocature per fotogramma del velo (testimone __CPM_SFOC384, nome storico): massimo <= 1 per tutta la corsa (la cosa che cresceva resta piatta)
     copertura: 30' raggiunto (la corsa verde prosegue oltre finche' il velo non ha 40 celle: si azzera a ogni highlight), >= 16 minuti campionati, >= 8 coppie pulite, velo con >= 40 celle accese; altrimenti NON GIUDICATO = rosso.
   Bracci in fila (mai in parallelo: la contesa della CPU sporca i tempi): PC verde · telefono 412x915 verde · PC rosso (deve cadere su S1 o S3,
   con almeno il 20' raggiunto, altrimenti il rosso e' «non giudicato» e il guardiano esce rosso).
   Uso: npm run lentezza-540 */
import { spawnSync } from 'child_process'; import fs from 'fs';
const NO690 = !!process.env.CPM_NO_G690;
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
function braccio(nome, disp, rosso, minFine, minCelle = 0, seme = 1941) {
  const out = `out/lentezza-540-${nome}.json`; try { fs.unlinkSync(out); } catch (e) {}
  const r = spawnSync('node', ['misura-540.mjs', disp], { env: { ...process.env, OUT: out, MIN_FINE: String(minFine), MIN_CELLE: String(minCelle), TETTO: NO690 ? '420000' : '900000', CPM_ROSSO: rosso ? '1' : '0', CPM_SEME: String(seme) }, encoding: 'utf8', timeout: NO690 ? 540000 : 960000 });/* [giro 690] tetto di parete 420 → 900 s: sul treno il braccio PC finiva il tempo con il velo a 39 celle (servono 40), «non giudicato». La corsa si ferma comunque appena la copertura c'e' */
  if (!fs.existsSync(out)) return { nome, ng: 'nessuna misura (' + String(r.stderr || r.error || '').slice(-200) + ')' };
  const d = JSON.parse(fs.readFileSync(out, 'utf8'));
  /* [giro 690 PO-801] S1 sui fotogrammi del SOLO minuto in gioco fluido (fmedMin, misura-540): prima la mediana degli ultimi 120 fotogrammi,
     che sulla macchina lenta del treno copriva molti minuti e dopo un highlight portava dentro i fotogrammi 3D (treno 6/12, telefono verde
     54 → 150 ms, x2,78, con le sfocature a 1). I minuti con un highlight in mezzo (hl) non contano. Soglia invariata. CPM_NO_G690=1 = prima. */
  const S = NO690 ? d.out.filter(x => (x.m | 0) >= 2 && x.fmed != null) : d.out.filter(x => (x.m | 0) >= 2 && x.fmedMin != null && !x.hl).map(x => ({ ...x, fmed: x.fmedMin }));
  const minMax = d.out.length ? Math.max(...d.out.map(x => x.m | 0)) : 0;
  const f1 = med(S.slice(0, 8).map(x => x.fmed)), f2 = med(S.slice(-8).map(x => x.fmed));
  const cp = []; for (let i = 1; i < d.out.length; i++) { const a = d.out[i - 1], b = d.out[i]; if ((b.m | 0) - (a.m | 0) === 1 && !b.hl && (a.m | 0) >= 2) cp.push(b.wall - a.wall); }
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;/* [giro 540] MEDIA, non mediana: la sonda campiona ogni 250 ms e un minuto (~1,4 s) cade su 6 o 7 campioni; con la mediana di 8 coppie il valore saltava fra due gradini (misurato al telefono 1416 o 2117 ms a fotogramma fermo a 17 ms: ×1,49 col gioco sano). La soglia 1,5 non cambia */
  const w1 = avg(cp.slice(0, 8)), w2 = avg(cp.slice(-8)); const sfocMax = Math.max(0, ...d.out.map(x => x.sfocMax | 0)); const celle = Math.max(0, ...d.out.map(x => x.heat | 0));
  return { nome, seme, fine: d.fine, minMax, n: S.length, coppie: cp.length, f1, f2, r1: f1 ? +(f2 / f1).toFixed(2) : null, w1, w2, r2: w1 ? +(w2 / w1).toFixed(2) : null, sfocMax, celle, errori: d.errs.length };
}
const righe = []; let ok = true;
for (const [nome, disp] of [['pc', 'pc'], ['tel', 'tel']]) {
  /* [giro 690 PO-801] COPERTURA DAL VIVAIO: il velo si azzera a ogni highlight e le scelte del pilota vanno coi tempi della pagina, quindi
     la partita (e la striscia piu' lunga senza highlight) cambia con la velocita' della macchina: treno 6/12 PC 39 celle, banco a CPU x3 PC
     38 (partita finita al 96', non tetto). Se il solo motivo e' la copertura del velo (celle < 40 a partita finita), il braccio si rigioca
     col seme dopo del vivaio (al piu' 3 partite), come portiere-525. La soglia di copertura resta 40. CPM_NO_G690=1 = un seme solo. */
  const VIVAIO690 = NO690 ? [1941] : [1941, 2027, 77]; let b, ng;
  for (const seme of VIVAIO690) { b = braccio(nome, disp, false, 30, 40, seme);/* [giro 540] si gioca oltre il 30' finche' il velo non ha 40 celle (la soglia di copertura resta 40) */
    ng = b.ng || (b.minMax < 30 ? `30' non raggiunto (${b.minMax}')` : b.n < 16 ? `${b.n} minuti campionati` : b.coppie < 8 ? `${b.coppie} coppie pulite` : b.celle < 40 ? `velo con ${b.celle} celle` : null);
    if (!(ng && !b.ng && b.celle < 40 && b.fine !== 'playing')) break; console.log(`  (${nome}: seme ${seme} ${ng} a partita finita, rigioco col seme dopo)`); }
  righe.push(b);
  if (ng) { ok = false; console.log(`✗ ${nome}: NON GIUDICATO — ${ng}`); continue; }
  const v = b.r1 <= 1.5 && b.r2 <= 1.5 && b.sfocMax <= 1 && !b.errori; if (!v) ok = false;
  console.log(`${v ? '✓' : '✗'} ${nome} verde: fotogramma ${b.f1}→${b.f2} ms (×${b.r1}, soglia 1,5) · s/minuto ${b.w1}→${b.w2} ms (×${b.r2}, soglia 1,5) · sfocature/fotogramma max ${b.sfocMax} (soglia 1) · celle ${b.celle} · ${b.minMax}' · errori ${b.errori} · seme ${b.seme}`);
}
{ const b = braccio('rosso', 'pc', true, 30); righe.push(b);
  const ng = b.ng || (b.minMax < 20 ? `20' non raggiunto (${b.minMax}')` : b.n < 10 ? `${b.n} minuti campionati` : null);
  if (ng) { ok = false; console.log(`✗ rosso: NON GIUDICATO — ${ng}`); }
  else { const cade = b.r1 > 1.5 || b.sfocMax > 1; if (!cade) ok = false;
    console.log(`${cade ? '✓' : '✗'} rosso (__CPM_NO_G540) ${cade ? 'cade come deve' : 'NON cade'}: fotogramma ${b.f1}→${b.f2} ms (×${b.r1}) · s/minuto ×${b.r2} · sfocature/fotogramma max ${b.sfocMax} · ${b.minMax}'`); } }
fs.writeFileSync('out/lentezza-540.json', JSON.stringify(righe, null, 1));
console.log(ok ? '✅ lentezza-540 VERDE' : '❌ lentezza-540 ROSSO'); process.exit(ok ? 0 : 1);
