#!/usr/bin/env node
/* [giro 642] FOTO prima/dopo del tiro deviato e uscito: cronaca alla chiusura della scena e campo alla ripresa. Rosso = __CPM_NO_G642.
   Scatta solo le scene in cui il tiro e' stato DEVIATO ed e' uscito (testimone __CPM_DEV628); nomi di prova. Uscita in out/foto-642/. */
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene642 } from './misura-642.mjs';
const OUT = new URL('./out/foto-642/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const nome of (process.env.CPM_SOLO ? [process.env.CPM_SOLO] : ['rosso', 'verde'])) { let fatte = 0;
  const foto = async (page, gi, fase) => { if (fatte >= 2) return; const d = await page.evaluate(() => (window.__CPM_DEV628 || []).find(x => !x.no && x.fd != null) || null);
    if (!d || !/^(wide|fuori)$/.test(d.kind || '')) return; await page.screenshot({ path: `${OUT}${nome}-gi${gi}-${fase}.png` }); if (fase === 'ripresa') fatte = 2; console.log(nome, 'gi' + gi, fase); };
  await scene642(b, port, { flags: nome === 'rosso' ? '__CPM_NO_G642' : '', scene: [22, 145, 2, 22, 145, 2], esiti: ['fail'], nome: 'Foto' + nome, foto, viewport: { width: 412, height: 915 } }); }
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
