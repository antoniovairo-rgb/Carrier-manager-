#!/usr/bin/env node
/* [giro 893 · PO-1102 «nel gavettone le gocce d'acqua sono troppo piccole sul telefono»] GUARDIANO NON-gate gocce-893, GLB acceso, 412x915.
   Banco: la festa del giro 882/887 montata da sola (__CPM_APRI854 + prop `festa`), tempo di scena vero; foto a 3,42 s (l'acqua in volo), misura fino a 4,2 s.
   Testimone in pagina G854.gav.px893 (scritto da gocce893, con la camera del disegno, dopo che la camera e' messa):
     NUCLEO   il nucleo pieno della goccia piu' piccola in quadro (alfa >= 0,5 della trama) misura >= 12 px di schermo
     QUADRO   almeno 30 gocce in volo dentro il quadro
     ISTANZE  le gocce sono un InstancedMesh (una chiamata di disegno) e la scena non crea geometrie fra un fotogramma e l'altro
   Rosso window.__CPM_NO_G893 = i punti del giro 882 (0,075 m con attenuazione): NUCLEO e ISTANZE rossi.
   Uso: node gocce-893.mjs · CPM_FOTO=<cartella> scatta le foto ai due tempi · CPM_SOLO=verde|rosso (parziale: non vale) */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes } = await import('./lib/harness.mjs');
const SOLO = process.env.CPM_SOLO || '', FOTO = process.env.CPM_FOTO || '';
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const HERO = 'Giro Prova';
const props = { club: CLUB, avatarId: 2, heroNum: 9, heroName: HERO, compagni: COMP, tipo: 'festa', mister: { name: 'Carlo Bruni', style: 'Offensivo' },
  festa: { io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: true, marcNome: HERO, marcNum: null, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'Il secchio stasera lo pago io!', avv: 'AC Lombarda', seme: 1 } };
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
async function apertura(NO) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
  await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript((no) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (no) window.__CPM_NO_G893 = 1; }, NO);
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
    await page.evaluate(p => { window.__CPM_APRI854(p); }, props);/* tempo di scena VERO: con la scena ferma le gocce restano nella bocca del secchio */
    const out = { t: [] }, geo = () => page.evaluate(() => { const D = window.__CPM_G854_DBG; return D && D.renderer ? D.renderer.info.memory.geometries : null; });
    await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.tScena >= 3.25 || window.__CPM_G854.errore), null, { timeout: 180000, polling: 20 });
    const g0 = await geo();
    await page.waitForFunction(() => window.__CPM_G854.tScena >= 3.42, null, { timeout: 60000, polling: 20 });
    if (FOTO) { fs.mkdirSync(FOTO, { recursive: true }); await page.screenshot({ path: `${FOTO}/893-${NO ? 'prima' : 'dopo'}.jpg`, type: 'jpeg', quality: 85 }); }
    await page.waitForFunction(() => window.__CPM_G854.tScena >= 4.2, null, { timeout: 60000, polling: 20 });
    const m = await page.evaluate(() => { const G = window.__CPM_G854, D = window.__CPM_G854_DBG, A = D && D.S && D.S.acqua;
      return { px: G.gav && G.gav.px893 ? { ...G.gav.px893 } : null, im: !!(A && A.im && A.im.isInstancedMesh), geo: D && D.renderer ? D.renderer.info.memory.geometries : null, gocce: G.gav && [G.gav.sullaTesta, G.gav.gocce] }; });
    m.geo0 = g0; out.t.push(m);
    await page.waitForFunction(() => window.__CPM_G854.fine || window.__CPM_G854.errore, null, { timeout: 120000 });
    out.errs = errs; return out;
  } finally { await ctx.close(); }
}
const giudica = (r) => { const px = r.t.map(x => x.px).filter(Boolean), q = px[px.length - 1] || {};
  return { NUCLEO: q.min != null && q.min >= 12, QUADRO: (q.inQuadro || 0) >= 30, ISTANZE: r.t.every(x => x.im && x.geo != null && x.geo === x.geo0), ERRORI: !r.errs.length }; };
const esiti = {};
for (const b of ['verde', 'rosso']) { if (SOLO && SOLO !== b) continue;
  const r = await apertura(b === 'rosso'); esiti[b] = giudica(r); console.log(`[${b}]`, JSON.stringify(esiti[b]), '\n   ', JSON.stringify(r)); }
await browser.close(); srv.close();
const V = esiti.verde && Object.values(esiti.verde).every(Boolean), R = esiti.rosso && !esiti.rosso.NUCLEO && !esiti.rosso.ISTANZE;
if (SOLO) { console.log(`PARZIALE (${SOLO}) — non vale come esito`); process.exit(SOLO === 'verde' ? (V ? 0 : 1) : (R ? 0 : 1)); }
console.log(V && R ? 'PASS (verde VERDE · rosso ROSSO su NUCLEO/ISTANZE)' : `FAIL (verde ${V ? 'VERDE' : 'ROSSO'} · rosso ${R ? 'ROSSO' : 'NON ROSSO'})`);
process.exit(V && R ? 0 : 1);
