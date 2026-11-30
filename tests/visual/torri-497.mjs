#!/usr/bin/env node
/* [giro 497 · PO-715 seguito, risposta PO 30/11 «Si', portale anche alla torre moderna»] GUARDIANO NON-gate torri-497.
   Partita vera (openMatch), GLB acceso, stadi con le torri «perimetrali» (gli unici che in partita avevano la torre legacy),
   due casi: comunale di NOTTE da PC e spagnolo di GIORNO da telefono 412x915. Misure da misura-497.mjs (camera di misura fissa).
     verde : nessuna testata legacy; una testata moderna per palo (>= 6); un alone per testata; testata alta >= 0,02 del quadro;
             costo STRUTTURALE delle torri (oggetti etichettati torre497 + aloni, deterministico) contro il rosso: oggetti disegnati <= +6
             (una per torre), triangoli <= +1500. renderer.info del fotogramma intero si stampa ma non si giudica: varia di +-9.000
             triangoli fra pagine (giocatori, folla) — la prima stesura giudicava quello ed e' uscita instabile
     rosso window.__CPM_NO_G497 deve cadere: tre scatole legacy per palo e nessuna testata moderna.
   «Non giudicato» (errore, nessuna testata in quadro) = rosso. Verde e rosso stampati per ultimi. */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser } = await import('./lib/harness.mjs');
const { misura497 } = await import('./misura-497.mjs');
const ALT_Q = 0.02, CALLS_PIU = 6, TRI_PIU = 1500;
const CASI = [{ tpl: 'comunale', tod: 'night', vista: 'pc' }, { tpl: 'spagnolo', tod: 'day', vista: 'tel' }];
fs.mkdirSync('out/g497', { recursive: true });
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const ris = await Promise.all(CASI.flatMap(c => [misura497(browser, port, { ...c, fps: false }), misura497(browser, port, { ...c, fps: false, NO: ['__CPM_NO_G497'] })]));
await browser.close(); srv.close();
const kv = [], kr = [], righe = [];
CASI.forEach((c, i) => {
  const V = ris[2 * i], R = ris[2 * i + 1], nome = `${c.tpl}/${c.tod}/${c.vista}`;
  const breve = m => m && !m.errore ? { ...m.torri, lista: undefined, fotogramma: { calls: m.calls, tri: m.tri } } : m;
  righe.push(`${nome} verde ${JSON.stringify(breve(V))}`, `${nome} rosso ${JSON.stringify(breve(R))}`);
  if (!V || V.errore || !V.torri || V.torri.err) { kv.push(`${nome}: non giudicato (${V && (V.errore || (V.torri && V.torri.err))})`); return; }
  if (!R || R.errore || !R.torri || R.torri.err) { kr.push(`${nome}: rosso non giudicato`); return; }
  const t = V.torri, r = R.torri;
  if (t.legacy !== 0) kv.push(`${nome}: ${t.legacy} scatole legacy`);
  if (!(t.pali >= 6 && t.moderne === t.pali)) kv.push(`${nome}: ${t.moderne} testate moderne su ${t.pali} pali`);
  if (!(t.aloni >= t.moderne)) kv.push(`${nome}: ${t.aloni} aloni su ${t.moderne} testate`);
  if (!t.inQuadro) kv.push(`${nome}: non giudicato, nessuna testata in quadro`);
  else if (!(t.altQ >= ALT_Q)) kv.push(`${nome}: testata alta ${t.altQ} del quadro < ${ALT_Q}`);
  if (!t.costo || !r.costo || !r.costo.oggetti) kv.push(`${nome}: costo non giudicato`);
  else { if (!(t.costo.oggetti <= r.costo.oggetti + CALLS_PIU)) kv.push(`${nome}: oggetti delle torri ${r.costo.oggetti} -> ${t.costo.oggetti} (> +${CALLS_PIU})`);
    if (!(t.costo.tri <= r.costo.tri + TRI_PIU)) kv.push(`${nome}: triangoli delle torri ${r.costo.tri} -> ${t.costo.tri} (> +${TRI_PIU})`); }
  if (!(r.moderne === 0 && r.legacy >= 3 * r.pali && r.pali >= 6)) kr.push(`${nome}: il rosso non cade (moderne ${r.moderne}, legacy ${r.legacy}, pali ${r.pali})`);
});
fs.writeFileSync('out/g497/torri-497.json', JSON.stringify(ris, null, 1));
for (const l of righe) console.log(l);
if (kv.length || kr.length) { console.log('❌ torri-497 — ' + [...kv, ...kr].join(' · ')); process.exit(1); }
console.log('✅ torri-497 verde (torri moderne con alone in partita, costo delle torri entro +6 oggetti e +1500 triangoli) e il rosso __CPM_NO_G497 cade');
