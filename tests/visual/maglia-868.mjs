#!/usr/bin/env node
/* [giro 868 PO-1011] GUARDIANO DELLO SCAMBIO DI MAGLIA (corpi 3D accesi, 412x915).
   VERDE (gioco): provino aperto, scambio armato sul banco (__CPM_SI868 + __CPM_FORZA868: il provino non e' una partita importante),
     fischio finale 2-1 dal varco __CPM_FINE868. Si pretende:
       A  la maglia decisa al fischio: nome dell'avversario (della rosa inventata della partita), club, colori, punteggio 2-1;
       B  la scena: fase `ceremony` con la fascia [data-cpm=maglia868] e il tasto «Salta →» visibile;
       C  i tempi (orologio di scena inchiodato dal varco __CPM_T868, la cerimonia tenuta aperta da __CPM_CER_HOLD):
            mano     — i due a centrocampo (|x| <= 1,2), distanza 0,8-1,2 u, gesto stretta868 montato su eroe e avversario;
            scambio  — dopo 3,2 s le tinte delle maglie dei due corpi si sono scambiate (testimone __CPM_G868.magEroe/magAvv);
            abbraccio— distanza <= 1,0 u, abbraccio577 montato su entrambi;
       D  «Salta →» porta alla card di fine gara (fase ended);
       E  la parete: un salvataggio di carriera con due maglie mostra nel Profilo [data-cpm=parete868] con due maglie e i loro nomi.
   ROSSO (window.__CPM_NO_G868): nessuna maglia, nessuna scena (la partita va dritta a ended), nessuna parete. Il guardiano deve vederlo.
   Foto (verde): out/maglia-868/{mano,scambio,abbraccio,parete}-412.png.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node maglia-868.mjs   (CPM_SOLO=verde|rosso) */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, apriPartita780, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const OUT = 'out/maglia-868'; fs.mkdirSync(OUT, { recursive: true });
const SOLO = process.env.CPM_SOLO || '';
const VP = { width: 412, height: 915 };
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));

async function scena(b, port, rosso) {
  const R = { ko: [], num: {} }; const no = m => R.ko.push(m);
  const prepara = p => p.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_SI868 = 1; window.__CPM_FORZA868 = 1; window.__CPM_CER_HOLD = 1; if (r) window.__CPM_NO_G868 = 1; localStorage.setItem('cpm-match-speed', '2'); }, rosso ? 1 : 0);
  const { page } = await apriPartita780(b, port, { skipLoadAll: true, name: 'Maglia868' }, { viewport: VP, prepara });
  try {
    await page.waitForFunction(() => window.__CPM_PHASE && ['matchday', 'formations', 'walkout', 'playing'].includes(window.__CPM_PHASE()), null, { timeout: 90000 });
    /* fino al gioco vero: l'autoplay passa le schermate prima del calcio d'inizio */
    await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 1, policy: 'seeded', tickMs: 300 }));
    await page.waitForFunction(() => window.__CPM_PHASE() === 'playing', null, { timeout: 180000 });
    await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false));
    await sleep(800);
    const ok = await page.evaluate(() => window.__CPM_FINE868 ? window.__CPM_FINE868(2, 1) : false);
    if (!ok) { no('varco __CPM_FINE868 assente — non giudicato'); return R; }
    const m = await page.evaluate(() => window.__CPM_M868 && window.__CPM_M868());
    R.num.maglia = m ? `${m.nome} (${m.club}) ${m.gf}-${m.gs}` : null;
    if (!m) no('A: nessuna maglia decisa al fischio');
    else { if (!m.nome || !m.club || !/^#?[0-9a-f]{3,8}$/i.test(m.c.replace('#', '')) || m.gf !== 2 || m.gs !== 1 || !m.risultato) no(`A: maglia incompleta ${JSON.stringify(m)}`); }
    /* B: la fase della scena */
    const t0 = Date.now(); let fase = null, maglia = false, salta = null;
    while (Date.now() - t0 < 60000) {
      const o = await page.evaluate(() => ({ ph: window.__CPM_PHASE(), f: !!document.querySelector('[data-cpm="maglia868"]'), s: (() => { const x = [...document.querySelectorAll('button')].find(e => /^Salta/.test((e.textContent || '').trim())); if (!x) return null; const r = x.getBoundingClientRect(); return { t: x.textContent.trim(), vis: r.width > 0 && r.height > 0 && r.bottom <= innerHeight && r.right <= innerWidth }; })() }));
      fase = o.ph; if (o.f) { maglia = true; salta = o.s; }
      if ((fase === 'ceremony' && o.f) || fase === 'ended') break;
      /* una festa prima dello scambio: si salta, lo scambio viene dopo */
      if (fase === 'ceremony' && !o.f && Date.now() - t0 > 4000) { await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Salta/.test((e.textContent || '').trim())); if (x) x.click(); }); }
      await sleep(300);
    }
    R.num.fase = fase; R.num.salta = salta && salta.t;
    if (!maglia) { no(`B: nessuna scena dello scambio (fase ${fase})`); return R; }
    if (!salta || !salta.vis || salta.t !== 'Salta →') no(`B: tasto «Salta →» non visibile (${JSON.stringify(salta)})`);
    /* C: i tempi */
    const misura = async (t, foto) => {
      await page.evaluate(t => { window.__CPM_T868 = t; }, t);
      const tA = Date.now(); let w = null;
      while (Date.now() - tA < 45000) { w = await page.evaluate(() => window.__CPM_G868 ? JSON.parse(JSON.stringify(window.__CPM_G868)) : null); if (w && w.t >= t - 0.01 && w.t < t + 0.6) break; await sleep(250); }
      await sleep(2500);/* il gesto ha il tempo di montarsi (headless lento) */
      w = await page.evaluate(() => window.__CPM_G868 ? JSON.parse(JSON.stringify(window.__CPM_G868)) : null);
      if (foto) await page.screenshot({ path: path.join(OUT, `${foto}-412.png`) });
      return w;
    };
    const wM = await misura(2.0, 'mano');
    if (!wM) { no('C: testimone __CPM_G868 assente'); return R; }
    R.num.mano = `dist ${wM.dist} · eroe x ${wM.cx} · avv x ${wM.ox} · gesti ${JSON.stringify(wM.gesti)}`;
    if (!wM.avv) no('C: avversario non trovato nella scena');
    if (!(Math.abs(wM.cx) <= 1.2 && Math.abs(wM.ox) <= 1.2)) no(`C: non a centrocampo (eroe x ${wM.cx}, avv x ${wM.ox})`);
    if (!(wM.dist >= 0.8 && wM.dist <= 1.2)) no(`C: distanza alla stretta di mano ${wM.dist}`);
    if (!(wM.gesti['eroe:stretta868'] > 0)) no('C: stretta868 mai montata sull\'eroe');
    if (!(wM.gesti['avv:stretta868'] > 0)) no('C: stretta868 mai montata sull\'avversario');
    const prima = { e: wM.magEroe, a: wM.magAvv };
    const wS = await misura(3.5, 'scambio');
    R.num.scambio = `${prima.e}/${prima.a} → ${wS.magEroe}/${wS.magAvv} · materiali ${wS.scambiati}`;
    if (!(wS.scambiati > 0) || !prima.e || prima.e === prima.a || wS.magEroe !== prima.a || wS.magAvv !== prima.e) no(`C: maglie non scambiate (${R.num.scambio})`);
    const wA = await misura(4.6, 'abbraccio');
    R.num.abbraccio = `dist ${wA.dist} · fasi ${wA.fasi.join('>')}`;
    if (!(wA.dist <= 1.0)) no(`C: distanza all'abbraccio ${wA.dist}`);
    if (!(wA.gesti['eroe:abbraccio577'] > 0 && wA.gesti['avv:abbraccio577'] > 0)) no(`C: abbraccio non montato (${JSON.stringify(wA.gesti)})`);
    /* D: Salta */
    await page.evaluate(() => { window.__CPM_T868 = null; });
    await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Salta/.test((e.textContent || '').trim())); if (x) x.click(); });
    try { await page.waitForFunction(() => window.__CPM_PHASE() === 'ended', null, { timeout: 30000 }); } catch (e) { no('D: «Salta →» non porta alla fine della partita'); }
  } finally { await page.context().close().catch(() => {}); await page.close().catch(() => {}); }
  return R;
}

async function scenaRossa(b, port) {
  const R = { ko: [], num: {} }; const no = m => R.ko.push(m);
  const prepara = p => p.addInitScript(() => { window.__CPM_GLB = false; window.__CPM_REC = true; window.__CPM_SI868 = 1; window.__CPM_FORZA868 = 1; window.__CPM_NO_G868 = 1; });
  const { page } = await apriPartita780(b, port, { skipLoadAll: true, name: 'Maglia868' }, { viewport: VP, prepara });
  try {
    await page.waitForFunction(() => window.__CPM_PHASE && ['matchday', 'formations', 'walkout', 'playing'].includes(window.__CPM_PHASE()), null, { timeout: 90000 });
    await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 1, policy: 'seeded', tickMs: 300 }));
    await page.waitForFunction(() => window.__CPM_PHASE() === 'playing', null, { timeout: 180000 });
    await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false));
    await page.evaluate(() => window.__CPM_FINE868(2, 1));
    const m = await page.evaluate(() => window.__CPM_M868 && window.__CPM_M868());
    if (m) no('A: maglia decisa');
    const t0 = Date.now(); let vista = false, fase = null;
    while (Date.now() - t0 < 20000) { const o = await page.evaluate(() => ({ ph: window.__CPM_PHASE(), f: !!document.querySelector('[data-cpm="maglia868"]') })); fase = o.ph; if (o.f) vista = true; if (fase === 'ended') break;
      if (fase === 'ceremony') await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Salta/.test((e.textContent || '').trim())); if (x) x.click(); });
      await sleep(300); }
    if (vista) no('B: scena dello scambio');
    R.num.fase = fase;
  } finally { await page.context().close().catch(() => {}); await page.close().catch(() => {}); }
  return R;
}

async function parete(b, port, rosso) {
  const R = { ko: [], num: {} }; const no = m => R.ko.push(m);
  const S = JSON.parse(JSON.stringify(save)); const v = JSON.parse(S['cpm-v3']); const pl = v.player || v;
  pl.maglie868 = [{ nome: 'Tomas Veldheer', club: 'FC Werkstadt', c: '#1d4ed8', c2: '#f8fafc', ctx: 'cup', gf: 2, gs: 1, casa: true, s: 5, w: 18 },
    { nome: 'Andrea Sollevi', club: 'Nazionale', c: '#166534', c2: '#fde047', ctx: 'nationsCup', gf: 0, gs: 1, casa: false, s: 4, w: 33 }];
  S['cpm-v3'] = JSON.stringify(v);
  const ctx = await b.newContext({ viewport: VP }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(([s, r]) => { for (const k of Object.keys(s)) { try { localStorage.setItem(k, s[k]); } catch (e) {} } try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} window.__CPM_SI868 = 1; window.__CPM_FIS_APERTE = true; if (r) window.__CPM_NO_G868 = 1; }, [S, rosso ? 1 : 0]);
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss && window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.goTab('profile')); await sleep(1500);
    /* apre la fisarmonica se chiusa */
    await page.evaluate(() => { const f = [...document.querySelectorAll('button')].find(e => /Parete delle maglie/.test(e.textContent || '')); if (f && f.getAttribute('aria-expanded') === 'false') f.click(); });
    await sleep(800);
    const o = await page.evaluate(() => { const p = document.querySelector('[data-cpm="parete868"]'); if (!p) return null; p.scrollIntoView({ block: 'center' }); const r = p.getBoundingClientRect(); return { n: p.querySelectorAll('[data-maglia868]').length, nomi: [...p.querySelectorAll('[data-maglia868]')].map(e => e.getAttribute('data-maglia868')), largo: r.right <= innerWidth + 0.5, scroll: document.documentElement.scrollWidth > innerWidth + 1 }; });
    R.num.parete = o;
    if (!rosso) {
      if (!o) no('E: parete delle maglie assente nel Profilo');
      else { if (o.n !== 2 || o.nomi[0] !== 'Tomas Veldheer') no(`E: maglie in parete ${JSON.stringify(o)}`); if (!o.largo || o.scroll) no('E: la parete esce dallo schermo a 412'); }
      await sleep(500); await page.screenshot({ path: path.join(OUT, 'parete-412.png') });
    } else if (o) no('E: parete presente');
  } finally { await ctx.close(); }
  return R;
}

const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
let esito = true;
try {
  if (SOLO !== 'rosso') {
    const a = await scena(b, port, false); const p = await parete(b, port, false);
    const ko = [...a.ko, ...p.ko];
    console.log('VERDE', JSON.stringify({ ...a.num, ...p.num }));
    if (ko.length) { esito = false; console.log('  ✗ ' + ko.join('\n  ✗ ')); } else console.log('  ✓ verde: maglia, scena, stretta, scambio, abbraccio, Salta, parete');
  }
  if (SOLO !== 'verde') {
    const a = await scenaRossa(b, port); const p = await parete(b, port, true);
    const presi = [...a.ko, ...p.ko];
    console.log('ROSSO', JSON.stringify({ ...a.num }), 'difetti visti:', presi.length);
    /* il rosso deve far vedere al guardiano: nessuna maglia, nessuna scena, nessuna parete. Se il rosso «passa» (niente scambio), il
       guardiano lo deve dichiarare: qui si verifica che il rosso NON abbia maglia, scena e parete, cioe' che le tre misure del verde
       sarebbero fallite. */
    const scenaAssente = !a.ko.length, pareteAssente = !p.ko.length;
    if (scenaAssente && pareteAssente) console.log('  ✓ rosso: niente maglia, niente scena, niente parete (il verde fallirebbe su A, B, E)');
    else { esito = false; console.log('  ✗ rosso: con __CPM_NO_G868 resta ' + presi.join(' · ')); }
  }
} finally { await b.close(); srv.close(); }
console.log(esito ? 'ESITO: VERDE' : 'ESITO: ROSSO');
process.exit(esito ? 0 : 1);
