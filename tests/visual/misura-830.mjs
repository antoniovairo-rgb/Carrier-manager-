#!/usr/bin/env node
/* [giro 830 PO-1060] sonda: quali lettori di _mp813 (giro 813) girano davvero, e con quale motore.
   Una partita per pagina. CPM_ARM830=on|no870 (motore acceso | spento col rosso __CPM_NO870), CPM_NOME830, CPM_VEL830, CPM_MIN830, CPM_PROMPT830=starter|default.
   Stampa per sito: n = chiamate, senza = chiamate col motore assente (lo specchio e' tutto quel che c'e'). Scrive out/misura-830-*.json. */
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const D = path.dirname(new URL(import.meta.url).pathname);
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { apriCarriera166, apriPrompt166, gioca166 } = await import(pathToFileURL(path.join(D, 'lib/partita-166.mjs')).href);
const ARM = process.env.CPM_ARM830 || 'on', NOME = process.env.CPM_NOME830 || 'Ettore Malvasi', VEL = process.env.CPM_VEL830 || '1', MIN = +(process.env.CPM_MIN830 || 90), PR = process.env.CPM_PROMPT830 || 'starter';
const init = { __CPM_MP813ON: 1 }; if (ARM === 'no870') init.__CPM_NO870 = 1;
const o = await apriCarriera166({ init, nome: NOME, vel: VEL });
try {
  if (PR === 'default') await apriPrompt166(o.page); else await apriPrompt166(o.page, null, 'starter');
  const g = await gioca166(o.page, 'intera', { fermaAlMinuto: MIN >= 90 ? 0 : MIN, tetto: 500000 });
  const W = await o.page.evaluate(() => window.__CPM_MP813 || null);
  const out = { arm: ARM, nome: NOME, vel: VEL, prompt: PR, minMax: g.minMax, errori: o.errs.length, siti: W && Object.fromEntries(Object.entries(W.siti).map(([k, s]) => [k, { n: s.n, senza: s.senza, div: s.div }])) };
  console.log(JSON.stringify(out));
  fs.mkdirSync(path.join(D, 'out'), { recursive: true });
  fs.writeFileSync(path.join(D, 'out', `misura-830-${ARM}-${NOME.replace(/\W+/g, '_')}-${VEL}-${PR}.json`), JSON.stringify(out));
} finally { await o.b.close().catch(() => {}); o.srv.close(); }
