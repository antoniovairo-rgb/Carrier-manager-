#!/usr/bin/env node
/* [giro 887 · PO-1096 «un'animazione vera del gavettone nella festa dello spogliatoio»] GUARDIANO NON-gate gavettone-887, GLB acceso.
   Banco: la festa del giro 882 montata da sola (__CPM_APRI854 + prop `festa`, 412x915), tempo di scena VERO (nessun fermo), due aperture
   (tu marcatore · compagno marcatore). Il testimone in pagina e' G854.gav887 (scritto sui fotogrammi disegnati, dopo spalle e suola).
     PRESA     il secchio e' visibile dall'inizio (entro 0,5 s di scena) e sta fra le mani: |distanza dei polsi - larghezza della presa| <= 0,10 m
     ALZA      il secchio sale: quota alta - quota bassa >= 0,6 m
     ROVESCIA  angolo di rovesciamento >= 1,5 rad e bocca >= 0,15 m sopra la testa quando parte l'acqua; gocce sulla testa >= 60%
     TESTA     il secchio non entra nella testa del marcatore: parete/fondo mai a meno di 0,11 m dal centro della testa
     SCHIENA   chi porta il secchio va all'indietro alzando (<= -0,08 rad) e in avanti versando (>= 0,06 rad)
     REAZIONE  il marcatore incassa la testa (>= 0,2 rad), brivido (>= 0,04 rad), si gira a guardare (clip look-over-shoulder), poi ride;
               se il marcatore e' un compagno tu indichi (rohr-pointing-up-cheering)
     POSA      il secchio finisce a terra capovolto (quota del centro < 0,3 m)
     TERRA     nessuna correzione della suola oltre 1,5 m/s; la regola delle spalle gira
   Rosso window.__CPM_NO_G887 = la festa del giro 882 com'era: nessun testimone gav887 -> tutti i controlli rossi (il guardiano deve vederlo).
   Uso: node gavettone-887.mjs · CPM_SOLO=verde|rosso (parziale: non vale) */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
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
  await page.addInitScript((no) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); if (no) window.__CPM_NO_G887 = 1; }, NO);
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
    const ok = await page.evaluate(p => typeof window.__CPM_APRI854 === 'function' ? window.__CPM_APRI854(p) : 'assente', props(eroe));
    if (ok !== true) return { err: 'banco: ' + ok };
    await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.fine || window.__CPM_G854.errore), null, { timeout: 180000 });
    const r = await page.evaluate(() => { const G = window.__CPM_G854; return { q: G.gav887 ? { ...G.gav887, campioni: G.gav887.campioni.length } : null, gav: G.gav, piedi: G.piedi, spalle: G.spalle, fine: G.fine && G.fine.come, errore: G.errore || null, fot: G.fot }; });
    r.errs = errs; return r;
  } finally { await ctx.close(); }
}
function giudica(r, eroe) {
  const q = r.q || {}, g = r.gav || {}, c = {};
  c.PRESA = r.q != null && q.visDa != null && q.visDa <= 0.5 && q.presaN > 0 && q.presa <= 0.10;
  c.ALZA = q.yAlto != null && q.yBasso != null && q.yAlto - q.yBasso >= 0.6;
  c.ROVESCIA = q.ang >= 1.5 && g.sopraTesta != null && g.sopraTesta >= 0.15 && g.gocce > 0 && g.sullaTesta / g.gocce >= 0.6;
  c.TESTA = q.vicinoTesta != null && q.vicinoTesta >= 0.11;
  c.SCHIENA = q.inclin != null && q.inclin.dietro <= -0.08 && q.inclin.avanti >= 0.06;
  c.REAZIONE = q.incassa >= 0.2 && q.brivido >= 0.04 && q.reazClip === 'look-over-shoulder' && q.rideT != null && (eroe || q.eroeIndica === true);
  c.POSA = q.posato === true && q.yTerra != null && q.yTerra < 0.3;
  c.TERRA = r.piedi && r.piedi.n === 0 && r.spalle > 0;
  c.ERRORI = !(r.errs && r.errs.length) && !r.errore && r.fine === 'fine';
  return c;
}
const esiti = {};
for (const braccio of ['verde', 'rosso']) {
  if (SOLO && SOLO !== braccio) continue;
  esiti[braccio] = {};
  for (const eroe of [true, false]) {
    const r = await apertura(braccio === 'rosso', eroe), c = r.err ? { BANCO: false } : giudica(r, eroe);
    esiti[braccio][eroe ? 'tu' : 'compagno'] = c;
    console.log(`[${braccio} · ${eroe ? 'tu' : 'compagno'}]`, JSON.stringify(c), '\n   ', JSON.stringify({ q: r.q, sopra: r.gav && r.gav.sopraTesta, gocce: r.gav && [r.gav.sullaTesta, r.gav.gocce], piedi: r.piedi, fot: r.fot, errs: r.errs, err: r.err }));
  }
}
await browser.close(); srv.close();
const tutti = (b) => b && Object.values(b).every(c => Object.values(c).every(Boolean));
const rossiTutti = (b) => b && Object.values(b).every(c => ['PRESA', 'ALZA', 'REAZIONE', 'POSA'].every(k => c[k] === false));
const V = tutti(esiti.verde), R = rossiTutti(esiti.rosso);
if (SOLO) { console.log(`PARZIALE (${SOLO}) verde ${V ? 'VERDE' : 'ROSSO'} · rosso ${R ? 'ROSSO' : 'NON ROSSO'} — non vale come esito`); process.exit(SOLO === 'verde' ? (V ? 0 : 1) : (R ? 0 : 1)); }
console.log(V && R ? 'PASS (verde VERDE · rosso ROSSO su PRESA/ALZA/REAZIONE/POSA)' : `FAIL (verde ${V ? 'VERDE' : 'ROSSO'} · rosso ${R ? 'ROSSO' : 'NON ROSSO'})`);
process.exit(V && R ? 0 : 1);
