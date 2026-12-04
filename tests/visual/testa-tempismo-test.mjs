#!/usr/bin/env node
/* [7.999.33 guardiano — collaudo PO «i colpi di testa non sono sincronizzati con la velocita' del cross, salta troppo presto»]
   Per N scene di testa (pagina nuova ciascuna, corpo CGTrader, costruzione accesa) legge il testimone __CPM_TESTA33 e misura:
   t_incontro = istante di minima distanza pallone-testa · t_picco = istante di massima quota della testa · scarto = t_picco - t_incontro
   (negativo = salta prima che arrivi il pallone) · quota della testa all'incontro sopra quella da fermo. Sola lettura. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const CASI = (process.env.CPM_CASI || '7:0,55:0,86:0,90:0,76:2,171:0,171:1').split(',').map(x => x.split(':').map(Number));
const RED = process.env.CPM_RED === '1';
const ESITO = process.env.CPM_ESITO || 'success'; /* [07/10 collaudo ex-Codex PO-077] anche esito 'fail' */
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const out = [];
for (const [gi, ai] of CASI) {
  const page = await b.newPage({ viewport: { width: 380, height: 300 } }); await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_TESTA33_REC = 1; if (r) { window.__CPM_NO_TESTA33 = 1; window.__CPM_NO_TUFFO109 = 1; } }, RED);
  /* [giro 426] rosso della correzione del «control» dopo il cross: CPM_NO_G426=1 → gi171 azione 0 torna a 0,09-0,16 s (soglia 0,15) */
  if (process.env.CPM_NO_G426 === '1') await page.addInitScript(() => { window.__CPM_NO_G426 = 1; });
  await openMatch(page, port, { skipLoadAll: true, name: 'Testa33' }); await sleep(1500);
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, { timeout: 60000 }).catch(() => {});
  await page.evaluate(g => { window.__CPM_TESTA33 = null; window.__CPM_FORCE_SIT(g, false); window.__CPM_FROZEN = false; }, gi);
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose', { timeout: 30000 }).catch(() => {});
  await sleep(800);
  await page.evaluate(([a, e]) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(a); }, [ai, ESITO]);
  let n = -1; for (let i = 0; i < 80; i++) { await sleep(600); const m = await page.evaluate(() => (window.__CPM_TESTA33 && window.__CPM_TESTA33.f.length) || 0); if (m > 20 && m === n) break; n = m; }
  const W = await page.evaluate(() => window.__CPM_TESTA33 || null); await page.close();
  if (process.env.CPM_DUMP && W) (await import('node:fs')).writeFileSync(process.env.CPM_DUMP + '-gi' + gi + '.json', JSON.stringify(W.f));
  if (!W || W.f.length < 10) { out.push({ gi, ai, err: 'testimone vuoto', f: W && W.f.length }); console.log(JSON.stringify(out[out.length - 1])); continue; }
  const F = W.f, h0 = Math.min(...F.slice(0, 5).map(x => x.hy));
  /* [giro 558] l'incontro si cerca SOLO nei fotogrammi col gesto di testa montato: sul banco (04/12, gi171 azione 0, 2° giro) il minimo
     cadeva sul primo fotogramma della scena (t 0,015 s, nessun gesto, salto 0) e il controllo passava senza aver guardato il colpo.
     Nessun fotogramma col gesto = non giudicato = rosso. Rosso del rimedio: CPM_INCONTRO_OVUNQUE=1 (minimo su tutta la scena, come prima). */
  const conG = process.env.CPM_INCONTRO_OVUNQUE === '1' ? F.map((x, i) => i) : F.map((x, i) => (x.g === 'header' ? i : -1)).filter(i => i >= 0);
  if (!conG.length) { out.push({ gi, ai, err: 'nessun fotogramma col gesto di testa (non giudicato)', f: F.length }); console.log(JSON.stringify(out[out.length - 1])); continue; }
  let im = conG[0]; for (const i of conG) if (F[i].d < F[im].d) im = i;
  /* [7.999.109] il picco si cerca ATTORNO al contatto (±1 s) e mai dentro l'esultanza («lift»): prima il massimo su tutta la scena
     prendeva il salto della festa dopo il gol e dichiarava uno scarto di 1,6 s su un colpo di testa giusto (gi171 azione 1). */
  let ip = im; F.forEach((x, i) => { if (Math.abs(x.t - F[im].t) <= 1 && x.g !== 'lift' && x.hy > F[ip].hy) ip = i; });
  /* [giro 566] LO STACCO COMINCIA PRIMA DELL'ARRIVO. Il difetto del 7.999.33 e' «il cross arriva alla testa con l'eroe ancora a terra».
     MISURATO su main (04/12, 6 scene x 2 bracci): col rosso CPM_RED=1 l'eroe resta a terra finche' il pallone e' alla testa (quota 0-2%
     del salto a 1 u dal contatto) e poi la clip si monta gia' a meta' (u 0,05 → 0,59 in un fotogramma) e lo porta su di 0,28 u in UN
     fotogramma: il picco cade di nuovo sul contatto e lo scarto resta 0 — per questo il rosso passava. Si misura quindi quanto prima
     dell'incontro la testa ha lasciato terra (supera il 20% del salto, risalendo dal picco): verde 0,15-0,29 s, rosso -0,02-0,05 s: soglia a meta', 0,10 s.
     Rosso del rimedio: CPM_NO_G566=1 (questo controllo spento, come prima del giro). */
  const pk = F[ip].hy - h0; let it = ip; while (it > 0 && F[it - 1].hy - h0 >= 0.2 * pk) it--;
  const anticipo = pk > 0.02 ? +(F[im].t - F[it].t).toFixed(2) : 0;
  const r = { gi, ai, fotogrammi: F.length, anticipoStacco: anticipo, t_incontro: F[im].t, dMin: F[im].d, t_picco: F[ip].t, scarto: +(F[ip].t - F[im].t).toFixed(2), saltoAlPicco: +(F[ip].hy - h0).toFixed(2), saltoAllIncontro: +(F[im].hy - h0).toFixed(2), gestoAllIncontro: F[im].g, gestoAlPicco: F[ip].g };
  out.push(r); console.log(JSON.stringify(r));
}
await b.close(); srv.close();
const ok = out.filter(r => r.scarto != null); console.log('scarto medio', (ok.reduce((a, r) => a + r.scarto, 0) / Math.max(1, ok.length)).toFixed(2), 's su', ok.length, 'scene');
/* [7.999.33] GIUDIZIO: il picco dello stacco coincide col contatto (entro 0,15 s), il pallone arriva alla testa (entro 0,4 u),
   il salto e' umano (al massimo 1,0 u; prima 2,2-2,5). Rosso: CPM_RED=1 → __CPM_NO_TESTA33 + __CPM_NO_TUFFO109 → [giro 566] lo scarto di +0,5 s NON torna piu' (la clip montata a meta'
   mette il picco sul contatto): torna l'eroe a terra all'arrivo, anticipo dello stacco -0,02-0,05 s contro 0,10 → FALLISCE. */
const err = []; const okk = (c, m) => { if (!c) err.push(m); console.log((c ? 'ok   ' : 'NO   ') + m); };
okk(ok.length >= 4, `scene di testa misurate: ${ok.length}`);
for (const r of out.filter(r => r.err)) okk(false, `gi${r.gi} azione ${r.ai}: ${r.err}`);/* [giro 558] un caso non misurato non sparisce piu' dal conto: e' rosso */
const NO566 = process.env.CPM_NO_G566 === '1';
for (const r of ok) { if (!NO566) okk(r.anticipoStacco >= 0.10, `gi${r.gi}: lo stacco comincia prima che arrivi il pallone (${r.anticipoStacco} s prima del contatto)`); okk(Math.abs(r.scarto) <= 0.15, `gi${r.gi}: picco del salto al contatto (scarto ${r.scarto} s)`); okk(r.dMin <= 0.4, `gi${r.gi}: il pallone arriva alla testa (${r.dMin} u)`); okk(r.saltoAlPicco <= 1.0, `gi${r.gi}: salto umano (${r.saltoAlPicco} u)`); }
if (err.length) { console.log('\nTESTA TEMPISMO: FALLITO (' + err.length + ')' + (RED ? ' — atteso col rosso' : '')); process.exit(1); }
console.log('\nTESTA TEMPISMO: PASS'); process.exit(0);
