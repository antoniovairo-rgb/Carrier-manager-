#!/usr/bin/env node
/* [giro 529 PO-722 b] GUARDIANO «dietro la bocca del tunnel non c'e' una parete nera». Percorso vero (misura-529: salvataggio -> partita ->
   ingresso in campo), corpi accesi, notte, telefono 412x915, a 2 s di scena; una pagina nuova per stadio.
   Misura: quota dei punti del quadro 3D (griglia 24 x 48) con pixel quasi neri (luminanza < 0,06) che la scena (testimone __CPM_T529)
   attribuisce a un oggetto di stadio che NON e' il corridoio del tunnel (il buio voluto della bocca, giro 411) ne' il cielo.
   VERDE: quota <= 0,03 in ogni stadio (sudamericano, catino: senza copertura · comunale, moderno_it: controllo) e pannello LED Ovest
   assente negli stadi senza copertura. ROSSO (CPM_PROVA_ROSSO=1 -> window.__CPM_NO_G529, pannello del nome davanti al tunnel): il guardiano
   DEVE vedere quota >= 0,04 in sudamericano e catino; esce 0 solo se la vede. «Non giudicato» (ingresso non visto, testimone assente) = rosso.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node tunnel-529.mjs */
import { startServer, launchBrowser, ROOT } from './lib/harness.mjs';
import { misura } from './misura-529.mjs';
const ROSSO = !!process.env.CPM_PROVA_ROSSO;
const SCEN = ROSSO ? ['sudamericano', 'catino'] : ['sudamericano', 'catino', 'comunale', 'moderno_it'];
const srv = await startServer(process.env.CPM_ROOT || ROOT); const port = srv.address().port; const b = await launchBrowser();
const brutti = []; process.env.CPM_TAG = ROSSO ? 'rosso' : 'verde';
for (const n of SCEN) { const o = await misura(b, port, n, ROSSO ? { __CPM_NO_G529: true } : {});
  const chi = (o.chi || [])[0]; console.log(`${n}: t ${o.t} · nero di stadio ${o.quota} · primo ${chi ? chi.n + ' ' + chi.k.slice(0, 90) : '-'} ${o.errore || ''}`);
  if (!o.walk || o.quota == null) { brutti.push(`${n}: non giudicato (${o.errore || 'ingresso non visto'})`); continue; }
  if (ROSSO) { if (o.quota < 0.04) brutti.push(`${n}: col rosso la parete nera non si vede (${o.quota})`); }
  else if (o.quota > 0.03) brutti.push(`${n}: parete nera ${o.quota} > 0,03`); }
await b.close(); srv.close();
const braccio = ROSSO ? 'BRACCIO ROSSO (__CPM_NO_G529)' : 'BRACCIO VERDE';
if (brutti.length) { console.log(`${braccio}: ✗\n  ` + brutti.join('\n  ')); process.exit(1); }
console.log(`${braccio}: ✓ ${ROSSO ? 'il guardiano vede la parete nera col rosso' : 'nessuna parete nera dietro la bocca'}`); process.exit(0);
