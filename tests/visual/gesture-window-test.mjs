#!/usr/bin/env node
/* GUARDIANO — LA FINESTRA DEL GESTO VIENE DALLA TABELLA UNICA (7.512.0, restyling R2).
   Dall'audit: tre tabelle divergenti (_T vita · _T2 approccio · _wT56 clip); actType moriva a u>=1 su
   `_T` rimasta a 0,75 per la testa mentre le altre erano a 1,15 — colpo di testa TRONCATO al 65%
   («chiuso in 7.467», non lo era). E la normalizzazione 7.196 delle durate d'arco copriva solo 5
   famiglie su 9: un passaggio corto e uno lungo volavano nello stesso tempo fisso.

   DUE MISURE, ENTRAMBE ALLA SORGENTE (lezione di questa release: le sonde dagli EFFETTI — salto, arti —
   non discriminavano il rosso dal verde; la vita del gesto si legge dove il numero muore, testimone
   __CPM_VITA512):
     (A) vita del gesto header ~1,15s (rosso __CPM_NO467: ~0,75);
     (B) la durata del passaggio scala con la distanza: max >= 1,20 e max/min >= 3 su 8 scene (rosso __CPM_NO512: max <= 1,10).
   Il ramo clip-portiere su _diveDur (stesso 7.512) non e' giudicabile headless (gli attori CH38 non
   producono tuffi in headless, nota 7.465): regressione coperta da `npm run gk-dive-sync`, verdetto
   finale al taccuino PO (codici 111/112). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';

const ROSSO = !!process.env.CPM_ROSSO;
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 915 } });
await installCdnRoutes(page);
await page.addInitScript(r => { window.__CPM_GLB = false; window.__CPM_VITA512 = []; window.__CPM_PRE513 = []; window.__CPM_RESP514 = []; if (r) { window.__CPM_NO467 = 1; window.__CPM_NO512 = 1; window.__CPM_NO513 = 1; window.__CPM_NO514 = 1; } }, ROSSO);/* niente __CPM_REC: accende lo scrittore per-frame che sovrascrive __CPM_ARC */
await openMatch(page, port);
await sleep(600);

async function scena(gi) {
  await forceSituation(page, gi, { settle: 400, choose: true });
  await page.evaluate(() => { window.__CPM_ARC = null; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
  /* [giro 791] il PRIMO arco armato dopo la scelta: dopo 2,6 s `__CPM_ARC` e' gia' quello del post-arco / della scena dopo (0,39 s in verde e 0,40 in rosso: non era il passaggio) */
  let primo = null; for (let k = 0; k < 20 && !primo; k++) { await sleep(100); primo = await page.evaluate(() => { const a = window.__CPM_ARC; return a && a.on && a.t ? { t: a.t, dur: a.dur } : null; }); }
  /* [7.999.38] attesa a sondaggio (lezione 7.460): dalla 7.999.33 lo stacco di testa e' legato all'arrivo del cross e il gesto
     muore piu' tardi — con 2,6 s fissi gi44 e gi86 non chiudevano mai il colpo di testa (sonda cieca). Minimo 2,6 s come prima. */
  await sleep(2600);
  for (let k = 0; k < 16; k++) { const n = await page.evaluate(() => (window.__CPM_VITA512 || []).length); if (n > 0) break; await sleep(400); }
  return await page.evaluate(() => {
    const v = window.__CPM_VITA512 || []; window.__CPM_VITA512 = [];
    return { vite: v, arc: null };
  }).then(r => { r.arc = primo; return r; });
}

const vite = [];
for (const gi of [44, 6, 86]) { const r = await scena(gi); for (const v of r.vite) if (v.g === 'header') vite.push(v.v); }
const passDur = [];
/* [giro 791, PO-1015] LA SONDA ERA IL DIFETTO, NON IL GIOCO. Misurato (scansione delle 191 scene, 3 corse): il gioco scala — da 0,24 s (clamp, bersaglio a 5-7 u) a 1,55 s (clamp, oltre ~26 u). Ma il BERSAGLIO del passaggio cambia da corsa a corsa (ricevente scelto a caso): lo stesso gi121 e' durato 0,24 · 0,27 · 0,32 · 0,39 · 0,73 · 0,93; e gi111, che la sonda usava come «corto», sta a ~9 u (0,41-0,62). Due scene e un `min < 0,40` giudicavano il sorteggio. Ora 6 scene corte + 2 lunghe e si giudica l'ESCURSIONE sul PRIMO arco armato (a 2,6 s `__CPM_ARC` e' gia' un altro). Misurato: le corte stanno a 6-9 u e durano 0,39-0,42 sia in verde che in rosso (0,38-0,40) — NON discriminano, quindi non si giudicano; discriminano le lunghe: verde 1,21-1,55 (clamp), rosso __CPM_NO512 0,86-0,98 (durata autorata). Verde: max >= 1,20 e max/min >= 3; rosso: max <= 1,10. */
for (const gi of [121, 186, 152, 27, 38, 180, 174, 18]) { const r = await scena(gi); if (r.arc && (r.arc.t === 'pass' || r.arc.t === 'build')) passDur.push(r.arc.dur); }
await scena(42);/* [7.513.0] un cross per la misura del caricamento */
const pre = await page.evaluate(() => window.__CPM_PRE513 || []);
/* [7.514.0 R2/3] quarta misura: la RESPINTA della parata. Si forza un tiro parato (gi12, fail) e si
   aspetta l'atterraggio (il rallentatore porta il contatto a ~4-5s reali: l'attesa e' a sondaggio, mai
   fissa — lezione 7.460). Verde: vx<0, la respinta RIENTRA in campo (derivata dal volo); rosso
   __CPM_NO514: vx=0 — il deflect vecchio non aveva una componente X. */
await forceSituation(page, 12, { settle: 400, choose: true });
await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'fail'; window.__CPM_RESOLVE(0); });
for (let k = 0; k < 8; k++) { await sleep(1200); const n = await page.evaluate(() => (window.__CPM_RESP514 || []).length); if (n > 0) break; }
const resp = await page.evaluate(() => window.__CPM_RESP514 || []);
await b.close(); srv.close();
/* [7.513.0 R2/2] terza misura: il CARICAMENTO per famiglia (testimone alla concessione). Verde: cross>=0,30
   e pass>=0,25; rosso __CPM_NO513: cross e pass tornano a 0 (lista storica), freekick resta 0,24 in
   entrambi i bracci (comportamento storico conservato = controllo di non-regressione dentro il rosso). */
const preCross = pre.filter(x => x.t === 'cross').map(x => x.pre);
const prePass = pre.filter(x => x.t === 'pass').map(x => x.pre);
console.log(`caricamenti: cross ${preCross.join('/') || '—'} · pass ${prePass.join('/') || '—'}`);
console.log(`respinta parata: ${resp.map(r => 'vx' + r.vx + '/vz' + r.vz).join(' · ') || '—'}`);

const minPass = passDur.length ? Math.min(...passDur) : null, maxPass = passDur.length ? Math.max(...passDur) : null;
console.log(`vite header: ${vite.map(v => v.toFixed(2)).join(' · ') || '—'}`);
console.log(`durate pass: ${passDur.map(v => v.toFixed(2)).join(' · ') || '—'} (min ${minPass} · max ${maxPass})`);
if (vite.length < 2 || passDur.length < 6) { console.log('❌ SONDA CIECA: misure insufficienti'); process.exit(2); }

if (ROSSO) {
  const okA = vite.every(v => v <= 0.85), okB = maxPass <= 1.10;
  const okC = preCross.concat(prePass).every(v => v === 0);
  const okD = resp.length >= 1 && resp.every(r => r.vx === 0);
  if (!okD) { console.log(`❌ PROVA DEL ROSSO (respinta): attesa vx=0, misurato ${JSON.stringify(resp)}`); process.exit(2); }
  if (okA && okB && okC) { console.log('✅ prova del rosso riuscita: testa troncata, passaggi a durata fissa, caricamento negato'); process.exit(0); }
  console.log(`❌ PROVA DEL ROSSO FALLITA: vita ${vite.map(v => v.toFixed(2))} / minPass ${minPass} / pre ${preCross}/${prePass}`); process.exit(2);
}
let ko = false;
if (!vite.every(v => v >= 1.05 && v <= 1.35)) { console.log('❌ la vita del gesto header non e\' ~1,15s'); ko = true; }
if (maxPass < 1.20 || maxPass / minPass < 3) { console.log(`❌ la durata del passaggio non scala con la distanza (min ${minPass} · max ${maxPass}: atteso max >= 1,20 e max/min >= 3)`); ko = true; }
if (!(preCross.length && preCross.every(v => v >= 0.30))) { console.log('❌ il cross non carica prima del contatto'); ko = true; }
if (!(prePass.length && prePass.every(v => v >= 0.25))) { console.log('❌ il passaggio non carica prima del contatto'); ko = true; }
if (!(resp.length >= 1 && resp.every(r => r.vx < 0))) { console.log('❌ la respinta della parata non rientra in campo (vx>=0 o nessuna misura)'); ko = true; }
console.log(ko ? '' : '✅ finestra unica viva: testa intera, passaggi a velocita' + String.fromCharCode(39) + ' di famiglia');
process.exit(ko ? 2 : 0);
