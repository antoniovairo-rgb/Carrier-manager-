#!/usr/bin/env node
/* [giro 908 · PO-526 «Serata: scatto del braccio sinistro del chiamato»] GUARDIANO NON-gate, GLB acceso, sul gioco vero.
   Il saluto della serata al rallentatore (misura-261.mjs C, __CPM_LENTO256 = 0,125, stesso salvataggio e stesso chiamato del battito 3),
   tutte e due le clip Rohr. Su main il braccio sinistro del chiamato saltava di 12-15 gradi in un fotogramma a 0,26 s del saluto con
   «clap twice hand up» (limite del giro 256: 15). Causa misurata: la regola delle spalle (_spalle146, src/12) leggeva gli orientamenti di
   mondo con getWorldQuaternion su ossa con scala non uniforme; la conversione a rami di three.js cambia ramo e il quaternione salta.
   Correzione: _qW908 (rotazione piu' vicina, decomposizione polare). Misurato: verde 3,5-3,7 gradi («clap twice hand up») e 2,6
   («clapping hands up»); rosso __CPM_NO_G908 10,5-13,9 gradi a 0,26 s.
   Verde: su ENTRAMBE le clip l'eccesso massimo sui vicini <= SALTI gradi e il metro vede un salto provocato di 30 gradi (>= PROVA).
   Rosso: con __CPM_NO_G908, «clap twice hand up» deve superare SALTI. «Non giudicato» = rosso. Soglie fissate dopo la misura, mai da
   abbassare. Verde e rosso stampati per ultimi.
   Uso: node braccio-908.mjs   (CPM_SOLO=verde|rosso per provarne una parte: una corsa parziale NON vale come guardiano) */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const M = await import('./misura-261.mjs');
fs.mkdirSync('out/g908', { recursive: true });
const SALTI = 7, PROVA = 25, CLIP = ['rohr-clap-twice-hand-up', 'rohr-clapping-hands-up'];
const SOLO = process.env.CPM_SOLO || '';
const srv = await M.startServer(), port = srv.address().port, browser = await M.launchBrowser();
const giudicabile = c => !c.errore && c.campioni >= 300 && c.salti && c.salti.passi >= 500 && c.prova >= PROVA;
const breve = c => c && (c.errore ? { errore: c.errore } : { clip: c.clip, max: c.salti && c.salti.max, osso: c.salti && c.salti.osso, t: c.salti && c.salti.t, prova: c.prova, campioni: c.campioni, passi: c.salti && c.salti.passi });
const V = [], R = [], ko = [];
if (SOLO !== 'rosso') for (const clip of CLIP) {
  const c = await M.misuraC(browser, port, [], { clip }); delete c.primi; V.push(c);
  if (!giudicabile(c)) ko.push(`verde ${clip}: non giudicato (${c.errore || `campioni ${c.campioni}, passi ${c.salti && c.salti.passi}, prova ${c.prova}`})`);
  else if (!(c.salti.max <= SALTI)) ko.push(`verde ${clip}: scatto ${c.salti.max}° piu' dei vicini (${c.salti.osso} a ${c.salti.t} s) > ${SALTI}`);
}
if (SOLO !== 'verde') {
  const c = await M.misuraC(browser, port, ['__CPM_NO_G908'], { clip: CLIP[0] }); delete c.primi; R.push(c);
  if (!giudicabile(c)) ko.push(`rosso: non giudicato (${c.errore || `campioni ${c.campioni}, prova ${c.prova}`})`);
  else if (!(c.salti.max > SALTI)) ko.push(`rosso __CPM_NO_G908: lo scatto non torna (${c.salti.max}° <= ${SALTI})`);
}
await browser.close(); srv.close();
if (SOLO) ko.push('corsa parziale: non vale come guardiano');
fs.writeFileSync('out/g908/braccio-908.json', JSON.stringify({ verde: V, rosso: R }, null, 1));
console.log('verde ' + JSON.stringify(V.map(breve)));
console.log('rosso (__CPM_NO_G908) ' + JSON.stringify(R.map(breve)));
if (ko.length) { console.log('❌ braccio-908 — ' + ko.join(' · ')); process.exit(1); }
console.log(`✅ braccio-908 verde (scatto <= ${SALTI}° su tutte e due le clip, e il rosso __CPM_NO_G908 torna sopra)`);
