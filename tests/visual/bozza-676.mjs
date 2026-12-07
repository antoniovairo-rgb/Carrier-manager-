#!/usr/bin/env node
/* [giro 676, PO-689] GUARDIANO — la bozza automatica del taccuino scrive l'angolo corpo↔porta del CONTATTO VERO.
   Fino al giro 676 la bozza leggeva __CPM_CONT53 (primo fotogramma con l'arco armato e aT>=0): sulle attese del colpo di testa
   quel fotogramma e' l'ATTESA, col pallone ancora in convergenza (giro 419 dubbio 4: 74-95° dove il contatto misura 43-63°).
   Ora la legge da __CPM_CONT121 (fotogramma in cui l'arco PARTE, quello che usa angolo-117), riga del gesto dell'eroe.
   Per ogni caso: PAGINA NUOVA, GLB acceso, teatro acceso; si confronta l'angolo scritto nella bozza (draftBugNote, la stessa
   funzione del taccuino, sullo snapshot vero __CPM_WATCH_SNAP) con l'angolo del contatto di __CPM_CONT121.
   Misurato prima della correzione (13 casi, main 7.999.263): CONT53 e CONT121 davano lo STESSO angolo in 13 casi su 13, quindi un
   confronto di angoli non separerebbe i bracci. Il guardiano prova la SORGENTE: in entrambi i bracci __CPM_CONT53 e' spento.
   VERDE  → la bozza scrive la riga «corpo↔porta al contatto» con esattamente l'angolo della riga del gesto in __CPM_CONT121.
   ROSSO  → con __CPM_NO_G676 (bozza su __CPM_CONT53, com'era) la riga manca pur essendoci il contatto in __CPM_CONT121.
   CPM_CONFRONTO=1: nessun testimone spento, stampa CONT53 accanto a CONT121 (la misura del prima).
   Casi: colpi di testa d'angolo e di cross costruiti dal motore (CASI419, percorso vero con l'origine) + un tiro forzato (sit 3).
   Uso: node bozza-676.mjs · CPM_BRACCIO=verde|rosso · CPM_CASI=k1,k2 · CPM_TUTTI=1 (13 casi) · CPM_CONFRONTO=1 */
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } = await import(path.join(DIR, 'lib/harness.mjs'));
const { CASI419 } = await import(path.join(DIR, 'misura-419.mjs'));
const LONTANI117 = [{ k: 'angolo-centro-fail', tipo: 'angolo', x: 48, y: 50, out: 'fail', s0: 1 }, { k: 'angolo-lato-basso-fail', tipo: 'angolo', x: 58, y: 22, out: 'fail', s0: 40 },
  { k: 'angolo-lato-alto-ok', tipo: 'angolo', x: 55, y: 80, out: 'success', s0: 150 }, { k: 'cross-lontano-fail', tipo: 'cross', x: 62, y: 30, out: 'fail', s0: 60 }];
const BASE = ['angolo-dx-fail', 'cross-sx-ok', 'angolo-centro-fail', 'cross-lontano-fail', 'tiro-sit3'];
const CASI = [...CASI419, ...LONTANI117, { k: 'tiro-sit3', tipo: 'sit', gi: 3, out: 'fail' }].filter(c => process.env.CPM_TUTTI || process.env.CPM_CASI || BASE.includes(c.k))
  .filter(c => !process.env.CPM_CASI || process.env.CPM_CASI.split(',').includes(c.k));
async function caso(b, port, c, rosso) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_GLB = true; window.__CPM_REALWAIT = 1; if (!r.conf) window.__CPM_NO_CONT53 = 1; if (r.rosso) window.__CPM_NO_G676 = 1; }, { rosso, conf: !!process.env.CPM_CONFRONTO });
  try {
    await openMatch(page, port, { skipLoadAll: true, name: 'Bozza 676' }); await sleep(1500);
    await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
    let pr;
    if (c.tipo === 'sit') pr = { gi: c.gi, k: 1 };
    else pr = await page.evaluate(caso => { const C = { ricevente: { nome: 'Leo SPENCER' }, difensore: { nome: 'Max BAILEY' }, portiere: { nome: 'Ian CARR' }, crossatore: { nome: 'Tom GUNTHER' } }, P = { stats: {}, foot: 'R' };
      for (let SEED = caso.s0; SEED < caso.s0 + 400; SEED++) { const s = scenaDalMotoreCross({ tipo: caso.tipo, zona: 'area', x: caso.x, y: caso.y, press: 0.8, liberi: 0, cast: C, origine: { kind: caso.tipo } }, P, SEED); if (!s) continue;
        const k = s.actions.findIndex(a => /Testa di potenza/.test(a.label)); if (k < 0) continue; SITUATIONS.push(s); return { gi: SITUATIONS.length - 1, k }; } return null; }, c);
    if (!pr) return { k: c.k, err: 'scena non generata' };
    await page.evaluate(gi => { window.__CPM_CONT53 = []; window.__CPM_CONT121 = []; window.__CPM_FORCE_SIT(gi, false); window.__CPM_FROZEN = false; }, pr.gi);
    if (c.tipo !== 'sit') await page.evaluate(({ gi, caso }) => { const ang = caso.tipo === 'angolo'; _ORIG26 = { sit: SITUATIONS[gi], kind: caso.tipo, at: ang ? 'corner' : 'wing', x: ang ? 97 : 88, y: ang ? (caso.y < 50 ? 2.5 : 97.5) : (caso.y < 50 ? 8 : 92), hl: 999, min: 20, active: true }; }, { gi: pr.gi, caso: c });
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose', null, { timeout: 30000 }).catch(() => {});
    await sleep(700);
    await page.evaluate(({ k, out }) => { window.__CPM_FORCE_OUTCOME = out; window.__CPM_RESOLVE(k); }, { k: pr.k, out: c.out });
    /* si aspetta un evento (fine della scena), mai un tempo fisso */
    for (let w = 0; w < 80; w++) { await sleep(250); const f = await page.evaluate(() => ({ n: (window.__CPM_CONT121 || []).length, ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null })); if (f.n && f.ph !== 'hl_result') break; }
    return await page.evaluate(gi => {
      const snap = window.__CPM_WATCH_SNAP ? window.__CPM_WATCH_SNAP() : null; const c121 = (window.__CPM_CONT121 || []).slice(), c53 = (window.__CPM_CONT53 || []).slice();
      const sk = c121.length ? c121[0].sk : gi; const bozza = typeof draftBugNote === 'function' ? draftBugNote(snap, { sceneKey: sk, intent: 'shot' }) : '';
      const m = /corpo↔porta al contatto: (\d+)°/.exec(bozza || ''); const vero = c121.find(x => x.act) || null; /* la riga del gesto dell'eroe: la conclusione in hl_result vola con ballArcIsBG=true (6.71.0), quindi bg non distingue */
      return { sk, bozza: m ? +m[1] : null, vero: vero ? vero.a : null, act: vero ? vero.act : null, c53: c53.length ? c53[c53.length - 1].a : null, archi: c121.map(x => `${x.i}:${x.act}/${x.bg}:${x.a}°`).join(' '), snap: !!snap };
    }, pr.gi).then(r => ({ k: c.k, ...r }));
  } catch (e) { return { k: c.k, err: String(e && e.message).slice(0, 160) }; } finally { await page.close().catch(() => {}); }
}
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const bracci = process.env.CPM_BRACCIO ? [process.env.CPM_BRACCIO] : ['verde', 'rosso']; const esito = {};
for (const br of bracci) { esito[br] = [];
  for (let i = 0; i < CASI.length; i += 2) { const R = await Promise.all(CASI.slice(i, i + 2).map(c => caso(b, port, c, br === 'rosso'))); for (const r of R) { esito[br].push(r); console.log(br + ' ' + JSON.stringify(r)); } } }
await b.close(); srv.close();
const g = [];
if (esito.verde) { const V = esito.verde; const giud = V.filter(r => r.bozza != null && r.vero != null);
  for (const r of V) { if (r.err || r.vero == null) g.push(`verde: ${r.k} non giudicato: contatto mai registrato in CONT121${r.err ? ' · ' + r.err : ''}`); else if (r.bozza == null) g.push(`verde: ${r.k} la bozza non scrive l'angolo (contatto ${r.vero}°)`); else if (r.bozza !== r.vero) g.push(`verde: ${r.k} la bozza scrive ${r.bozza}° ma il contatto vero misura ${r.vero}°`); }
  console.log(`VERDE: ${giud.length}/${V.length} con la riga · scarto max ${giud.length ? Math.max(...giud.map(r => Math.abs(r.bozza - r.vero))) : '-'}°`); }
if (esito.rosso) { const R = esito.rosso.filter(r => r.vero != null); const visti = R.filter(r => r.bozza == null || r.bozza !== r.vero);
  console.log(`ROSSO (__CPM_NO_G676, bozza su CONT53 spento): ${R.length} col contatto · ${visti.length} senza la riga giusta nella bozza`);
  if (!R.length) g.push('rosso: non giudicato, nessun contatto registrato');
  else if (visti.length !== R.length) g.push('rosso: la bozza scrive ancora il contatto, il guardiano sarebbe cieco'); }
for (const x of g) console.log('✗ ' + x);
console.log(g.length ? '❌ bozza-676 ROSSO' : '✅ bozza-676 verde (e il rosso si vede)'); process.exit(g.length ? 1 : 0);
