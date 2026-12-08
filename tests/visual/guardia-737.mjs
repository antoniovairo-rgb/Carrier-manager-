/* [giro 737 PO-885] Guardiano «clic del provino stabile» (npm run clic-737).
   Riproduce in modo deterministico le due condizioni misurate con 7 processi insieme (misura-737.mjs):
   A · il tasto arriva tardi: 12 s dopo l'apertura (misurato fino a 13,5 s fra «Inizia i provini» e il tasto trovato). Il tempo di
       ricerca di openMatch (tempoProvino737) deve coprirlo.
   B · il gestore del clic tiene occupata la pagina 6 s (il provino monta la partita dentro il clic: 45-250 s sotto carico): il clic
       di Playwright scade a 3 s e il gestore deve girare UNA volta sola, anche se il tasto resta attaccato.
   C · il flusso vero: openMatch sul gioco arriva alla partita e il tasto del provino riceve un clic solo.
   Braccio verde (codice attuale) e braccio rosso (CPM_NO_G737=1, comportamento di prima: A non trova il tasto, B esegue due volte).
   Esce 0 solo se il verde passa E il rosso fallisce. */
import { launchBrowser, startServer, installCdnRoutes, clickByText, openMatch, tempoProvino737 } from './lib/harness.mjs';

const PAG_A = `<!doctype html><body><script>setTimeout(()=>{const b=document.createElement('button');b.textContent='⚡ Inizia il provino';b.onclick=()=>{window.__n=(window.__n|0)+1;};document.body.appendChild(b);},12000);</script></body>`;
const PAG_B = `<!doctype html><body><button id="b">⚡ Inizia il provino</button><script>document.getElementById('b').onclick=()=>{window.__n=(window.__n|0)+1;const t=performance.now();while(performance.now()-t<6000){}};</script></body>`;

const br = await launchBrowser();
async function braccio(rosso) {
  if (rosso) process.env.CPM_NO_G737 = '1'; else delete process.env.CPM_NO_G737;
  const r = {};
  let pg = await br.newPage(); await pg.setContent(PAG_A);
  const t0 = Date.now();
  r.A = { trovato: await clickByText(pg, 'Inizia il provino', tempoProvino737()).catch(e => 'eccezione: ' + e.message.split('\n')[0]), ms: Date.now() - t0, clic: await pg.evaluate(() => window.__n | 0) };
  await pg.close();
  pg = await br.newPage(); await pg.setContent(PAG_B);
  const ok = await clickByText(pg, 'Inizia il provino').catch(e => 'eccezione: ' + e.message.split('\n')[0]);
  await new Promise(res => setTimeout(res, 7000)); /* lascia finire un eventuale secondo gestore */
  r.B = { ok, gestori: await pg.evaluate(() => window.__n | 0) };
  await pg.close();
  r.verdetto = r.A.trovato === true && r.A.clic === 1 && r.B.ok === true && r.B.gestori === 1;
  return r;
}
const verde = await braccio(false);
const rosso = await braccio(true);
delete process.env.CPM_NO_G737;
/* C · flusso vero, solo braccio verde */
const srv = await startServer();
const pg = await br.newPage({ viewport: { width: 412, height: 915 } });
await installCdnRoutes(pg);
await pg.addInitScript(() => { window.__clicProvino737 = 0; document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button'); if (b && /Inizia il provino/i.test(b.textContent || '')) window.__clicProvino737++; }, true); });
let C;
try { const o = await openMatch(pg, srv.address().port); C = { situations: o.total, clic: await pg.evaluate(() => window.__clicProvino737) }; }
catch (e) { C = { errore: e.message.split('\n')[0] }; }
C.verdetto = C.situations > 0 && C.clic === 1;
await pg.close(); await br.close(); srv.close();
console.log('VERDE ' + JSON.stringify(verde));
console.log('ROSSO ' + JSON.stringify(rosso));
console.log('FLUSSO ' + JSON.stringify(C));
const passa = verde.verdetto && C.verdetto && !rosso.verdetto;
console.log(`[clic-737] verde ${verde.verdetto ? 'ok' : 'KO'} · rosso ${rosso.verdetto ? 'NON fallisce (KO)' : 'fallisce come deve'} · flusso vero ${C.verdetto ? 'ok' : 'KO'} → ${passa ? 'PASS' : 'FAIL'}`);
process.exit(passa ? 0 : 1);
