#!/usr/bin/env node
/* [giro 716 — PO-854, decisione PO 07/12 13:13 «Si', aspetta sempre la ripresa»] GUARDIANO «DOPO "CONTINUA" LA SCENA SUCCESSIVA
   ASPETTA SEMPRE CHE IL GIOCO RIPRENDA». Rosso __CPM_NO_G716 (src/15: con una scena pronta al primo battito dopo una scena chiusa, la
   scena aspetta il battito in cui il motore riprende; l'occasione del battito prima si lascia cadere, salvo il rigore).
   Misura: la partita vera parte (minuto >= 3), si forza una scena di indice basso (gi2: lascia libero il posto della scena successiva,
   misura del giro 653), la si risolve e sul tocco di «Continua» si arma il gancio __CPM_APRI653 (giro 653): al primo battito la scena
   successiva trova un fatto, come quando l'occasione del battito prima e' rimasta valida (in partita vera 1 scena su 11, sonda misura-653).
   Per ogni giro: testimone __CPM_R716 (scena pronta prima della ripresa, rinviata o no), testimone __CPM_RIP202 (la ripresa del motore
   dopo la scena) e la fase in cui la ripresa arriva.
     VERDE: almeno 3 scene pronte prima della ripresa: tutte rinviate, e per tutte la ripresa arriva in gioco (nessun hl_intro prima).
     ROSSO: almeno 3 scene pronte: nessuna rinviata, e la scena successiva si apre prima della ripresa.
     Meno del minimo: NON GIUDICATO = rosso.
   Uso: node ripresa-716.mjs · CPM_SOLO=verde|rosso · CPM_GIRI=6 (si ferma appena ha 3 casi) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
const SOLO = process.env.CPM_SOLO || '', GIRI = +(process.env.CPM_GIRI || 6), MIN = 3;
async function braccio(b, port, flags, nome) {
  const ctx = await b.newContext({ viewport: { width: 800, height: 450 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript((fl) => { window.__CPM_GLB = false; window.__CPM_REC = true; (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
  await openMatch(page, port, { name: nome, skipLoadAll: true });
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing' && ((window.__CPM_STATE && window.__CPM_STATE().minute) | 0) >= 3, null, { timeout: 120000 }).catch(() => {});
  const casi = [];
  for (let g = 0; g < GIRI && casi.length < MIN; g++) {
    await page.evaluate(() => { window.__CPM_FROZEN = false; window.__CPM_APRI653 = 0; });
    await forceSituation(page, 2, { settle: 900, choose: true }); await sleep(1200);
    await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'fail'; window.__CPM_RESOLVE(0); }); await sleep(3500);
    const r0 = await page.evaluate(() => { window.__CPM_R716 = []; window.__CPM_FORCED_MODE = false; window.__CPM_APRI653 = 1;
      const b = document.querySelector('[data-cpm="continua-hl-v2"]') || document.querySelector('[data-cpm="esito"]'); if (b) b.click(); return (window.__CPM_RIP202 || []).length; });
    const fasi = []; let rip = null, apre = null; const t0 = Date.now();
    while (Date.now() - t0 < 20000) { await sleep(100);
      const s = await page.evaluate(() => ({ ph: window.__CPM_PHASE && window.__CPM_PHASE(), r: (window.__CPM_RIP202 || []).length, m: (window.__CPM_STATE && window.__CPM_STATE().minute) | 0 }));
      if (fasi[fasi.length - 1] !== s.ph) fasi.push(s.ph);
      if (rip == null && s.r > r0) rip = { ph: s.ph, m: s.m };
      if (apre == null && /^hl_(intro|move|choose)$/.test(s.ph)) apre = { m: s.m, rip: !!rip }; /* prima di «Continua» la fase e' hl_result: ogni altra fase hl_ e' la scena nuova */
      if (rip && (apre != null || Date.now() - t0 > 6000)) break; if (apre != null && Date.now() - t0 > 8000) break; }
    const R = await page.evaluate(() => window.__CPM_R716 || []);
    const p = R.find(x => !x.ang) || null;
    console.log(`[${nome}]   giro ${g + 1} · fasi ${fasi.join('>')} · scena pronta ${p ? (p.rinv ? 'rinviata' : 'NON rinviata') + ' (' + p.min + "')" : 'no'} · ripresa ${rip ? 'scritta (fase ' + rip.ph + ')' : 'non scritta'} · scena nuova ${apre != null ? 'aperta ' + (apre.rip ? 'dopo la ripresa' : 'PRIMA della ripresa') : 'no'}`);
    if (p) casi.push({ rinv: !!p.rinv, apreSenzaRip: apre != null && !apre.rip });
    await page.evaluate(() => { window.__CPM_APRI653 = 0; });
    if (/^hl_/.test(await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()))) { await page.evaluate(() => { window.__CPM_FORCED_MODE = true; }); }
  }
  await ctx.close(); return { casi, errori };
}
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  const { casi, errori } = await braccio(b, port, rosso ? '__CPM_NO_G716' : '', 'Rip716' + nome);
  console.log(`[${nome}] scene pronte prima della ripresa: ${casi.length} · rinviate ${casi.filter(c => c.rinv).length} · aperte prima della ripresa ${casi.filter(c => c.apreSenzaRip).length}`);
  if (errori.length) motivi.push('errori di pagina: ' + errori[0]);
  if (casi.length < MIN) motivi.push(`non giudicato: ${casi.length} scene pronte prima della ripresa (servono ${MIN})`);
  else if (!rosso) { const no = casi.filter(c => !c.rinv || c.apreSenzaRip); if (no.length) motivi.push(`${no.length} su ${casi.length} aperte prima della ripresa`); }
  else { if (casi.some(c => c.rinv) || !casi.some(c => c.apreSenzaRip)) motivi.push('col rosso la scena aspetta: l\'interruttore non spegne'); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione la scena nuova parte prima della ripresa' : 'la scena successiva aspetta sempre la ripresa del gioco'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ ripresa-716 ROSSO' : '\n✅ ripresa-716 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
