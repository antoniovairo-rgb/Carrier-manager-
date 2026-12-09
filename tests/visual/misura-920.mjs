#!/usr/bin/env node
/* SONDA giro 920 (PO-893) — «il tempo di lettura cambia l'esito?». Solo misura: il gioco non e' toccato.
   Gli altri venti giocatori del vecchio ciclo del pressing (src/15) non hanno un tetto di passi: nelle scene difensive e nella revisione
   la loro posizione alla scelta dipende da quanto il giocatore legge. Qui si misura se, a parita' di seme, l'ESITO della scelta
   (ok · outKey · outKind · woodwork · overlay · testo · defTraj) cambia fra una lettura breve e una lunga.
   Tre bracci per parte: corta · lunga · controllo (= la corta RIPETUTA: dice quanto rumore ha lo strumento da solo).
   Uso:  node misura-920.mjs scene <corta|lunga|controllo>      (A: scene forzate del banco, una pagina per braccio)
         node misura-920.mjs partite <corta|lunga|controllo>    (B: partite vere, stesso nome = stessa partita, stesso numero di scene)
         node misura-920.mjs confronta                          (legge out/misura-920/*.json e stampa il verdetto)
   Variabili: CPM_LAPS_CORTA (3) · CPM_LAPS_LUNGA (24) · CPM_AZIONI (2) · CPM_SCENE_MAX (18) · CPM_PARTITE (Misura920,Misura920b) ·
              CPM_SCENE_PARTITA (6) · CPM_ATT_CORTA (0.4 s) · CPM_ATT_LUNGA (9 s)
   Misura la SCELTA in hl_choose (defDist fermo: il marcatore che si avvicina in hl_move e' la meccanica voluta del gioco, e qui si
   registra `dd` per provare che nei due bracci e' uguale). */
import { startServer, openMatch, sleep, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
const OUT = path.resolve('out', 'misura-920'); fs.mkdirSync(OUT, { recursive: true });
const modo = process.argv[2], arm = process.argv[3];
const E = (k, d) => +(process.env[k] || d);
const LAPS = { corta: E('CPM_LAPS_CORTA', 3), lunga: E('CPM_LAPS_LUNGA', 24), controllo: E('CPM_LAPS_CORTA', 3) };
const ATT = { corta: E('CPM_ATT_CORTA', 0.4), lunga: E('CPM_ATT_LUNGA', 9), controllo: E('CPM_ATT_CORTA', 0.4) };
const firma = o => o ? JSON.stringify([o.ok, o.outKey, o.outKind, o.woodwork, o.overlay, o.text, o.defTraj]) : null;
const LEGGI = () => { const o = window.__CPM_OUTCOME || null; return o ? { ok: o.ok, outKey: o.outKey, outKind: o.outKind, woodwork: o.woodwork, overlay: o.overlay, text: o.text, defTraj: o.defTraj, revealMs: o.revealMs, actionLabel: o.actionLabel } : null; };
const SNAP = () => { const mp = window.__CPM_MP ? window.__CPM_MP() : []; return { mp: mp.map(p => p ? [+(+p.x).toFixed(2), +(+p.y).toFixed(2)] : null), dd: window.__CPM_DEFDIST ? +window.__CPM_DEFDIST() : null, laps: Object.values(window.__CPM_PRESS959 || {}).reduce((a, x) => a + (x | 0), 0), ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null }; };

async function nuova(b, port, name) {
  const page = await (await b.newContext({ viewport: { width: 412, height: 915 } })).newPage(); await installCdnRoutes(page);
  await page.addInitScript(() => { window.__CPM_REC = 1; window.__CPM_GLB = false; });
  await openMatch(page, port, { name, skipLoadAll: modo === 'partite' });
  return page;
}

async function scene() {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const page = await nuova(b, port, 'Misura920');
  const elenco = await page.evaluate((max) => {
    const per = {}; SITUATIONS.forEach((s, i) => { (per[s.type] = per[s.type] || []).push(i); });
    const sc = []; for (const t of Object.keys(per)) { const a = per[t], n = t === 'def' ? 6 : 2; for (let j = 0; j < n && j < a.length; j++) sc.push(a[Math.floor(j * a.length / Math.min(n, a.length))]); }
    const extra = [86, 62]; for (const g of extra) if (!sc.includes(g)) sc.push(g);
    return sc.slice(0, max).map(g => ({ gi: g, type: SITUATIONS[g].type, n: (SITUATIONS[g].actions || []).length, t: SITUATIONS[g].t || SITUATIONS[g].text }));
  }, E('CPM_SCENE_MAX', 18));
  const righe = []; const AZ = E('CPM_AZIONI', 2);
  console.log(`braccio ${arm} · laps ${LAPS[arm]} · ${elenco.length} scene × fino a ${AZ} azioni`);
  for (const sc of elenco) for (let k = 0; k < Math.min(AZ, sc.n); k++) {
    await page.evaluate(g => { window.__CPM_PRESS959 = {}; window.__CPM_OUTCOME = null; window.__CPM_FORCE_SIT(+g, true); }, sc.gi);
    let s = null; const t0 = Date.now();
    while (Date.now() - t0 < 90000) { s = await page.evaluate(SNAP).catch(() => null); if (s && s.laps >= LAPS[arm] && s.ph === 'hl_choose') break; await sleep(50); }
    if (!s || s.laps < LAPS[arm]) { righe.push({ ...sc, k, nonGiudicata: 'giri non raggiunti' }); console.log(`  gi${sc.gi} k${k}: NON GIUDICATA`); continue; }
    s = await page.evaluate(SNAP);
    await page.evaluate(kk => window.__CPM_RESOLVE(kk), k);
    let o = null; const t1 = Date.now();
    while (Date.now() - t1 < 20000) { const ph = await page.evaluate(() => window.__CPM_PHASE()).catch(() => null); if (ph === 'hl_result') { await sleep(350); o = await page.evaluate(LEGGI); if (o) break; } await sleep(80); }
    righe.push({ ...sc, k, snap: s, esito: o, f: firma(o) });
    console.log(`  gi${sc.gi} ${sc.type} k${k}: laps ${s.laps} dd ${s.dd} → ${o ? `${o.ok ? 'OK ' : 'KO '}${o.outKey}/${o.outKind}` : 'NESSUN ESITO'}`);
  }
  fs.writeFileSync(path.join(OUT, `scene-${arm}.json`), JSON.stringify({ arm, laps: LAPS[arm], righe }, null, 1));
  await b.close(); srv.close();
}

async function partite() {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const tot = []; const NS = E('CPM_SCENE_PARTITA', 6);
  for (const name of (process.env.CPM_PARTITE || 'Misura920,Misura920b').split(',')) {
    const page = await nuova(b, port, name); const righe = []; const t0 = Date.now();
    await page.evaluate(() => { window.__CPM_PRESS959 = {}; });
    while (righe.length < NS && Date.now() - t0 < 420000) {
      const ph = await page.evaluate(() => window.__CPM_PHASE ? window.__CPM_PHASE() : null).catch(() => null);
      if (ph === 'ended') break;
      if (ph !== 'hl_choose') { await sleep(80); continue; }
      const sit = await page.evaluate(() => { const c = window.__CPM_CURSIT && window.__CPM_CURSIT(); return c ? { gi: c.gi, type: c.type, t: c.t } : null; });
      const tS = Date.now(); while (Date.now() - tS < ATT[arm] * 1000) await sleep(50);
      const s = await page.evaluate(SNAP); const sc = await page.evaluate(() => window.__CPM_SCORE ? window.__CPM_SCORE() : null).catch(() => null);
      await page.evaluate(() => { window.__CPM_OUTCOME = null; window.__CPM_RESOLVE(0); });
      let o = null; const t1 = Date.now();
      while (Date.now() - t1 < 20000) { const p2 = await page.evaluate(() => window.__CPM_PHASE()).catch(() => null); if (p2 === 'hl_result') { await sleep(350); o = await page.evaluate(LEGGI); if (o) break; } await sleep(80); }
      righe.push({ ...sit, sc, snap: s, esito: o, f: firma(o) });
      console.log(`  ${name} scena ${righe.length} gi${sit && sit.gi} ${sit && sit.type}: laps ${s.laps} dd ${s.dd} → ${o ? `${o.ok ? 'OK ' : 'KO '}${o.outKey}/${o.outKind}` : 'NESSUN ESITO'}`);
      for (let i = 0; i < 250; i++) { const p3 = await page.evaluate(() => window.__CPM_PHASE()).catch(() => null); if (p3 !== 'hl_result' && p3 !== 'hl_intro' || p3 === 'playing') break; await sleep(100); }
    }
    tot.push({ name, righe }); await page.context().close();
  }
  fs.writeFileSync(path.join(OUT, `partite-${arm}.json`), JSON.stringify({ arm, att: ATT[arm], tot }, null, 1));
  await b.close(); srv.close();
}

/* ISOLA: ogni coppia (scena, azione) su una pagina NUOVA per ogni misura. Toglie dal confronto cio' che una pagina condivisa si porta dietro
   fra una scena e l'altra (il flusso di dadi del motore, il punteggio, il minuto): se un esito diverso sulla pagina condivisa torna uguale
   qui, la differenza non veniva dal tempo di lettura della scena ma dalla storia della pagina. Coppie: quelle diverse nel confronto
   delle scene + due uguali di riferimento. */
async function isola() {
  const C = rd('scene-corta.json'), L = rd('scene-lunga.json'); const coppie = [];
  C.righe.forEach((r, i) => { const l = L.righe[i]; if (l && r.f !== l.f) coppie.push([r.gi, r.k]); });
  for (const r of C.righe) { if (coppie.length >= 10) break; if (!coppie.some(c => c[0] === r.gi && c[1] === r.k) && C.righe.indexOf(r) < 4) coppie.push([r.gi, r.k]); }
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const righe = [];
  console.log(`isola · braccio ${arm} · laps ${LAPS[arm]} · coppie ${coppie.map(c => 'gi' + c[0] + 'k' + c[1]).join(' ')}`);
  for (const [gi, k] of coppie) {
    const page = await nuova(b, port, 'Misura920');
    await page.evaluate(g => { window.__CPM_PRESS959 = {}; window.__CPM_OUTCOME = null; window.__CPM_FORCE_SIT(+g, true); }, gi);
    let s = null; const t0 = Date.now();
    while (Date.now() - t0 < 90000) { s = await page.evaluate(SNAP).catch(() => null); if (s && s.laps >= LAPS[arm] && s.ph === 'hl_choose') break; await sleep(50); }
    s = await page.evaluate(SNAP); await page.evaluate(kk => window.__CPM_RESOLVE(kk), k);
    let o = null; const t1 = Date.now();
    while (Date.now() - t1 < 20000) { const ph = await page.evaluate(() => window.__CPM_PHASE()).catch(() => null); if (ph === 'hl_result') { await sleep(350); o = await page.evaluate(LEGGI); if (o) break; } await sleep(80); }
    righe.push({ gi, k, snap: s, esito: o, f: firma(o) });
    console.log(`  gi${gi} k${k}: laps ${s && s.laps} → ${o ? `${o.ok ? 'OK ' : 'KO '}${o.outKey}/${o.outKind}` : 'NESSUN ESITO'}`);
    await page.context().close();
  }
  fs.writeFileSync(path.join(OUT, `isola-${arm}.json`), JSON.stringify({ arm, righe }, null, 1));
  await b.close(); srv.close();
}

function rd(f) { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch { return null; } }
const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
function spost(a, b) { if (!a || !b) return null; const d = []; a.mp.forEach((p, i) => { if (i === 0 || i === 10 || !p || !b.mp[i]) return; d.push(Math.hypot(p[0] - b.mp[i][0], p[1] - b.mp[i][1])); }); return d.length ? { max: Math.max(...d), med: med(d) } : null; }
function confronta() {
  let rosso = false;
  for (const parte of ['scene', 'partite']) {
    const C = rd(`${parte}-corta.json`), L = rd(`${parte}-lunga.json`), K = rd(`${parte}-controllo.json`);
    if (!C || !L || !K) { console.log(`${parte}: mancano bracci (${[C, L, K].map(x => x ? 'si' : 'NO').join('/')}) — NON GIUDICATA`); rosso = true; continue; }
    const seq = j => parte === 'scene' ? [j.righe] : j.tot.map(t => t.righe);
    const cs = seq(C), ls = seq(L), ks = seq(K);
    let n = 0, dLC = 0, dKC = 0, ng = 0, spLC = [], spKC = [], ddUg = 0, ddTot = 0, divLC = [], divKC = [];
    cs.forEach((rc, pi) => {
      const rl = ls[pi] || [], rk = ks[pi] || []; let stopLC = false, stopKC = false;
      rc.forEach((r, i) => {
        const l = rl[i], k = rk[i];
        if (r.nonGiudicata || !l || l.nonGiudicata || !k || k.nonGiudicata || !r.f || !l.f || !k.f) { ng++; return; }
        /* nelle partite dopo la prima divergenza la partita e' un'altra: non si conta oltre */
        if (parte === 'partite' && ((l.gi !== r.gi && !stopLC) || (k.gi !== r.gi && !stopKC))) { if (l.gi !== r.gi) stopLC = true; if (k.gi !== r.gi) stopKC = true; }
        if (!(parte === 'partite' && stopLC)) { n++; if (r.f !== l.f) { dLC++; divLC.push(`${parte === 'partite' ? 'p' + pi + ' ' : ''}gi${r.gi}${r.k != null ? ' k' + r.k : ''}`); if (parte === 'partite') stopLC = true; } const sp = spost(r.snap, l.snap); if (sp) spLC.push(sp.max); ddTot++; if (Math.abs((r.snap.dd ?? 0) - (l.snap.dd ?? 0)) > 0.01) ddUg++; }
        if (!(parte === 'partite' && stopKC)) { if (r.f !== k.f) { dKC++; divKC.push(`${parte === 'partite' ? 'p' + pi + ' ' : ''}gi${r.gi}${r.k != null ? ' k' + r.k : ''}`); if (parte === 'partite') stopKC = true; } const sp = spost(r.snap, k.snap); if (sp) spKC.push(sp.max); }
      });
    });
    console.log(`\n== ${parte.toUpperCase()} ==`);
    console.log(`confronti giudicati ${n} (non giudicati ${ng}) · lettura lunga vs corta: esiti DIVERSI ${dLC}${divLC.length ? ' [' + divLC.join(', ') + ']' : ''}`);
    console.log(`controllo (corta ripetuta vs corta): esiti DIVERSI ${dKC}${divKC.length ? ' [' + divKC.join(', ') + ']' : ''}  ← il rumore dello strumento`);
    console.log(`prova che il braccio muove i venti: spostamento massimo fra i 20 (u) lunga-vs-corta mediana ${med(spLC) && med(spLC).toFixed(2)} · max ${spLC.length ? Math.max(...spLC).toFixed(2) : '—'} | controllo mediana ${med(spKC) && med(spKC).toFixed(2)}`);
    console.log(`marcatore (defDist) diverso fra i bracci: ${ddUg} su ${ddTot}`);
    if (n === 0) rosso = true;
  }
  const IC = rd('isola-corta.json'), IL = rd('isola-lunga.json'), IK = rd('isola-controllo.json');
  if (IC && IL && IK) {
    let dl = 0, dk = 0; const el = [], ek = [];
    IC.righe.forEach((r, i) => { const l = IL.righe[i], k = IK.righe[i]; if (r.f !== l.f) { dl++; el.push(`gi${r.gi} k${r.k}`); } if (r.f !== k.f) { dk++; ek.push(`gi${r.gi} k${r.k}`); } });
    console.log(`\n== PAGINE NUOVE (una pagina per misura) ==\ncoppie ${IC.righe.length} · lunga vs corta DIVERSI ${dl}${el.length ? ' [' + el.join(', ') + ']' : ''} · controllo vs corta DIVERSI ${dk}${ek.length ? ' [' + ek.join(', ') + ']' : ''}`);
  } else console.log('\npagine nuove: bracci mancanti');
  process.exit(rosso ? 1 : 0);
}

if (modo === 'scene') await scene(); else if (modo === 'partite') await partite(); else if (modo === 'isola') await isola(); else if (modo === 'confronta') confronta(); else { console.log('uso: scene|partite <corta|lunga|controllo> · confronta'); process.exit(2); }
setTimeout(() => process.exit(0), 200);
