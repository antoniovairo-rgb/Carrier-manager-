#!/usr/bin/env node
/* [giro 866, PO-978 «Il campo porta i segni della partita» — rosso __CPM_NO_G866] GUARDIANO dei tre segni visivi della partita (src/12,
   blocco _segni866 + shader del giro 910): fango sulle maglie col campo bagnato, prato consumato nelle aree nel secondo tempo, fiato
   d'inverno di sera. Corpi GLB accesi, ora CONGELATA (__CPM_TOD), minuto e settimana dai ganci di banco (__CPM_MIN866, __CPM_WK866).
   Una sorgente sola: il testimone __CPM_SEGNI866 (scritto dal giro di disegno, subito prima del render). Pagina nuova per braccio.
     BAGNATO  pioggia (?cpmwx=rain), notte, settimana 18:
       B1 lo shader del fango e' montato su almeno 22 materiali (__CPM_SP866N) e il testimone vede almeno 20 corpi
       B2 al 20': prato intatto (usura 0), fango medio fra 0,05 e 0,2
       B3 all'85': usura >= 0,6, fango medio >= 0,35 e maggiore di quello del 20'
       B4 fiato: almeno 10 sbuffi nati e almeno 3 vivi in una lettura
       B5 scivolate/tuffi (dichiarato, non bloccante): fango in piu' di chi cade, se nelle scene giocate qualcuno e' caduto
     ASCIUTTO sole (?cpmwx=sunny), giorno, settimana 3, minuto 85:
       A1 fango 0 su tutti · A2 nessuno sbuffo · A3 usura dell'asciutto fra 0,4 e 0,7 (meno del bagnato)
     ROSSO    come BAGNATO con __CPM_NO_G866: il testimone dichiara on 0 e nessun materiale ha lo shader → B1/B3/B4 devono fallire.
   Uscita 0 solo se bagnato e asciutto passano e il rosso e' visto. CPM_FOTO=1: foto del canvas (dSF 2) in docs/collaudo-po/866-*.jpg. */
import fs from 'node:fs'; import path from 'node:path';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { ROOT, startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } = await import('./lib/harness.mjs');
const FOTO = !!process.env.CPM_FOTO;
const SCENE = (process.env.CPM_SCENE || '13,0,138,168').split(',').map(Number);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const leggi = (page) => page.evaluate(() => ({ ...(window.__CPM_SEGNI866 || {}), err: window.__CPM_SEGNI866_ERR || null, n: (window.__CPM_SP866N | 0), corpi: (window.__CPM_FANGO866 | 0) }));
async function foto(page, nome) {
  if (!FOTO) return; await page.evaluate(() => { window.__CPM_FROZEN = true; }); await sleep(500);
  const cv = await page.$('canvas'); const dest = path.join(ROOT, 'docs', 'collaudo-po', `866-${nome}.jpg`);
  try { await (cv || page).screenshot({ path: dest, type: 'jpeg', quality: 82, timeout: 60000 }); console.log('  foto: ' + path.relative(ROOT, dest)); } catch (e) { console.log('  (foto non riuscita) ' + e.message.slice(0, 80)); }
  await page.evaluate(() => { window.__CPM_FROZEN = false; });
}
async function braccio(nome, { wx, tod, wk, rosso }) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 }, deviceScaleFactor: FOTO ? 2 : 1 });
  const page = await ctx.newPage(); await installCdnRoutes(page); const errs = [];
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript((o) => { window.__CPM_GLB = true; window.__CPM_TOD = o.tod; window.__CPM_WK866 = o.wk; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1;
    window.__CPM_MIN866 = 20; if (o.rosso) window.__CPM_NO_G866 = 1; }, { tod, wk, rosso });
  await openMatch(page, port, { name: 'Segni866', query: { cpmwx: wx } });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const r = { nome, errs };
  await forceSituation(page, SCENE[0], { settle: 900, choose: true }); await sleep(2500);
  r.m20 = await leggi(page); let nati0 = r.m20.fiatoNati | 0;
  if (FOTO && wx === 'rain') await foto(page, (rosso ? 'prima' : 'dopo') + '-20min');
  await page.evaluate(() => { window.__CPM_MIN866 = 85; }); await sleep(1500);
  r.m85 = await leggi(page);
  if (FOTO) await foto(page, (rosso ? 'prima' : 'dopo') + '-85min-' + wx);
  /* scene giocate con l'esito: cadute, scivolate e tuffi */
  let vivi = r.m85.fiatoVivi | 0, bonus = 0;
  for (const gi of SCENE.slice(1)) {
    try { await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(800);
      await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'fail'; window.__CPM_RESOLVE(0); }); } catch (e) {}
    const t0 = Date.now(); while (Date.now() - t0 < 6000) { await sleep(600); const z = await leggi(page); vivi = Math.max(vivi, z.fiatoVivi | 0); bonus = Math.max(bonus, z.bonusMax || 0); }
  }
  r.fine = await leggi(page); r.vivi = vivi; r.bonus = bonus; r.nati = (r.fine.fiatoNati | 0) - nati0;
  await ctx.close(); return r;
}
const g = []; const ok = (c, m) => { console.log(`  ${c ? '✓' : '✗'} ${m}`); if (!c) g.push(m); return c; };
const giudicaBagnato = (r, stampa) => { const out = []; const k = (c, m) => { out.push(c); if (stampa) ok(c, m); };
  k(r.m85.n >= 22 && (r.m85.nSporco | 0) >= 20 && !r.m85.err, `B1 shader del fango su ${r.m85.n} materiali · corpi letti ${r.m85.nSporco} · errore ${r.m85.err}`);
  k(r.m20.usura === 0 && r.m20.sporcoMed >= 0.05 && r.m20.sporcoMed <= 0.2, `B2 al 20': usura ${r.m20.usura} · fango medio ${r.m20.sporcoMed}`);
  k(r.m85.usura >= 0.6 && r.m85.sporcoMed >= 0.35 && r.m85.sporcoMed > r.m20.sporcoMed, `B3 all'85': usura ${r.m85.usura} · fango medio ${r.m85.sporcoMed} (max ${r.m85.sporcoMax})`);
  k(r.nati >= 10 && r.vivi >= 3, `B4 fiato: ${r.nati} sbuffi nati · ${r.vivi} vivi al massimo`);
  return out.every(Boolean); };
const wet = await braccio('bagnato', { wx: 'rain', tod: 'night', wk: 18 });
console.log('[bagnato] 20\' ' + JSON.stringify(wet.m20) + '\n          85\' ' + JSON.stringify(wet.m85) + '\n          fine ' + JSON.stringify(wet.fine));
giudicaBagnato(wet, true);
console.log(`  · B5 (dichiarato) fango in piu' per cadute/scivolate/tuffi: massimo ${wet.bonus.toFixed(3)}${wet.bonus > 0 ? '' : ' — nessuna caduta nelle scene giocate: non posso confermarlo da qui'}`);
ok(!wet.errs.length, `nessun errore di pagina (bagnato)${wet.errs.length ? ': ' + wet.errs[0] : ''}`);
const dry = await braccio('asciutto', { wx: 'sunny', tod: 'day', wk: 3 });
console.log('[asciutto] 85\' ' + JSON.stringify(dry.m85));
ok(dry.m85.sporcoMax === 0 && dry.fine.sporcoMax === 0, `A1 fango sull'asciutto: max ${dry.m85.sporcoMax}/${dry.fine.sporcoMax}`);
ok(dry.nati === 0 && dry.vivi === 0, `A2 niente fiato di giorno a settembre: ${dry.nati} nati`);
ok(dry.m85.usura >= 0.4 && dry.m85.usura <= 0.7 && dry.m85.usura < wet.m85.usura, `A3 usura dell'asciutto ${dry.m85.usura} (bagnato ${wet.m85.usura})`);
ok(!dry.errs.length, `nessun errore di pagina (asciutto)${dry.errs.length ? ': ' + dry.errs[0] : ''}`);
const verde = !g.length;
const red = await braccio('rosso', { wx: 'rain', tod: 'night', wk: 18, rosso: true });
const rossoVisto = !giudicaBagnato(red, false);
console.log(`[rosso __CPM_NO_G866] testimone ${JSON.stringify(red.m85)} · materiali ${red.m85.n} → ${rossoVisto ? 'il guardiano fallisce (visto)' : 'PASSA (il guardiano non vede)'}`);
await b.close(); srv.close();
console.log(`\nSEGNI-866: verde ${verde ? 'PASSA' : 'NON PASSA'} · rosso ${rossoVisto ? 'visto' : 'NON visto'}`);
process.exit(verde && rossoVisto ? 0 : 1);
