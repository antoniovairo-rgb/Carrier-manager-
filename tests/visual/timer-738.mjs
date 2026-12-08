#!/usr/bin/env node
/* GUARDIANO giro 738 (PO-886) — UN TIMER DI SCELTA RISOLVE SOLO LA SUA SCENA.

   Misurato (tiri-367, rigore gi5 forzato su una partita in corso, sonda del giro 738, 3 corse su 9 con due processi a vuoto): il timer
   di scelta («il difensore anticipa», src/15) della scena precedente scadeva nel varco fra `__CPM_FORCE_SIT` (che rimette a falso la
   guardia _hlActionFiredRef) e il commit di React che lo cancella, e risolveva la scena FORZATA con l'azione peggiore della scena vecchia
   (esito «intercepted», variante cucchiaio). Il rigore partiva senza la correzione 393 e usciva a 0,03-0,21 m dal palo: era il rosso
   intermittente di tiri-367 sul verde (giro 715) e una parte dell'instabilita' del rosso 393 (giro 680).

   Provocazione deterministica: si forza la scena A (gi8, tiro da fuori, non e' un piazzato: il timer si arma) in scelta; la funzione del suo
   timer si cattura all'armo (setTimeout avvolto, sola lettura), poi in UN compito si forza la scena B (gi5, rigore) e si chiama quella
   funzione, come farebbe il browser se il timer scadesse prima del commit che lo cancella. Con lo scheduler vero (thread occupato oltre la
   scadenza e forzatura in un messaggio successivo) il varco si apriva 2 volte su 6: non e' una prova del rosso.
   VERDE: nessun «ActionTimeout» dopo la forzatura di B, la scena B resta in scelta e si risolve con l'azione scelta dalla sonda.
   ROSSO (window.__CPM_NO_G738): il timer di A risolve B in ogni corsa.
     CPM_CHROME=… node timer-738.mjs     CPM_RIP=n (corse per braccio, default 3)   CPM_SOLO=verde|rosso */
import { startServer, launchBrowser, installCdnRoutes, openMatch, matchPhase, sleep } from './lib/harness.mjs';

const RIP = +(process.env.CPM_RIP || 3), SOLO = process.env.CPM_SOLO || '';
async function corsa(port, rosso) {
  const b = await launchBrowser(); const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
    page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
    await page.addInitScript(r => { if (r) window.__CPM_NO_G738 = 1;
      /* cattura del timer di scelta (l'unico setTimeout del gioco che emette «ActionTimeout»): solo lettura, il timer resta quello del gioco */
      const st = window.setTimeout; window.setTimeout = function (fn, ms, ...a) { const id = st.call(this, fn, ms, ...a); try { if (typeof fn === 'function' && String(fn).includes('ActionTimeout')) window.__CPM_T738 = { fn, id, ms }; } catch (e) {} return id; }; }, rosso);
    await openMatch(page, port, { name: 'Timer738' });
    if (!await page.evaluate(() => window.__CPM_FORCE_SIT(8, true))) return { ng: 'forzatura di A fallita' };
    const t0 = Date.now(); let ph = null; while (Date.now() - t0 < 30000) { ph = await matchPhase(page); if (ph === 'hl_choose') break; await sleep(100); }
    if (ph !== 'hl_choose') return { ng: `scena A non in scelta (${ph})` };
    await sleep(400); /* il timer si arma nell'effetto dopo il commit di hl_choose */
    const ok = await page.evaluate(() => { /* il varco, provocato senza dipendere dall'ordine dei compiti del browser: la forzatura di B e, nello
        stesso compito, il timer di A che scade (la sua funzione catturata all'armo, chiamata come la chiamerebbe il browser se scadesse prima
        del commit di React che lo cancella). Misurato prima con lo scheduler vero del browser: il varco si apriva 2 volte su 6. */
      const T = window.__CPM_T738; if (!T) return 'timer di A non catturato';
      const ok = window.__CPM_FORCE_SIT(5, true); T.fn(); return ok; });
    if (typeof ok === 'string') return { ng: ok };
    if (!ok) return { ng: 'forzatura di B fallita' };
    await sleep(2500);
    const r = await page.evaluate(() => { const tl = window.__CPM_TIMELINE ? window.__CPM_TIMELINE() : []; const iF = tl.map(e => e.type === 'HighlightForced' && e.gi === 5).lastIndexOf(true);
      return { iF, dopo: iF < 0 ? null : tl.slice(iF + 1).map(e => e.type), ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null }; });
    if (r.iF < 0) return { ng: 'forzatura di B non registrata' };
    const timeout = r.dopo.includes('ActionTimeout'), risolta = r.dopo.includes('ActionResolved');
    let scelta = null;
    if (!timeout) { await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'fail'; window.__CPM_FORCE_KIND = 'wide'; window.__CPM_RESOLVE(0); }); await sleep(1500);
      scelta = await page.evaluate(() => { const tl = window.__CPM_TIMELINE(); const e = tl.filter(x => x.type === 'ActionResolved').pop(); return e ? { label: e.label, key: e.key } : null; }); }
    return { timeout, risolta, ph: r.ph, dopo: r.dopo, scelta, errs };
  } catch (e) { return { ng: 'errore: ' + String(e.message || e).split('\n')[0].slice(0, 100) }; } finally { await b.close().catch(() => {}); }
}

const srv = await startServer(); const port = srv.address().port; const righe = []; let esito = 0;
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  for (let k = 0; k < RIP; k++) { const o = await corsa(port, rosso);
    console.log(`  [${nome}] corsa ${k + 1}: ` + (o.ng ? 'NON GIUDICATA: ' + o.ng : `dopo la forzatura di B: ${o.dopo.join(' → ') || '—'} · fase ${o.ph}${o.scelta ? ` · risolta dalla sonda: «${o.scelta.label}» (${o.scelta.key})` : ''}${o.errs.length ? ' · errore di pagina ' + o.errs[0] : ''}`));
    if (o.ng) { motivi.push(`corsa ${k + 1} non giudicata (${o.ng})`); continue; }
    if (o.errs.length) motivi.push(`corsa ${k + 1}: errore di pagina ${o.errs[0]}`);
    if (rosso) { if (!o.timeout) motivi.push(`corsa ${k + 1}: il timer della scena A non ha risolto B (il rosso non riproduce)`); }
    else { if (o.timeout) motivi.push(`corsa ${k + 1}: il timer della scena A ha risolto la scena B`);
      else if (!o.scelta || o.scelta.key !== 'wide') motivi.push(`corsa ${k + 1}: la scena B non si risolve con la scelta della sonda (${o.scelta ? o.scelta.key : 'nessun esito'})`); } }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? `il timer della scena precedente risolve la scena forzata in ${RIP} corse su ${RIP}` : `in ${RIP} corse su ${RIP} la scena forzata resta alla sonda`}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ timer-738 ROSSO' : '\n✅ timer-738 VERDE (verde + rosso)');
srv.close(); setTimeout(() => process.exit(esito), 200);
