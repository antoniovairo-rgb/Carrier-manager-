#!/usr/bin/env node
/* [giro 491 · PO-713] SONDA: la testa in PARTITA VERA (ingresso in campo, corpi accesi, teste 470 accese) e' deformata dalla corporatura?
   Per ogni corpo con la testa 470 pronta misura, dai VERTICI RESI della maglia visibile (passati per le ossa come li passa la scheda),
   quanto la testa e' larga, alta e profonda rispetto alla testa di partenza: sx (orecchio-orecchio), sy (cima-mento), sz (naso-nuca).
   Deformazione = max(|sx/sy-1|, |sz/sy-1|).
   [giro 496] teste accese di default e cotte A FETTE: sul banco le 22 teste sono pronte solo ~85 s dopo l'ingresso, a corpi nascosti e in pose di
   gioco (misura non pulita: 21 corpi di livello 1, «deformazione» fino a 7-9 %). La geometria non dipende dalle fette (identita-496: trama e
   geometria identiche), quindi qui si misura con la cottura in un colpo solo (window.__CPM_X496='F', default; CPM_X496='' per le fette):
   le teste sono pronte all'ingresso come nel 491. Misurato il 30/11: con 'F' mediana 0,15 %, massima 0,41 %, 21 corpi. Uso: node misura-491-partita.mjs · CPM_NO491=1 (braccio rosso: window.__CPM_NO_G491) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const NO = process.env.CPM_NO491 === '1';
export async function misuraPartita(b, port, no491) {
  const ctx = await b.newContext({ viewport: { width: 800, height: 450 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  await p.addInitScript(([o, no, x496]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'day'; window.__CPM_TESTE470 = 1; if (no) window.__CPM_NO_G491 = 1; window.__CPM_X496 = x496; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, no491, process.env.CPM_X496 != null ? process.env.CPM_X496 : 'F']);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 180000 });
  await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 180000 }); await sleep(1200);
  try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 90000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await p.evaluate(() => window.__CPM_CAREER.playMatch());
  const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null), pronto = () => p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false);
  const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
  let ok = false; for (let k = 0; k < 400 && !ok; k++) { const f = await ph(); if (f === 'walkout' && await pronto()) { ok = true; break; } if (f === 'playing') break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua'); await sleep(700); }
  if (!ok) { await ctx.close(); return { errore: 'ingresso in campo mai raggiunto', err }; }
  await sleep(3000);
  await p.waitForFunction(() => { let n = 0, pr = 0; window.__CPM3D.scene.traverse(o => { const u = o.userData && o.userData.testa470; if (u) { n++; if (u.pronta && u.geo) pr++; } }); return n > 0 && pr === n; }, null, { timeout: 240000 }).catch(() => {});/* [giro 496] le teste arrivano una alla volta, cotte a fette (accese di default): sul banco col disegno software tutte e 66 in ~85 s */
  await sleep(1500);
  const R = await p.evaluate(() => { const T = THREE, D = window.__CPM3D, out = []; D.scene.updateMatrixWorld(true);
    D.scene.traverse(o => { const U = o.userData && o.userData.testa470; if (!U || !U.pronta) return;
      o.traverse(m => { if (!m.isSkinnedMesh || m.userData.chioma470 !== U.n) return; let vis = true; for (let x = m; x; x = x.parent) if (!x.visible) vis = false; if (!vis) return;
        const g0 = m.userData.geo0_470, PP = g0.attributes.position; /* punti di riferimento sulla testa di partenza: orecchi, naso, nuca, radice del naso (fra gli occhi: la cima e' spostata dai capelli), mento */
        let iF = -1, iB = -1, iR = -1, iL = -1, iT = -1, iC = -1, vF = -9, vB = 9, vR = -9, vL = 9, vT = -9, vC = 9;
        for (let k = 0; k < PP.count; k++) { const x = PP.getX(k), y = PP.getY(k), z = PP.getZ(k); if (y < 1.50) continue; if (Math.abs(x - 0.003) < 0.008 && y > 1.60 && y < 1.66 && z > vF) { vF = z; iF = k; } if (Math.abs(x - 0.003) < 0.01 && y > 1.62 && y < 1.70 && z < vB) { vB = z; iB = k; } if (y > 1.59 && y < 1.65 && x > vR) { vR = x; iR = k; } if (y > 1.59 && y < 1.65 && x < vL) { vL = x; iL = k; } if (Math.abs(x - 0.003) < 0.006 && y > 1.640 && y < 1.650 && z > vT) { vT = z; iT = k; } if (Math.abs(x - 0.003) < 0.006 && z > 0.05 && y > 1.50 && y < vC) { vC = y; iC = k; } }
        /* con la geometria della testa cambiata i vertici restano gli stessi (stesso ordine): si leggono sulla geometria resa */
        const mondo = k => m.boneTransform(k, new T.Vector3()).applyMatrix4(m.matrixWorld), G1 = m.geometry.attributes.position, kf = U.g491 || { kx: 1, kz: 1 }, lg = k => new T.Vector3(0.003 + (G1.getX(k) - 0.003) * kf.kx, G1.getY(k), -0.004 + (G1.getZ(k) + 0.004) * kf.kz); /* la testa VOLUTA (la geometria costruita, senza il fattore della corporatura): la resa la deve mostrare uguale, a scala uniforme */
        const sx = mondo(iR).distanceTo(mondo(iL)) / lg(iR).distanceTo(lg(iL)), sy = mondo(iT).distanceTo(mondo(iC)) / lg(iT).distanceTo(lg(iC)), sz = mondo(iF).distanceTo(mondo(iB)) / lg(iF).distanceTo(lg(iB));
        let av = o; out.push({ n: U.n, lod: m.geometry.attributes.position.count, sc: [+av.scale.x.toFixed(3), +av.scale.y.toFixed(3), +av.scale.z.toFixed(3)], sx: +sx.toFixed(4), sy: +sy.toFixed(4), sz: +sz.toFixed(4), def: +Math.max(Math.abs(sx / sy - 1), Math.abs(sz / sy - 1)).toFixed(4), g491: U.g491 || null }); }); });
    return out; });
  await ctx.close(); return { corpi: R, err };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const r = await misuraPartita(b, port, NO); await b.close(); srv.close();
  if (r.errore) { console.log('NON GIUDICATO', r.errore); process.exit(1); }
  const d = r.corpi.map(c => c.def).sort((a, c) => a - c); console.log(r.corpi.map(c => JSON.stringify(c)).join('\n'));
  console.log(`${NO ? 'ROSSO' : 'VERDE'} · corpi ${d.length} · deformazione mediana ${(d[d.length >> 1] * 100).toFixed(2)}% · massima ${(d[d.length - 1] * 100).toFixed(2)}%`, r.err.length ? r.err : '');
}
