#!/usr/bin/env node
/* [giro 555 · PO-750] GUARDIANO banco-sw-555: il banco gira senza service worker.
   Dal giro 549, in sessione cloud, i guardiani che RICARICANO o RIAPRONO la pagina nello stesso contesto (prossima-456,
   collaudo-471) cadevano in Timeout: dopo il primo caricamento il service worker del gioco (sw.js, registrato al «load»)
   serve le richieste ai CDN fuori dalle rotte di installCdnRoutes. Rimedio in UN punto: launchBrowser (lib/harness.mjs)
   fa nascere ogni contesto con serviceWorkers:'block', salvo chi dichiara serviceWorkers da se'.
     A  statico: launchBrowser contiene il blocco 555; i controlli che giudicano il service worker (sw-cache-120,
        misura-430) dichiarano serviceWorkers:'allow' (altrimenti misurerebbero un service worker spento);
     B  dinamico: contesto SENZA opzione → pagina caricata, attesa del «load», ricarica: nessun service worker registrato
        e ricarica sotto 30 s; contesto con serviceWorkers:'allow' → il gioco registra sw.js (prova che l'eccezione vale).
   Rosso: CPM_ROSSO=1 → lancia lo stesso controllo con CPM_NO_G555=1 (contesti come prima): A1 e B1 devono diventare rossi.
   «Non giudicato» = rosso. */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const QUI = path.dirname(fileURLToPath(import.meta.url));
if (process.env.CPM_ROSSO === '1' && !process.env.__CPM_FIGLIO555) {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { stdio: 'inherit', env: { ...process.env, CPM_NO_G555: '1', __CPM_FIGLIO555: '1' } });
  if (r.status === 0) { console.log('banco-sw-555 ROSSO NON RIPRODOTTO: col blocco spento il controllo resta verde'); process.exit(1); }
  console.log(`banco-sw-555 ROSSO RIPRODOTTO: col blocco spento il controllo esce ${r.status}`); process.exit(0);
}
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');

const esiti = [];
const ok = (k, b, d) => { esiti.push({ k, b: !!b }); console.log(`${b ? 'OK ' : 'NO '} ${k} · ${d}`); };

/* A — statico */
const harness = fs.readFileSync(path.join(QUI, 'lib', 'harness.mjs'), 'utf8');
const corpoLB = (harness.split('export async function launchBrowser')[1] || '').split('\nexport ')[0];
const spento = process.env.CPM_NO_G555 === '1' || process.env.__CPM_NO_G555 === '1';
ok('A1 launchBrowser blocca il service worker di default', /serviceWorkers: 'block'/.test(corpoLB) && /CPM_NO_G555/.test(corpoLB) && !spento,
  spento ? 'interruttore CPM_NO_G555 acceso' : 'blocco 555 presente nel corpo di launchBrowser');
for (const f of ['sw-cache-120.mjs', 'misura-430.mjs']) {
  const s = fs.readFileSync(path.join(QUI, f), 'utf8');
  ok(`A2 ${f} dichiara serviceWorkers:'allow'`, /serviceWorkers: *'allow'/.test(s), 'giudica il service worker: fuori dal blocco');
}

/* B — dinamico */
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
async function prova(opz) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, ...opz }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const regs = async () => page.evaluate(async () => { try { return (await navigator.serviceWorker.getRegistrations()).length; } catch (e) { return -1; } });
  let reg = -1, ms = -1, err = '';
  try {
    await page.goto(URL0, { waitUntil: 'load', timeout: 60000 });
    for (let i = 0; i < 40; i++) { reg = await regs(); if (reg > 0) break; await sleep(250); }
    const t0 = Date.now(); await page.reload({ waitUntil: 'load', timeout: 30000 }); ms = Date.now() - t0;
  } catch (e) { err = String(e.message).split('\n')[0]; }
  await ctx.close().catch(() => {});
  return { reg, ms, err };
}
const s = await prova({});
ok('B1 contesto del banco: nessun service worker, ricarica entro 30 s', s.reg === 0 && s.ms >= 0 && !s.err,
  `registrazioni ${s.reg} · ricarica ${s.ms} ms${s.err ? ' · ' + s.err : ''}`);
const a = await prova({ serviceWorkers: 'allow' });
ok("B2 con serviceWorkers:'allow' il gioco registra sw.js", a.reg > 0, `registrazioni ${a.reg} · ricarica ${a.ms} ms${a.err ? ' · ' + a.err : ''}`);
await b.close(); srv.close();

const rossi = esiti.filter(e => !e.b).map(e => e.k);
console.log(rossi.length ? `banco-sw-555 ROSSO: ${rossi.join(' | ')}` : `banco-sw-555 VERDE: ${esiti.length} controlli`);
process.exit(rossi.length ? 1 : 0);
