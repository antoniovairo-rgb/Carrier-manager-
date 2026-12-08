#!/usr/bin/env node
/* [giro 813 PO-1001] sonda: quali lettori di matchPlayersRef nel tick trovano lo specchio diverso dal motore.
   Una partita per pagina (nome CPM_NOME813, velocita' CPM_VEL813 1|1.5|2, fino al minuto CPM_MIN813), testimone __CPM_MP813ON.
   CPM_ROSSO813=1 accende __CPM_NO_G813 (lettori sullo specchio). Stampa per lettore: chiamate, diverse, scarto max, esempi; e il libro mastro (seq166) in out/. */
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const D = path.dirname(new URL(import.meta.url).pathname);
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { apriCarriera166, apriPrompt166, gioca166, seq166 } = await import(pathToFileURL(path.join(D, 'lib/partita-166.mjs')).href);
const NOME = process.env.CPM_NOME813 || 'Ettore Malvasi', VEL = process.env.CPM_VEL813 || '1', MIN = +(process.env.CPM_MIN813 || 40), ROSSO = process.env.CPM_ROSSO813 === '1';
const init = ROSSO ? { __CPM_MP813ON: 1, __CPM_NO_G813: 1 } : { __CPM_MP813ON: 1 };
const o = await apriCarriera166({ init, nome: NOME, vel: VEL });
try {
  if (process.env.CPM_PROMPT813 === 'default') await apriPrompt166(o.page); else await apriPrompt166(o.page, null, 'starter');
  const g = await gioca166(o.page, 'intera', { fermaAlMinuto: MIN, tetto: 400000 });
  const W = await o.page.evaluate(() => window.__CPM_MP813 || null);
  const out = { nome: NOME, vel: VEL, rosso: ROSSO, minMax: g.minMax, errori: o.errs.length, siti: W && W.siti };
  console.log(JSON.stringify(out));
  fs.mkdirSync(path.join(D, 'out'), { recursive: true });
  fs.writeFileSync(path.join(D, 'out', `misura-813-${NOME.replace(/\W+/g, '_')}-${VEL}-${ROSSO ? 'R' : 'V'}${process.env.CPM_PROMPT813 === 'default' ? '-d' : ''}.json`), JSON.stringify({ ...out, seq: seq166(g.ev) }));
} finally { await o.b.close().catch(() => {}); o.srv.close(); }
