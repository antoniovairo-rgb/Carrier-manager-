/* [giro 923 — PO-636] GUARDIANO avviso-923: «È disponibile la 7.999.xxx — Aggiorna».
   Serve dist-web/ (build-dist --web, che scrive version.json) come il sito e pretende, su pagina NON di collaudo (niente ?cpmtest):
   (1) versione online PIU' NUOVA → compare l'avviso con quella versione e il tasto «Aggiorna» (area di tocco >= 44 px, dentro i 412 px);
   (2) uguale, piu' vecchia, file assente (404) o illeggibile → nessun avviso, nessun errore di pagina;
   (3) la richiesta e' senza cache (Cache-Control no-cache/no-store + marca di tempo) e il service worker non serve version.json;
   (4) con una partita aperta (`__CPM_IN_PARTITA923`, alzata da LiveMatch: controllo statico sul sorgente) l'avviso NON compare e compare a partita chiusa;
   (5) il tocco su «Aggiorna» RICARICA la pagina e il salvataggio (cpm-v3) resta identico byte per byte;
   (6) build-dist --web scrive in version.json la GAME_VERSION del sorgente; deploy-pages lo copia e lo pretende.
   Prova del rosso: CPM_PROVA_ROSSO=1 → `__CPM_NO_G923` (interruttore): con la versione piu' nuova l'avviso NON deve comparire e il guardiano deve uscire 1.
   Uscita: 0 verde, 1 rosso, 2 non giudicato (= rosso). Foto: out/avviso-923/avviso-412x915.png */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './lib/harness.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ROSSO = process.env.CPM_PROVA_ROSSO === '1';
const DIR = path.resolve(ROOT, process.env.CPM_AVVISO923_DIR || 'dist-web');
const braccio = ROSSO ? 'ROSSO (__CPM_NO_G923)' : 'VERDE';
const OUT = path.join(ROOT, 'tests/visual/out/avviso-923'); fs.mkdirSync(OUT, { recursive: true });
const issues = [];
const fine = (code, msg) => { console.log(`\n[avviso-923] braccio ${braccio} · ${msg}`); process.exit(code); };

const src = fs.readFileSync(path.join(ROOT, 'CARRIER-MANAGER-AV.html'), 'utf8');
const VER = (src.match(/const GAME_VERSION="([0-9.]+)"/) || [])[1];
if (!VER) fine(2, 'NON GIUDICATO: GAME_VERSION non trovata');
const parti = VER.split('.').map(Number); const piu = (d) => { const p = [...parti]; p[p.length - 1] += d; return p.join('.'); };

/* (4) statico: LiveMatch alza e abbassa la bandiera; (6) deploy copia e pretende version.json; il service worker lo lascia passare */
const lm = fs.readFileSync(path.join(ROOT, 'src/15-live-match.jsx'), 'utf8');
if (!/__CPM_IN_PARTITA923=true;return\(\)=>\{window\.__CPM_IN_PARTITA923=false/.test(lm)) issues.push('LiveMatch non alza/abbassa __CPM_IN_PARTITA923');
const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy-pages.yml'), 'utf8');
if (!/cp dist-web\/version\.json _site\/version\.json/.test(wf)) issues.push('deploy-pages non copia version.json');
if (!/manifest\.webmanifest sw\.js version\.json; do/.test(wf)) issues.push('deploy-pages non pretende version.json fra i file obbligatori');
if (!/version\\\.json/.test(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'))) issues.push('sw.js non esclude version.json');

if (!process.env.CPM_AVVISO923_DIR && !process.env.CPM_AVVISO923_NOBUILD) execFileSync('node', [path.join(ROOT, 'tools/build-dist.mjs'), '--web'], { stdio: 'ignore' });
const fIdx = path.join(DIR, 'index.html'); if (!fs.existsSync(fIdx)) fine(2, `NON GIUDICATO: manca ${fIdx}`);
const fVer = path.join(DIR, 'version.json');
if (!fs.existsSync(fVer)) issues.push('build-dist --web non ha scritto version.json');
else { const j = JSON.parse(fs.readFileSync(fVer, 'utf8')); if (j.versione !== VER) issues.push(`version.json dice ${j.versione}, il sorgente ${VER}`); }

/* sito finto: version.json lo decide il test */
let ONLINE = { stato: 200, corpo: JSON.stringify({ versione: piu(1) }) }; const richieste = [];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent((req.url || '/')); let p = u.split('?')[0];
  if (p === '/version.json') { richieste.push({ url: u, cc: String(req.headers['cache-control'] || ''), pr: String(req.headers['pragma'] || '') }); res.writeHead(ONLINE.stato, { 'content-type': 'application/json' }); return res.end(ONLINE.corpo); }
  if (p === '/' || p === '/CARRIER-MANAGER-AV.html') p = '/index.html';
  const fp = path.join(DIR, p); if (!fp.startsWith(DIR)) { res.writeHead(403); return res.end(); }
  fs.readFile(fp, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const browser = await launchBrowser();
const save = fs.readFileSync(path.join(ROOT, 'tests/visual/fixtures/save-194-primavera-w38.json'), 'utf8');

const apri = async (ecc) => {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); const page = await ctx.newPage();
  const errori = []; page.on('pageerror', e => errori.push(e.message.slice(0, 140)));
  await page.route(/^https?:\/\//, route => /^https?:\/\/(localhost|127\.0\.0\.1)/.test(route.request().url()) ? route.continue() : route.abort());
  await page.addInitScript(([s, rosso]) => { window.__CPM_AVVISO923_ATTESA = 300; window.__CPM_AVVISO923_GIRO = 1200; if (rosso) window.__CPM_NO_G923 = true; if (!sessionStorage.getItem('a923')) { sessionStorage.setItem('a923', '1'); localStorage.setItem('cpm-v3', s); } }, [save, ecc]);
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => /nuova carriera/i.test(b.textContent || '')), null, { timeout: 60000 });
  return { ctx, page, errori };
};
const avviso = (page) => page.evaluate(() => { const e = document.querySelector('[data-cpm="avviso923"]'); if (!e) return null; const b = e.querySelector('[data-cpm="avviso923-aggiorna"]').getBoundingClientRect(), r = e.getBoundingClientRect(); return { testo: e.textContent, bw: b.width, bh: b.height, l: r.left, r: r.right }; });
const attendi = async (page, ms) => { await page.waitForTimeout(ms); return avviso(page); };

/* (1) piu' nuova */
{
  ONLINE = { stato: 200, corpo: JSON.stringify({ versione: piu(1) }) };
  const { ctx, page, errori } = await apri(ROSSO);
  const a = await page.waitForFunction(() => document.querySelector('[data-cpm="avviso923"]'), null, { timeout: 6000 }).then(() => avviso(page)).catch(() => null);
  console.log(`(1) online ${piu(1)} vs ${VER}: avviso ${a ? `«${a.testo.trim()}» tasto ${Math.round(a.bw)}x${Math.round(a.bh)}` : 'ASSENTE'}`);
  if (!a) issues.push('(1) versione online piu\' nuova ma nessun avviso');
  else {
    if (!a.testo.includes(piu(1)) || !/Aggiorna/.test(a.testo)) issues.push(`(1) testo dell'avviso senza versione/«Aggiorna»: ${a.testo}`);
    if (a.bw < 44 || a.bh < 44) issues.push(`(1) tasto Aggiorna ${a.bw}x${a.bh} < 44`);
    if (a.l < 0 || a.r > 412) issues.push(`(1) avviso fuori dai 412 px (${a.l}-${a.r})`);
    await page.screenshot({ path: path.join(OUT, 'avviso-412x915.png') });
  }
  const r0 = richieste.find(x => /t=\d+/.test(x.url));
  if (!r0) issues.push('(3) la richiesta di version.json non ha la marca di tempo'); else if (!/no-cache|no-store/.test(r0.cc) && !/no-cache/.test(r0.pr)) issues.push(`(3) richiesta senza intestazione no-cache (${r0.cc || '-'} / ${r0.pr || '-'})`);
  if (!ROSSO) {
    /* (4) con una partita aperta non compare; a partita chiusa si */
    await page.evaluate(() => { window.__CPM_IN_PARTITA923 = true; }); await page.waitForTimeout(1500);
    if (await avviso(page)) issues.push('(4) l\'avviso e\' visibile con una partita aperta');
    await page.waitForTimeout(2500); if (await avviso(page)) issues.push('(4) l\'avviso e\' comparso DURANTE la partita dopo un nuovo controllo');
    await page.evaluate(() => { window.__CPM_IN_PARTITA923 = false; }); await page.waitForTimeout(1800);
    if (!(await avviso(page))) issues.push('(4) a partita chiusa l\'avviso non e\' comparso');
    /* (5) tocco → ricarica, salvataggio intatto */
    const prima = await page.evaluate(() => localStorage.getItem('cpm-v3'));
    await page.evaluate(() => { window.__marca923 = 1; });
    await Promise.all([page.waitForEvent('load', { timeout: 20000 }).catch(() => null), page.click('[data-cpm="avviso923-aggiorna"]')]);
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => /nuova carriera/i.test(b.textContent || '')), null, { timeout: 60000 }).catch(() => {});
    const dopo = await page.evaluate(() => ({ s: localStorage.getItem('cpm-v3'), marca: window.__marca923 || 0 }));
    console.log(`(5) tocco Aggiorna: pagina ricaricata ${dopo.marca === 0} · salvataggio identico ${dopo.s === prima} (${(prima || '').length} byte)`);
    if (dopo.marca !== 0) issues.push('(5) il tocco su Aggiorna non ha ricaricato la pagina');
    if (!prima || dopo.s !== prima) issues.push('(5) il salvataggio e\' cambiato dopo l\'aggiornamento');
  } else console.log('   (arco rosso: salto (4) e (5))');
  if (errori.length) issues.push(`errori di pagina: ${errori.slice(0, 2).join(' | ')}`);
  await ctx.close();
}
/* (2) nessun avviso: uguale, piu' vecchia, 404, illeggibile */
if (!ROSSO) for (const [nome, o] of [['uguale', { stato: 200, corpo: JSON.stringify({ versione: VER }) }], ['piu\' vecchia', { stato: 200, corpo: JSON.stringify({ versione: piu(-1) }) }], ['404', { stato: 404, corpo: '' }], ['illeggibile', { stato: 200, corpo: '<html>non json' }], ['versione strana', { stato: 200, corpo: JSON.stringify({ versione: '<img>' }) }]]) {
  ONLINE = o; const { ctx, page, errori } = await apri(false); const a = await attendi(page, 2500);
  console.log(`(2) online ${nome}: avviso ${a ? 'PRESENTE' : 'assente'} · errori ${errori.length}`);
  if (a) issues.push(`(2) avviso presente con versione online «${nome}»`); if (errori.length) issues.push(`(2) errori di pagina con «${nome}»: ${errori[0]}`);
  await ctx.close();
}
await browser.close(); srv.close();
if (ROSSO) {
  /* prova del rosso riuscita se, con l'interruttore, la versione piu' nuova NON produce l'avviso: il guardiano la vede come (1) fallito */
  const vede = issues.some(i => i.startsWith('(1) versione online'));
  fine(vede ? 0 : 1, vede ? 'PROVA DEL ROSSO RIUSCITA: con __CPM_NO_G923 la versione piu\' nuova non da\' avviso e il guardiano lo vede' : 'PROVA DEL ROSSO FALLITA: con l\'interruttore l\'avviso compare comunque');
}
if (issues.length) { console.log('\nROSSO:\n - ' + issues.join('\n - ')); fine(1, `${issues.length} problemi`); }
fine(0, 'verde: avviso solo con versione piu\' nuova, mai in partita, il tocco ricarica e il salvataggio resta');
