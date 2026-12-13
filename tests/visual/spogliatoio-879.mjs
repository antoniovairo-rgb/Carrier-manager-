#!/usr/bin/env node
/* [giro 879 · PO-1008 «Lo spogliatoio dopo una sconfitta pesante»] GUARDIANO NON-gate spogliatoio-879, GLB acceso.
   REGOLE (funzioni vere del gioco, in pagina):
     1) QUANDO    contaSconfitta879: 0-3 in casa e 4-1 in trasferta -> si'; 1-3 (scarto 2), Nazionale, provino, Primavera -> no
     2) ESITO     esito879: «parla» con voto 6+ o con la fascia = parla; con voto sotto 6 senza fascia = parlaMale; «taci» = taci
     3) SETTIMANE settimana879: tre settimane con la tabella SPOG879, la stessa settimana contata una volta sola, poi il campo si spegne
   BANCO (scena montata da sola con __CPM_APRI854 + prop `dopo`, telefono 412x915):
     4) CORPI     >= 7 corpi (eroe + 5 compagni seduti + capitano in piedi), il capitano non e' anche sulla panca (targhette)
     5) CAPITANO  la frase del capitano col suo nome e' visibile mentre parla (beat 1)
     6) ATTESA    alla scelta la cronologia si ferma: per 3 s il tempo di scena resta 6,0 e i due tasti sono visibili (alti >= 44 px)
     7) PARLA     clic su «Prendi la parola»: il bacino dell'eroe da seduto (< 0,62 m) a in piedi (> 0,95 m), reazione scritta,
                  la scena finisce da sola entro 4,5 s dal clic; durata senza l'attesa fra 8 e 10,5 s
     8) TACI      seconda apertura, clic su «Resta in silenzio»: la testa dell'eroe riscende (>= 0,08 m sotto la quota della scelta)
                  e la scena finisce da sola
     9) SALTA     terza apertura, «Salta» a meta' discorso -> fine «salta» entro 1,5 s; tasto visibile in ogni campione
    10) TERRA/SPALLE  nessuna correzione della suola oltre 1,5 m/s; la regola delle spalle (146) gira
   CARRIERA (salvataggio da professionista, handler veri):
    11) EFFETTO  spog879 «parla» di una partita della settimana prima: CareerApp applica subito la prima settimana, intesa +2 e morale +1
    12) CATENA   poi tre settimane avanzate coi percorsi veri (step): il campo avanza 1 -> 2 -> spento -> resta spento
   PARTITA VERA (CPM_VERA=1, lenta): salvataggio save-190, partita giocata dal pilota, al post-partita il punteggio della scena e'
     forzato a 0-4 (__CPM_SC879F, solo banco: il risultato registrato resta quello vero) -> «Torna» -> la scena -> «Prendi la parola"
     -> carriera con player.spog879 = {k:'parla'|'parlaMale', i:0}.
   Rosso window.__CPM_NO_G879 = nessuna scena e nessun effetto: QUANDO tutto «no», banco chiuso, EFFETTO e CATENA senza movimento.
   Uso: node spogliatoio-879.mjs · CPM_SOLO=verde|rosso (parziale: non vale) · CPM_FOTO=1 foto in docs/sviluppo/giro879/ */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const SOLO = process.env.CPM_SOLO || (process.env.CPM_SOLO_VERA ? 'vera' : ''), FOTO = !!process.env.CPM_FOTO, VERA = !!process.env.CPM_VERA;
const DIR = new URL('../../docs/sviluppo/giro879/', import.meta.url).pathname; if (FOTO) fs.mkdirSync(DIR, { recursive: true });
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const DOPO = { io: 0, lo: 4, eroeCap: false, capNome: 'Paolo Greco', capNum: 5, capRuolo: 'Capitano', frase: 'Non cerco colpevoli. Cerco undici che si guardino in faccia.', parole: 'Ci siamo dentro tutti. Domani si riparte, insieme.', voto: 6.5 };
const PROPS = { club: CLUB, avatarId: 2, heroNum: 9, heroName: 'Giro Prova', compagni: COMP, tipo: 'sconfitta', dopo: DOPO };
const CSAVE = { phase: 'career', player: { name: 'Sim Spogliatoio', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 1, age: 22, ovr: 72, tutorialDone: true,
  club: { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' },
  stats: { 'velocità': 70, tecnica: 69, fisico: 68, 'mentalità': 70, tiro: 72, passaggio: 69, dribbling: 71, posizionamento: 70 },
  form: 70, morale: 62, fatigue: 10, teamChemistry: 55, contract: { duration: 3, wage: 6000, expiresAtSeason: 5 } } };
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();

async function pagina(NO, init) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 }), page = await ctx.newPage();
  await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([no, sv]) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); for (const k of no) window[k] = 1; if (sv && !sessionStorage.getItem('g879')) { sessionStorage.setItem('g879', '1'); localStorage.setItem('cpm-v3', JSON.stringify(sv)); } }, [NO, init || null]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await page.waitForFunction(() => document.readyState === 'complete', null, { timeout: 30000 });
  return { ctx, page, errs };
}
const visibile = (sel) => `(()=>{const b=document.querySelector('${sel}');if(!b)return false;const r=b.getBoundingClientRect();return r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&r.width>0;})()`;

async function scena(page, azione, out, tag) {
  const ok = await page.evaluate(p => { window.__CPM_FINE854 = null; return typeof window.__CPM_APRI854 === 'function' ? window.__CPM_APRI854(p) : 'assente'; }, PROPS);
  if (ok !== true) return { aperta: false, motivo: 'banco: ' + ok };
  const o = { aperta: true, campioni: 0, salta: 0, fraseCap: false, beat: [] };
  await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 90000 }).catch(() => {});
  const t0 = Date.now(); let fatto = false, tClic = null, foto = {};
  while (Date.now() - t0 < 60000) {
    const c = await page.evaluate(`(()=>{const G=window.__CPM_G854||{},f=document.querySelector('[data-cpm="frase879"]');const D=window.__CPM_G854_DBG;let hy=null,py=null;
      if(D&&D.S&&D.S.eroe){D.S.eroe.av.updateMatrixWorld(true);const v=new D.S.eroe.av.position.constructor();const B=D.S.eroe.B;if(B.head)hy=B.head.getWorldPosition(v).y;if(B.pelvis)py=B.pelvis.getWorldPosition(v).y;}
      return {b:G.beat,s:G.tScena,fine:G.fine,salta:${visibile('[data-cpm="salta854"]')},parla:${visibile('[data-cpm="parla879"]')},taci:${visibile('[data-cpm="taci879"]')},
        frase:!!(f&&getComputedStyle(f).opacity>0.5&&f.textContent.includes('Paolo Greco')&&f.textContent.includes('Non cerco colpevoli')),reaz:(document.querySelector('[data-cpm="reazione879"]')||{}).textContent||'',
        hy,py,corpi:G.corpi,targhe:G.targhe,spalle:G.spalle,piedi:G.piedi,scelta:G.scelta||null,esito:G.esito||null,fineS:G.fineS||null,tSc:G.tScelta};})()`);
    if (c.fine) { o.fine = c.fine; o.fineS = c.fineS; o.tSc = c.tSc; break; }
    o.campioni++; if (c.salta) o.salta++; if (c.b === 1 && c.frase) o.fraseCap = true; if (!o.beat.includes(c.b)) o.beat.push(c.b);
    o.corpi = c.corpi; o.targhe = c.targhe; o.spalle = c.spalle; o.piedi = c.piedi; o.reaz = c.reaz || o.reaz; o.scelta = c.scelta; o.esito = c.esito;
    if ((c.b === 1 || c.b === 2) && c.py != null) o.pySeduto = Math.min(o.pySeduto == null ? 9 : o.pySeduto, c.py);/* seduto mentre parla il capitano e alla scelta */
    if (c.b === 2) { if (o.attesa == null) o.attesa = { t: Date.now(), s: c.s, tasti: null }; else { o.attesa.dur = Date.now() - o.attesa.t; o.attesa.sFine = c.s; if (o.attesa.dur > 600) o.attesa.tasti = (o.attesa.tasti !== false) && c.parla && c.taci; }/* il primo disegno dei tasti arriva dopo il beat: si giudica dal secondo 0,6 */ if (c.hy != null) o.hyScelta = c.hy; }
    if (FOTO) { for (const [k, ok2] of [['1-stanza', c.b === 0 && c.s > 1.2], ['2-capitano', c.b === 1 && c.s > 4], ['3-scelta', c.b === 2], ['4-risposta-' + tag, c.b === 3 && c.s > 7.6]]) if (ok2 && !foto[k]) { foto[k] = 1; await page.screenshot({ path: DIR + `879-${k}.jpg`, type: 'jpeg', quality: 80 }); } }
    if (azione === 'salta' && !fatto && c.b === 1 && c.s > 3.2) { fatto = true; tClic = await page.evaluate(() => performance.now()); await page.click('[data-cpm="salta854"]'); }
    if ((azione === 'parla' || azione === 'taci') && !fatto && c.b === 2 && o.attesa && o.attesa.dur >= 3000) { fatto = true; tClic = await page.evaluate(() => performance.now()); await page.click(`[data-cpm="${azione}879"]`); }
    if (fatto && azione !== 'salta' && c.b === 3) { if (c.py != null) o.pyMax = Math.max(o.pyMax || 0, c.py); if (c.hy != null) o.hyMin = Math.min(o.hyMin == null ? 9 : o.hyMin, c.hy); }
    if (fatto && azione !== 'salta' && c.b >= 3 && c.py != null) o.pyMax = Math.max(o.pyMax || 0, c.py);
    await sleep(120);
  }
  if (tClic) o.dopoClic = (o.fine && o.fine.pn) ? +((o.fine.pn - tClic) / 1000).toFixed(2) : null;/* orologio della pagina, dal clic alla fine (senza il giro della sonda) */
  return o;
}

async function banco(NO) {
  const out = {}; const { ctx, page, errs } = await pagina(NO);
  try {
    out.regole = await page.evaluate(() => { const X = window.__CPM_879; if (!X) return null;
      const pro = { proStatus: 'pro' }, f = (cx, h, a, casa, p) => !!X.conta({ context: cx, player: p || pro, result: { homeScore: h, awayScore: a, isHome: casa } });
      const quando = { casa03: f('career', 0, 3, true), fuori41: f('cup', 1, 4, false), vittoriaFuori51: f('career', 5, 1, false), vittoriaCasa50: f('career', 5, 0, true),/* [giro 940] homeScore/awayScore sono dal lato dell'eroe: 5-1 in trasferta e' una VITTORIA, mai la scena della sconfitta */ scarto2: f('career', 1, 3, true), naz: f('national', 0, 4, true), provino: f('trial', 0, 4, true), primavera: f('career', 0, 4, true, { proStatus: 'u18' }) };
      const esito = { parla6: X.esito('parla', { voto: 6.5 }), parla5: X.esito('parla', { voto: 5.5 }), parlaCap: X.esito('parla', { voto: 4, eroeCap: true }), taci: X.esito('taci', { voto: 8 }) };
      const sett = {}; for (const k of ['parla', 'parlaMale', 'taci']) { let p = { season: 2, week: 10, spog879: { k, i: 0, ult: null } }; const seq = [];
        for (let w = 0; w < 4; w++) { const r = X.settimana(p); const r2 = X.settimana({ ...p, spog879: r ? r.next : p.spog879 }); seq.push(r ? [r.dChem, r.dMor, r.next ? r.next.i : null, r2 === null || !r.next] : null); p = { ...p, week: p.week + 1, spog879: r ? r.next : null }; }
        sett[k] = seq; }
      return { quando, esito, sett, tab: X.SPOG879 }; });
    out.parla = await scena(page, 'parla', out, 'parla');
    out.taci = await scena(page, 'taci', out, 'taci');
    out.salta = await scena(page, 'salta', out, 'salta');
  } catch (e) { out.motivo = String(e.message).slice(0, 200); }
  out.errs = errs; await ctx.close();
  return out;
}

async function carriera(NO) {
  const out = {}; const { ctx, page, errs } = await pagina(NO, CSAVE);
  try {
    try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1200);
    await page.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss(); try { C.resolveOpening(); } catch (e) {} });
    await sleep(800);
    const prima = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); return { chem: p.teamChemistry, mor: p.morale, w: p.week, s: p.season }; });
    /* la partita «della settimana scorsa»: il cambio di settimana gia' avvenuto fa scattare la prima settimana d'effetto subito */
    await page.evaluate(pr => window.__CPM_CAREER.patch({ spog879: { k: 'parla', scelta: 'parla', i: 0, s: pr.s, w: pr.w - 1, ult: null } }), prima);
    await sleep(800);
    const dopo = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); return { chem: p.teamChemistry, mor: p.morale, sp: p.spog879 ? p.spog879.i : null }; });
    out.chk = { dChem: +(dopo.chem - prima.chem).toFixed(2), dMor: +(dopo.mor - prima.mor).toFixed(2), next: dopo.sp, prima, dopo };
    const seq = []; let wPrec = prima.w;
    for (let it = 0; it < 40 && seq.length < 3; it++) {
      const r = await page.evaluate(() => { const C = window.__CPM_CAREER; let res; try { res = C.step(); } catch (e) { res = 'err ' + e.message; } C.dismiss(); return res; });
      await sleep(700);
      const st = await page.evaluate(() => { const C = window.__CPM_CAREER, g = C.get(), p = C.snapshot(); return { w: g.week, s: g.season, sp: p.spog879 ? p.spog879.i : null, chem: p.teamChemistry, mor: p.morale }; });
      if (st.w !== wPrec) { seq.push(st); wPrec = st.w; }
      if (typeof r === 'string' && r.startsWith('blocked:')) await page.evaluate(() => window.__CPM_CAREER.clearTournaments());
    }
    out.seq = seq;
  } catch (e) { out.motivo = String(e.message).slice(0, 200); }
  out.errs = errs; await ctx.close(); return out;
}

function giudica(b, c) {
  const R = []; const add = (n, ok, m) => R.push({ n, ok: !!ok, m });
  const q = b.regole && b.regole.quando;
  add('QUANDO', q && q.casa03 && q.fuori41 && !q.vittoriaFuori51 && !q.vittoriaCasa50 && !q.scarto2 && !q.naz && !q.provino && !q.primavera, JSON.stringify(q));
  const e = b.regole && b.regole.esito;
  add('ESITO', e && e.parla6 === 'parla' && e.parla5 === 'parlaMale' && e.parlaCap === 'parla' && e.taci === 'taci', JSON.stringify(e));
  const s = b.regole && b.regole.sett, T = b.regole && b.regole.tab;
  const sOk = s && T && ['parla', 'parlaMale', 'taci'].every(k => [0, 1, 2].every(i => s[k][i] && s[k][i][0] === T[k].chem[i] && s[k][i][1] === T[k].mor[i] && s[k][i][3]) && s[k][2][2] === null && s[k][3] === null);
  add('SETTIMANE', sOk, s ? JSON.stringify(s.parla) + ' · ' + JSON.stringify(s.taci) : 'regole assenti');
  const p = b.parla || {}, t = b.taci || {}, z = b.salta || {};
  add('CORPI', p.corpi >= 7 && Array.isArray(p.targhe) && !p.targhe.some(x => /GRECO/.test(x)), `corpi ${p.corpi} · targhe ${JSON.stringify(p.targhe || [])}`);
  add('CAPITANO', p.fraseCap, `frase del capitano vista nel beat 1: ${!!p.fraseCap}`);
  add('ATTESA', p.attesa && p.attesa.dur >= 2800 && p.attesa.s === 6 && p.attesa.sFine === 6 && p.attesa.tasti, JSON.stringify(p.attesa || null));
  const durS = p.fineS != null && p.attesa ? +(p.fineS).toFixed(2) : null;
  add('PARLA', p.pySeduto < 0.62 && p.pyMax > 0.95 && p.esito === 'parla' && /annuiscono/.test(p.reaz || '') && p.fine && p.fine.come === 'fine' && p.tSc != null && (p.fineS - p.tSc) <= 3.6 && durS >= 8 && durS <= 10.5,
    `bacino ${p.pySeduto != null ? p.pySeduto.toFixed(3) : '-'} -> ${p.pyMax != null ? p.pyMax.toFixed(3) : '-'} · esito ${p.esito} · fine ${p.fine && p.fine.come} ${p.tSc != null ? (p.fineS - p.tSc).toFixed(2) : '-'} s di scena dopo il clic (${p.dopoClic} s d'orologio) · scena ${durS}s`);
  add('TACI', t.esito === 'taci' && t.hyScelta != null && t.hyMin != null && t.hyScelta - t.hyMin >= 0.08 && t.fine && t.fine.come === 'fine', `testa ${t.hyScelta != null ? t.hyScelta.toFixed(3) : '-'} -> ${t.hyMin != null ? t.hyMin.toFixed(3) : '-'} · fine ${t.fine && t.fine.come}`);
  add('SALTA', z.fine && z.fine.come === 'salta' && z.dopoClic <= 1.5 && [p, t, z].every(o => o.campioni > 0 && o.salta === o.campioni), `fine ${z.fine && z.fine.come} dopo ${z.dopoClic}s · visibile ${p.salta}/${p.campioni} ${t.salta}/${t.campioni} ${z.salta}/${z.campioni}`);
  add('TERRA', [p, t].every(o => o.piedi && o.piedi.n === 0 && o.spalle > 0), `scatti ${p.piedi && p.piedi.n}/${t.piedi && t.piedi.n} (max ${p.piedi && p.piedi.max} m/s) · spalle ${p.spalle}`);
  add('EFFETTO', c.chk && c.chk.dChem === 2 && c.chk.dMor === 1 && c.chk.next === 1, JSON.stringify(c.chk ? { dChem: c.chk.dChem, dMor: c.chk.dMor, next: c.chk.next } : c.motivo || null));
  add('CATENA', c.seq && c.seq.length === 3 && c.seq[0].sp === 2 && c.seq[1].sp === null && c.seq[2].sp === null, JSON.stringify(c.seq || c.motivo || null));
  add('ERRORI', !(b.errs || []).length && !(c.errs || []).length, JSON.stringify([...(b.errs || []), ...(c.errs || [])].slice(0, 3)));
  return R;
}

const esiti = {};
for (const [nome, NO] of (process.env.CPM_SOLO_VERA ? [] : [['verde', []], ['rosso', ['__CPM_NO_G879']]])) {
  if (SOLO && SOLO !== nome) continue;
  const b = await banco(NO), c = await carriera(NO), r = giudica(b, c);
  esiti[nome] = { r, verde: r.every(x => x.ok) };
  fs.mkdirSync('out/g879', { recursive: true }); fs.writeFileSync(`out/g879/${nome}.json`, JSON.stringify({ b, c, r }, null, 1));
}
if (VERA && (!SOLO || SOLO === 'verde')) {
  const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }), page = await ctx.newPage(); await installCdnRoutes(page); const v = {};
  try {
    await page.addInitScript(s => { window.__CPM_GLB = true; window.__CPM_SPOG879 = 1; window.__CPM_SC879F = { homeScore: 0, awayScore: 4, isHome: true }; localStorage.setItem('cpm-match-speed', '2'); if (!localStorage.getItem('cpm-v3')) localStorage.setItem('cpm-v3', JSON.stringify(s)); }, SAVE);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    v.play = await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const fase = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 30; k++) { if (await page.evaluate(() => typeof window.__CPM_PHASE === 'function')) break; await sleep(500); }
    await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 879, policy: 'seeded', tickMs: 300 }));
    const tE = Date.now(); while (Date.now() - tE < 420000) { v.fase = await fase(); if (v.fase === 'ended' || await page.$('[data-cpm="spogliatoio854"]')) break; await sleep(1500); }
    await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false)).catch(() => {});
    v.ended = v.fase === 'ended';
    if (!(await page.$('[data-cpm="spogliatoio854"]'))) { for (let k = 0; k < 6; k++) { await page.evaluate(() => { const b = document.querySelector('[data-cpm="post-continua-v2"]') || document.querySelector('[data-cpm="salta200"]'); if (b) b.click(); }); await sleep(800); if (await page.$('[data-cpm="spogliatoio854"]')) break; } }
    v.scena = !!(await page.$('[data-cpm="spogliatoio854"][data-dopo879="1"]'));
    await page.waitForFunction(() => window.__CPM_G854 && window.__CPM_G854.beat === 2, null, { timeout: 90000 }).catch(() => {});
    v.cap = await page.evaluate(() => (document.querySelector('[data-cpm="frase879"]') || {}).textContent || '');
    await page.click('[data-cpm="parla879"]', { timeout: 5000 }).catch(() => {});
    await page.waitForFunction(() => !!window.__CPM_FINE879, null, { timeout: 30000 }).catch(() => {});
    v.fine = await page.evaluate(() => window.__CPM_FINE879 || null);
    await page.waitForFunction(() => window.__CPM_PHASE == null || window.__CPM_CAREER, null, { timeout: 30000 }).catch(() => {});
    await sleep(3000);
    v.spog = await page.evaluate(() => { try { const p = window.__CPM_CAREER.snapshot(); return p.spog879 || null; } catch (e) { return 'err'; } });
  } catch (e) { v.motivo = String(e.message).slice(0, 200); }
  await ctx.close();
  v.ok = v.scena && v.fine && v.fine.k === 'parla' && v.spog && (v.spog.k === 'parla' || v.spog.k === 'parlaMale') && (v.spog.i === 0 || v.spog.i === 1);
  esiti.vera = v;
}
await browser.close(); srv.close();
if (esiti.vera) console.log(`PARTITA VERA: ${esiti.vera.ok ? 'VERDE' : 'ROSSO'} ${JSON.stringify(esiti.vera).slice(0, 600)}`);
for (const nome of ['verde', 'rosso']) { const e = esiti[nome]; if (!e) continue; console.log(`\n── braccio ${nome}: ${e.verde ? 'VERDE' : 'ROSSO'}`); for (const x of e.r) console.log(`  ${x.ok ? '✓' : '✗'} ${x.n.padEnd(10)} ${String(x.m).slice(0, 300)}`); }
const ROSSI = ['QUANDO', 'CORPI', 'EFFETTO', 'CATENA'];
const ok = esiti.verde && esiti.verde.verde && esiti.rosso && ROSSI.every(n => !esiti.rosso.r.find(x => x.n === n).ok) && (!esiti.vera || esiti.vera.ok);
console.log(SOLO ? `\nspogliatoio-879: corsa parziale (${SOLO}), non vale` : `\nspogliatoio-879: ${ok ? 'PASS (verde VERDE · rosso ROSSO su ' + ROSSI.join('/') + ')' : 'FAIL'}`);
process.exit(SOLO ? 0 : (ok ? 0 : 1));
