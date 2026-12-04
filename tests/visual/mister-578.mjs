#!/usr/bin/env node
/* [giro 578 · PO-764] GUARDIANO della scheda della scelta in partita (mister/compagno/avversario/arbitro/tu).
   Partita vera sul salvataggio Primavera w38, autoplay, si aspetta la prima scheda [data-cpm=pop919] e si misura:
   (1) la frase della scheda NON compare anche nella cronaca dietro il velo ([data-cpm=com661]);
   (2) la scheda e' quella nuova (fumetto [data-cpm=frase578]) e sta tutta nello schermo, al centro (scelta PO 04/12 «Al centro, solo ripulita»);
   (3) nessuna parola della scheda esce di lato (larghezza 360 e 412).
   VERDE: tutto vero. ROSSO (__CPM_NO_G578, la finestra di prima): frase doppia e niente fumetto devono essere VISTI, o il guardiano e' cieco.
   Uso: node mister-578.mjs   (CPM_W=412 di base; esce 0 solo se il verde passa e il rosso vede il difetto) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-194-primavera-w38.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(rosso, W, H) {
  const page = await b.newPage({ viewport: { width: W, height: H } }); await installCdnRoutes(page);
  const save = JSON.parse(JSON.stringify(SAVE)); save.player.name = 'Prova Rossi';
  await page.addInitScript((o) => { window.__CPM_GLB = false; window.__CPM_PRESENT = 1; window.__CPM_SCMS681 = 30000; window.__CPM_NO_ORD18 = 1;
    if (o.rosso) window.__CPM_NO_G578 = 1; localStorage.setItem('cpm-match-speed', '4'); localStorage.setItem('cpm-v3', JSON.stringify(o.save)); }, { save, rosso });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(1200); try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }).catch(() => {});
  await sleep(2500); try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 90000 }).catch(() => {});
  await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), 2590);
  const ok = await page.waitForFunction(() => !!document.querySelector('[data-cpm="pop919"] [data-cpm="finestra230"]'), null, { timeout: 420000, polling: 300 }).then(() => true).catch(() => false);
  if (!ok) { await page.close(); return { W, rosso, giudicato: false }; }
  await sleep(900);
  const m = await page.evaluate(() => {
    const pop = document.querySelector('[data-cpm="pop919"]'); const card = pop.querySelector('[data-cpm="finestra230"]');
    const r = card.getBoundingClientRect(); const H = innerHeight, W = innerWidth;
    const f578 = pop.querySelector('[data-cpm="frase578"]'); const frase = (f578 || card.children[1] || {}).innerText || '';
    const pezzo = frase.replace(/\s+/g, ' ').trim().slice(0, 30);
    const com = document.querySelector('[data-cpm="com661"]'); const testoCom = com ? com.innerText.replace(/\s+/g, ' ') : '';
    let fuori = 0; card.querySelectorAll('*').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > W + 0.5 || q.left < -0.5)) fuori++; });
    return { nuova: !!f578, centro: Math.abs((r.top + r.bottom) / 2 - H / 2) < 40, pezzo, doppia: !!pezzo && testoCom.includes(pezzo), fondo: Math.round(H - r.bottom), cima: Math.round(r.top), quotaCima: +(r.top / H).toFixed(3), fuori };
  });
  await page.close();
  return { W, rosso, giudicato: true, ...m };
}
const ris = await Promise.all([braccio(false, 412, 915), braccio(false, 360, 780), braccio(true, 412, 915)]);
for (const r of ris) console.log(JSON.stringify(r));
const verdi = ris.filter(r => !r.rosso); const rosso = ris.find(r => r.rosso);
const ver = verdi.every(r => r.giudicato && r.nuova && !r.doppia && r.centro && r.fondo >= 0 && r.cima >= 0 && r.fuori === 0);
const vedeRosso = rosso.giudicato && rosso.doppia && !rosso.nuova;
console.log(`verde ${ver ? 'OK' : 'ROSSO'} · il rosso vede il difetto: ${vedeRosso ? 'si' : 'NO (guardiano cieco)'}`);
await b.close(); srv.close();
process.exit(ver && vedeRosso ? 0 : 1);
