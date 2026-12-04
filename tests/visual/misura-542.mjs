#!/usr/bin/env node
/* [giro 542 PO-529] SONDA (non guardiano): quali host contatta il browser del banco, oltre a quelli che la pagina chiede.
   NetLog del browser (--log-net-log vede anche il processo browser) contro page.on('request').
   Uso: node misura-542.mjs [secondi] [variante...]   varianti: spedito · wrapper · spedito-542
     spedito     = Chromium «come distribuito» (CHROMIUM_FULL_AS_SHIPPED=1, come sul treno GitHub), opzioni di launchBrowser
     wrapper     = /opt/pw-browsers/chromium con lo script dell'immagine cloud
     spedito-542 = come «spedito» + opzioni di lib/privacy-542.mjs */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { braccioRete542 } from './lib/rete-542.mjs';
const SEC = +(process.argv[2] || 60);
const VAR = process.argv.slice(3).length ? process.argv.slice(3) : ['spedito', 'wrapper'];
for (const v of VAR) {
  if (v.startsWith('spedito')) process.env.CHROMIUM_FULL_AS_SHIPPED = '1'; else delete process.env.CHROMIUM_FULL_AS_SHIPPED;
  const r = await braccioRete542(v, { sec: SEC, privacy: v.endsWith('542') });
  console.log(`RISULTATO ${v} · ${SEC}s · host del browser: ${r.browser.join(', ') || 'nessuno'} · giudicato=${r.giudicato}`);
}
process.exit(0);
