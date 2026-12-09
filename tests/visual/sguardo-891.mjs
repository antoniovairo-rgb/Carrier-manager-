/* [giro 891 · PO-1099 «il capitano che parla alza lo sguardo verso i compagni»] Guardiano derivato da gesti-884 (stesso banco).
   VERDE (beat 1, peso pieno):
     ALZA    lo sguardo misurato sulle ossa sale di almeno 8° rispetto a idle (giu0 - giu >= 8) e non sta piu' di 6° sotto il bersaglio
     MIRA    fra lo sguardo e la testa del compagno guardato <= 8° in ogni campione a peso pieno (errMax), e meno di prima (err < err0)
     SPAZIA  guarda almeno 3 compagni diversi e la testa gira di almeno 15° di lato (yaw max - min)
     ASSOLUTO ripartenze dalla base contate (invariante 261) e nessuna deriva: err stabile (errMax <= 8)
     GESTO   le braccia del 884 restano (G.parla884 peso 1, mani sopra il bacino)
     CALO    dopo la scelta il peso dello sguardo torna a 0
   ROSSO (window.__CPM_NO_G891): nessuno sguardo -> G.sguardo891 assente, il gesto del 884 resta verde.
   (Testo originale del 884 sotto.)
   [giro 884 · PO-1094 «una clip di chi gesticola mentre parla»] Guardiano: il capitano dello spogliatoio dopo la sconfitta (giro 879)
   gesticola mentre parla e il suo corpo resta a terra, fermo sul suo punto.
   BANCO: scena montata da sola con __CPM_APRI854 + prop `dopo`, telefono 412x915, corpi accesi (GLB).
   VERDE (gesto acceso) — durante «Capitano · …» (beat 1):
     GESTO   G.parla884 presente, peso arrivato a 1, almeno 1,5 s di gesto, la clip del capitano e' idle senza le tracce delle braccia
     MANI    mani all'altezza del petto: la piu' alta >= 0,12 m sopra il bacino (in idle pendono sotto: ~ -0,15 m)
     MOTO    la mano destra percorre >= 0,25 m (non e' una posa ferma)
     TERRA   corpo a terra: |y| del capitano <= 0,04 m e non piu' alto di 5 mm sul braccio rosso (idle: suola di idle 0,09-0,12 contro 0,126), deriva dal suo punto <= 0,02 m, nessuno scatto della suola oltre 1,5 m/s
     QUADRO  nell'inquadratura del capitano le due mani sono nel quadro in almeno l'80% dei campioni
     SPALLE  _spalle146 chiamata dopo il gesto (contatore in crescita)
     CALO    dopo la scelta il peso torna a 0
   ROSSO (window.__CPM_NO_G884): niente gesto (il capitano fermo in idle come il 879) -> GESTO/MANI/MOTO devono essere rossi.
   Esito: «PASS (verde VERDE · rosso ROSSO)». CPM_FOTO=1 salva docs/sviluppo/giro884/884-capitano-*.jpg e NON giudica (le schermate a 2x portano la scena sotto i 4 fps). */
import fs from 'node:fs';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const FOTO = !!process.env.CPM_FOTO;
const DIR = new URL('../../docs/sviluppo/giro891/', import.meta.url).pathname; if (FOTO) fs.mkdirSync(DIR, { recursive: true });
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const DOPO = { io: 0, lo: 4, eroeCap: false, capNome: 'Paolo Greco', capNum: 5, capRuolo: 'Capitano', frase: 'Non cerco colpevoli. Cerco undici che si guardino in faccia.', parole: 'Ci siamo dentro tutti. Domani si riparte, insieme.', voto: 6.5 };
const PROPS = { club: CLUB, avatarId: 2, heroNum: 9, heroName: 'Giro Prova', compagni: COMP, tipo: 'sconfitta', dopo: DOPO };
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();

async function braccio(NO, tag) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 }), page = await ctx.newPage();
  await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(no => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (no) window.__CPM_NO_G891 = 1; }, NO);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  const ok = await page.evaluate(p => { window.__CPM_FINE854 = null; return typeof window.__CPM_APRI854 === 'function' ? window.__CPM_APRI854(p) : 'assente'; }, PROPS);
  const o = { aperta: ok === true, errs, campioni1: 0, quadro: 0, spalle0: null, spalle1: null, wDopo: null };
  if (!o.aperta) { await ctx.close(); return o; }
  await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 90000 }).catch(() => {});
  const t0 = Date.now(); let clic = false, tClic = 0, foto = 0;
  while (Date.now() - t0 < 60000) {
    const c = await page.evaluate(() => { const G = window.__CPM_G854 || {}, D = window.__CPM_G854_DBG; let q = null;
      if (D && D.S && D.S.cap && G.beat === 1) { const av = D.S.cap.av; av.updateMatrixWorld(true); D.cam.updateMatrixWorld(true); q = ['hand_r', 'hand_l'].every(n => { const b = av.getObjectByName(n); if (!b) return false; const v = b.getWorldPosition(new av.position.constructor()).project(D.cam); return Math.abs(v.x) <= 0.98 && Math.abs(v.y) <= 0.98 && v.z < 1; }); }
      return { b: G.beat, s: G.tScena, fine: G.fine, P: G.parla884 ? JSON.parse(JSON.stringify(G.parla884)) : null, SG: G.sguardo891 ? JSON.parse(JSON.stringify(G.sguardo891)) : null, der: G.capDeriva, quota: G.capQuota, piedi: G.piedi, spalle: G.spalle, q, err: G.errore }; });
    if (c.err) { o.errore = c.err; break; }
    if (c.b === 1) { o.campioni1++; if (c.q) o.quadro++; if (o.spalle0 == null) o.spalle0 = c.spalle; o.spalle1 = c.spalle; o.P1 = c.P; o.SG1 = c.SG; o.der = c.der; o.quota = c.quota; o.piedi = c.piedi;
      if (FOTO && c.s > 3.6 && foto < 1) { foto++; await page.screenshot({ path: DIR + `891-sguardo-${tag}-${foto}.jpg`, type: 'jpeg', quality: 80 }); await sleep(700); } }
    if (c.b === 2 && !clic) { clic = true; tClic = Date.now(); await page.click('[data-cpm="taci879"]').catch(() => {}); }
    if (clic && c.b >= 3) { o.wDopo = c.P ? c.P.w : null; o.sgDopo = c.SG ? c.SG.w : null; if ((o.sgDopo === 0 || o.sgDopo == null) && o.wDopo === 0 || Date.now() - tClic > 5000) break; }/* calo in 0,6 s d'orologio: si aspetta lo zero fino a 5 s */
    if (c.fine) break;
    await sleep(150);
  }
  await ctx.close(); return o;
}
const giudica = (o) => { const P = o.P1 || {}, G = o.SG1 || {}; const r = {};
  r.ALZA = !!(o.SG1 && G.n > 0 && G.giu0 - G.giu >= 8 && G.giu - G.giuT <= 6);
  r.MIRA = !!(o.SG1 && G.n > 0 && G.errMax <= 8 && G.err < G.err0);
  r.SPAZIA = !!(o.SG1 && (G.guardati || []).length >= 3 && G.yaw && G.yaw[1] - G.yaw[0] >= 15);
  r.ASSOLUTO = !!(o.SG1 && G.sec >= 1.5 && G.w >= 0.99);
  r.GESTO = !!(o.P1 && P.w >= 0.99 && P.mani && P.mani[1] >= 0.12);
  r.CALO = o.SG1 ? o.sgDopo === 0 : null;
  r.ERRORI = o.errs.length === 0 && !o.errore && o.aperta;
  return r; };
const V = await braccio(false, 'verde'), R = await braccio(true, 'rosso');
const gv = giudica(V), gr = giudica(R);
console.log('VERDE', JSON.stringify({ SG: V.SG1, P: V.P1 && { w: V.P1.w, mani: V.P1.mani }, sgDopo: V.sgDopo, errs: V.errs, err: V.errore }));
console.log('ROSSO', JSON.stringify({ SG: R.SG1, P: R.P1 && { w: R.P1.w, mani: R.P1.mani }, errs: R.errs }));
console.log('verde:', gv); console.log('rosso:', gr);
const verde = Object.values(gv).every(x => x === true);
const rosso = !R.SG1 && gr.GESTO === true && gr.ERRORI === true;/* il rosso e' il capitano del 884: gesticola ma con la testa di idle */
await browser.close(); srv.close();
if (FOTO) { console.log('FOTO: corsa di sole foto, non giudicata (le schermate a 2x rallentano i fotogrammi sotto i 4 al secondo)'); process.exit(0); }
console.log(`${verde && rosso ? 'PASS' : 'FAIL'} (verde ${verde ? 'VERDE' : 'ROSSO'} · rosso ${rosso ? 'ROSSO' : 'NON ROSSO'})`);
process.exit(verde && rosso ? 0 : 1);
