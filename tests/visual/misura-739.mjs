#!/usr/bin/env node
/* SONDA giro 739 (PO-984) — «cancellare il vecchio replay non cambia la partita».
   Gioca la STESSA partita (banco, autoplay a seme fisso) sulla pagina di due cartelle — quella di prima
   (CPM_PRIMA=<cartella con CARRIER-MANAGER-AV.html>) e questa — e confronta, per ogni seme:
   righe di cronaca (minuto|testo), esiti degli highlight (__CPM_TIMELINE ActionResolved) e tabellone.
   Uso: CPM_PRIMA=/tmp/main CPM_SEMI=11,222,3333 node misura-739.mjs   (uscita 0 = tutto identico) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, ROOT } from './lib/harness.mjs';
const PRIMA = process.env.CPM_PRIMA; if (!PRIMA) { console.error('serve CPM_PRIMA'); process.exit(2); }
const SEMI = (process.env.CPM_SEMI || '11,222,3333').split(',').map(Number);
const TETTO = +(process.env.CPM_TETTO || 300000);
const b = await launchBrowser();
async function partita(port, seme) {
  const page = await b.newPage({ viewport: { width: 900, height: 900 } });
  await installCdnRoutes(page); const errs = [];
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 100)));
  await page.addInitScript(() => { window.__CPM_GLB = false; window.__CPM_TXT487 = null; try { localStorage.setItem('cpm-match-speed', '2'); } catch (e) {} });
  await openMatch(page, port, { skipLoadAll: true });
  await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 350 }), seme);
  const t0 = Date.now(); let finita = false;
  while (Date.now() - t0 < TETTO) { await sleep(500);
    const ph = await page.evaluate(() => { try { return window.__CPM_PHASE ? window.__CPM_PHASE() : null; } catch (e) { return null; } });
    if (ph === 'ended' || ph === 'ceremony') { finita = true; break; } }
  const r = await page.evaluate(() => ({
    txt: (window.__CPM_TXT487 || []).map(x => `${x.m}|${(x.txt || '').slice(0, 40)}`),
    esiti: (window.__CPM_TIMELINE ? window.__CPM_TIMELINE() : []).filter(e => e && (e.type === 'ActionResolved' || e.t === 'ActionResolved' || e.ev === 'ActionResolved')).map(e => JSON.stringify([e.intent, e.label, e.ok, e.key])),
    score: window.__CPM_SCORE ? window.__CPM_SCORE() : null }));
  await page.close(); return { ...r, finita, errs };
}
const sA = await startServer(PRIMA), sB = await startServer(ROOT);
let diff = 0, cieco = 0;
for (const s of SEMI) {
  const a = await partita(sA.address().port, s), c = await partita(sB.address().port, s);
  const ug = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);
  const okT = ug(a.txt, c.txt), okE = ug(a.esiti, c.esiti), okS = JSON.stringify(a.score) === JSON.stringify(c.score);
  if (!a.finita || !c.finita || a.txt.length < 6) cieco++;
  if (!(okT && okE && okS)) diff++;
  console.log(`seme ${s}: cronaca ${a.txt.length}/${c.txt.length} ${okT ? '=' : '≠'} · esiti HL ${a.esiti.length}/${c.esiti.length} ${okE ? '=' : '≠'} · tabellone ${JSON.stringify(a.score)} / ${JSON.stringify(c.score)} ${okS ? '=' : '≠'} · fischio ${a.finita}/${c.finita} · errori pagina ${a.errs.length}/${c.errs.length}`);
  if (!okT) { const i = a.txt.findIndex((v, k) => v !== c.txt[k]); console.log('  prima differenza', i, a.txt[i], '|', c.txt[i]); }
}
await b.close(); sA.close(); sB.close();
console.log(diff || cieco ? `RISULTATO: ${diff} semi diversi, ${cieco} non giudicati` : `RISULTATO: ${SEMI.length} semi identici`);
process.exit(diff || cieco ? 1 : 0);
