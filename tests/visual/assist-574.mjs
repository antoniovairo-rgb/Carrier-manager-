/* [giro 574, PO-756] GUARDIANO «GLI ASSIST DELL'EROE: PAGELLA = RISULTATO REGISTRATO».
   Difetto (giro 563, braccio rosso di gol-eroe-154, k22 s12): registro del motore (_golLog) 2 assist dell'eroe (18' in scena,
   41' in gioco fluido), pagella 2, risultato registrato (__CPM_ENDRESULT20, cio' che va in carriera) 1. Il giro 75 aveva portato nel
   risultato il GOL fluido dell'eroe, non l'assist (src/15, _ass574 accanto a _eroe75).
   Il gioco con la regola del giro 154 accesa non produce assist fluidi dell'eroe: il guardiano li PROVOCA spegnendo quella regola
   (__CPM_NO_G154, come il braccio rosso di gol-eroe-154) e gioca partite vere col salvataggio s12 e i semi dei testimoni.
   Verde: in ogni partita valida assist registrati = assist in pagella = assist dell'eroe nel registro del motore (gol prima del
   fischio del motore), e almeno un assist fluido dell'eroe nel campione (altrimenti NON GIUDICATO = rosso).
   Rosso: CPM_NO_G574=1 (→ window.__CPM_NO_G574, ponte spento) deve uscire ❌ con «assist registrati < pagella»; lo stampa anche
   la riga ROSSO (quante partite divergono), che col verde e' 0.
   Uso: node assist-574.mjs (vivaio, PAR=2, ~5 min se i primi due semi bastano) · K=... solo quei semi, senza fermarsi. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
/* [giro 625 PO-800] VIVAIO invece di due semi fissi: dalla 7.999.250 le partite di k22 e k3 non hanno piu' assist fluidi dell'eroe
   (treno grande del 5/12 e banco: «0 assist fluidi», non giudicato). Come il giro 603 (barriera-vera-439): si gioca il vivaio in
   ordine finche' il campione basta — verde: almeno MIN_P partite valide e almeno un assist fluido; rosso: la prima partita che
   diverge (registrato < pagella). Soglie e regole invariate. K=... gioca solo quei semi (comportamento di prima: tutti, senza fermarsi). */
/* ordine: prima i semi che sul censimento della 7.999.254 (k22, k3, k101-k110) hanno dato assist fluidi dell'eroe (k104 al 61',
   k107 al 7' e 33'), poi i vecchi semi, poi il resto */
const VIVAIO = [104, 107, 22, 3, ...Array.from({ length: 22 }, (_, i) => 101 + i).filter(k => k !== 104 && k !== 107)];
const KS = process.env.K ? process.env.K.split(',').map(x => +x).filter(Boolean) : VIVAIO;
const FERMA = !process.env.K, MIN_P = 2;
const PAR = Math.max(1, Math.min(4, +(process.env.PAR || 2)));
const NO574 = !!process.env.CPM_NO_G574;

async function gioca(b, url, k, no574) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(ctx);
  const page = await ctx.newPage();
  const rec = { k, no574, errori: [] }; const t0 = Date.now();
  page.on('pageerror', e => rec.errori.push(String(e.message).slice(0, 160)));
  try {
    const sv = JSON.parse(JSON.stringify(SAVE)); const pl = sv.player || sv; pl.name = pl.name + ' G154-' + k;/* stesso nome di gol-eroe-154: stesse partite */
    await page.addInitScript(([s, r]) => { window.__CPM_GLB = false; window.__CPM_REC = true; window.__CPM_PRESENT = 1; window.__CPM_NO_G154 = 1; if (r) window.__CPM_NO_G574 = 1; localStorage.setItem('cpm-match-speed', '4'); localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [sv, no574]);
    await page.goto(url, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
    await page.evaluate((s) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 150 }), k);
    const tp = Date.now(); let ph = '';
    while (Date.now() - tp < 480000) { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph === 'ended' || ph === 'ceremony') break; await sleep(500); }
    rec.fine = ph; await sleep(2500);
    Object.assign(rec, await page.evaluate(() => {
      const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ();
      const H = M ? M.HERO : null;
      const E = M && M.pagelle ? (M.pagelle() || []).find(p => p && p.eroe) : null;
      const L = (M && M._S && M._S._golLog) || null;
      return { hero: H, pagella: E ? { gol: E.gol | 0, assist: E.assist | 0 } : null,
        logAss: L ? L.filter(g => g.as === H).length : null, logAssFluido: L ? L.filter(g => g.as === H && !g.scena).map(g => g.min) : null,
        ass574: window.__CPM_ASS574 | 0 };
    }));
    for (let i = 0; i < 6 && rec.registrato == null; i++) {
      rec.registrato = await page.evaluate(() => { const r = window.__CPM_ENDRESULT20 && window.__CPM_ENDRESULT20(); return r ? { gol: r.goals | 0, assist: r.assists | 0 } : null; });
      if (rec.registrato == null) { await page.getByText('Continua', { exact: false }).first().click({ timeout: 3000 }).catch(() => {}); await sleep(2000); }
    }
  } catch (e) { rec.err = String(e).slice(0, 240); }
  rec.sec = Math.round((Date.now() - t0) / 1000);
  await ctx.close();
  return rec;
}

const srv = await startServer();
const url = `http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
const lavori = []; for (const k of KS) lavori.push({ k, r: NO574 });
const ris = []; const browsers = []; for (let i = 0; i < Math.min(PAR, lavori.length); i++) browsers.push(await launchBrowser());
let next = 0;
/* [giro 625] basta: verde = MIN_P partite valide e almeno un assist fluido; rosso = una partita che diverge */
const valida0 = (x) => !x.err && x.registrato && x.pagella && x.logAss != null && (x.fine === 'ended' || x.fine === 'ceremony');
const basta = () => { if (!FERMA) return false; const V0 = ris.filter(valida0); return NO574 ? V0.some(x => x.registrato.assist < x.pagella.assist) : (V0.length >= MIN_P && V0.some(x => x.logAssFluido.length)); };
await Promise.all(browsers.map(async (b) => {
  while (next < lavori.length && !basta()) {
    const { k, r } = lavori[next++];
    let x = await gioca(b, url, k, r);
    if (x.err || !x.registrato || !x.pagella) { console.log(`  k${k} ${r ? 'rosso' : 'verde'}: ${x.err || 'misura incompleta'} — riprovo una volta`); x = await gioca(b, url, k, r); }
    ris.push(x);
    console.log(`k${k} ${r ? 'rosso' : 'verde'}: registro assist eroe ${x.logAss} (fluidi ${JSON.stringify(x.logAssFluido)}) · pagella ${JSON.stringify(x.pagella)} · registrato ${JSON.stringify(x.registrato)} · ponte 574 ${x.ass574} · ${x.fine} ${x.sec}s${x.err ? ' ERR ' + x.err : ''}${x.errori.length ? ' pageerror ' + x.errori.join(' | ') : ''}`);
  }
}));
for (const b of browsers) await b.close(); srv.close();

const valida = (x) => !x.err && x.registrato && x.pagella && x.logAss != null && (x.fine === 'ended' || x.fine === 'ceremony');
const righe = []; const err = [];
for (const x of ris) { if (!valida(x)) err.push(`k${x.k} ${NO574 ? 'rosso' : 'verde'}: misura non valida (${x.err || x.fine || 'dato mancante'})`); if (x.errori.length) err.push(`k${x.k}: pageerror`); }
const V = ris.filter(x => valida(x));
const fl = V.reduce((s, x) => s + x.logAssFluido.length, 0);
for (const x of V) {
  if (x.registrato.assist !== x.pagella.assist) err.push(`k${x.k}: assist registrati ${x.registrato.assist} ≠ pagella ${x.pagella.assist}`);
  if (x.pagella.assist !== x.logAss) err.push(`k${x.k}: assist in pagella ${x.pagella.assist} ≠ registro del motore ${x.logAss}`);
}
if (V.length < ris.length || V.length < MIN_P) err.push(`NON GIUDICATO: ${V.length}/${ris.length} partite valide (almeno ${MIN_P})`);
if (fl === 0) err.push('NON GIUDICATO: nessun assist fluido dell\'eroe nel campione (il guardiano guarda a vuoto)');
const div = V.filter(x => x.registrato.assist < x.pagella.assist).length;
console.log(`${NO574 ? 'ROSSO (__CPM_NO_G574)' : 'VERDE'}: ${V.length}/${ris.length} partite valide (semi ${ris.map(x => x.k).join(',')}) · assist fluidi dell'eroe ${fl} · ponte 574 ${V.reduce((s, x) => s + x.ass574, 0)} · registrato=pagella=registro in ${V.filter(x => x.registrato.assist === x.pagella.assist && x.pagella.assist === x.logAss).length}/${V.length} · registrato < pagella in ${div}`);
if (err.length) { console.log('❌ assist-574' + (NO574 ? ' (rosso, atteso)' : '') + ': ' + err.join(' · ')); process.exit(1); }
console.log('✅ assist-574'); process.exit(0);
