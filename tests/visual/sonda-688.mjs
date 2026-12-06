#!/usr/bin/env node
/* SONDA giro 688 (PO-887) — partita VERA (provino, niente forzatura): nelle scene, quante volte gira il ciclo del pressing (src/15) e dove va il
   portiere avversario LOGICO (matchPlayers[10]) se il giocatore non sceglie. Per ogni scena stampa la y del portiere giro per giro, chi l'ha mossa
   (brain B3 o vecchio scrittore) e il tipo di scena. Non risolve nulla: aspetta CPM_ATTESA s di parete in lettura, poi sceglie la prima azione.
     CPM_SCENE=n (default 3) · CPM_ATTESA=s (default 9) · CPM_NOME · CPM_NO_G688=1 (rosso) */
import { startServer, openMatch, sleep, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
const NS = +(process.env.CPM_SCENE || 3), ATT = +(process.env.CPM_ATTESA || 9);
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const page = await (await b.newContext({ viewport: { width: 412, height: 915 } })).newPage(); await installCdnRoutes(page);
await page.addInitScript(no => { window.__CPM_REC = 1; window.__CPM_PRESS959 = {}; if (no) window.__CPM_NO_G688 = 1; }, !!process.env.CPM_NO_G688);
await openMatch(page, port, { name: process.env.CPM_NOME || 'Sonda688', skipLoadAll: true });
let fatte = 0; const t0 = Date.now();
while (fatte < NS && Date.now() - t0 < 600000) {
  const ph = await page.evaluate(() => window.__CPM_PHASE ? window.__CPM_PHASE() : null).catch(() => null);
  if (!['hl_intro', 'hl_move', 'hl_choose'].includes(ph)) { if (ph === 'ended') break; await sleep(150); continue; }
  const sit = await page.evaluate(() => window.__CPM_CURSIT && window.__CPM_CURSIT());
  const righe = []; let gv = -1; const tS = Date.now();
  while (Date.now() - tS < ATT * 1000) {
    const s = await page.evaluate(() => { const g = Object.values(window.__CPM_PRESS959 || {}).reduce((a, x) => a + (x | 0), 0); const mp = window.__CPM_MP ? window.__CPM_MP() : []; const k = mp[10] || {};
      return { g, ph: window.__CPM_PHASE(), gy: k.y, gx: k.x, b3: window.__CPM_B3MUOVI | 0, v: window.__CPM_B3VECCHIO | 0 }; }).catch(() => null);
    if (!s || !['hl_intro', 'hl_move', 'hl_choose'].includes(s.ph)) break;
    if (s.g !== gv) { gv = s.g; righe.push(`${s.g}:${s.gy}`); righe.b3 = s.b3; righe.v = s.v; }
    await sleep(60);
  }
  fatte++;
  console.log(`scena ${fatte} gi${sit && sit.gi} ${sit && sit.type} «${sit && sit.t}» · B3 ${righe.b3} vecchio ${righe.v} · y portiere per giro: ${righe.join(' ')}`);
  await page.evaluate(() => { try { window.__CPM_RESOLVE(0); } catch (e) {} }).catch(() => {});
  for (let i = 0; i < 200; i++) { const ph2 = await page.evaluate(() => window.__CPM_PHASE()).catch(() => null); if (!['hl_intro', 'hl_move', 'hl_choose'].includes(ph2)) break; await sleep(100); }
}
await b.close(); srv.close(); setTimeout(() => process.exit(0), 200);
