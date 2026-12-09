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
   [giro 874 PO-1011 pezzo 2]
     F  la presa: nella fase «mano» (t 1,6-2,45, peso pieno) i centri dei palmi destri dei due corpi disegnati (meta' fra hand_r e middle_01_r,
        misurati sulle ossa) stanno entro PALMI_MAX; il braccio dell'eroe non si allunga oltre la sua lunghezza.
     G  da campione (__CPM_CAMPIONE874, = popolarita' 80+): la maglia e' «chiesta», da chi ha l'eta' piu' bassa fra i loro titolari di movimento
        (candidati del gioco, eta302); fascia «Ti chiede la maglia» + «N anni»; all'incontro (t 0,6) tu aspetti sul cerchio e lui arriva;
        la parete scrive «Te l'ha chiesta».
     ROSSO 874 (window.__CPM_NO_G874, campione acceso): nessuna maglia chiesta e palmi oltre PALMI_ROSSO (la posa a chiavi del giro 868).
   CPM_SOLO=verde|rosso|campione|rosso874 per un braccio solo.
   Foto (verde): out/maglia-868/{mano,scambio,abbraccio,parete}-412.png.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node maglia-868.mjs   (CPM_SOLO=verde|rosso) */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, apriPartita780, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const OUT = 'out/maglia-868'; fs.mkdirSync(OUT, { recursive: true });
const SOLO = process.env.CPM_SOLO || '';
const PALMI_MAX = 0.06, PALMI_ROSSO = 0.10; /* unita' di scena (~metri): soglie fissate dopo la misura, vedi rapporto del giro 874 */
const vuole = b => !SOLO || SOLO === b;
const VP = { width: 412, height: 915 };
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));

async function scena(b, port, rosso, opz = {}) {
  const R = { ko: [], num: {} }; const no = m => R.ko.push(m);
  const prepara = p => p.addInitScript(([r, c, n]) => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_SI868 = 1; window.__CPM_FORZA868 = 1; window.__CPM_CER_HOLD = 1; if (r) window.__CPM_NO_G868 = 1; if (c) window.__CPM_CAMPIONE874 = 1; if (n) window.__CPM_NO_G874 = 1; localStorage.setItem('cpm-match-speed', '2'); }, [rosso ? 1 : 0, opz.campione ? 1 : 0, opz.no874 ? 1 : 0]);
  const tag = opz.tag ? '-' + opz.tag : '';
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
    /* G: da campione la maglia la chiede il piu' giovane */
    if (m) {
      R.num.chiesta = m.chiesta ? `${m.nome} ${m.eta} anni (candidati ${(m.cand874 || []).map(x => x.eta).join(',')})` : 'no';
      if (opz.campione && !opz.no874) {
        const c = m.cand874 || [];
        if (!m.chiesta || !(m.eta > 0)) no('G: da campione la maglia non e\' «chiesta»');
        else if (c.length < 5 || c.some(x => x.eta < m.eta) || !c.some(x => x.nome === m.nome)) no(`G: non e' il piu' giovane (${R.num.chiesta})`);
        if (!(m.risultato && m.risultato.chiesta && m.risultato.eta === m.eta)) no('G: «chiesta» non arriva nel risultato salvato');
      } else if (m.chiesta) no(`G: maglia «chiesta» senza campione (${R.num.chiesta})`);
    }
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
    const fascia = await page.evaluate(() => { const f = document.querySelector('[data-cpm="maglia868"]'); return f ? f.innerText.replace(/\s+/g, ' ').trim() : ''; });
    R.num.fascia = fascia;
    if (opz.campione && !opz.no874) { if (!/ti chiede la maglia/i.test(fascia) || !/\d+ anni/.test(fascia)) no(`G: fascia senza «Ti chiede la maglia · N anni» (${fascia})`); }
    else if (/ti chiede/i.test(fascia)) no(`G: fascia «Ti chiede» senza campione (${fascia})`);
    /* C: i tempi */
    const misura = async (t, foto) => {
      await page.evaluate(t => { window.__CPM_T868 = t; }, t);
      const tA = Date.now(); let w = null;
      while (Date.now() - tA < 45000) { w = await page.evaluate(() => window.__CPM_G868 ? JSON.parse(JSON.stringify(window.__CPM_G868)) : null); if (w && w.t >= t - 0.01 && w.t < t + 0.6) break; await sleep(250); }
      await sleep(2500);/* il gesto ha il tempo di montarsi (headless lento) */
      await page.evaluate(() => { if (window.__CPM_G868) { window.__CPM_G868.palmiMax = null; window.__CPM_G868.palmiMin = null; } });await sleep(1500);/* i palmi si misurano solo a gesto montato */
      w = await page.evaluate(() => window.__CPM_G868 ? JSON.parse(JSON.stringify(window.__CPM_G868)) : null);
      if (foto) await page.screenshot({ path: path.join(OUT, `${foto}-412.png`) });
      return w;
    };
    if (opz.campione && !opz.no874) {
      const wI = await misura(0.6, null);
      R.num.incontro = wI ? `eroe x ${wI.cx} · avv x ${wI.ox}` : null;
      if (!wI || !(Math.abs(wI.cx + 0.35) <= 0.05) || !(wI.ox >= 1.2)) no(`G: all'incontro non e' lui che viene da te (${R.num.incontro})`);
    }
    const wM = await misura(2.0, opz.tag === 'rosso874' ? null : 'mano' + tag);
    if (process.env.CPM_DUMP) console.log("OSSA", JSON.stringify(wM && wM.ossa));
    R.num.palmi = wM ? `palmi ${wM.palmi} (min ${wM.palmiMin} max ${wM.palmiMax}) · peso ${wM.wPresa} · braccio ${wM.braccio}` : null;
    if (wM) { R.palmiMax = wM.palmiMax; R.palmiMin = wM.palmiMin; }
    if (opz.soloMano) return R;
    if (!wM || wM.palmiMax == null) no('F: palmi non misurati');
    else if (!(wM.palmiMax <= PALMI_MAX)) no(`F: le mani non si toccano (${R.num.palmi})`);
    if (!wM) { no('C: testimone __CPM_G868 assente'); return R; }
    R.num.mano = `dist ${wM.dist} · eroe x ${wM.cx} · avv x ${wM.ox} · gesti ${JSON.stringify(wM.gesti)}`;
    if (!wM.avv) no('C: avversario non trovato nella scena');
    if (!(Math.abs(wM.cx) <= 1.2 && Math.abs(wM.ox) <= 1.2)) no(`C: non a centrocampo (eroe x ${wM.cx}, avv x ${wM.ox})`);
    if (!(wM.dist >= 0.6 && wM.dist <= 0.8)) no(`C: distanza alla stretta di mano ${wM.dist} (giro 874: 0,70 u, prima 0,92 e le mani non arrivavano)`);
    if (!(wM.gesti['eroe:stretta868'] > 0)) no('C: stretta868 mai montata sull\'eroe');
    if (!(wM.gesti['avv:stretta868'] > 0)) no('C: stretta868 mai montata sull\'avversario');
    const prima = { e: wM.magEroe, a: wM.magAvv };
    const wS = await misura(3.5, opz.tag ? null : 'scambio');
    R.num.scambio = `${prima.e}/${prima.a} → ${wS.magEroe}/${wS.magAvv} · materiali ${wS.scambiati}`;
    if (!(wS.scambiati > 0) || !prima.e || prima.e === prima.a || wS.magEroe !== prima.a || wS.magAvv !== prima.e) no(`C: maglie non scambiate (${R.num.scambio})`);
    const wA = await misura(4.6, opz.tag ? null : 'abbraccio');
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

async function parete(b, port, rosso, campione) {
  const R = { ko: [], num: {} }; const no = m => R.ko.push(m);
  const S = JSON.parse(JSON.stringify(save)); const v = JSON.parse(S['cpm-v3']); const pl = v.player || v;
  pl.maglie868 = [{ nome: 'Tomas Veldheer', club: 'FC Werkstadt', c: '#1d4ed8', c2: '#f8fafc', ctx: 'cup', gf: 2, gs: 1, casa: true, s: 5, w: 18 },
    { nome: 'Andrea Sollevi', club: 'Nazionale', c: '#166534', c2: '#fde047', ctx: 'nationsCup', gf: 0, gs: 1, casa: false, s: 4, w: 33 }];
  if (campione) pl.maglie868[0] = { ...pl.maglie868[0], chiesta: true, eta: 19 };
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
    const o = await page.evaluate(() => { const p = document.querySelector('[data-cpm="parete868"]'); if (!p) return null; p.scrollIntoView({ block: 'center' }); const r = p.getBoundingClientRect(); return { n: p.querySelectorAll('[data-maglia868]').length, nomi: [...p.querySelectorAll('[data-maglia868]')].map(e => e.getAttribute('data-maglia868')), chiesta: [...p.querySelectorAll('[data-chiesta874]')].map(e => e.textContent.trim()), largo: r.right <= innerWidth + 0.5, scroll: document.documentElement.scrollWidth > innerWidth + 1 }; });
    R.num.parete = o;
    if (!rosso) {
      if (!o) no('E: parete delle maglie assente nel Profilo');
      else { if (o.n !== 2 || o.nomi[0] !== 'Tomas Veldheer') no(`E: maglie in parete ${JSON.stringify(o)}`); if (!o.largo || o.scroll) no('E: la parete esce dallo schermo a 412');
        if (campione && !(o.chiesta.length === 1 && /Te l'ha chiesta · 19 anni/.test(o.chiesta[0]))) no(`G: la parete non scrive «Te l'ha chiesta» (${JSON.stringify(o.chiesta)})`); }
      await sleep(500); await page.screenshot({ path: path.join(OUT, campione ? 'parete-campione-412.png' : 'parete-412.png') });
    } else if (o) no('E: parete presente');
  } finally { await ctx.close(); }
  return R;
}

const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
let esito = true;
try {
  if (vuole('verde')) {
    const a = await scena(b, port, false); const p = await parete(b, port, false);
    const ko = [...a.ko, ...p.ko];
    console.log('VERDE', JSON.stringify({ ...a.num, ...p.num }));
    if (ko.length) { esito = false; console.log('  ✗ ' + ko.join('\n  ✗ ')); } else console.log('  ✓ verde: maglia, scena, stretta, scambio, abbraccio, Salta, parete');
  }
  if (vuole('campione')) {
    const a = await scena(b, port, false, { campione: true, tag: 'campione' }); const p = await parete(b, port, false, true);
    const ko = [...a.ko, ...p.ko];
    console.log('CAMPIONE', JSON.stringify({ ...a.num, parete: p.num.parete }));
    if (ko.length) { esito = false; console.log('  ✗ ' + ko.join('\n  ✗ ')); } else console.log('  ✓ campione: il piu\' giovane ti chiede la maglia, viene da te, presa, parete «Te l\'ha chiesta»');
  }
  if (vuole('rosso874')) {
    const a = await scena(b, port, false, { campione: true, no874: true, tag: 'rosso874', soloMano: true });
    console.log('ROSSO874', JSON.stringify(a.num));
    const visti = [];
    if (/^no$/.test(a.num.chiesta || '')) visti.push('nessuna maglia chiesta'); 
    if (a.palmiMin != null && a.palmiMin > PALMI_ROSSO) visti.push(`palmi ${a.palmiMin}-${a.palmiMax} > ${PALMI_ROSSO}`);
    if (visti.length === 2 && !a.ko.length) console.log('  ✓ rosso874: ' + visti.join(' · ') + ' (il verde fallirebbe su F e G)');
    else { esito = false; console.log('  ✗ rosso874: il guardiano non vede la differenza (' + visti.join(' · ') + ') ' + a.ko.join(' · ')); }
  }
  if (vuole('rosso')) {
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
