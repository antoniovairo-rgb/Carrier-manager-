#!/usr/bin/env node
/* GUARDIANO giro 909 (PO-574) — «RIDUCI SCOSSA E LAMPI» IN PARTITA.
   Preferenza del DISPOSITIVO (localStorage cpm-riduci-scossa), voce in Opzioni (card Lettura), legata a prefers-reduced-motion
   (senza scelta esplicita la segue; la scelta esplicita vince). Attiva: niente scossa della camera sul fotogramma disegnato
   (testimone __CPM_SCOSSA548 del giro 548, potenza p), niente lampi a schermo intero (testimone __CPM_LAMPI909 in flashScreen,
   src/15), niente lampo di luce sullo stadio. Gli stacchi NERI di regia (cutFx) non si toccano: controllo statico sul sorgente.
   Bracci:
     O  Opzioni (home, 412x915): la voce c'e' come switch; un tocco scrive cpm-riduci-scossa=1 e sopravvive al ricaricamento;
        senza scelta e col sistema «reduce» lo switch e' acceso; con scelta '0' e sistema «reduce» e' spento.
     P  partita (gol forzato gi8, corpi GLB accesi): con la preferenza attiva nessun fotogramma con scossa (p>0.01), almeno un lampo
        chiesto e TUTTI rifiutati; nessun errore di pagina.
     S  statico: il blocco dello stacco nero (cutFx/blackCut) non legge riduciScossa909.
   ROSSO (window.__CPM_NO_G909 = come prima): la voce manca, la scossa arriva (p>0.01 in >=4 fotogrammi) e i lampi passano.
   Una misura che non avviene (nessun lampo chiesto, nessun fotogramma) e' NON GIUDICATA = rosso.
     CPM_CHROME=/opt/pw-browsers/chromium node riduci-909.mjs    CPM_SOLO=verde|rosso */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep, apriPartita780 } from './lib/harness.mjs';

const SOLO = process.env.CPM_SOLO || '';
const FOTO = process.env.CPM_FOTO || '';

async function opzioni(b, port, rosso) {
  const ko = [], num = {};
  const pagina = async (ls, reduce) => {
    const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1, hasTouch: true, isMobile: true, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(); await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await page.addInitScript(([l, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G909 = 1; try { if (!sessionStorage.getItem('g909')) { sessionStorage.setItem('g909', '1'); localStorage.removeItem('cpm-riduci-scossa'); if (l != null) localStorage.setItem('cpm-riduci-scossa', l); } } catch (e) {} }, [ls, rosso]);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
    await sleep(1200);
    return { ctx, page, errs };
  };
  const apriOpz = async page => { const ok = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === 'Opzioni' || x.title === 'Impostazioni'); if (!b) return false; b.click(); return true; }); await sleep(900); return ok; };
  const stato = page => page.evaluate(() => { const s = document.querySelector('[data-cpm="scossa909"] [role=switch]'); return s ? s.getAttribute('aria-checked') : null; });
  /* 1: nessuna scelta, sistema normale */
  let a = await pagina(null, false);
  if (!(await apriOpz(a.page))) { ko.push('O Opzioni non apribili'); await a.ctx.close(); return { ko, num, nonG: true }; }
  num.iniziale = await stato(a.page);
  if (!rosso) {
    if (num.iniziale !== 'false') ko.push(`O voce assente o accesa senza scelta (${num.iniziale})`);
    else {
      await a.page.evaluate(() => document.querySelector('[data-cpm="scossa909"]').scrollIntoView({ block: 'center' })); await sleep(300);
      if (FOTO) await a.page.screenshot({ path: FOTO });
      await a.page.click('[data-cpm="scossa909"] [role=switch]'); await sleep(300);
      num.ls = await a.page.evaluate(() => localStorage.getItem('cpm-riduci-scossa'));
      if (num.ls !== '1') ko.push(`O il tocco non scrive la preferenza (${num.ls})`);
      if (FOTO) await a.page.screenshot({ path: FOTO.replace(/(\.\w+)$/, '-acceso$1') });
      await a.page.reload({ waitUntil: 'load' }); await a.page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
      await apriOpz(a.page); num.dopoRicarica = await stato(a.page);
      if (num.dopoRicarica !== 'true') ko.push(`O dopo il ricaricamento la voce e' ${num.dopoRicarica}`);
    }
  } else if (num.iniziale !== null) ko.push('O (rosso) la voce non dovrebbe esserci');
  if (a.errs.length) ko.push('O errore di pagina ' + a.errs[0]);
  await a.ctx.close();
  if (!rosso) {
    /* 2: nessuna scelta, sistema «reduce» → acceso; 3: scelta '0', sistema «reduce» → spento */
    a = await pagina(null, true); await apriOpz(a.page); num.sistemaReduce = await stato(a.page); await a.ctx.close();
    if (num.sistemaReduce !== 'true') ko.push(`O col sistema «reduce» e nessuna scelta la voce e' ${num.sistemaReduce}`);
    a = await pagina('0', true); await apriOpz(a.page); num.sceltaZero = await stato(a.page); await a.ctx.close();
    if (num.sceltaZero !== 'false') ko.push(`O con scelta «spento» e sistema «reduce» la voce e' ${num.sceltaZero}`);
  }
  return { ko, num };
}

async function partita(port, rosso) {
  let b = null; const errs = [];
  try {
    b = await launchBrowser();
    const prepara = async p => { p.on('pageerror', e => errs.push(String(e.message).slice(0, 140))); await p.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'day'; window.__CPM_LAMPI909 = []; try { localStorage.setItem('cpm-riduci-scossa', '1'); } catch (e) {} if (r) window.__CPM_NO_G909 = 1; }, rosso); };
    const ap = await apriPartita780(b, port, { name: 'Riduci909' }, { pagina: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }, prepara });
    const page = ap.page;
    await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
    const ok = await page.evaluate(() => window.__CPM_FORCE_SIT(8, true)).catch(() => false);
    if (!ok) return { nonG: 'forzatura fallita' };
    await page.waitForFunction(() => { try { const a = window.__CPM_ACTS() || [], s = SITUATIONS[8]; return !!s && a.length === s.actions.length; } catch (e) { return false; } }, null, { timeout: 8000 }).catch(() => {});
    await sleep(300);
    await page.evaluate(() => { window.__CPM_FROZEN = false; window.__CPM_SCOSSA548 = []; window.__CPM_FORCE_OUTCOME = 'success'; });
    await page.evaluate(() => window.__CPM_RESOLVE(0));
    /* si aspetta un EVENTO: il lampo del gol chiesto e 60 fotogrammi di testimone dopo; tetto di parete 120 s */
    const t0 = Date.now(); let st = null;
    while (Date.now() - t0 < 120000) {
      await sleep(500);
      st = await page.evaluate(() => ({ l: (window.__CPM_LAMPI909 || []).length, n: (window.__CPM_SCOSSA548 || []).length }));
      if (st.l > 0 && st.n > 60) break;
    }
    const r = await page.evaluate(() => { const W = window.__CPM_SCOSSA548 || [], L = window.__CPM_LAMPI909 || [];
      return { fot: W.length, scossa: W.filter(w => w.p > 0.01).length, pmax: Math.max(0, ...W.map(w => w.p || 0)), lampi: L.length, passati: L.filter(x => !x.no).length }; });
    return { ...r, errs };
  } catch (e) { return { nonG: 'errore: ' + String(e.message || e).split('\n')[0].slice(0, 100) }; }
  finally { try { if (b) await b.close(); } catch (_e) {} }
}

function statico() {
  const s = fs.readFileSync(new URL('../../src/15-live-match.jsx', import.meta.url), 'utf8');
  const riga = s.split('\n').find(l => /data-cut758="1"/.test(l)) || '';
  const ko = [];
  if (!riga) ko.push('S riga dello stacco nero non trovata');
  else if (/riduciScossa909/.test(riga)) ko.push('S lo stacco nero legge la preferenza');
  const fx = s.split('\n').filter(l => /setCutFx\(\{/.test(l));
  if (fx.some(l => /riduciScossa909/.test(l))) ko.push('S un setCutFx dipende dalla preferenza');
  return ko;
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const srv = await startServer(); const port = srv.address().port; let esito = 0; const righe = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue;
    const rosso = nome === 'rosso', motivi = [];
    const b = await launchBrowser();
    const o = await opzioni(b, port, rosso); await b.close();
    console.log(`  [${nome}] Opzioni: ${JSON.stringify(o.num)}`);
    motivi.push(...o.ko);
    let p = await partita(port, rosso); if (p.nonG && /^errore/.test(p.nonG)) p = await partita(port, rosso); /* un guasto del browser si riprova una volta, dichiarato */
    console.log(`  [${nome}] partita: ${JSON.stringify(p)}`);
    if (p.nonG) motivi.push('P non giudicato: ' + p.nonG);
    else {
      if (p.lampi === 0) motivi.push('P non giudicato: nessun lampo chiesto');
      if (p.fot < 30) motivi.push(`P non giudicato: ${p.fot} fotogrammi di testimone`);
      if (p.errs && p.errs.length) motivi.push('P errore di pagina ' + p.errs[0]);
      if (!rosso) { if (p.scossa > 0) motivi.push(`P ${p.scossa} fotogrammi con la scossa (p max ${p.pmax.toFixed(2)})`); if (p.passati > 0) motivi.push(`P ${p.passati} lampi passati`); }
      else { const ripro = p.scossa >= 1 && p.pmax > 0.1 && p.passati > 0; if (!ripro) motivi.push(`il rosso non riproduce (scossa ${p.scossa} fotogrammi, lampi passati ${p.passati})`); }
    }
    if (!rosso) motivi.push(...statico());
    righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza il giro la scossa e i lampi arrivano anche con la preferenza scritta' : 'voce in Opzioni, nessuna scossa, lampi rifiutati, stacchi neri intatti'}`);
    if (motivi.length) esito = 1;
  }
  console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ riduci-909 ROSSO' : '\n✅ riduci-909 VERDE (verde + rosso)');
  srv.close(); setTimeout(() => process.exit(esito), 200);
}
