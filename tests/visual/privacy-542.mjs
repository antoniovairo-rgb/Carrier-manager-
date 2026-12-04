#!/usr/bin/env node
/* [giro 542 PO-529] GUARDIANO: il browser del banco non contatta host che il gioco non ha chiesto.
   Decisione PO 18/11 17:15: Chromium del banco che si collega a servizi di Google (mtalk, riempimento automatico…) → «Spegnerlo».
   Due bracci sulla STESSA sonda (lib/rete-542.mjs: provino aperto con openMatch + CPM_SEC542 secondi di partita, default 25):
     - verde: launchBrowser() con le opzioni di lib/privacy-542.mjs → ZERO host del browser;
     - rosso (prova dentro il guardiano): launchBrowser({privacy542:false}) = opzioni di prima → deve vederne almeno uno,
       altrimenti il guardiano e' CIECO ed esce rosso.
   CPM_NO_G542=1 (o __CPM_NO_G542=1) spegne le opzioni anche nel verde: il guardiano deve uscire rosso.
   Si chiede il Chromium «come distribuito» (CHROMIUM_FULL_AS_SHIPPED=1, letto solo dallo script dell'immagine cloud che sta in
   /opt/pw-browsers/chromium e che devia gia' da se' GCM e aggiornamenti): e' il browser del treno su GitHub. Con la headless shell
   il braccio rosso non vede nulla → rosso «cieco», mai un verde a vuoto. «Non giudicato» (NetLog vuoto, partita non raggiunta) = rosso. */
import { braccioRete542 } from './lib/rete-542.mjs';
import { privacySpenta542 } from './lib/privacy-542.mjs';
process.env.CHROMIUM_FULL_AS_SHIPPED = '1';
const SEC = +(process.env.CPM_SEC542 || 25);
console.log(`privacy-542 · sonda ${SEC} s · CPM_CHROME=${process.env.CPM_CHROME || '(Playwright)'}${privacySpenta542() ? ' · CPM_NO_G542=1 (opzioni di prima anche nel verde)' : ''}`);
const V = await braccioRete542('verde (opzioni 542)', { sec: SEC, privacy: true });
const R = await braccioRete542('rosso (opzioni di prima)', { sec: SEC, privacy: false });
const ko = [];
if (!V.giudicato) ko.push('braccio verde NON GIUDICATO (vale rosso)');
else if (V.browser.length) ko.push(`braccio verde: ${V.browser.length} host del browser (${V.browser.join(', ')})`);
if (!R.giudicato) ko.push('braccio rosso NON GIUDICATO (vale rosso)');
else if (!R.browser.length) ko.push('braccio rosso CIECO: con le opzioni di prima non vede nessun host del browser');
if (ko.length) { for (const m of ko) console.log('❌ ' + m); console.log('❌ privacy-542'); process.exit(1); }
console.log(`✅ privacy-542: zero host del browser con le opzioni 542; con quelle di prima ${R.browser.join(', ')}`); process.exit(0);
