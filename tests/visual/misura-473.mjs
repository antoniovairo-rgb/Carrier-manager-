#!/usr/bin/env node
/* [giro 473] SONDA (solo misura): rigioca le scene PROVA/TARDI di prestacco-422 col braccio lento e salva il testimone __CPM_G342W
   (CPM_DUMP) per leggere chi alza la testa prima del contatto. CPM_CASI473="48:1:1,53:1:1,108:0:2" (gi:azione:prova), CPM_RIP=n. */
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scena, giudica } from './testa-342.mjs';
process.env.CPM_CPU442 = process.env.CPM_CPU442 || '4'; process.env.CPM_ZAVORRA452 = process.env.CPM_ZAVORRA452 ?? '60';
const casi = (process.env.CPM_CASI473 || '48:1:1,53:1:1').split(',').map(x => x.split(':').map(Number));
const RIP = +(process.env.CPM_RIP || 1);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const lav = []; for (let r = 0; r < RIP; r++) for (const c of casi) lav.push(c);
let i = 0; await Promise.all(Array.from({ length: +(process.env.CPM_PAR || 2) }, async () => { while (i < lav.length) { const [gi, k, p] = lav[i++];
  const o = { w422: {}, cattura: {}, y473: {}, extra: [...(p === 2 ? ['__CPM_TESTA422_PROVA', '__CPM_PROVA442_TARDI'] : p === 1 ? ['__CPM_TESTA422_PROVA'] : []), '__CPM_Y473_REC'] };
  const t0 = Date.now(); const r = await scena(b, port, gi, k, 'success', o); const m = giudica(r); fs.writeFileSync(`out/giro342/y473-gi${gi}-a${k}-${Date.now()}.json`, JSON.stringify({ r, y: o.y473.v, ok: !m.length }));
  console.log(`${m.length ? 'NO ' : 'ok '} gi${gi} a${k} p${p} ${((Date.now() - t0) / 1000).toFixed(0)}s: n ${r.n} dCont ${r.dCont} scPicco ${r.scPicco} scClip ${r.scClip} peso ${r.peso} scatto ${r.scatto}@${r.tScatto} ${m.join(' · ')}`); } }));
await b.close(); srv.close();
