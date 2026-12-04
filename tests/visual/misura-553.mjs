#!/usr/bin/env node
/* [giro 553 · PO-699 «anche il mister ha la sua figurina!» · PO-648] SONDA DI MISURA E GUARDIANO DELLO STAFF IN 3D.
   Corpi accesi (GLB), ora congelata (__CPM_TOD), partita vera dal salvataggio save-190 (il mister di casa e' quello della carriera).
   Per ogni pagina: i QUATTRO dello staff in panchina (mister e vice di casa e ospiti) e il mister della premiazione (league), dal
   testimone __CPM_MISTER553: figurina portata (numero del volto), testa cotta indossata, statura misurata sulle ossa; primo piano
   frontale di ognuno (foto in out/misura-553/).
   Giudizio (CPM_GIUDICA=1, uscita 1 se rosso):
     A  tutti e cinque portano una figurina «mister» (m553.n) e la testa cotta di QUELLA figurina e' indossata (testa.n = m553.n, pronta);
     B  il mister di casa ha la figurina del nome del mister (= voltoId23('mister', nome, 0), la figurina che il giocatore vede);
     C  quattro volti diversi in panchina; in premiazione lo stesso volto del mister di casa;
     D  statura: alto misurato / statura dichiarata fra i cinque, max/min <= 1,03 (non tutti uguali: le stature dichiarate differiscono).
   Braccio rosso: CPM_ROSSO=1 arma __CPM_NO_G553 (il comportamento di main prima del giro): A deve fallire.
   Uso: CPM_TAG=dopo node misura-553.mjs   (CPM_ORE=night,day · CPM_FOTO=0 niente primi piani). Partita vera dal salvataggio save-190 (prepartita come misura-526): il mister di casa e' quello della carriera */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriIngresso526 } from './misura-526.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROSSO = !!process.env.CPM_ROSSO;
const TAG = process.env.CPM_TAG || (ROSSO ? 'rosso' : 'verde');
const ORE = (process.env.CPM_ORE || 'night').split(',');
const FOTO = process.env.CPM_FOTO !== '0';
const GIUDICA = !!process.env.CPM_GIUDICA;
const MISTER = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url))).player.coach.name;
const OUT = path.join(__dirname, 'out', 'misura-553'); fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const tutto = []; const rossi = [];
const testim = p => p.evaluate(() => window.__CPM_MISTER553 ? window.__CPM_MISTER553() : null).catch(() => null);
const fileDi = (p, n) => p.evaluate(n => { try { const I = VOLTI23.idx; const r = I.s.find(x => x.n === n); return r ? I.base + r.f : null; } catch (e) { return null; } }, n).catch(() => null);
const primoPiano = async (p, t, dz, nome) => { await p.evaluate(c => { window.__CPM_CAM904 = c; }, { x: t[0], y: t[1] - 0.12, z: t[2] + dz, lx: t[0], ly: t[1] - 0.02, lz: t[2] }); await sleep(2600); fs.writeFileSync(path.join(OUT, nome), await p.screenshot()); return nome; };
for (const ora of ORE) {
  const casa = MISTER;
  const { ctx, p, err: errs, ok, cotte, sPre } = await apriIngresso526(b, port, ROSSO ? ['__CPM_NO_G553'] : [], ora);
  const rec = { ora, casa, braccio: ROSSO ? 'rosso' : 'verde', ingresso: ok, cottePrepartita: cotte, sPrepartita: sPre, panchina: [], premiazione: null, errori: errs };
  try {
    await p.waitForFunction(() => window.__CPM_BENCH293 && typeof window.__CPM_MISTER553 === 'function', null, { timeout: 120000 }).catch(() => {});
    /* evento: le teste dello staff indossate (tetto 240 s; nel rosso non ce ne sono) */
    const t0 = Date.now(); let m = null;
    while (Date.now() - t0 < 240000) { m = await testim(p); const pb = Array.isArray(m) ? m.filter(x => x.tipo === 'panchina') : [];
      if (pb.length >= 4 && (ROSSO || pb.every(x => x.testa && x.testa.pronta))) break; await sleep(3000); }
    rec.attesaTesteS = Math.round((Date.now() - t0) / 1000);
    await p.addStyleTag({ content: '[data-cpm="voci"],button{visibility:hidden!important}' }).catch(() => {});
    await p.evaluate(() => { window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false); window.__CPM_FORCE_SIT && window.__CPM_FORCE_SIT(0, true); }).catch(() => {});
    await sleep(2500); m = await testim(p);
    const pb = (Array.isArray(m) ? m : []).filter(x => x.tipo === 'panchina');
    rec.nCasa0 = await p.evaluate(c => { try { return voltoId23('mister', c, 0); } catch (e) { return null; } }, casa).catch(() => null);
    for (const s of pb) {
      const q = { ...s };
      if (FOTO && s.pos) q.foto = await primoPiano(p, s.pos, 1.0, `${TAG}-${ora}-${s.chi.replace(/\W+/g, '_')}.png`);
      q.file = s.m553 ? await fileDi(p, s.m553.n) : null;
      rec.panchina.push(q);
      console.log(JSON.stringify({ ora, chi: q.chi, chiave: q.m553 && q.m553.chiave, fig: q.m553 && q.m553.n, testa: q.testa, alto: q.alto, h: q.m553 && q.m553.h, hair: q.hair }));
    }
    await p.evaluate(() => { try { delete window.__CPM_CAM904; } catch (e) { window.__CPM_CAM904 = null; } window.__CPM_CER_HOLD = 1; window.__CPM_CERCAM192 = 'mister'; window.__CPM_FORCE_CEREMONY && window.__CPM_FORCE_CEREMONY({ kind: 'league' }); }).catch(() => {});
    const t1 = Date.now(); let pr = null;
    while (Date.now() - t1 < 90000) { const mm = await testim(p); pr = (Array.isArray(mm) ? mm : []).find(x => x.chi === 'premiazione') || null; if (pr && (ROSSO || pr.tipo === 'attore' || (pr.testa && pr.testa.pronta))) break; await sleep(2000); }
    rec.premiazione = pr;
    if (pr && pr.pos) { await sleep(3000); fs.writeFileSync(path.join(OUT, `${TAG}-${ora}-premiazione.png`), await p.screenshot());
      const mm = await testim(p); const q = (Array.isArray(mm) ? mm : []).find(x => x.chi === 'premiazione') || pr;
      /* il mister cammina: la camera lo insegue per 2,4 s prima dello scatto (come mister-77) */
      const insegui = async (fx, fz, fy, nome) => { for (let k = 0; k < 12; k++) { await p.evaluate(([fx, fz, fy]) => { const m = window.__CPM_MISTER553 && window.__CPM_MISTER553(); const q = Array.isArray(m) && m.find(x => x.chi === 'premiazione'); if (!q || !q.pos) return; const t = q.pos;
          window.__CPM_CAM904 = { x: t[0] + fx, y: t[1] + fy, z: t[2] + fz, lx: t[0], ly: t[1] - (fy > 0.3 ? 0.7 : 0.03), lz: t[2] }; }, [fx, fz, fy]); await sleep(200); }
        fs.writeFileSync(path.join(OUT, nome), await p.screenshot()); return nome; };
      if (FOTO && q.pos) { await insegui(2.2, 2.2, 0.0, `${TAG}-${ora}-premiazione-intero.png`); await insegui(0.75, 0.75, 0.02, `${TAG}-${ora}-premiazione-viso.png`); await insegui(-0.75, -0.75, 0.02, `${TAG}-${ora}-premiazione-viso2.png`); }
      rec.premiazione = { ...q, file: q.m553 ? await fileDi(p, q.m553.n) : null };
      console.log(JSON.stringify({ ora, chi: 'premiazione', tipo: rec.premiazione.tipo, fig: rec.premiazione.m553 && rec.premiazione.m553.n, testa: rec.premiazione.testa, alto: rec.premiazione.alto }));
    }
  } catch (e) { rec.err = String(e && e.message || e); console.log('ERRORE', rec.err); }
  /* giudizio */
  const r = [], P = rec.panchina, M = rec.premiazione, tutti = P.concat(M ? [M] : []);
  if (P.length < 4) r.push(`panchina: ${P.length} staff su 4 (non giudicato = rosso)`);
  if (!M) r.push('premiazione: mister non trovato (non giudicato = rosso)');
  tutti.forEach(x => { if (!x.m553) r.push(`A ${x.chi}: nessuna figurina (${x.tipo})`); else if (!x.testa || x.testa.n !== x.m553.n || !x.testa.pronta) r.push(`A ${x.chi}: testa della figurina ${x.m553.n} non indossata (${JSON.stringify(x.testa)})`); });
  const mc = P.find(x => /casa-mister/.test(x.chi));
  if (mc && mc.m553 && (mc.m553.chiave !== casa || mc.m553.n !== rec.nCasa0)) r.push(`B mister di casa: ${mc.m553.chiave} volto ${mc.m553.n} ≠ figurina di «${casa}» ${rec.nCasa0}`);
  const ns = P.map(x => x.m553 && x.m553.n).filter(x => x != null); if (new Set(ns).size !== ns.length || ns.length < 4) r.push(`C volti in panchina non distinti: ${ns.join(',')}`);
  if (M && mc && M.m553 && mc.m553 && M.m553.n !== mc.m553.n) r.push(`C premiazione ${M.m553.n} ≠ mister di casa ${mc.m553.n}`);
  const rap = tutti.filter(x => x.m553 && x.alto).map(x => x.alto / x.m553.h); if (rap.length >= 2) { const k = Math.max(...rap) / Math.min(...rap); rec.statura = +k.toFixed(3); if (k > 1.03) r.push(`D statura: alto/dichiarata max/min ${k.toFixed(3)} > 1,03`); }
  if (errs.length) r.push(`errori di pagina: ${errs.slice(0, 2).join(' | ')}`);
  rec.rossi = r; rossi.push(...r.map(x => `${ora}: ${x}`));
  tutto.push(rec); await ctx.close();
}
fs.writeFileSync(path.join(OUT, `${TAG}.json`), JSON.stringify(tutto, null, 1));
await b.close(); srv.close();
console.log(`\nmisura-553 braccio ${ROSSO ? 'ROSSO' : 'VERDE'}: ${rossi.length ? rossi.length + ' rossi' : 'nessun rosso'}`); rossi.forEach(x => console.log('  ✗ ' + x));
if (GIUDICA) {
  if (!ROSSO && rossi.length) { console.log('ESITO: ROSSO (il verde deve passare)'); process.exit(1); }
  if (ROSSO && !rossi.some(x => x.includes(': A '))) { console.log('ESITO: ROSSO (il braccio rosso doveva fallire A: lo strumento non vede)'); process.exit(1); }
  console.log('ESITO: VERDE');
}
