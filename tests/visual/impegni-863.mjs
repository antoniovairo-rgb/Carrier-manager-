#!/usr/bin/env node
/* GUARDIANO del giro 863 (PO-977 «Gli impegni fuori dal campo diventano scene»). Corpi accesi (GLB), telefono 390x844.
   Per ciascuno dei quattro impegni (spot, ospedale, scuola calcio, palco della fondazione) apre l'impulso vero con
   __CPM_CAREER.apriImpulso, tocca la PRIMA risposta (quella che accetta) e giudica:
     A · la scena 3D parte (velo [data-cpm=impegno863] col tipo giusto, testimone __CPM_IMP863 pronto, eroe + comparse attese);
     B · «Salta» e' visibile e toccabile (rettangolo dentro lo schermo, almeno 44 px di lato);
     C · la scena si chiude da sola fra 8 e 10 s sull'orologio della pagina (performance.now del testimone), e su «Salta» subito;
     D · testo ed effetti invariati: gli scarti di morale/popolarita'/fatica/conto/fiducia dopo la scelta sono IDENTICI col rosso;
     E · l'eroe ha pelle e capelli dalla sua figurina (figurina240) e il viso reso sta entro CIE76 12 (testimone misuraPelle240);
     F · spot e scuola: il pallone palleggia (almeno 4 tocchi, quota massima sopra 0,5 m);
     G · spot: il marchio sul set e' uno dei MARCHI863 (inventati, controllati da tools/audit-copyright.mjs).
   Rosso: CPM_ROSSO=1 arma window.__CPM_NO_G863 -> nessuna scena: A/B/C/E/F/G devono cadere, D resta uguale.
   CPM_FOTO=1 scrive out/g863/863-<tipo>.jpg (la scena a meta' durata). CPM_SOLO=spot,ospedale per un sottoinsieme.
   CPM_RESA=r,g,b (solo taratura di RESA240.impegno). Uscita 0 = verde. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const ROSSO = process.env.CPM_ROSSO === '1', FOTO = !!process.env.CPM_FOTO;
const RESA = process.env.CPM_RESA ? process.env.CPM_RESA.split(',').map(Number) : null;
const CASI = [['wi_sponsor_pers', 'spot', 0], ['wi_ospedale', 'ospedale', 3], ['wi_giovani_accademia', 'scuola', 4], ['wi_beneficenza', 'beneficenza', 0]]
  .filter(c => !process.env.CPM_SOLO || process.env.CPM_SOLO.split(',').includes(c[1]));
const MARCHI = ['Altrevia', 'Kavrel Sport', 'Nordalpa'], DE = 12;
const SAVE = { phase: 'career', player: { name: 'Marco Ferrante', nation: 'Italia', avatarId: 5, proStatus: 'pro', season: 6, week: 12, weekLived: false, age: 24, ovr: 78, tutorialDone: true,
  position: 'Attaccante', campDone: true, mercatoSeen: 6, presidentModalSeason: 6, jerseyNumSeason: 6, presentSeason: 6, drawSeen: 6, jerseyNum: 9,
  squadRole: 'titolare', coachTrust: 70, value: 30, popularity: 55, goals: 0, assists: 0, matches: 0, matchHistory: [], diary: [], bankBalance: 400000,
  seasonObjectives: [{ t: 'Segna 20 gol', n: 20, v: 0 }], coach: { name: 'Aldo Benvenuti', style: 'equilibrato' },
  club: { id: 'juve', n: 'Torino Athletic', a: 'TAT', p: 95, c: '#f5f5f5', c2: '#0f0f0f', nat: '🇮🇹', lg: 'Lega A' },
  stats: { 'velocità': 78, tecnica: 77, fisico: 76, 'mentalità': 78, tiro: 80, passaggio: 77, dribbling: 79, posizionamento: 78 },
  form: 75, morale: 60, fatigue: 20, contract: { duration: 3, wage: 20000, expiresAtSeason: 9 } } };
const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const hex = h => { const n = parseInt(String(h).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const de = (a, b) => { const A = lab(a), B = lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
const CAMPI = ['morale', 'popularity', 'fatigue', 'bankBalance', 'coachTrust', 'form', 'value'];

async function apri(b, port, w) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: 'block' }); await installCdnRoutes(ctx);
  const page = await ctx.newPage(); const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 200)));
  await page.addInitScript(o => { localStorage.setItem('cpm-v3', JSON.stringify(o.s)); localStorage.setItem('cpm-intro-seen', '1'); Object.assign(window, o.w); }, { s: SAVE, w });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1500);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 4000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 });
  return { ctx, page, err };
}
const giocatore = page => page.evaluate(c => { try { const p = JSON.parse(localStorage.getItem('cpm-v3')).player; const o = {}; c.forEach(k => o[k] = p[k]); return o; } catch (e) { return null; } }, CAMPI);

fs.mkdirSync('out/g863', { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const esiti = []; let rossi = 0;
for (const [id, tipo, attese] of CASI) {
  const w = { __CPM_GLB: true, __CPM_IMPEGNI863: 1, ...(ROSSO ? { __CPM_NO_G863: true } : {}), ...(RESA ? { __CPM_RESA240: RESA } : {}) };
  for (const come of ['tempo', 'salta']) {
    if (come === 'salta' && tipo !== 'spot') continue;/* «Salta» si giudica una volta: e' lo stesso tasto per le quattro scene */
    const { ctx, page, err } = await apri(b, port, w); const E = { id, tipo, come, guasti: [] };
    const r = await page.evaluate(i => window.__CPM_CAREER.apriImpulso(i), id); if (r !== true) E.guasti.push('impulso non aperto: ' + r);
    await sleep(800); const prima = await giocatore(page);
    const ok = await page.evaluate(() => { const bt = [...document.querySelectorAll('button')].filter(x => x.offsetParent && /^\s*\S+\s/.test(x.textContent || '') && x.closest('[role=dialog],div'));
      const c = bt.find(x => /Firmo|Ci vado con|Vado —|Lo pago io/.test(x.textContent || '')); if (!c) return false; c.click(); return true; });
    if (!ok) E.guasti.push('risposta che accetta non trovata');
    const t0 = Date.now(); let velo = false;
    while (Date.now() - t0 < 6000) { velo = await page.evaluate(t => { const d = document.querySelector('[data-cpm=impegno863]'); return !!d && d.getAttribute('data-tipo') === t; }, tipo); if (velo) break; await sleep(150); }
    E.velo = velo; if (!velo) E.guasti.push('A: scena non partita');
    if (velo) {
      await page.waitForFunction(() => window.__CPM_IMP863 && window.__CPM_IMP863.pronta, null, { timeout: 60000 }).catch(() => {});
      const s = await page.evaluate(() => { const s = window.__CPM_IMP863; return s ? { pronta: s.pronta, corpi: s.corpi, figurina: s.figurina, marchio: s.marchio, clip: s.clip } : null; });
      E.scena = s; if (!s || !s.pronta) E.guasti.push('A: testimone non pronto'); else if (s.corpi !== 1 + attese) E.guasti.push(`A: corpi ${s.corpi} invece di ${1 + attese}`);
      const bt = await page.evaluate(() => { const x = document.querySelector('[data-cpm=salta863]'); if (!x) return null; const r = x.getBoundingClientRect(); const cs = getComputedStyle(x);
        return { x: r.x, y: r.y, w: r.width, h: r.height, vis: cs.visibility !== 'hidden' && +cs.opacity > 0.5, testo: x.textContent.trim() }; });
      E.salta = bt; if (!bt || !bt.vis || bt.w < 44 || bt.h < 44 || bt.x < 0 || bt.y < 0 || bt.x + bt.w > 390 || bt.y + bt.h > 844 || !/Salta/.test(bt.testo)) E.guasti.push('B: «Salta» non visibile o troppo piccolo');
      if (come === 'tempo') {
        if (tipo !== 'beneficenza' && tipo !== 'ospedale' || true) {
          await page.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'impegno', esiti: [], raggio: 0.18, foto: [], fotoMax: 2, tutti: false }; });
          await page.waitForFunction(() => window.__CPM_G240W.esiti.length > 0, null, { timeout: 30000 }).catch(() => {});
          const P = await page.evaluate(() => { const W = window.__CPM_G240W, e = W.esiti[0]; if (!e) return null; const c = e.corpi.find(x => x.ruolo === 'eroe'); if (!c) return { corpi: e.corpi.length };
            const f = window.__CPM_FIG240 ? window.__CPM_FIG240(c.nome) : null; return { nome: c.nome, reso: c.reso, capelli: c.capelli, fig: f ? { p: f.p, h: f.h } : null }; });
          E.pelle = P; if (P && P.reso && P.fig && P.fig.p) E.pelle.de = +de(P.reso, hex(P.fig.p)).toFixed(1);
          if (!s || !s.figurina) E.guasti.push('E: figurina non applicata'); else if (!(E.pelle && E.pelle.de <= DE)) E.guasti.push('E: pelle fuori soglia ' + JSON.stringify(E.pelle));
        }
        if (FOTO && !ROSSO) { await sleep(2500); await page.screenshot({ path: `out/g863/863-${tipo}.jpg`, quality: 82, type: 'jpeg' }); }
        if (tipo === 'spot' || tipo === 'scuola') { await page.waitForFunction(() => { const s = window.__CPM_IMP863; return !document.querySelector('[data-cpm=impegno863]') || (s && performance.now() - s.t0 > 8200); }, null, { timeout: 15000 }).catch(() => {}); const pl = await page.evaluate(() => window.__CPM_IMP863 && window.__CPM_IMP863.palla); E.palla = pl;
          if (!pl || pl.tocchi < 4 || pl.maxY < 0.5) E.guasti.push('F: palleggio assente ' + JSON.stringify(pl)); }
        if (tipo === 'spot') { const m = await page.evaluate(() => window.__CPM_IMP863 && window.__CPM_IMP863.marchio); if (!MARCHI.includes(m)) E.guasti.push('G: marchio ' + m); }
        await page.waitForFunction(() => !document.querySelector('[data-cpm=impegno863]'), null, { timeout: 20000 }).catch(() => {});
        const d = await page.evaluate(() => { const s = window.__CPM_IMP863; return s && s.tFine ? { durata: Math.round(s.tFine - s.t0), fine: s.fine } : null; });
        E.durata = d; if (!d || d.fine !== 'tempo' || d.durata < 8000 || d.durata > 10000) E.guasti.push('C: chiusura a tempo ' + JSON.stringify(d));
      } else {
        await sleep(1200); await page.click('[data-cpm=salta863]');
        await sleep(400); const via = await page.evaluate(() => !document.querySelector('[data-cpm=impegno863]')); const d = await page.evaluate(() => { const s = window.__CPM_IMP863; return s && s.tFine ? { durata: Math.round(s.tFine - s.t0), fine: s.fine } : null; });
        E.durata = d; if (!via || !d || d.fine !== 'salta' || d.durata > 5000) E.guasti.push('C: «Salta» non chiude ' + JSON.stringify(d));
      }
    } else await sleep(2000);
    const dopo = await giocatore(page); E.scarti = {}; for (const k of CAMPI) E.scarti[k] = +(((dopo && dopo[k]) || 0) - ((prima && prima[k]) || 0)).toFixed(3);
    E.errori = err; if (err.length) E.guasti.push('errori pagina: ' + err.join(' | '));
    esiti.push(E); console.log(`${tipo.padEnd(12)} ${come.padEnd(6)} velo ${E.velo} · corpi ${E.scena && E.scena.corpi} · pelle ${E.pelle ? E.pelle.de : '-'} · palla ${E.palla ? E.palla.tocchi + '/' + E.palla.maxY : '-'} · durata ${E.durata ? E.durata.durata + ' ' + E.durata.fine : '-'} · scarti ${JSON.stringify(E.scarti)}${E.guasti.length ? '\n   ✗ ' + E.guasti.join('\n   ✗ ') : ''}`);
    await ctx.close();
  }
}
await b.close(); srv.close();
fs.mkdirSync('out/g863', { recursive: true }); fs.writeFileSync(`out/g863/esiti-${ROSSO ? 'rosso' : 'verde'}.json`, JSON.stringify(esiti, null, 1));
/* D: gli scarti si confrontano con l'altro braccio se c'e' gia' (stesso salvataggio, stessa scelta) */
const altro = `out/g863/esiti-${ROSSO ? 'verde' : 'rosso'}.json`; let dOk = null;
if (fs.existsSync(altro)) { const A = JSON.parse(fs.readFileSync(altro)); dOk = esiti.every(e => { const o = A.find(x => x.id === e.id && x.come === e.come); return !o || JSON.stringify(o.scarti) === JSON.stringify(e.scarti); }); console.log('D: scarti identici fra i due bracci =', dOk); }
const guasti = esiti.reduce((n, e) => n + e.guasti.length, 0);
if (ROSSO) { const caduti = esiti.filter(e => e.guasti.some(g => /^A:/.test(g))).length; const verde = caduti === esiti.length && dOk !== false;
  console.log(`BRACCIO ROSSO (__CPM_NO_G863): scene cadute ${caduti}/${esiti.length} · ${verde ? 'il guardiano VEDE il difetto' : 'il guardiano NON vede il difetto'}`); process.exit(verde ? 0 : 1); }
const verde = guasti === 0 && dOk !== false;
console.log(`BRACCIO VERDE: ${esiti.length} prove, ${guasti} guasti → ${verde ? 'VERDE' : 'ROSSO'}`); process.exit(verde ? 0 : 1);
