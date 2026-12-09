#!/usr/bin/env node
/* [giro 854 · PO-975 «Lo spogliatoio prima della partita», pezzo 1] GUARDIANO NON-gate spogliatoio-854, GLB acceso.
   BANCO (scena montata da sola con __CPM_APRI854, telefono 412x915, tipo derby, stile del mister «Pressing»):
     1) CORPI     scena pronta con >= 7 corpi CGTrader (eroe + 5 compagni seduti + mister), figurine applicate >= 1
     2) MAGLIE    >= 4 maglie appese, ognuna col suo numero, numeri tutti diversi; 11 targhette
     3) FRASE     la frase del mister (dal suo stile e dal tipo di partita) e' nel DOM e visibile mentre parla (beat 1-2)
     4) ALZATA    il bacino dell'eroe: seduto (beat 0) sotto 0,62 m, alla fine della scena sopra 0,95 m
     5) TERRA     nessun corpo coi piedi staccati: scarto della suola corretto in ogni fotogramma (contatore G.piedi.n == 0 dopo la posa)
     6) SPALLE    la regola delle spalle (giro 146) gira sui corpi della scena (G.spalle > 0)
     7) SALTA     il tasto «Salta» e' visibile (dentro lo schermo, alto >= 44 px) in OGNI campione della scena
     8) DURATA    la scena finisce da sola fra 10 e 15 s dalla scena pronta (orologio della pagina)
     9) SALTO     seconda apertura: clic su «Salta» a meta' scena -> fine «salta» entro 1,5 s
    10) QUANDO    contaSpogliatoio854: derby/finale/nazionale/debutto -> si'; partita normale e provino -> no
   PARTITA VERA (CPM_VERA=1, facoltativa, lenta): salvataggio save-190, __CPM_TIPO206='derby', formazioni -> «Ingresso in campo» ->
     lo spogliatoio compare -> «Salta» -> fase walkout.
   Rosso window.__CPM_NO_G854 = nessuno spogliatoio: deve uscire rosso (banco chiuso, QUANDO tutto «no»).
   [giro 858 · PO-975 pezzo 2] tre controlli in piu':
    11) CAMMINA  dopo l'alzata l'eroe cammina verso la porta del tunnel: >= 4 m, a fine scena entro 0,8 m dalla porta, il nero arriva
                 con almeno il 75% della strada fatta, velocita' d'orologio <= 2,2 m/s, clip `walk`
    12) TESTE    mentre parla il mister (5-7 s) la testa piu' bassa dei due compagni chini sta sopra 1,0 m (col giro 854: 0,62)
    13) EROE     pelle del viso dell'eroe entro la soglia 12 (testimone 240; era 12,8)
   Rosso window.__CPM_NO_G858 = la scena del giro 854 (taglio al nero, chini fino alla fine, luce dell'eroe di prima): deve uscire rosso.
   [giro 861 · PO-1088] il metro della pelle e' quello di pelle-240 (riquadro 0,18, ritratto sugli stessi pixel) con TUTTE le teste
   definitive pronte (prima misurava le teste provvisorie e il 5% sulle labbra); PELLE vuole anche la massima entro soglia, e:
    14) SCURI    rosa di cinque visi scuri (Kouame, Ba, Moreno, Johnson, Costa) seduti nella stanza: tutti entro la soglia 12
   Rosso window.__CPM_NO_G861 = la testa definitiva con la sola RESA del ruolo (giri 854/858): PELLE, EROE e SCURI devono uscire rossi.
   Verde e rosso stampati per ultimi; uscita 0 solo con verde VERDE e rosso ROSSO.
   Uso: node spogliatoio-854.mjs · CPM_SOLO=verde|rosso (parziale: non vale) · CPM_FOTO=1 foto in docs/sviluppo/giro858/ */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const SOLO = process.env.CPM_SOLO || '', FOTO = !!process.env.CPM_FOTO, VERA = !!process.env.CPM_VERA;
const DIR = new URL('../../docs/sviluppo/giro858/', import.meta.url).pathname; if (FOTO) fs.mkdirSync(DIR, { recursive: true });
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const PROPS = { club: CLUB, avatarId: 2, heroNum: 9, heroName: 'Giro Prova', compagni: COMP, mister: { name: 'Mister Valli', style: 'Pressing' }, tipo: 'derby' };
const DE_PELLE = 12;/* la soglia del giro 225/240 */
/* [giro 861] i visi scuri della controprova (carnagioni della figurina da 8b502c a b97349) al posto dei compagni seduti */
const PROPS_SCURI = { ...PROPS, compagni: [['Luca Ferri', 1], ['Marco Bassi', 2], ['Jean Kouame', 4], ['Ousmane Ba', 5], ['Luis Moreno', 3], ['Malik Johnson', 8], ['Rafael Costa', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num })) };
async function pelle861(page, props) {
  await page.evaluate(p => { window.__CPM_FINE854 = null; window.__CPM_APRI854(p); window.__CPM_FERMA854 = 6; }, props);
  await page.waitForFunction(() => window.__CPM_G854 && window.__CPM_G854.pronta && window.__CPM_G854.tScena >= 6, null, { timeout: 90000 }).catch(() => {});
  await page.waitForFunction(() => { const D = window.__CPM_G854_DBG; return D && D.uomini.length && D.uomini.every(u => u.av.userData.testa470 && u.av.userData.testa470.pronta); }, null, { timeout: 240000, polling: 1000 }).catch(() => {});
  const cotte = await page.evaluate(() => { const D = window.__CPM_G854_DBG; return D ? [D.uomini.filter(u => u.av.userData.testa470 && u.av.userData.testa470.pronta).length, D.uomini.length] : [0, 0]; });
  await sleep(2000);
  await page.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'spogliatoio', esiti: [], raggio: 0.18, rif532: true }; });
  await page.waitForFunction(() => { const W = window.__CPM_G240W; return W && (W.esiti.length > 0 || W.errore); }, null, { timeout: 60000 }).catch(() => {});
  const r = await page.evaluate(() => { const W = window.__CPM_G240W; window.__CPM_FERMA854 = null; if (!W || !W.esiti.length) return { errore: (W && W.errore) || 'il testimone non ha risposto' };
    return { corpi: W.esiti[0].corpi.filter(c => c.nome && c.cotta532 && c.rif532 && c.reso532).map(c => ({ nome: c.nome, ruolo: c.ruolo, viso: c.rif532, reso: c.reso532 })) }; });
  r.cotte = cotte; return r;
}
const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const dE = (a, c) => { const A = lab(a), C = lab(c); return Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]); };
const RESA = process.env.CPM_RESA ? process.env.CPM_RESA.split(',').map(Number) : null;/* solo taratura */
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();

async function pagina(NO) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 }), page = await ctx.newPage();
  await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([no, resa]) => { window.__CPM_GLB = true; if (resa) window.__CPM_RESA240 = resa; localStorage.setItem('cpm-intro-seen', '1'); for (const k of no) window[k] = 1; }, [NO, RESA]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await page.waitForFunction(() => typeof window.__CPM_CONTA854 === 'function' || typeof window.__CPM_APRI854 === 'function' || document.readyState === 'complete', null, { timeout: 30000 });
  return { ctx, page, errs };
}
async function banco(NO) {
  const out = { campioni: 0, saltaVisibile: 0, fraseVista: false, beatVisti: [] };
  const { ctx, page, errs } = await pagina(NO);
  try {
    out.quando = await page.evaluate(() => { const f = window.__CPM_CONTA854; if (typeof f !== 'function') return null;
      return { derby: f({ context: 'career', ingresso: 'derby', player: { totalMatches: 40 } }), finale: f({ context: 'cup', ingresso: 'finale', player: { totalMatches: 40 } }),
        nazionale: f({ context: 'national', ingresso: 'nazionale', player: { totalMatches: 40 } }), debutto: f({ context: 'career', ingresso: 'normale', player: { totalMatches: 0, matchHistory: [] } }),
        normale: f({ context: 'career', ingresso: 'big', player: { totalMatches: 40 } }), provino: f({ context: 'trial', ingresso: 'derby', player: { totalMatches: 0 } }) }; });
    const ok = await page.evaluate(p => typeof window.__CPM_APRI854 === 'function' ? window.__CPM_APRI854(p) : 'assente', PROPS);
    out.aperta = ok === true; if (!out.aperta) { out.motivo = 'banco: ' + ok; return out; }
    await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 90000 }).catch(() => {});
    const t0 = Date.now(); const fotoFatte = {};
    while (Date.now() - t0 < 40000) {
      const c = await page.evaluate(() => { const G = window.__CPM_G854 || {}, b = document.querySelector('[data-cpm="salta854"]'), f = document.querySelector('[data-cpm="frase854"]');
        const r = b && b.getBoundingClientRect(); const vis = !!(r && r.height >= 44 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && getComputedStyle(b).visibility !== 'hidden' && +getComputedStyle(b).opacity > 0.5);
        return { beat: G.beat, s: G.tScena, fine: G.fine || window.__CPM_FINE854 || null, vis, frase: f ? { testo: f.textContent, op: +getComputedStyle(f).opacity } : null }; });
      out.campioni++; if (c.vis) out.saltaVisibile++; if (!out.beatVisti.includes(c.beat)) out.beatVisti.push(c.beat);
      if ((c.beat === 1 || c.beat === 2) && c.frase && c.frase.op > 0.5 && c.frase.testo.includes(PROPS.mister.name)) out.fraseVista = c.frase.testo;
      if (FOTO && !NO.length) { for (const t of [2.5, 6.2, 9.0, 11.0, 12.6, 13.6]) { const k = String(t); if (!fotoFatte[k] && c.s >= t - 0.6) { fotoFatte[k] = 1; await page.evaluate(x => { window.__CPM_FERMA854 = x; }, t); await page.waitForFunction(x => window.__CPM_G854 && window.__CPM_G854.tScena >= x, t, { timeout: 20000 }).catch(() => {}); await sleep(1500);
        await page.screenshot({ path: DIR + `spogliatoio-${k.replace('.', '_')}s.jpg`, type: 'jpeg', quality: 82 }); await page.evaluate(() => { window.__CPM_FERMA854 = null; }); } } }
      if (c.fine) { out.fine = c.fine; break; }
      await sleep(250);
    }
    out.G = await page.evaluate(() => { const G = window.__CPM_G854 || {}; return { pronta: G.pronta, corpi: G.corpi, figurine: G.figurine, maglie: G.maglie, targhe: (G.targhe || []).length, frase: G.frase, stile: G.stile, eroe: G.eroe, piedi: G.piedi, spalle: G.spalle, errore: G.errore, fine: G.fine, fineS: G.fineS, fot: G.fot, ceduti: G.ceduti, cammina: G.cammina || null, chini: G.chini || [] }; });
    /* PELLE (giro 240; metro rifatto nel giro 861): scena ferma a 6 s con TUTTE le teste definitive pronte (in partita le prepara
       preparaTeste502 nelle formazioni), testimone dei visi col metro di pelle-240 (riquadro 0,18 del giro 331, ritratto ridisegnato sugli
       stessi pixel per le teste cotte, giro 630). Poi la stessa misura con una rosa di visi scuri (SCURI, giro 861). */
    if (out.fine && out.fine.come === 'fine') { out.pelle = await pelle861(page, PROPS); out.scuri = await pelle861(page, PROPS_SCURI); }
    /* salto a meta' scena: seconda apertura */
    await page.evaluate(p => window.__CPM_APRI854(p), PROPS); await page.evaluate(() => { window.__CPM_FINE854 = null; });
    await page.waitForFunction(() => window.__CPM_G854 && window.__CPM_G854.tScena >= 5, null, { timeout: 60000 }).catch(() => {});
    /* il dito vero (mouse al centro del tasto, niente attese di Playwright); il tempo e' quello della pagina: dal pointerdown alla fine */
    await page.evaluate(() => { window.__T854 = null; document.addEventListener('pointerdown', () => { if (window.__T854 == null) window.__T854 = performance.now(); }, { capture: true, once: true }); });
    const bb = await page.evaluate(() => { const r = document.querySelector('[data-cpm="salta854"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.mouse.click(bb.x, bb.y);
    await page.waitForFunction(() => window.__CPM_FINE854 === 'salta', null, { timeout: 8000 }).catch(() => {});
    out.salto = await page.evaluate(() => { const G = window.__CPM_G854 || {}; return { come: window.__CPM_FINE854, ms: (G.fine && G.fine.pn && window.__T854) ? Math.round(G.fine.pn - window.__T854) : null }; });
  } catch (e) { out.motivo = 'eccezione: ' + String(e.message).slice(0, 200); }
  finally { out.errori = errs; await ctx.close(); }
  return out;
}
function giudica(o) {
  const r = []; const G = o.G || {}, add = (n, ok, m) => r.push({ n, ok: !!ok, m });
  const q = o.quando || {};
  add('QUANDO', q.derby === 'derby' && q.finale === 'finale' && q.nazionale === 'nazionale' && q.debutto === 'debutto' && !q.normale && !q.provino, JSON.stringify(q));
  add('CORPI', G.pronta && G.corpi >= 7 && G.figurine >= 1, `pronta ${G.pronta} corpi ${G.corpi} figurine ${G.figurine} ${G.errore || ''}`);
  const nums = (G.maglie || []).map(m => m.num); add('MAGLIE', nums.length >= 4 && nums.every(n => n != null) && new Set(nums).size === nums.length && G.targhe === 11, `appese ${nums.join(',')} · targhe ${G.targhe}`);
  add('FRASE', !!o.fraseVista && o.fraseVista.includes(G.frase || '§'), `${o.fraseVista ? o.fraseVista.slice(0, 90) : 'mai vista'}`);
  const E = G.eroe || [], sed = E.filter(x => x[0] >= 0 && x[0] < 3.5).map(x => x[1]), fin = E.filter(x => x[0] >= 11.2).map(x => x[1]);
  const ms = sed.length ? Math.max(...sed) : null, mf = fin.length ? Math.min(...fin) : null;
  add('ALZATA', ms != null && mf != null && ms < 0.62 && mf > 0.95, `bacino seduto max ${ms} · in piedi min ${mf}`);
  add('TERRA', G.piedi && G.piedi.n === 0, `scatti oltre 1,5 m/s ${G.piedi && G.piedi.n} · massima ${G.piedi && G.piedi.max} m/s`);
  add('SPALLE', G.spalle > 0, `chiamate ${G.spalle}`);
  add('SALTA', o.campioni >= 10 && o.saltaVisibile === o.campioni, `${o.saltaVisibile}/${o.campioni}`);
  const d = o.fine && o.fine.come === 'fine' ? G.fine && G.fine.t : null;
  add('DURATA', o.fine && o.fine.come === 'fine' && G.fineS >= 10 && G.fineS <= 15, `fine ${JSON.stringify(o.fine)} · secondi di scena ${G.fineS} · fotogrammi ${G.fot}`);
  add('SALTO', o.salto && o.salto.come === 'salta' && o.salto.ms != null && o.salto.ms <= 1500, JSON.stringify(o.salto));
  { const P = o.pelle || {}, L = (P.corpi || []).map(c => ({ ...c, dE: +dE(c.viso, c.reso).toFixed(1) })), v = L.map(c => c.dE).sort((a, c) => a - c), med = v.length ? v[v.length >> 1] : null;
    const q = v.length ? v.filter(x => x <= DE_PELLE).length / v.length : 0;
    const cot = P.cotte || [0, 0];
    add('PELLE', v.length >= 4 && cot[0] === cot[1] && med <= DE_PELLE && q >= 0.6 && v[v.length - 1] <= DE_PELLE, `teste definitive ${cot[0]}/${cot[1]} · visi misurati ${v.length} · entro soglia ${(q * 100).toFixed(0)}% · dE mediana ${med} · massima ${v.length ? v[v.length - 1] : null} (soglia ${DE_PELLE}, giro 240) ${P.errore || ''} ${L.map(c => c.ruolo + ':' + c.dE + ' reso ' + c.reso + ' fig ' + c.viso).join(' | ')}`.slice(0, 700)); }
  { const C = G.cammina; add('CAMMINA', !!C && C.clip === 'walk' && C.d >= 4 && C.dPorta != null && C.dPorta <= 0.8 && C.kNero != null && C.kNero >= 0.75 && C.vmax <= 2.2, JSON.stringify(C)); }
  { const v = (G.chini || []).filter(x => x[0] >= 5 && x[0] <= 7).map(x => x[1]), m = v.length ? Math.min(...v) : null; add('TESTE', m != null && m > 1.0, `testa piu' bassa dei chini fra 5 e 7 s: ${m} m (${v.length} campioni)`); }
  { const e = ((o.pelle || {}).corpi || []).find(c => c.ruolo === 'eroe'), d = e ? +dE(e.viso, e.reso).toFixed(1) : null; add('EROE', d != null && d <= DE_PELLE, `dE viso dell'eroe ${d} (soglia ${DE_PELLE})`); }
  { const P = o.scuri || {}, L = (P.corpi || []).filter(c => c.ruolo === 'compagno').map(c => ({ ...c, dE: +dE(c.viso, c.reso).toFixed(1) })), cot = P.cotte || [0, 0];/* [giro 861] i visi scuri: tutti in soglia, tutte le teste definitive */
    add('SCURI', L.length >= 5 && cot[0] === cot[1] && L.every(c => c.dE <= DE_PELLE), `teste definitive ${cot[0]}/${cot[1]} · ${L.map(c => c.nome.split(' ').pop() + ' ' + c.dE + ' reso ' + c.reso + ' rif ' + c.viso).join(' | ')} ${P.errore || ''}`); }
  add('ERRORI', !(o.errori || []).length, (o.errori || []).join(' | '));
  return r;
}
const esiti = {};
for (const [nome, NO] of [['verde', []], ['rosso', ['__CPM_NO_G854']], ['rosso858', ['__CPM_NO_G858']], ['rosso861', ['__CPM_NO_G861']]]) {
  if (SOLO && SOLO !== nome) continue;
  const o = await banco(NO); const r = giudica(o); esiti[nome] = { o, r, verde: r.every(x => x.ok) };
  fs.mkdirSync('out/g854', { recursive: true }); fs.writeFileSync(`out/g854/${nome}.json`, JSON.stringify({ o, r }, null, 1));
}
if (VERA && (!SOLO || SOLO === 'verde')) {
  const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }), page = await ctx.newPage(); await installCdnRoutes(page); const v = {};
  try {
    await page.addInitScript(s => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_SPOG854 = 1; window.__CPM_TIPO206 = 'derby'; if (!localStorage.getItem('cpm-v3')) localStorage.setItem('cpm-v3', JSON.stringify(s)); }, SAVE);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const fase = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 40; k++) { if ((await fase()) === 'formations') break; await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && /Vedi le formazioni|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '')); if (x) x.click(); }); await sleep(700); }
    v.formazioni = (await fase()) === 'formations'; await sleep(1500);
    await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && (b.textContent || '').includes('Ingresso in campo')); if (x) x.click(); });
    v.spogliatoio = await page.waitForSelector('[data-cpm="spogliatoio854"]', { timeout: 15000 }).then(() => true).catch(() => false);
    v.tipo = await page.evaluate(() => window.__CPM_G854 && window.__CPM_G854.tipo);
    await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 90000 }).catch(() => {});
    await sleep(2000); await page.click('[data-cpm="salta854"]', { timeout: 5000 }).catch(() => {});
    for (let k = 0; k < 60; k++) { v.fase = await fase(); if (v.fase === 'walkout' || v.fase === 'playing') break; await sleep(500); }
    v.chiuso = !(await page.$('[data-cpm="spogliatoio854"]'));
  } catch (e) { v.motivo = String(e.message).slice(0, 200); }
  await ctx.close();
  v.ok = v.formazioni && v.spogliatoio && v.tipo === 'derby' && v.fase === 'walkout' && v.chiuso;
  esiti.vera = v;
}
await browser.close(); srv.close();
if (esiti.vera) console.log(`PARTITA VERA: ${esiti.vera.ok ? 'VERDE' : 'ROSSO'} ${JSON.stringify(esiti.vera)}`);
for (const nome of ['verde', 'rosso', 'rosso858', 'rosso861']) { const e = esiti[nome]; if (!e) continue; console.log(`\n── braccio ${nome}: ${e.verde ? 'VERDE' : 'ROSSO'}`); for (const x of e.r) console.log(`  ${x.ok ? '✓' : '✗'} ${x.n.padEnd(7)} ${x.m}`); }
const ok = esiti.verde && esiti.verde.verde && esiti.rosso && !esiti.rosso.verde && esiti.rosso858 && !esiti.rosso858.verde && ['CAMMINA', 'TESTE', 'EROE'].every(n => !esiti.rosso858.r.find(x => x.n === n).ok) && esiti.rosso861 && !esiti.rosso861.verde && ['PELLE', 'EROE', 'SCURI'].every(n => !esiti.rosso861.r.find(x => x.n === n).ok) && (!esiti.vera || esiti.vera.ok);
console.log(SOLO ? `\nspogliatoio-854: corsa parziale (${SOLO}), non vale` : `\nspogliatoio-854: ${ok ? 'PASS (verde VERDE · rosso ROSSO · rosso858 ROSSO su CAMMINA/TESTE/EROE · rosso861 ROSSO su PELLE/EROE/SCURI)' : 'FAIL'}`);
process.exit(SOLO ? 0 : (ok ? 0 : 1));
