/* [giro 551 PO-746] LA HEAT MAP DEL CAMPO 2D NON SFOCA OGNI CELLA A OGNI FOTOGRAMMA — guardiano.
   Causa misurata (rapporto docs/sviluppo/RAPPORTO-giro551.md): il velo caldo della heat map (23/09) accendeva il filtro blur sul
   campo e disegnava TUTTE le celle sotto il filtro, a ogni fotogramma: una sfocatura per cella, e le celle crescono col minuto
   (13 al 12', 53 al 35'). Sul banco i fotogrammi crollavano da 34 a 2,4 al secondo e la partita del provino non arrivava al fischio
   nei 7 minuti di festa-3d (PO-746: «resta in playing col 3-0»).
   Misura: si gioca il provino «Festa3» (pilota automatico seedato) fino al MINUTO 30 in gioco fluido, poi per 4 s si contano le
   operazioni di disegno 2D (fillRect/drawImage) eseguite con un filtro blur acceso, su qualunque tela, diviso i fotogrammi.
   VERDE: al massimo 1 sfocatura per fotogramma, heat map viva (__CPM_HEAT23.celle >= 8, altrimenti non giudicato) e velo rifatto
   (__CPM_HEAT551.rifatti >= 2).  ROSSO (CPM_ROSSO=1 → __CPM_NO_G551, il disegno di prima): almeno 5 sfocature per fotogramma.
   Uso: node heat-551.mjs (verde poi rosso) · CPM_SOLO=verde|rosso. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const MIN = +(process.env.CPM_MIN || 30);
async function braccio(rosso) {
  const server = await startServer(); const port = server.address().port; const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  let errori = 0; page.on('pageerror', () => { errori++; });
  await page.addInitScript((r) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G551 = 1; try { localStorage.setItem('cpm-match-speed', '2'); } catch (e) {}
    window.__raf551 = 0; const f = () => { window.__raf551++; requestAnimationFrame(f); }; requestAnimationFrame(f); }, rosso);
  const rec = { rosso };
  try {
    await openMatch(page, port, { skipLoadAll: true, name: 'Festa3' });
    await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 4545, policy: 'seeded', tickMs: 300 }));
    const t0 = Date.now(); let s = null;
    while (Date.now() - t0 < 360000) { s = await page.evaluate(() => ({ f: window.__CPM_PHASE(), m: window.__CPM_CLOCK() })).catch(() => null);
      if (s && s.f === 'playing' && s.m >= MIN) break; if (s && (s.f === 'ended' || s.f === 'ceremony')) break; await sleep(400); }
    rec.minuto = s && s.m; rec.fase = s && s.f; rec.sec = Math.round((Date.now() - t0) / 1000);
    Object.assign(rec, await page.evaluate(async () => {
      const P = CanvasRenderingContext2D.prototype; const orig = {}; let n = 0;
      for (const k of ['fillRect', 'drawImage']) { orig[k] = P[k]; P[k] = function (...a) { try { const fl = this.filter; if (fl && fl !== 'none' && /blur/.test(fl)) n++; } catch (e) {} return orig[k].apply(this, a); }; }
      const r0 = window.__raf551; await new Promise(r => setTimeout(r, 4000)); const fr = window.__raf551 - r0;
      for (const k in orig) P[k] = orig[k];
      return { fotogrammi: fr, sfocature: n, perFot: +(n / Math.max(1, fr)).toFixed(2), fps: +(fr / 4).toFixed(1),
        celle: window.__CPM_HEAT23 ? window.__CPM_HEAT23.celle : null, rifatti: window.__CPM_HEAT551 ? window.__CPM_HEAT551.rifatti : null };
    }));
  } catch (e) { rec.err = String(e.message).slice(0, 160); }
  rec.errori = errori;
  await browser.close(); server.close();
  return rec;
}
const solo = process.env.CPM_SOLO || ''; let ok = true;
const riga = (r) => `minuto ${r.minuto} (${r.fase}, ${r.sec} s) · sfocature/fotogramma ${r.perFot} (${r.sfocature} su ${r.fotogrammi}) · ${r.fps} fps · celle ${r.celle} · velo rifatto ${r.rifatti} · errori ${r.errori}${r.err ? ' · ' + r.err : ''}`;
if (solo !== 'rosso') {
  const r = await braccio(false); console.log('VERDE  ' + riga(r));
  const giud = !r.err && r.fase === 'playing' && r.minuto >= MIN && r.celle >= 8;
  if (!giud) { ok = false; console.log('  ❌ non giudicato (partita non arrivata al minuto, o heat map spenta) = rosso'); }
  else if (!(r.perFot <= 1 && r.rifatti >= 2 && r.errori === 0)) { ok = false; console.log('  ❌ la heat map sfoca ancora a ogni fotogramma (o il velo non si rifa\')'); }
  else console.log('  ✅ una sfocatura ogni mezzo secondo, non una per cella a ogni fotogramma');
}
if (solo !== 'verde') {
  const r = await braccio(true); console.log('ROSSO  ' + riga(r) + '  [__CPM_NO_G551]');
  if (!(r.fase === 'playing' && r.minuto >= MIN && r.perFot >= 5)) { ok = false; console.log('  ❌ ROSSO NON VISTO: il guardiano e\' cieco al disegno di prima'); }
  else console.log('  ✅ difetto riprodotto — col disegno di prima ogni cella si sfoca a ogni fotogramma');
}
console.log(ok ? 'HEAT-551 VERDE' : 'HEAT-551 ROSSO');
process.exit(ok ? 0 : 1);
