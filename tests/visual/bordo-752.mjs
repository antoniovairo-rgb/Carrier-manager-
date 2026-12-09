/* [giro 752 PO-923 + PO-926] GUARDIANO «il bordo di pressione non rallenta il campo dall'alto».
   Causa misurata (misura-752.mjs, RAPPORTO-giro752): sul runner di GitHub il braccio PC di lentezza-540 passava da 64 a 169 ms a
   fotogramma (x2,64) perche' i suoi «ultimi 8 minuti» cadevano tutti col momentum >= 88, quando sopra il campo 2D si accendeva un velo
   DOM con un box-shadow inset animato all'infinito (pressureBorderHome/Red). Sul banco non si vedeva: il fotogramma restava sotto i
   16,7 ms e requestAnimationFrame lo inchiodava a 17. Il banco a 1 CPU (taskset) lo riproduce: x1,52 col velo, x1,14 senza.
   Correzione: sul campo dall'alto il bordo lo disegna la tela di Campo2D (che si ridisegna comunque); nelle scene 3D resta il velo.
   Rosso __CPM_NO_G752 = il velo DOM anche sul campo dall'alto.
   Bracci in fila, il browser legato a UNA CPU (taskset -c 0) per portare il fotogramma sopra i 16,7 ms come sul runner:
     ogni braccio gioca la partita del salvataggio save-194 fino al gioco fluido, poi alterna 5 volte 10 s col momentum imposto a 50
     (nessun bordo) e 10 s a 95 (bordo della casa), con __CPM_SET_MOM752 (solo collaudo). Si misura il fotogramma mediano di ogni tratto.
   SOGLIE SCRITTE PRIMA DELLA MISURA (non si abbassano):
     V1 verde: rapporto col bordo / senza (mediana dei rapporti fra tratti consecutivi) <= 1,15
     V2 verde: bordo disegnato nella tela (testimone __CPM_B752 che cresce, tinta con alfa 0,16) e nessun velo animato sopra il campo
     V3 verde: momentum 5 -> tinta rossa rgba(239,68,68,0.16) nella tela
     R  rosso: il velo DOM c'e' e il rapporto supera 1,3 (deve cadere), altrimenti «non giudicato» = rosso del guardiano
   Copertura: almeno 3 tratti per lato con >= 20 fotogrammi del gioco fluido (si scartano i fotogrammi degli highlight e i 1,5 s dopo); altrimenti NON GIUDICATO = rosso.
   Uso: npm run bordo-752 */
import { spawnSync } from 'child_process'; import fs from 'fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };

if (!process.env.BORDO752_BRACCIO) {
  const righe = []; let ok = true;
  for (const rosso of [false, true]) {
    const out = `out/bordo-752-${rosso ? 'rosso' : 'verde'}.json`; try { fs.unlinkSync(out); } catch (e) {}
    const usaTs = spawnSync('taskset', ['-c', '0', 'true']).status === 0;
    const cmd = usaTs ? ['taskset', ['-c', '0', 'node', 'bordo-752.mjs']] : ['node', ['bordo-752.mjs']];
    const r = spawnSync(cmd[0], cmd[1], { env: { ...process.env, BORDO752_BRACCIO: rosso ? 'rosso' : 'verde', OUT: out }, encoding: 'utf8', timeout: 420000 });
    if (!fs.existsSync(out)) { ok = false; console.log(`✗ ${rosso ? 'rosso' : 'verde'}: NON GIUDICATO — nessuna misura (${String(r.stderr || r.error || '').slice(-300)})`); continue; }
    const d = JSON.parse(fs.readFileSync(out, 'utf8')); d.taskset = usaTs; righe.push(d);
    const senza = d.tratti.filter(t => t.mom === 50 && t.n >= 20 && t.ph === 'playing').map(t => t.fmed), con = d.tratti.filter(t => t.mom === 95 && t.n >= 20 && t.ph === 'playing').map(t => t.fmed);
    const ng = d.ng || (senza.length < 3 || con.length < 3 ? `tratti giudicabili ${senza.length}+${con.length} (servono 3+3)` : null);
    if (ng) { ok = false; console.log(`✗ ${rosso ? 'rosso' : 'verde'}: NON GIUDICATO — ${ng}`); continue; }
    /* rapporto A COPPIE: ogni tratto col bordo contro il tratto senza che lo precede (stessa fase della partita), poi la mediana dei
       rapporti. La partita rallenta un poco da sola col passare dei minuti (misurato: 20 -> 23-26 ms negli ultimi tratti, anche senza bordo):
       confrontare due mediane globali mescola quella deriva con l'effetto del bordo. */
    const T = d.tratti, cop = []; for (let i = 1; i < T.length; i++) { const a = T[i - 1], c = T[i]; if (a.mom === 50 && c.mom === 95 && a.n >= 20 && c.n >= 20) cop.push(c.fmed / a.fmed); }
    console.log(`  [${rosso ? 'rosso' : 'verde'}] strozza ${d.strozza || 1} · fotogramma per tratto (ms): ${d.tratti.map(t => (t.mom === 95 ? '▲' : '·') + t.fmed).join(' ')}`);
    /* [giro 847 PO-1080] COSA SI GIUDICA. Sul runner il fotogramma e' il tetto di rAF (16,7 ms) o il disegno software (110-390 ms senza l'opzione): il costo
       del velo sparisce o affoga, e il braccio rosso NON cadeva 3 volte su 8 col compositing spento (x1,15 · x1,29 · x1,21 contro la soglia 1,3). Si giudica quindi il COSTO PER FOTOGRAMMA: tempo di CPU di tutti i
       processi del browser / fotogrammi disegnati (nei soli pezzetti da 0,5 s del gioco fluido), rapporto a coppie come prima. Le SOGLIE sono quelle di prima
       (V1 <= 1,15, rosso > 1,3), non abbassate. Il rapporto sul fotogramma resta stampato, informativo. Il browser parte con --disable-gpu-compositing (come il giro 840:
       fotogramma stabile al tetto, niente falsi rossi da carico); BORDO752_VECCHIO=1 torna al browser e al rapporto di prima. */
    const cp = []; { const T0 = d.tratti; for (let i = 1; i < T0.length; i++) { const x = T0[i - 1], y = T0[i]; if (x.mom === 50 && y.mom === 95 && x.cpuFr && y.cpuFr) cp.push(y.cpuFr / x.cpuFr); }
      console.log(`  [${rosso ? 'rosso' : 'verde'}] costo per fotogramma (ms di CPU): ${T0.map(t => (t.mom === 95 ? '▲' : '·') + t.cpuFr).join(' ')} · rapporto a coppie ${cp.length ? med(cp).toFixed(2) : 'n.d.'} su ${cp.length} coppie`); }
    const f0 = med(senza), f1 = med(con), rapF = cop.length >= 3 ? +med(cop).toFixed(2) : null;
    const vecchio847 = !!process.env.BORDO752_VECCHIO, rap = vecchio847 ? rapF : (cp.length >= 3 ? +med(cp).toFixed(2) : null);
    if (rap == null) { ok = false; console.log(`✗ ${rosso ? 'rosso' : 'verde'}: NON GIUDICATO — coppie giudicabili ${vecchio847 ? cop.length : cp.length} (servono 3)`); continue; }
    if (!rosso) {
      const v1 = rap <= 1.15, v2 = d.tela.cresce && /0\.16\)$/.test(d.tela.col || '') && d.veloSopra === 0, v3 = d.rossa === 'rgba(239,68,68,0.16)';
      if (!(v1 && v2 && v3)) ok = false;
      console.log(`${v1 ? '✓' : '✗'} V1 verde: ${vecchio847 ? 'fotogramma' : 'costo per fotogramma'} (fotogramma senza bordo ${f0} ms · col bordo ${f1} ms) ×${rap} mediana delle ${vecchio847 ? cop.length : cp.length} coppie, soglia 1,15 · 1 CPU ${usaTs ? 'sì' : 'NO (taskset assente)'}`);
      console.log(`${v2 ? '✓' : '✗'} V2 verde: bordo nella tela ${d.tela.cresce ? 'sì' : 'no'} (${d.tela.n} disegni, tinta ${d.tela.col}) · veli animati sopra il campo ${d.veloSopra}`);
      console.log(`${v3 ? '✓' : '✗'} V3 verde: momentum 5 → tinta ${d.rossa}`);
    } else {
      const cade = d.veloSopra > 0 && rap > 1.3; if (!cade) ok = false;
      console.log(`${cade ? '✓' : '✗'} rosso (__CPM_NO_G752) ${cade ? 'cade come deve' : 'NON cade'}: ${vecchio847 ? 'fotogramma' : 'costo per fotogramma'} (fotogramma ${f0} → ${f1} ms) ×${rap} mediana delle ${vecchio847 ? cop.length : cp.length} coppie, deve superare 1,3 · veli animati sopra il campo ${d.veloSopra}`);
    }
  }
  fs.writeFileSync('out/bordo-752.json', JSON.stringify(righe, null, 1));
  console.log(ok ? '✅ bordo-752 VERDE' : '❌ bordo-752 ROSSO'); process.exit(ok ? 0 : 1);
}

/* ——— un braccio (processo figlio, legato a una CPU) ——— */
const rosso = process.env.BORDO752_BRACCIO === 'rosso';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-194-primavera-w38.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser({ args: process.env.BORDO752_VECCHIO ? [] : ['--disable-gpu-compositing'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
/* [giro 847] PRESA DI FIATO PER IL COMPOSITING SPENTO: con --disable-gpu-compositing il fotogramma sul runner sta al tetto di rAF (17 ms) e il costo del velo
   sparisce (giro 840: x0,98 / x1 col velo, braccio rosso x1,37 e x1,15 contro la soglia 1,3). BORDO752_STROZZA=<n> rallenta il processo principale
   n volte (CDP Emulation.setCPUThrottlingRate) cosi' il fotogramma torna sopra i 16,7 ms in entrambi i modi. Senza la variabile il guardiano e' quello di prima. */
const strozza847 = Math.max(1, Number(process.env.BORDO752_STROZZA) || 1);
if (strozza847 > 1) { const cdp847 = await ctx.newCDPSession(page); await cdp847.send('Emulation.setCPUThrottlingRate', { rate: strozza847 }); }
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.addInitScript(([s, rosso]) => { window.__CPM_GLB = false; localStorage.setItem('cpm-match-speed', '1'); localStorage.setItem('cpm-v3', JSON.stringify(s)); if (rosso) window.__CPM_NO_G752 = true; window.__CPM_B752 = true; }, [save, rosso]);
const fine = (o) => { fs.writeFileSync(process.env.OUT, JSON.stringify({ rosso, errs, ...o })); };
try {
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }).catch(() => {}); await sleep(2500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => { try { return window.__CPM_CAREER.playMatch(true); } catch (e) { return 'err ' + e.message; } }); await sleep(1500);
  for (let k = 0; k < 14; k++) { const ph0 = await page.evaluate(() => window.__CPM_PHASE ? window.__CPM_PHASE() : null); if (ph0 === 'playing') break;
    await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null);
      const x = bs.find(b => /Diplomatico|Siamo pronti|Continua|Chiudi|Prosegui|Avanti/i.test(b.textContent || '') && !/Chiudi la stagione|Vivi la Settimana/i.test(b.textContent || '')); if (x) x.click(); }); await sleep(900); }
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 1941, policy: 'seeded', tickMs: 150 }));/* come misura-540: il pilota porta oltre il pre-partita e risolve gli highlight */
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing' && window.__CPM_SET_MOM752, null, { timeout: 60000 }).catch(async e => { throw new Error('fase ' + await page.evaluate(() => [window.__CPM_PHASE && window.__CPM_PHASE(), typeof window.__CPM_SET_MOM752, typeof window.__CPM_SET_NUMHL].join('/'))); });
  /* gli highlight capitano: un tratto che esce da «playing» non si giudica (ph) */
  await page.evaluate(() => { const R = window.__R752 = { f: [], ok: [], ultimoHL: -1e9 }; R.cnt = 0; R.nok = 0; const fr = () => { const t = performance.now(); if (window.__CPM_PHASE() !== 'playing') R.ultimoHL = t; R.f.push(t); R.ok.push(t - R.ultimoHL > 1500); R.cnt++; if (!(t - R.ultimoHL > 1500)) R.nok++; if (R.f.length > 6000) { R.f.splice(0, 3000); R.ok.splice(0, 3000); } requestAnimationFrame(fr); };/* solo i fotogrammi del gioco fluido, 1,5 s dopo l'ultimo highlight */ requestAnimationFrame(fr); });
  const velo = () => page.evaluate(() => { const box = document.querySelector('[data-cpm="vista3d-box"]'); if (!box) return -1; const v2d = !!box.querySelector('[data-cpm="vista2d"]');
    return v2d ? [...box.children].filter(el => /pressureBorder/.test(el.style && el.style.animation || '')).length : -2; });
  await page.evaluate(() => { window.__CPM_B752 = true; });
  const bs847 = await b.newBrowserCDPSession();
  const leggi847 = async () => { let cpu = null; try { const r = await bs847.send('SystemInfo.getProcessInfo'); cpu = r.processInfo.reduce((x, p) => x + p.cpuTime, 0); } catch (e) {}
    const q = await page.evaluate(() => ({ cnt: window.__R752.cnt, nok: window.__R752.nok })); return { cpu, ...q }; };
  const tratti = []; let veloSopra = 0, tela0 = null, tela1 = null, col = null;
  for (let i = 0; i < 10; i++) {
    const mom = i % 2 ? 95 : 50; const t0 = await page.evaluate(m => { window.__CPM_SET_MOM752(m); return performance.now(); }, mom);
    let ph = 'playing';
    let lp = null, dC = 0, dN = 0;
    for (let k = 0; k < 20; k++) { await sleep(500); await page.evaluate(m => { window.__CPM_SET_MOM752(m); }, mom); const lc = await leggi847();
      /* [giro 847] COSTO PER FOTOGRAMMA SENZA IL TETTO DI rAF: tempo di CPU di TUTTI i processi del browser diviso per i fotogrammi disegnati, sommati sui
         pezzetti da mezzo secondo (dal 4o in poi) in cui non c'e' stato nessun highlight ne' un suo strascico (nok invariato). */
      if (k >= 3 && lp && lc.cpu != null && lp.cpu != null && lc.nok === lp.nok && lc.cnt > lp.cnt) { dC += lc.cpu - lp.cpu; dN += lc.cnt - lp.cnt; } lp = lc; }
    const cpuFr = dN >= 40 ? Math.round(dC * 1000 / dN * 100) / 100 : null;
    const s = await page.evaluate(t0 => { const f = window.__R752.f, ok = window.__R752.ok, d = []; for (let i = 1; i < f.length; i++) if (f[i - 1] > t0 + 1500 && ok[i - 1] && ok[i]) d.push(f[i] - f[i - 1]); d.sort((a, b) => a - b); return { n: d.length, fmed: d.length ? Math.round(d[Math.floor(d.length / 2)] * 10) / 10 : null, b: window.__CPM_B752 }; }, t0);
    if (mom === 95) { const v = await velo(); if (v > 0) veloSopra += v; if (s.b && s.b.tela) { if (tela0 == null) tela0 = s.b.tela; tela1 = s.b.tela; col = s.b.col; } }
    tratti.push({ mom, ph, n: s.n, fmed: s.fmed, cpuFr }); console.log(`${rosso ? 'rosso' : 'verde'} tratto ${i} momentum ${mom}: ${s.fmed} ms su ${s.n} fotogrammi (${ph})`);
  }
  let rossa = null; for (let k = 0; k < 40 && rossa !== 'rgba(239,68,68,0.16)'; k++) { await sleep(500); rossa = await page.evaluate(() => { window.__CPM_SET_MOM752(5); return window.__CPM_B752 && window.__CPM_B752.col || null; }); }/* fino a 20 s: durante un highlight la tela non disegna */
  fine({ strozza: strozza847, tratti, veloSopra, tela: { cresce: tela1 != null && tela1 > (tela0 || 0), n: tela1, col }, rossa });
} catch (e) { fine({ ng: 'errore: ' + String(e.message).slice(0, 200), tratti: [] }); }
await b.close(); srv.close(); process.exit(0);
