#!/usr/bin/env node
/* [giro 483 · PO-710] GUARDIANO «prima si parla col vecchio club, poi si firma».
   Il PO (7.999.220): «È arrivata l'offerta, l'ho accettata e poi dopo ho fatto l'intervista con la vecchia squadra, sequenza sbagliata».
   CAUSA (misurata con questa sonda sul codice di main 12eff48): l'intervista (post partita o della settimana) nasce nel contesto del
   club di quel momento e, se nello stesso passaggio arriva un'offerta, resta in coda DIETRO l'offerta (regola «coda23» di src/18:
   «l'intervista aspetta che il procuratore/l'offerta abbiano finito»). Si firma, si passa dalla presentazione e solo dopo compare
   l'intervista del club appena lasciato.
   ORA: l'offerta aspetta l'intervista gia' in coda (l'intervista e' del club che si sta per lasciare: va PRIMA della firma) e alla
   firma ogni intervista ancora in coda che non sia la presentazione al club nuovo si annulla (rete di sicurezza).
   Due scene, con carriera di prova (fixture save-190, mai dati del PO), offerta di prestito a FC Alanya:
     P = intervista post partita in coda + offerta · W = intervista della settimana in coda + offerta ·
     N = rete alla firma (firma dal gancio con l'intervista ancora in coda: dopo la firma non deve comparire).
   VERDE: in entrambe l'ordine e' «intervista (club vecchio) → offerta → firma» e dopo la firma nessuna intervista che non sia la
   presentazione. ROSSO (__CPM_NO_G483 = codice di prima): l'intervista del club vecchio compare DOPO la firma.
   Uso: node sequenza-483.mjs   (un braccio: node sequenza-483.mjs uno [rosso] [foto-prefisso]) */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
if (!process.argv[2]) {
  const es = {};
  for (const r of ['verde', 'rosso']) {
    let o = ''; try { o = execFileSync(process.execPath, [new URL(import.meta.url).pathname, 'uno', r], { encoding: 'utf8', timeout: 400000, env: process.env }); } catch (e) { o = String(e.stdout || '') + String(e.message || ''); }
    es[r] = {}; for (const sc of ['P', 'W', 'N']) { const m = o.match(new RegExp('SEQ ' + sc + ' (\\[.*\\])')); es[r][sc] = m ? JSON.parse(m[1]) : null; }
    console.log(r.toUpperCase(), JSON.stringify(es[r]));
  }
  const g = [];
  const dopoFirma = (s) => { const i = s.findIndex(e => e.ev === 'firma'); return i < 0 ? null : s.slice(i + 1).filter(e => e.ev === 'intervista' && e.ctx !== 'presentazione'); };
  for (const sc of ['P', 'W', 'N']) {
    const v = es.verde[sc], rr = es.rosso[sc];
    if (!v) { g.push('verde ' + sc + ': non giudicato (sequenza non letta)'); continue; }
    if (sc === 'N') { const d = dopoFirma(v), dr = rr && dopoFirma(rr); if (!d) g.push('verde N: firma mai avvenuta'); else if (d.length) g.push('verde N: ' + d.length + ' interviste dopo la firma diretta'); if (!(dr && dr.length)) g.push('rosso N: il difetto non si vede'); continue; }
    const iI = v.findIndex(e => e.ev === 'intervista'), iF = v.findIndex(e => e.ev === 'firma');
    if (iF < 0) g.push('verde ' + sc + ': firma mai avvenuta');
    if (iI < 0 || iI > iF) g.push('verde ' + sc + ': intervista non prima della firma');
    else if (v[iI].club !== 'vecchio') g.push('verde ' + sc + ': l\'intervista prima della firma non e\' del club vecchio');
    const d = dopoFirma(v); if (d && d.length) g.push('verde ' + sc + ': ' + d.length + ' interviste dopo la firma');
    if (!rr) g.push('rosso ' + sc + ': non giudicato');
    else { const dr = dopoFirma(rr); if (!(dr && dr.some(e => e.club === 'nuovo-ma-parla-del-vecchio' || e.ctx !== 'presentazione'))) g.push('rosso ' + sc + ': il difetto non si vede'); }
  }
  if (g.length) { console.log('❌ sequenza-483'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
  console.log('✅ sequenza-483 verde (intervista del vecchio club prima della firma, nessuna dopo) e il rosso si vede'); process.exit(0);
}
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { attendiSalvataggio543 } from './lib/attese-543.mjs';/* [giro 560 · PO-749] si aspetta il salvataggio, non un tempo fisso */
const ROSSO = process.argv[3] === 'rosso'; const FOTO = process.argv[4] || null;
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(); const b = await launchBrowser();
const scena = async (SC) => {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 }); const page = await ctx.newPage(); await installCdnRoutes(page);
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 160)));
  const sv = JSON.parse(JSON.stringify(save)); const pl = sv.player; pl.week = 4; pl.weekLived = true; delete pl.loan; delete pl.transferSaga;
  await page.addInitScript(([s, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G483 = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [sv, ROSSO]);
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  const club0 = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('cpm-v3')); return (s.player || s).club.n; });
  /* l'intervista nasce PRIMA dell'offerta, nello stesso passaggio: e' il caso del PO (fischio/settimana → intervista + offerta) */
  await page.evaluate((sc) => window.__CPM_CAREER.forceInterview(sc === 'P' ? 'win' : 'weekly'), SC); await sleep(80);
  await page.evaluate(() => { const c = CLUBS.find(x => x.id === 'ala'); window.__CPM_CAREER.setOffer({ club: c, type: 'prestito secco', minutaggio: 70, moralBonus: 8, growthBonus: 8, prestigeRatio: 1, wage: 900, duration: 1, buyClause: null }); });
  await sleep(1500);
  const seq = [];
  /* N = rete alla firma: si firma dal gancio (come farebbe un percorso che non passa dalla finestra) con l'intervista ancora in coda */
  if (SC === 'N') { await page.evaluate(() => window.__CPM_CAREER.acceptOffer()); seq.push({ ev: 'firma' }); await sleep(1500); } let n = 0, foto = 0;
  const shot = async (tag) => { if (FOTO && foto < 3) { foto++; await page.screenshot({ path: FOTO + '-' + SC + foto + '-' + tag + '.png' }); } };
  for (let k = 0; k < 40 && n < 6; k++) {
    const st = await page.evaluate(() => {
      const iv = document.querySelector('[data-cpm="intervista231"]'), of = document.querySelector('[data-cpm="offerta23"]');
      const s = JSON.parse(localStorage.getItem('cpm-v3')); const p = s.player || s;
      return { iv: iv ? iv.innerText.replace(/\s+/g, ' ').slice(0, 220) : null, ctx: iv ? iv.getAttribute('data-ctx') : null, of: !!of, club: p.club && p.club.n };
    });
    if (st.iv) {
      const last = seq[seq.length - 1];
      if (!last || last.ev !== 'intervista') { seq.push({ ev: 'intervista', ctx: st.ctx, club: st.club === club0 ? 'vecchio' : 'nuovo-ma-parla-del-vecchio', testo: st.iv.slice(0, 90) }); await shot('intervista'); }
      let ok = false;
      try { await page.locator('[data-cpm="intervista231"] button').filter({ hasText: /«/ }).first().click({ timeout: 2500 }); ok = true; } catch (e) {}
      if (!ok) { try { await page.locator('[data-cpm="intervista231"] button').filter({ hasText: /Chiudi/ }).first().click({ timeout: 2500 }); ok = true; } catch (e) {} }
      if (!ok) n++;
      await sleep(700); continue;
    }
    if (st.of) { seq.push({ ev: 'offerta', club: st.club === club0 ? 'vecchio' : 'nuovo' }); await shot('offerta'); try { await page.getByRole('button', { name: 'Accetta', exact: true }).first().click({ timeout: 4000 }); seq.push({ ev: 'firma' }); } catch (e) { n++; } await sleep(1500); continue; }
    let mosso = false;
    for (const re of [/Continua|Inizia|Avanti|Torna alla Home/]) { try { await page.getByText(re).first().click({ timeout: 1500 }); mosso = true; } catch (e) {} }
    if (!mosso) n++;
    await sleep(900);
  }
  await attendiSalvataggio543(page, { motivo: 'sequenza chiusa e salvata' });
  const fin = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('cpm-v3')); return (s.player || s).club.n; });
  console.log('SCENA', SC, 'club prima', club0, '· club dopo', fin);
  console.log('SEQ ' + SC + ' ' + JSON.stringify(seq));
  await ctx.close();
};
await scena('P'); await scena('W'); await scena('N');
await b.close(); srv.close();
