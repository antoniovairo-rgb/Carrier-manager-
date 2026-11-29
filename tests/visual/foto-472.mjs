#!/usr/bin/env node
/* [giro 472] FOTO per il PO: scheda 1 della rassegna nel caso peggiore (partita di prova fissata: 3-1, «Sostituito al 92'», festa
   con «Fuochi d'artificio»), braccio prima (__CPM_NO_G472) e dopo, a 360x640 e 390x844 con deviceScaleFactor 2. Per ogni formato:
   cima della scheda e scheda scorsa fino in fondo. Uscita in docs/collaudo-po/472-*.png */
import path from 'node:path';
import { ROOT, sleep } from './lib/harness.mjs';
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
import { fissaAvversario472, leggiScenario472 } from './scenario-472.mjs';
import { festa } from './misura-202.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const DIR = path.join(ROOT, 'docs', 'collaudo-po');
for (const br of ['prima', 'dopo']) {
  const A = await apriCarriera166({ vp: { width: 375, height: 667 }, mobile: true, init: br === 'prima' ? { __CPM_NO_G472: true } : {}, nome: 'Collaudo Salienti' });
  try {
    await fissaAvversario472(A.page); await apriPrompt166(A.page); await gioca166(A.page, 'solo', { seme: 7304 }); await sleep(1200); await festa(A.page);
    const sc = await leggiScenario472(A.page); console.log(`[${br}] ${sc.mio}-${sc.loro} «${sc.testo.slice(0, 160)}»`);
    for (const [w, h] of [[360, 640], [390, 844]]) {
      await A.page.setViewportSize({ width: w, height: h }); await sleep(600);
      await A.page.evaluate(() => document.querySelectorAll('[data-cpm="puntino200"]')[0].click()); await sleep(500);
      const s = await A.page.evaluate(() => { const sc = document.querySelector('[data-cpm="rassegna200"]').firstElementChild, p = document.querySelector('[data-cpm="piede202"]'); sc.scrollTop = 0; return +((sc.scrollHeight + p.getBoundingClientRect().height) / innerHeight).toFixed(3); });
      await A.page.screenshot({ path: path.join(DIR, `472-${br}-${w}x${h}-cima.png`) });
      await A.page.evaluate(() => { const sc = document.querySelector('[data-cpm="rassegna200"]').firstElementChild; sc.scrollTop = sc.scrollHeight; }); await sleep(300);
      await A.page.screenshot({ path: path.join(DIR, `472-${br}-${w}x${h}-fondo.png`) });
      await A.page.evaluate(() => { document.querySelector('[data-cpm="rassegna200"]').firstElementChild.scrollTop = 0; });
      console.log(`  ${w}x${h}: scheda 1 = ${s} schermi`);
    }
  } catch (e) { console.log(`[${br}] errore ${String(e.message).slice(0, 200)}`); }
  await A.b.close(); A.srv.close();
}
