#!/usr/bin/env node
/* [giro 930 · PO-1109] guardiano: nel gavettone il getto cade SULLA testa del marcatore vista dalla camera disegnata della festa.
   Tempo di scena vero (nessun fermo), due aperture per braccio (tu · compagno marcatore). Legge il testimone G.gav.cam930 scritto in gocce893
   (dopo la camera, prima del disegno: la stessa camera che va a schermo) e G.c930 (urti sul cranio).
   NASCOSTE  = quota delle gocce in arrivo entro 0,5 m dal cranio coperte dalla testa         (verde <= 0,15)
   DAVANTI   = quota della colata (gocce passate dalla testa, oltre 0,18 m) davanti al cranio  (verde >= 0,19)
   BOCCA     = la bocca del secchio sopra il centro del cranio sullo schermo, in raggi testa   (solo stampata: col compagno non separa i bracci)
   CIMA      = quota degli urti sopra il centro del cranio (il getto arriva DALL'ALTO)          (verde >= 0,6)
   Rosso window.__CPM_NO_G930 (camera e getto del giro 895): deve uscire rosso su almeno due controlli. */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes } = await import('./lib/harness.mjs');
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const HERO = 'Giro Prova';
const props = (eroe) => ({ club: CLUB, avatarId: 2, heroNum: 9, heroName: HERO, compagni: COMP, tipo: 'festa', mister: { name: 'Carlo Bruni', style: 'Offensivo' },
  festa: { io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: eroe, marcNome: eroe ? HERO : 'Simone Leone', marcNum: eroe ? null : 8, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'Il secchio stasera lo pago io!', avv: 'AC Lombarda', seme: 1 } });
const SOGLIE = { nascoste: 0.15, davanti: 0.19, bocca: 0.8, cima: 0.6 };
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const apri = async (eroe, rosso) => {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
  await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript((r) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (r) window.__CPM_NO_G930 = 1; }, rosso);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await page.evaluate(p => { window.__CPM_FERMA854 = 0.01; window.__CPM_APRI854(p); }, props(eroe));
  await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 120000 });
  /* tempo di scena a passi di 0,05 s, un fotogramma per passo: la fisica delle gocce avanza di dt <= 0,05 per fotogramma, quindi scena e acqua restano
     allineate anche sul banco lento (a tempo libero a 4 fps la finestra del versamento aveva 3-5 fotogrammi e l'acqua andava al rallentatore) */
  for (let t = 2.9; t <= 4.35 && !(await page.evaluate(() => window.__CPM_G854.errore)); t += 0.05) {
    const f0 = await page.evaluate(t => { window.__CPM_FERMA854 = t; return window.__CPM_G854.fot; }, +t.toFixed(2));
    await page.waitForFunction(([t, f]) => window.__CPM_G854.tScena >= t - 0.001 && window.__CPM_G854.fot >= f + 1, [+t.toFixed(2), f0], { timeout: 60000 }); }
  const g = await page.evaluate(() => ({ err: window.__CPM_G854.errore, w: window.__CPM_G854.gav && window.__CPM_G854.gav.cam930, c: window.__CPM_G854.c930 || null, fot: window.__CPM_G854.fot }));
  await ctx.close(); g.errs = errs; return g;
};
const giudica = (g) => {
  const w = g.w || {}, c = g.c;
  const v = { nascoste: w.qNasc, davanti: w.qDav, bocca: w.boccaY, cima: c && c.n ? +(c.alto / c.n).toFixed(2) : null };
  const ok = { nascoste: v.nascoste != null && v.nascoste <= SOGLIE.nascoste, davanti: v.davanti != null && v.davanti >= SOGLIE.davanti,
    bocca: true /* solo stampata: non separa sul compagno (rosso 1,22) */, cima: v.cima != null && v.cima >= SOGLIE.cima };
  return { v, ok, fot: w.fot || 0, inc: w.inc || 0 };
};
let esito = true; const righe = [];
for (const rosso of [false, true]) for (const eroe of [true, false]) {
  const g = await apri(eroe, rosso); const j = giudica(g);
  const tutti = Object.values(j.ok).every(Boolean), nrossi = Object.values(j.ok).filter(x => !x).length;
  const cieco = j.fot < 2 || j.inc < 5 || g.err || g.errs.length;
  const bene = rosso ? (!cieco || j.fot >= 2) && nrossi >= 2 : !cieco && tutti;
  if (!bene) esito = false;
  righe.push(`${rosso ? 'ROSSO' : 'verde'} ${eroe ? 'tu      ' : 'compagno'} fot ${j.fot} inc ${j.inc} · ` + Object.keys(SOGLIE).map(k => `${k.toUpperCase()} ${j.v[k]}${j.ok[k] ? '' : ' ✗'}`).join(' · ') + (g.err ? ` · errore ${g.err}` : '') + (g.errs.length ? ` · pageerror ${g.errs[0]}` : '') + (bene ? '' : '  <-- NON ATTESO'));
}
for (const r of righe) console.log(r);
console.log(esito ? 'PASS (verde VERDE su NASCOSTE/DAVANTI/CIMA · rosso ROSSO su almeno due)' : 'FAIL');
await browser.close(); srv.close(); process.exit(esito ? 0 : 1);
