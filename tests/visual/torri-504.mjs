#!/usr/bin/env node
/* [giro 504 · PO-715 seguito, decisione PO 01/12 «Si', alzala»] GUARDIANO NON-gate torri-504.
   Partita vera (openMatch), GLB acceso, ora congelata, stadi con le torri «perimetrali» (comunale, spagnolo). Misure da misura-504.mjs.
   Due casi: comunale di NOTTE da PC e spagnolo di GIORNO da telefono 412x915 (due anelli al telefono, tre da PC: il colmo cambia).
     verde : le due torri CENTRALI (dietro le tribune dei lati lunghi) col fondo della testata >= 6 m sopra il colmo di cio' che hanno
             davanti; nella camera TV di misura la testata centrale in quadro si stacca dal tetto di >= 0,05 del quadro (camera TV) e
             >= 0,04 (camera bassa da bordo campo); luci compensate (fattori 0 < k < 1 dichiarati); posizioni dei pali, oggetti e triangoli
             delle torri IDENTICI al rosso (si allunga solo il fusto: nessuna geometria nuova, nessun palo spostato — tunnel 245/285)
     rosso window.__CPM_NO_G504 (altezza del giro 497) deve cadere: quota delle centrali < 6 m.
   «Non giudicato» (errore, nessuna testata centrale in quadro) = rosso. Verde e rosso stampati per ultimi. */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser } = await import('./lib/harness.mjs');
const { misura504 } = await import('./misura-504.mjs');
const QUOTA_M = 6, QUOTA_TV = 0.05, QUOTA_BASSA = 0.04;
const CASI = [{ tpl: 'comunale', tod: 'night', vista: 'pc' }, { tpl: 'spagnolo', tod: 'day', vista: 'tel' }];
fs.mkdirSync('out/g504', { recursive: true });
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const ris = [];
for (const c of CASI) ris.push(...await Promise.all([misura504(browser, port, c), misura504(browser, port, { ...c, NO: ['__CPM_NO_G504'] })]));
await browser.close(); srv.close();
const kv = [], kr = [], righe = [];
const cen = v => (v && v.lista ? v.lista.filter(q => q.centrale) : []);
CASI.forEach((c, i) => {
  const V = ris[2 * i], R = ris[2 * i + 1], nome = `${c.tpl}/${c.tod}/${c.vista}`;
  const breve = m => m && !m.errore ? { quotaM: cen(m.tv).map(q => q.quotaM), tv: cen(m.tv).map(q => q.quotaQ), bassa: cen(m.bassa).map(q => q.quotaQ), gioco: cen(m.gioco).map(q => q.quotaQ), luci: m.luci, costo: m.extra && m.extra.costo } : m;
  righe.push(`${nome} verde ${JSON.stringify(breve(V))}`, `${nome} rosso ${JSON.stringify(breve(R))}`);
  if (!V || V.errore || !V.tv || V.tv.err) { kv.push(`${nome}: non giudicato (${V && (V.errore || (V.tv && V.tv.err))})`); return; }
  if (!R || R.errore || !R.tv || R.tv.err) { kr.push(`${nome}: rosso non giudicato (${R && (R.errore || (R.tv && R.tv.err))})`); return; }
  const cv = cen(V.tv), cr = cen(R.tv);
  if (cv.length !== 2) kv.push(`${nome}: ${cv.length} torri centrali (attese 2)`);
  for (const q of cv) if (!(q.quotaM >= QUOTA_M)) kv.push(`${nome}: centrale (${q.x},${q.z}) ${q.quotaM} m sopra il colmo < ${QUOTA_M}`);
  const tvq = cv.filter(q => q.inQuadro && q.quotaQ != null), bq = cen(V.bassa).filter(q => q.inQuadro && q.quotaQ != null);
  if (!tvq.length) kv.push(`${nome}: non giudicato, nessuna centrale in quadro (TV)`); else if (!(Math.min(...tvq.map(q => q.quotaQ)) >= QUOTA_TV)) kv.push(`${nome}: in TV la testata si stacca di ${Math.min(...tvq.map(q => q.quotaQ))} < ${QUOTA_TV}`);
  if (!bq.length) kv.push(`${nome}: non giudicato, nessuna centrale in quadro (bassa)`); else if (!(Math.min(...bq.map(q => q.quotaQ)) >= QUOTA_BASSA)) kv.push(`${nome}: dalla camera bassa la testata si stacca di ${Math.min(...bq.map(q => q.quotaQ))} < ${QUOTA_BASSA}`);
  const k = V.luci && V.luci.k; if (!k || !k.flat().every(x => x > 0 && x < 1)) kv.push(`${nome}: luci non compensate (${JSON.stringify(k)})`);
  if (JSON.stringify(V.extra && V.extra.pali) !== JSON.stringify(R.extra && R.extra.pali)) kv.push(`${nome}: pali spostati`);
  const a = V.extra && V.extra.costo, b = R.extra && R.extra.costo;
  if (!a || !b || a.oggetti !== b.oggetti || a.tri !== b.tri) kv.push(`${nome}: costo delle torri cambiato ${JSON.stringify(b)} -> ${JSON.stringify(a)}`);
  if (!(cr.length === 2 && cr.some(q => q.quotaM < QUOTA_M))) kr.push(`${nome}: il rosso non cade (${cr.map(q => q.quotaM).join(', ')})`);
});
fs.writeFileSync('out/g504/torri-504.json', JSON.stringify(ris, null, 1));
for (const l of righe) console.log(l);
if (kv.length || kr.length) { console.log('❌ torri-504 — ' + [...kv, ...kr].join(' · ')); process.exit(1); }
console.log(`✅ torri-504 verde (torri centrali >= ${QUOTA_M} m sopra il colmo, testata staccata dal tetto in TV e da bordo campo, luci compensate, pali e costo invariati) e il rosso __CPM_NO_G504 cade`);
