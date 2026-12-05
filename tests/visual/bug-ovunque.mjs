#!/usr/bin/env node
/* [giro esplorativo «bug ovunque», 05/12] GUARDIANO bug-ovunque — tre incoerenze fra schermate trovate giocando a 412x915.
     A  Carriera > Record di carriera: «Miglior livello» non sta mai sotto l'OVR attuale (salvataggio save-c177-s5w20:
        OVR 74, records.topOvr 72 → prima mostrava 72 accanto a «OVR massimo raggiunto 74»).
     B  Partita chiave (partitaChiave163) e scheda «Prossima»: «Sfida alla capolista» solo contro la 1ª; contro 2ª/3ª
        «Sfida a una delle prime tre». Si interroga la funzione vera su una classifica costruita dalla sonda.
     C  Profilo: il gradino del ruolo dice «nelle ultime 5» (la media mostrata e' quella delle ultime 5, non la stagionale).
     S  statico: nessun importo «toLocaleString("it-IT")}€ a settimana» (8000€ accanto a «€1,6 mila»).
   Bracci: VERDE deve passare A, B, C; ROSSO (window.__CPM_NO_GBUG1 + __CPM_NO_GBUG2) deve essere bocciato su A e B.
   «Non giudicato» = rosso. Uscita 0 solo con verde ok E rosso bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node bug-ovunque.mjs */
import fs from 'node:fs';
import { ROOT, startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apri, entraCarriera } from './giro195-schermate.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const DUMP = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const LS = DUMP['cpm-v3'] ? DUMP : { 'cpm-v3': JSON.stringify(DUMP) };
const src = ['src/18-career-app.jsx', 'src/08-panchina-derby-meteo-cori.jsx'].map(f => fs.readFileSync(ROOT + '/' + f, 'utf8')).join('\n');
const statOk = !/toLocaleString\("it-IT"\)\}€ a settimana/.test(src);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const esito = {};
try {
  for (const braccio of ['verde', 'rosso']) {
    const init = braccio === 'rosso' ? () => { window.__CPM_NO_GBUG1 = true; window.__CPM_NO_GBUG2 = true; } : null;
    const { ctx, page, errs } = await apri(b, 412, 915, { ls: LS, init });
    const r = {};
    try {
      await entraCarriera(page, port);
      await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} });
      await page.evaluate(() => window.__CPM_CAREER.goTab('profile')); await sleep(900);
      const t = await page.evaluate(() => { document.querySelectorAll('[data-fisarmonica],details').forEach(d => { try { d.open = true; } catch (e) {} }); return document.body.innerText; });
      /* la fisarmonica «Record di Carriera» si apre col tocco sul titolo */
      await page.evaluate(() => { const el = [...document.querySelectorAll('button,div')].find(e => /^Record di Carriera/i.test((e.innerText || '').trim()) && e.innerText.length < 40); if (el) el.click(); }); await sleep(600);
      const t2 = await page.evaluate(() => document.body.innerText);
      const ovr = await page.evaluate(() => window.__CPM_CAREER.snapshot().ovr);
      const m = t2.match(/Miglior livello\s*\n\s*(\d+)/i);
      r.A = m ? [+m[1] >= ovr, `miglior livello ${m[1]} · OVR ${ovr}`] : [false, 'non giudicato: «Miglior livello» non trovato'];
      r.C = [/nelle ultime 5/.test(t + t2), /nelle ultime 5/.test(t + t2) ? 'gradino: «nelle ultime 5»' : 'gradino senza «nelle ultime 5»'];
      const k = await page.evaluate(() => {
        const st = (n) => Array.from({ length: 18 }, (_, i) => ({ id: 'x' + i, n: 'C' + i, pts: 60 - i * 2, gd: 0, gf: 0 }));
        const p = { club: { id: 'x9', n: 'C9' }, standings: st() };
        return { terza: partitaChiave163(p, { opponentId: 'x2', opponentName: 'C2' }), prima: partitaChiave163(p, { opponentId: 'x0', opponentName: 'C0' }) };
      });
      r.B = [/prime tre/.test(k.terza || '') && /capolista/.test(k.prima || ''), `3ª: «${k.terza}» · 1ª: «${k.prima}»`];
    } catch (e) { r.A = [false, 'errore: ' + String(e.message).slice(0, 160)]; }
    if (errs.length) r.A = [false, 'pageerror: ' + errs[0]];
    esito[braccio] = r; await ctx.close();
  }
} finally { await b.close(); srv.close(); }
for (const br of ['verde', 'rosso']) for (const [id, [ok, msg]] of Object.entries(esito[br])) console.log(`${br.toUpperCase()} ${id} ${ok ? 'ok' : 'NO'} — ${msg}`);
console.log(`STATICO S ${statOk ? 'ok' : 'NO'} — importi settimanali col formato del gioco`);
const verdeOk = statOk && ['A', 'B', 'C'].every(x => esito.verde[x] && esito.verde[x][0]);
const rossoBocciato = esito.rosso.A && !esito.rosso.A[0] && esito.rosso.B && !esito.rosso.B[0];
console.log(`VERDE ${verdeOk ? 'ok' : 'ROSSO'} · ROSSO ${rossoBocciato ? 'bocciato (giusto)' : 'PASSA (il guardiano non vede)'}`);
process.exit(verdeOk && rossoBocciato ? 0 : 1);
