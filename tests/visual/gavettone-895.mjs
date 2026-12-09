#!/usr/bin/env node
/* [giro 895 · PO-1104 «la posa di chi porta il secchio» + PO-1103 «l'acqua del gavettone a getto continuo»] GUARDIANO NON-gate, GLB acceso.
   Banco: la festa dello spogliatoio montata da sola (__CPM_APRI854, 412x915), tempo di scena VERO, due aperture per braccio (tu · compagno marcatore).
   Testimoni in pagina (scritti in tutti e due i bracci): G854.gav887.{petto895,viso895,muro895} e G854.gav.getto895.
     PETTO  chi porta il secchio non si inarca: il petto (spine_03 -> collo) mai oltre 0,15 rad all'indietro. Col difetto la piega di spine_03 (osso che la
            clip non anima) si sommava a ogni fotogramma.
     VISO   alzando e riabbassando il secchio non gli passa dentro la faccia: parete/fondo sempre a >= 0,11 m dal centro della SUA testa (il raggio della testa, come TESTA di gavettone-887)
     MURO   le mani stanno sulla parete del secchio: polso fuori dalla parete <= 0,045 m (il palmo)
     GETTO  l'acqua e' un getto continuo: copertura media dell'asse del getto >= 0,80 (e il braccio rosso, le palline del 893, sta sotto)
   Rosso window.__CPM_NO_G895 = posa e gocce del giro 893: PETTO, VISO, MURO e GETTO devono essere rossi in entrambe le aperture.
   Uso: node gavettone-895.mjs · CPM_SOLO=verde|rosso (parziale: non vale) */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes } = await import('./lib/harness.mjs');
const SOLO = process.env.CPM_SOLO || '';
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const HERO = 'Giro Prova';
const props = (eroe) => ({ club: CLUB, avatarId: 2, heroNum: 9, heroName: HERO, compagni: COMP, tipo: 'festa', mister: { name: 'Carlo Bruni', style: 'Offensivo' },
  festa: { io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: eroe, marcNome: eroe ? HERO : 'Simone Leone', marcNum: eroe ? null : 8, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'Il secchio stasera lo pago io!', avv: 'AC Lombarda', seme: 1 } });
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
async function apertura(NO, eroe) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
  await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript((no) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (no) window.__CPM_NO_G895 = 1; }, NO);
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
    const ok = await page.evaluate(p => typeof window.__CPM_APRI854 === 'function' ? window.__CPM_APRI854(p) : 'assente', props(eroe));
    if (ok !== true) return { err: 'banco: ' + ok };
    await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.fine || window.__CPM_G854.errore), null, { timeout: 180000 });
    const r = await page.evaluate(() => { const G = window.__CPM_G854, q = G.gav887 || {}; return { petto: q.petto895, viso: q.viso895, visoT: q.visoT895, muro: q.muro895, getto: G.gav && G.gav.getto895, px: G.gav && G.gav.px893, gocce: G.gav && [G.gav.sullaTesta, G.gav.gocce], fine: G.fine && G.fine.come, errore: G.errore || null, fot: G.fot }; });
    r.errs = errs; return r;
  } finally { await ctx.close(); }
}
const giudica = (r) => ({
  PETTO: r.petto != null && r.petto >= -0.15,
  VISO: r.viso != null && r.viso >= 0.11,
  MURO: r.muro != null && r.muro <= 0.045,
  GETTO: !!r.getto && r.getto.n >= 2 && r.getto.media >= 0.85 && r.getto.allung >= 2,
  ERRORI: !(r.errs && r.errs.length) && !r.errore && r.fine === 'fine' });
const esiti = {};
for (const braccio of ['verde', 'rosso']) {
  if (SOLO && SOLO !== braccio) continue; esiti[braccio] = {};
  for (const eroe of [true, false]) {
    const r = await apertura(braccio === 'rosso', eroe), c = r.err ? { BANCO: false } : giudica(r);
    esiti[braccio][eroe ? 'tu' : 'compagno'] = c;
    console.log(`[${braccio} · ${eroe ? 'tu' : 'compagno'}]`, JSON.stringify(c), '\n   ', JSON.stringify(r));
  }
}
await browser.close(); srv.close();
const tutti = (b) => b && Object.values(b).every(c => Object.values(c).every(Boolean));
const rossi = (b) => b && Object.values(b).every(c => ['PETTO', 'VISO', 'MURO', 'GETTO'].every(k => c[k] === false) && c.ERRORI !== false);
const V = tutti(esiti.verde), R = rossi(esiti.rosso);
if (SOLO) { console.log(`PARZIALE (${SOLO}) verde ${V ? 'VERDE' : 'ROSSO'} · rosso ${R ? 'ROSSO' : 'NON ROSSO'} — non vale come esito`); process.exit(SOLO === 'verde' ? (V ? 0 : 1) : (R ? 0 : 1)); }
console.log(V && R ? 'PASS (verde VERDE · rosso ROSSO su PETTO/VISO/MURO/GETTO)' : `FAIL (verde ${V ? 'VERDE' : 'ROSSO'} · rosso ${R ? 'ROSSO' : 'NON ROSSO'})`);
process.exit(V && R ? 0 : 1);
