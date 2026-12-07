#!/usr/bin/env node
/* [giro 701 · PO-905 «nelle scene del ritiro si vedono tifosi pupazzi. I giocatori e l'allenatore saltellano anche quando parlano» ·
   PO-910 «sembrano soldati» · PO-911 «si muovono inutilmente sul posto» · PO-912 «passeggiano senza senso ed i soliti tifosi disegnati male»]
   GUARDIANO ritiro-701 — `npm run ritiro-701`. Percorre il racconto del ritiro coi corpi accesi e le scene forzate arrivo · mister ·
   tifosi · riposo (__CPM_R518_FORZA, solo banco) e su ogni scena misura i corpi VERI per 90 fotogrammi (ossa foot_l/foot_r, radice):
     P  passi sul posto: chi sta fermo (radice < 0,05 u di strada) non muove i piedi in pianta oltre l'8% della statura (clip `idle`: 44%);
     W  avanti e indietro: chi cammina nelle scene tifosi e riposo non inverte la marcia (era la passeggiata senza meta);
     S  soldati: nell'arrivo i camminatori occupano una fascia larga almeno 0,6 u e le distanze fra loro variano (CV >= 0,35);
     T  tifosi: almeno 12 corpi veri (testimone __CPM_R518.g701), sagome spente, e nelle scene di festa clip da tifoso;
     E  zero errori di pagina.
   ROSSO (__CPM_NO_G701 = giro 518): deve cadere su P, W, S e T. «Non giudicato» = rosso.
   Uso: node ritiro-701.mjs · CPM_SOLO=verde|rosso · CPM_FOTO=<prefisso> scrive /tmp/<prefisso>-<scena>.png (quadro + primo piano dei tifosi). */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { percorri } from './misura-518.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(',');
const FORZA = ['arrivo', 'mister', 'tifosi', 'riposo'];
const FOTO = process.env.CPM_FOTO || null;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();

const misura = (page) => page.evaluate(() => new Promise(res => {
  const D = window.__CPM_R481_DBG; if (!D) return res(null); const T = THREE; const N = 90; const tr = [];
  const vis = D.uomini.filter(u => u.av.visible);
  const ossa = vis.map(u => { const o = {}; u.av.traverse(b => { if (b.isBone && (b.name === 'foot_l' || b.name === 'foot_r')) o[b.name] = b; }); return o; });
  let n = 0; const v = new T.Vector3();
  const passo = () => { const f = vis.map((u, i) => { const L = ossa[i].foot_l, R = ossa[i].foot_r; const a = L ? L.getWorldPosition(v).clone() : null, c = R ? R.getWorldPosition(v).clone() : null;
      return { x: u.av.position.x, z: u.av.position.z, l: a && [a.x, a.z], r: c && [c.x, c.z] }; }); tr.push(f);
    if (++n < N) requestAnimationFrame(passo); else fine(); };
  const fine = () => {
    const corpi = vis.map((u, i) => { const p = tr.map(f => f[i]); let strada = 0; for (let k = 1; k < p.length; k++) strada += Math.hypot(p[k].x - p[k - 1].x, p[k].z - p[k - 1].z);
      const alt = u.av.userData.alt489 || (u.av.userData.alt431 && u.av.userData.alt431.h) || 1.8;
      const est = (q) => { const xs = q.filter(Boolean).map(a => a[0]), zs = q.filter(Boolean).map(a => a[1]); return xs.length ? Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) : 0; };
      const piedi = Math.max(est(p.map(a => a.l)), est(p.map(a => a.r))) / alt;
      let inv = 0, dprec = null; for (let k = 10; k < p.length; k += 10) { const dx = p[k].x - p[k - 10].x, dz = p[k].z - p[k - 10].z, d = Math.hypot(dx, dz); if (d < 0.05) continue; const q = [dx / d, dz / d]; if (dprec && q[0] * dprec[0] + q[1] * dprec[1] < -0.5) inv++; dprec = q; }
      const clip = u.cur && u.cur.getClip ? u.cur.getClip().name : '-';
      return { nome: (u.o && (u.o.nome || u.o.ruolo || ('n' + u.o.slot))) || '?', strada: +strada.toFixed(2), piedi: +(piedi * 100).toFixed(1), inv, clip, x: +p[p.length - 1].x.toFixed(2), z: +p[p.length - 1].z.toFixed(2) }; });
    res({ scena: D.S.sc && D.S.sc.id, corpi, r518: window.__CPM_R518 ? JSON.parse(JSON.stringify(window.__CPM_R518)) : null }); };
  requestAnimationFrame(passo); }));

async function braccio(nome, init) {
  const I = []; const add = m => I.push(m); const M = {};
  const R = await percorri(b, port, [412, 838], { ...init, __CPM_R518_FORZA: FORZA }, async (page, pg, k) => {
    const m = await misura(page); if (m && m.scena && !M[m.scena]) M[m.scena] = m;
    if (FOTO && m && m.scena && FORZA.includes(m.scena)) {
      await page.screenshot({ path: `/tmp/${FOTO}-${nome}-${m.scena}.png`, clip: { x: 0, y: 140, width: 412, height: 330 } }).catch(() => {});
      if (m.scena === 'tifosi' || m.scena === 'arrivo') { await page.evaluate(() => { const D = window.__CPM_R481_DBG; D.S.sc.cam = { pos: [-20.5, 1.7, 21.5], look: [-27.5, 1.0, 16.5] }; D.S.sc.snap = true; });
        await new Promise(r => setTimeout(r, 2500)); await page.screenshot({ path: `/tmp/${FOTO}-${nome}-${m.scena}-tifosi.png`, clip: { x: 0, y: 140, width: 412, height: 330 } }).catch(() => {}); }
    } }, 2600);
  for (const s of FORZA) if (!M[s]) add(`${s}: non giudicato — scena non misurata`);
  /* P: passi sul posto di chi sta fermo */
  for (const s of FORZA) { const m = M[s]; if (!m) continue; const fermi = m.corpi.filter(c => c.strada < 0.05);
    if (fermi.length < 2 && s !== 'arrivo') add(`${s}: non giudicato — solo ${fermi.length} corpi fermi`);
    fermi.filter(c => c.piedi > 8).forEach(c => add(`P ${s}: ${c.nome} fermo ma i piedi fanno ${c.piedi}% della statura (${c.clip})`)); }
  /* W: avanti e indietro */
  for (const s of ['tifosi', 'riposo']) { const m = M[s]; if (!m) continue; m.corpi.filter(c => c.strada >= 0.3 && c.inv > 0).forEach(c => add(`W ${s}: ${c.nome} va avanti e indietro (${c.inv} inversioni, ${c.strada} u)`)); }
  /* S: soldati nell'arrivo */
  { const m = M.arrivo; if (m) { const w = m.corpi.filter(c => c.clip === 'walk'); if (w.length < 6) add(`S arrivo: non giudicato — ${w.length} camminatori`);
      else { const xs = w.map(c => c.x), fascia = Math.max(...xs) - Math.min(...xs); const zs = w.map(c => c.z).sort((a, c) => a - c); let g = []; for (let k = 1; k < zs.length; k++) g.push(zs[k] - zs[k - 1]); g.sort((a, c) => a - c); g = g.slice(0, -1);
        const med = g.reduce((a, c) => a + c, 0) / g.length, cv = Math.sqrt(g.reduce((a, c) => a + (c - med) ** 2, 0) / g.length) / Math.max(1e-6, med);
        m.soldati = { fascia: +fascia.toFixed(2), cv: +cv.toFixed(2) };
        if (fascia < 0.6) add(`S arrivo: fila indiana, fascia larga ${fascia.toFixed(2)} u`); if (cv < 0.35) add(`S arrivo: distanze tutte uguali (CV ${cv.toFixed(2)})`); } } }
  /* T: tifosi veri */
  { const g = (M.tifosi && M.tifosi.r518 && M.tifosi.r518.g701) || null; if (!g) add('T: non giudicato — testimone g701 assente');
    else { if (!(g.tifosi >= 12)) add(`T: tifosi corpi veri ${g.tifosi}`); if (g.sagome) add('T: le sagome sono ancora accese');
      if (!g.clipTifosi.some(c => /clapping|cheering|hands-up|clap-twice/.test(c))) add(`T: nella scena dei tifosi nessuna clip da tifoso (${g.clipTifosi.join(',')})`); } }
  if (R.err && R.err.length) add(`E errori di pagina: ${R.err.slice(0, 3).join(' | ')}`);
  console.log(`\n== ${nome.toUpperCase()}`);
  for (const s of FORZA) { const m = M[s]; if (!m) { console.log(`  ${s}: -`); continue; } const fermi = m.corpi.filter(c => c.strada < 0.05), mob = m.corpi.filter(c => c.strada >= 0.05);
    console.log(`  ${s.padEnd(7)} fermi ${fermi.length} (piedi max ${fermi.length ? Math.max(...fermi.map(c => c.piedi)) : '-'}%) · in moto ${mob.length} (inversioni ${mob.reduce((a, c) => a + c.inv, 0)})${m.soldati ? ' · fascia ' + m.soldati.fascia + ' u · CV distanze ' + m.soldati.cv : ''}${m.r518 && m.r518.g701 ? ' · tifosi ' + m.r518.g701.tifosi + ' ' + m.r518.g701.clipTifosi.join(',') : ''}`);
    console.log(`          clip: ${[...new Set(m.corpi.map(c => c.clip))].join(',')}`); }
  console.log(`  difetti (${I.length}):`); I.forEach(x => console.log('   - ' + x));
  return I;
}
let ok = true;
if (SOLO.includes('verde')) { const I = await braccio('verde', {}); if (I.length) ok = false; }
if (SOLO.includes('rosso')) { const I = await braccio('rosso', { __CPM_NO_G701: true });
  const cade = { P: I.some(m => /^P /.test(m)), W: I.some(m => /^W /.test(m)), S: I.some(m => /^S arrivo: (fila|distanze)/.test(m)), T: I.some(m => /^T: tifosi/.test(m)) };
  console.log(`\nROSSO: cade su ${JSON.stringify(cade)}`); if (!(cade.P && cade.W && cade.S && cade.T)) { ok = false; console.log('  il guardiano NON vede il difetto del giro 518'); } }
await b.close(); srv.close();
console.log(ok ? '\n✅ ritiro-701 VERDE' : '\n❌ ritiro-701 ROSSO'); process.exit(ok ? 0 : 1);
