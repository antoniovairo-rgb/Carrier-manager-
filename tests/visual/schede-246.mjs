#!/usr/bin/env node
/* [giro 19 PO-246] GUARDIANO: la scheda del mister lasciata senza risposta si chiude da sola e la sua scelta ARRIVA AL MOTORE.
   Collaudo 165 N2: una scheda a schermo dal 54' al 76' e l'ultima (78') aperta fino al fischio senza arrivare al motore.
   Partita vera (save-194 come interazioni-226), pilota seedato, nessuna risposta alle schede, timer di scadenza corto (__CPM_SCMS681).
   Due bracci di misura:
     · GIOCATORE (__CPM_SCFREEZE_TEST=1: il pilota rispetta il blocco del cronometro come una persona): minuti di gioco trascorsi
       con la scheda aperta (atteso 0) e schede arrivate al motore;
     · PILOTA (come la sonda del collaudo 165: il pilota salta il blocco) : stessa misura, il cronometro corre con la scheda aperta.
   ESITO DELLA MISURA (giro 19): il difetto del collaudo nasce dal PILOTA, che per costruzione salta il blocco del cronometro
   (src/15, gate del clock: `__CPM_AUTOPLAY_ON` senza `__CPM_SCFREEZE_TEST`); con il blocco attivo la partita si ferma finche' la scheda
   non e' scelta (timer 35 s) e la scelta arriva al motore. Il braccio PILOTA si stampa ma non si giudica (CPM_PILOTA=0 lo salta).
   VERDE (braccio giocatore): 0-1 minuti a scheda aperta e ogni scheda arriva al motore (__CPM_S259.scelte; con CPM_226=1 __CPM_INT226.scelte).
   ROSSO (__CPM_NO682F, l'interruttore esistente che toglie il blocco): il cronometro corre con la scheda aperta (> 1 minuto, oltre la tolleranza del verde).
   [giro 44] PERCHE' ERA ROSSO (anche sulla 169): STRUMENTO, non gioco. Misurato con sonda-246-stallo.mjs: braccio giocatore fermo al 55'
   con la scheda a schermo, timer armati 1 / scaduti 0, per sempre. Il giro 18 (__CPM_NO_ORD18) ha spostato la scelta automatica, SOTTO
   AUTOPLAY, dal timer reale al battito del cronometro; ma questo braccio ferma il cronometro (__CPM_SCFREEZE_TEST) → nessun battito,
   timer muto, stallo che esiste solo nella sonda. Con __CPM_NO_ORD18 (il timer reale sceglie, come per una persona): partita finita,
   2/2 scelte al motore. Il gioco vero (niente autoplay) usa gia' il timer reale. Ora il guardiano arma __CPM_NO_ORD18 nei bracci
   giocatore e rosso, e custodisce il sistema VIVO (PO-259, __CPM_S259.scelte); CPM_226=1 lo riporta sulle schede 226 (sotto il rosso 259).
   Il braccio PILOTA non si gioca piu' di default (CPM_PILOTA=1 per stamparlo).
   Uso: node schede-246.mjs  (CPM_PARTITE=1, CPM_SPEED=4, CPM_SCMS=6000) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-194-primavera-w38.json', import.meta.url)));
const SALTO = process.env.CPM_SALTO !== '0', SALTO_DA = +(process.env.CPM_SALTO_DA || 10), SALTO_A = +(process.env.CPM_SALTO_A || 68), SALTO_PT = (process.env.CPM_SALTO_PT || '0-1').split('-').map(Number);
const NP = +(process.env.CPM_PARTITE || 1), SPEED = process.env.CPM_SPEED || '4', SCMS = +(process.env.CPM_SCMS || 6000), TETTO = 420000;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function partita(i, braccio, rosso) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
  const save = JSON.parse(JSON.stringify(SAVE)); save.player.name = 'Guard246 ' + ['Rossi', 'Bianchi', 'Verdi', 'Neri'][i % 4] + i;
  await page.addInitScript((o) => { window.__CPM_GLB = false; window.__CPM_PRESENT = 1; window.__CPM_NO_STILI = 1; /* [giro 67 PO-098] lo scenario e' la partita della 172 (fantasista): con lo stile Regista la partita cambia e le schede del finale non nascono */ if (o.s226) window.__CPM_NO_SCHEDE259 = 1;/* [giro 44] di default il sistema vivo (259); CPM_226=1 = schede 226 */ if (o.freeze || o.rosso) window.__CPM_NO_ORD18 = 1;/* [giro 44] la scelta automatica la prende il timer reale, come per una persona: col cronometro fermo il battito del giro 18 non arriva mai */ window.__CPM_SCMS681 = o.scms; if (o.freeze) window.__CPM_SCFREEZE_TEST = 1; if (o.rosso) window.__CPM_NO682F = 1;
    localStorage.setItem('cpm-match-speed', o.speed); localStorage.setItem('cpm-v3', JSON.stringify(o.save)); }, { save, rosso, speed: SPEED, scms: SCMS, freeze: braccio === 'giocatore', s226: process.env.CPM_226 === '1' });
  const out = { i, braccio, rosso, finita: false, aperte: [] };
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 });
    await sleep(1200); try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }).catch(() => {});
    await sleep(2500); try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
    await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), 2460 + i * 37);
    const t1 = Date.now(); let cur = null;
    while (Date.now() - t1 < TETTO) { await sleep(400);
      const d = await page.evaluate(() => { const el = document.querySelector('[data-cpm="pop919"]'); return { ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null, ck: window.__CPM_CLOCK ? window.__CPM_CLOCK() : null, sc: el ? (el.innerText || '').slice(0, 40) : null }; });
      /* [giro 280] SCENARIO PROVOCATO (PO-311: «cio' che il gioco non produce si provoca dalla sonda»). Sulla 197 la partita di questo
         salvataggio va 0-1 al 30' e 0-2 dal 60' e, per regola (INT259.FATTI, src/14), con due gol di scarto non nasce nessuna scheda:
         braccio verde cieco. Ora, dopo SALTO_DA minuti di partita vera, l'orologio va a SALTO_A col punteggio SALTO_PT (eroe = home)
         via __CPM_SALTA297 (solo ?cpmtest=1), lo stesso varco di lib/fischio-270.mjs: da 0-1 al 70' nasce «sotto_finale». Una sola
         volta, uguale nei due bracci; nessuna riga di src/ toccata. CPM_SALTO=0 torna allo scenario del giro 44 (cieco sulla 197). */
      if (SALTO && !out.salto && !d.sc && d.ph === 'playing' && (d.ck | 0) >= SALTO_DA) {
        out.salto = await page.evaluate(([a, h, aw]) => { const p = window.__CPM_SCORE ? window.__CPM_SCORE() : null; const ok = window.__CPM_SALTA297 ? window.__CPM_SALTA297(a, h, aw) : false; return { prima: p, ok }; }, [SALTO_A, SALTO_PT[0], SALTO_PT[1]]).catch(e => ({ ok: false, err: String(e.message).slice(0, 80) }));
        out.salto.daMin = d.ck; }
      if (d.sc && !cur) cur = { da: d.ck, a: d.ck, t: (d.sc || '').replace(/\s+/g, ' ') };
      else if (d.sc && cur) cur.a = d.ck;
      else if (!d.sc && cur) { out.aperte.push(cur); cur = null; }
      if (d.ph === 'ended' || d.ph === 'ceremony') { if (cur) { cur.alFischio = true; out.aperte.push(cur); cur = null; } out.finita = true; break; } }
    await sleep(1500);
    const W = await page.evaluate(() => ({ w: (window.__CPM_S259 && window.__CPM_S259.schede.length) ? { schede: window.__CPM_S259.schede, scelte: window.__CPM_S259.scelte.map(s => ({ id: s.fatto, min: s.min, auto: s.auto })) } : (window.__CPM_INT226 || { schede: [], scelte: [] }), tmr: window.__CPM_SC681_TMR | 0, fire: window.__CPM_SC681_FIRE | 0, clr: window.__CPM_SC681_CLR | 0 }));
    out.punteggio = await page.evaluate(() => window.__CPM_SCORE ? window.__CPM_SCORE() : null).catch(() => null);
    out.schede = (W.w.schede || []).length; out.scelte = (W.w.scelte || []).map(s => s.id + '@' + s.min + (s.auto ? 'a' : '')); out.tmr = W.tmr; out.fire = W.fire;
    out.mostrate = out.aperte.length; out.maxMinDom = Math.max(0, ...out.aperte.map(a => (a.a | 0) - (a.da | 0)));
    /* [giro 280] misura ALLA SORGENTE (lezione 7.487): minuto in cui il motore fa nascere la scheda → minuto in cui la scelta arriva.
       Il campionamento del DOM ogni 400 ms puo' vedere la scheda un minuto dopo la nascita (misurato: «71-72» nel rosso con nascita 70,
       scelta 72): il valore giudicato e' il maggiore dei due, in tutti e due i bracci; soglia invariata (> 1). */
    const usate = new Set(); out.maxMinMot = Math.max(0, ...(W.w.scelte || []).map(c => { const k = (W.w.schede || []).findIndex((x, j) => !usate.has(j) && x.fatto === c.id && (x.min | 0) <= (c.min | 0)); if (k < 0) return 0; usate.add(k); return (c.min | 0) - (W.w.schede[k].min | 0); }));
    out.maxMin = Math.max(out.maxMinDom, out.maxMinMot);
  } catch (e) { out.errore = String(e.message).slice(0, 160); }
  out.errori = errs.slice(0, 3); await page.close(); return out;
}
const R = [];
/* [giro 625 PO-800] VIVAIO per il braccio rosso: dalla 7.999.250 nella partita p0 la scheda del salto nasce al 70' a ridosso di una scena
   e la scelta automatica arriva al 71': col blocco tolto il cronometro corre 1 minuto, dentro la tolleranza del verde → «il difetto non si
   vede» (treno grande del 5/12 e banco). Come il giro 603: il rosso gioca p0, poi altri nomi (p1, p2, …, fino a CPM_TENT625) finche' una
   partita mostra il cronometro che corre oltre 1 minuto. Il verde resta p0..CPM_PARTITE-1. Soglie invariate. */
const TENT625 = +(process.env.CPM_TENT625 || 8);
/* ordine del rosso: prima p2 (sulla 7.999.254 scheda aperta 7'-11' col blocco tolto: 4 minuti), poi gli altri */
const ORD625 = [2, ...Array.from({ length: Math.max(NP, TENT625) }, (_, j) => j).filter(j => j !== 2)];
for (const rosso of [false, true]) for (const br of ['giocatore', 'pilota']) for (let ii = 0; ii < (rosso ? ORD625.length : NP); ii++) { const i = rosso ? ORD625[ii] : ii;
  if (br === 'pilota' && (rosso || process.env.CPM_PILOTA !== '1')) continue;
  if (rosso && R.some(o => o.rosso && o.maxMin > 1)) break;
  const o = await partita(i, br, rosso); R.push(o);
  console.log((rosso ? 'ROSSO ' : 'VERDE ') + br + ' p' + i + ' · fine ' + o.finita + ' · schede a schermo ' + o.mostrate + ' · arrivate al motore ' + (o.scelte || []).length + ' ' + JSON.stringify(o.scelte) + ' · minuti a scheda aperta max ' + o.maxMin + ' (schermo ' + o.maxMinDom + ' · motore ' + o.maxMinMot + ')' + ' · aperte ' + JSON.stringify((o.aperte || []).map(a => a.da + '-' + a.a + (a.alFischio ? ' FISCHIO' : ''))) + ' · timer armati/scaduti ' + o.tmr + '/' + o.fire + ' · salto ' + (o.salto ? o.salto.daMin + "'→" + SALTO_A + "' " + SALTO_PT.join('-') + (o.salto.ok ? '' : ' FALLITO') : 'no') + ' · finale ' + (o.punteggio ? o.punteggio.home + '-' + o.punteggio.away : '?') + (o.errore ? ' · ERRORE ' + o.errore : '') + (o.errori.length ? ' · pageerror ' + o.errori.join(' | ') : ''));
}
await b.close(); srv.close();
const g = [], V = R.filter(o => !o.rosso && o.braccio === 'giocatore'), Ro = R.filter(o => o.rosso);
const persa = o => (o.mostrate || 0) > (o.scelte || []).length || (o.aperte || []).some(a => a.alFischio);
V.forEach(o => { if (!o.finita) g.push('verde p' + o.i + ': partita non finita'); if (persa(o)) g.push('verde p' + o.i + ': scheda persa (' + o.mostrate + ' a schermo, ' + (o.scelte || []).length + ' al motore)');
  if (o.maxMin > 1) g.push('verde p' + o.i + ': il cronometro corre con la scheda aperta (' + o.maxMin + ' minuti)'); if (o.errori.length) g.push('verde: errori di pagina'); });
if (SALTO) R.forEach(o => { if (!o.salto || !o.salto.ok) g.push((o.rosso ? 'rosso' : 'verde') + ' p' + o.i + ': salto di scenario non avvenuto, non giudicato'); });
if (!V.some(o => o.mostrate > 0)) g.push('verde: nessuna scheda comparsa, guardiano cieco');
if (!Ro.some(o => o.maxMin > 1)) g.push('rosso: il cronometro non corre con la scheda aperta, il difetto non si vede');/* [giro 44] soglia = oltre la tolleranza del verde (1): misurato 3 minuti col rosso (71-74), 0 col verde */
if (g.length) { console.log('❌ schede-246'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ schede-246 verde (col blocco la partita aspetta la scheda e la scelta arriva al motore) e il rosso si vede');
