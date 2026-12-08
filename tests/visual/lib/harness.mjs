/* ============================================================================
   CPM VALIDATION — INFRASTRUTTURA CONDIVISA (riuso, zero duplicazione)
   Server statico + browser WebGL + flusso→match + hook force/freeze + dHash.
   Usata dall'orchestratore validate-situations.mjs e dai check modulari.
   ============================================================================ */
import { chromium } from 'playwright';
import { paginaTradotta, babelNelBrowser, annotaPagina } from './precompila-237.mjs';
import { PNG } from 'pngjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conPrivacy542 } from './privacy-542.mjs';
import { attesaMemoria780, causaPerdita780, isPerdita780 } from './memoria-780.mjs';

export const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..', '..', '..');           // repo root (tests/visual/lib → repo)
export const sleep = ms => new Promise(r => setTimeout(r, ms));

/* [7.190.0 flake-fix del poller di final-state] campiona __CPM_STATE AGGANCIANDOSI A FRAME REALI.
   Il poller «palla ferma» confrontava due letture distanti 130ms di wall-clock: su macchina lenta
   (headless a ~7fps = 143ms/frame) le due letture cadevano nello STESSO frame → spostamento 0 →
   6 campioni «fermi» dichiaravano a regime una palla ancora IN VOLO (falso FAIL, es. gi=144 @gx=40.4,
   riprodotto 2/2 nel gate e 0/8 in isolamento a fps normali). Attendendo 2 rAF veri ogni campione è
   un frame DIVERSO → la quiete misurata è quella del gioco, non quella dello scheduler.
   Fallback: se rAF è throttled (tab nascosta) un timer sblocca comunque la lettura. */
export async function frameState(page, timeoutMs = 1500) {
  try {
    return await page.evaluate((to) => new Promise(res => {
      let done = false; const fin = () => { if (!done) { done = true; res(window.__CPM_STATE ? window.__CPM_STATE() : null); } };
      requestAnimationFrame(() => requestAnimationFrame(fin));
      setTimeout(fin, to);
    }), timeoutMs);
  } catch (_e) { return await page.evaluate(() => (window.__CPM_STATE ? window.__CPM_STATE() : null)); }
}

/* [7.343.0] ATTESA DELL'ASSESTAMENTO DELLA PALLA — a costo basso.
   Il gate deve giudicare lo stato finale a palla ferma, e prima lo faceva con `frameState` (due rAF + stato
   completo dei 22: ~530 ms a lettura) preteso 6 volte di fila: 3,2 s ininterrotti, azzerati da ogni sussulto,
   e 6 item su 10 arrivavano al limite di 9 s. Qui si campiona SOLO la palla (`__CPM_BALL`, hook leggero) a
   cadenza fissa e si chiede quiete per una FINESTRA DI TEMPO, non per un numero di letture lente: il criterio
   e' lo stesso (movimento < 0.3 e pallone a terra) ma diventa raggiungibile.
   Ritorna {ms, settled}: chi chiama cattura poi UNA volta lo stato completo. */

/* [7.495.0 F1] LA FASE DELLA PARTITA SI LEGGE DA QUI, MAI DA `__CPM_STATE().phase`.
   `__CPM_STATE` espone la fase dalle PROPS del componente 3D, e `show3D` non include `ended`: al fischio
   finale `ThreeMatchView` si smonta e quella funzione continua a restituire l'ultimo valore vivo PER
   SEMPRE. Due censimenti ci sono gia' cascati — cercavano `phase==='playing'` su una pagina la cui
   partita era finita, non lo trovavano mai piu', e bruciavano l'intero budget di giri in attese a vuoto:
   `ball-jump-census` ha chiuso con UNA scena su otto richieste e il varco a zero fotogrammi.
   `__CPM_PHASE` legge `phaseRef` dentro LiveMatch: e' il punto in cui il dato nasce. Ritorna null se
   l'hook non c'e' ancora (pagina in caricamento) — chi chiama distingue «non lo so» da «e' finita». */
export async function matchPhase(page) {
  try { return await page.evaluate(() => (window.__CPM_PHASE ? window.__CPM_PHASE() : null)); }
  catch (_e) { return null; }
}

/* [7.779.0 — IL BANCO DEVE ASPETTARE QUANTO SERVE ALLA MACCHINA CHE LO OSPITA]
   La CI di GitHub e' andata rossa sul job `validate` (7.777 e, prima, 7.719) mentre il banco locale era
   verde a 0 failure con la stessa suite, e il log del run non e' leggibile dalla sessione. Il meccanismo
   piu' probabile e' qui: questo tetto e' in tempo REALE (9 s) mentre la scena avanza sul clock di scena,
   che a frame-rate basso scorre molto piu' lentamente. Sul banco locale 2-3 campioni su 24 gia' finiscono
   «al limite»; su un runner piu' lento ne finiscono di piu', il check legge una posizione INTERMEDIA e la
   giudica sbagliata («esito goal_against ma palla a meta' campo» e' esattamente la forma di quell'errore).
   Ora il tetto si scala sul frame-rate osservato (`__CPM_FPS708`): a 60 fps resta 9 s, a 12 fps diventa
   22,5 s. Cambia solo QUANTO il banco aspetta — nessun bersaglio, nessuna soglia di giudizio, nessuna
   riga di gioco. NON VERIFICATO: che il rosso della CI fosse questo; e' l'ipotesi, e questa e' la sua
   mitigazione strutturale. */
/* [7.784.0 lo strumento sbagliava prima del codice] «PALLA FERMA» NON VUOL DIRE «SCENA FINITA».
   Il gate ha accusato gi136 («Cross basso in area — intercetta!») di un gol subito con il pallone a
   meta' campo, gx 59,5. Forzando il fallimento sei volte, il pallone finisce SEMPRE nella nostra
   porta (gx 0,9) — ma ci mette dai 4 ai 7 secondi, perche' dal 7.773 l'avversario prima RAGGIUNGE il
   pallone e poi lo porta avanti. Tracciato mezzo secondo per volta: nei primi DUE SECONDI il pallone
   e' immobile a gx 49 (l'avversario sta correndo verso di lui), poi parte. Con 700 ms di quiete
   questa attesa dichiarava «a regime» dentro quella pausa e fotografava lo stato finale a meta'
   azione: un falso positivo, non un difetto del gioco.
   Provata prima una guardia sull'osservabilita' dell'arco (__CPM_ARC): SCARTATA e revocata — quel
   campo e' una fotografia scritta una volta e mai ripulita (`on:true` per sempre), quindi diceva
   «occupato» all'infinito: 24 attese su 24 al tetto e il gate da 580 a 1050 secondi. Verde per il
   motivo sbagliato.
   Qui la quiete si misura come prima, ma dura piu' della pausa misurata (2,6 s contro 2,0-2,5 s) e
   non si giudica prima di 3 secondi dalla risoluzione. Il tetto maxMs resta l'ultima parola. */
export async function waitBallSettle(page, { maxMs = 9000, quietMs = 2600, minMs = 3000, pollMs = 110, moveEps = 0.3, groundY = 1.2 } = {}) {
  try { const _fps = await page.evaluate(() => (window.__CPM_FPS708 || window.__CPM_FPS771 || 0));
    if (_fps > 0.5) maxMs = Math.round(maxMs * Math.max(1, Math.min(2.5, 60 / _fps))); } catch (_e) {}
  const t0 = Date.now(); let prev = null, quietFrom = null;
  while (Date.now() - t0 < maxMs) {
    let b = null; try { b = await page.evaluate(() => (window.__CPM_BALL ? window.__CPM_BALL() : null)); } catch (_e) {}
    if (!b) { await sleep(pollMs); continue; }
    const mv = prev ? Math.hypot(b.x - prev.x, b.y - prev.y) : Infinity;
    prev = b;
    const quiet = mv < moveEps && (b.worldY == null || b.worldY <= groundY);
    if (quiet) { if (quietFrom == null) quietFrom = Date.now(); else if (Date.now() - quietFrom >= quietMs && Date.now() - t0 >= minMs) return { ms: Date.now() - t0, settled: true }; }
    else quietFrom = null;
    await sleep(pollMs);
  }
  return { ms: Date.now() - t0, settled: false };
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png' };

export function startServer(root = ROOT) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent((req.url || '/').split('?')[0]);
      if (p === '/') p = '/CARRIER-MANAGER-AV.html';
      const fp = path.join(root, p);
      if (!fp.startsWith(root)) { res.writeHead(403); return res.end(); }
      /* [giro 237 PO-504 B] la pagina di gioco arriva GIA' TRADOTTA (come sul sito): niente Babel nel browser a ogni pagina.
         CPM_BABEL_BROWSER=1 torna al sorgente tradotto nel browser (braccio «prima», prova del rosso di web-237). */
      if (path.basename(fp) === 'CARRIER-MANAGER-AV.html') {
        const _bb = babelNelBrowser(); annotaPagina(_bb ? 'babel-browser' : 'tradotta');
        if (!_bb) { let d; try { d = paginaTradotta(fp); } catch (e) { console.error('[precompila-237] ' + e.message); res.writeHead(500); return res.end(String(e.message)); }
          res.writeHead(200, { 'content-type': MIME['.html'] }); return res.end(d); }
      }
      fs.readFile(fp, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' }); res.end(d); });
    });
    srv.listen(0, () => resolve(srv));
  });
}

/* [giro 542 PO-529] opzioni facoltative: `args` in coda (il NetLog di privacy-542) e `privacy542:false` per il braccio rosso.
   Senza argomenti = lancio di sempre + lib/privacy-542.mjs (servizi del browser spenti; CPM_NO_G542=1 li riaccende). */
export async function launchBrowser({ args = [], privacy542 = true } = {}) {
  const _opts = { headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', ...args] };
  if (privacy542) conPrivacy542(_opts);
  // CI may not have Playwright's bundled Chromium. Reuse an installed Chrome
  // on Windows so visual quality gates remain runnable without a new download.
  const systemChrome = process.platform === 'win32' && process.env.ProgramFiles
    ? path.join(process.env.ProgramFiles, 'Google', 'Chrome', 'Application', 'chrome.exe')
    : null;
  const executablePath = process.env.CPM_CHROME
    || (systemChrome && fs.existsSync(systemChrome) ? systemChrome : null);
  if (executablePath) _opts.executablePath = executablePath;
  const br = await chromium.launch(_opts);
  /* [giro 555 PO-750] IL BANCO GIRA SENZA SERVICE WORKER. Il gioco registra sw.js al primo caricamento; da li' in poi, nello stesso
     contesto, il service worker serve le richieste ai CDN FUORI dalle rotte di installCdnRoutes e una pagina ricaricata o riaperta
     resta in attesa della rete (Timeout di prossima-456 e collaudo-471 in sessione cloud dal giro 549). Ogni contesto aperto da
     questo browser (anche via br.newPage, che passa da newContext) nasce con serviceWorkers:'block', SALVO chi lo dichiara da se':
     i controlli che giudicano proprio il service worker (sw-cache-120, misura-430) passano serviceWorkers:'allow'.
     Rosso: CPM_NO_G555=1 (o __CPM_NO_G555=1) = contesti come prima. Guardiano: npm run banco-sw-555. */
  if (!(process.env.CPM_NO_G555 === '1' || process.env.__CPM_NO_G555 === '1')) {
    const nc555 = br.newContext.bind(br);
    br.newContext = async (o = {}, ...r) => nc555(('serviceWorkers' in (o || {})) ? o : { ...(o || {}), serviceWorkers: 'block' }, ...r);
    br.__CPM_G555 = true;
  }
  /* [giro 503] CPM_CPU_LENTO=<n>: ogni pagina aperta da questo browser gira con la CPU rallentata n volte (CDP
     Emulation.setCPUThrottlingRate), per riprodurre sul banco il runner GitHub conteso. Solo strumento di collaudo: senza la
     variabile il browser e' quello di sempre. */
  const lento = +process.env.CPM_CPU_LENTO || 0;
  if (lento > 1) {
    const frena = async pg => { try { const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: lento }); } catch (e) {} };
    const nc = br.newContext.bind(br);
    br.newContext = async (...a) => { const c = await nc(...a); const np = c.newPage.bind(c); c.newPage = async (...q) => { const pg = await np(...q); await frena(pg); return pg; }; return c; };
    br.newPage = async (...a) => { const c = await br.newContext(...a); const pg = await c.newPage(); pg.close = (o => async (...q) => { await o(...q); await c.close().catch(() => {}); })(pg.close.bind(pg)); return pg; };
  }
  return br;
}

/* Route-interception: serve le UMD CDN (React/Three/Babel/Phaser) da node_modules locali.
   Necessario negli ambienti dove la policy di rete blocca i CDN (es. Claude Code web): l'HTML
   spedito resta invariato (usa i CDN). No-op se le lib locali non sono presenti. */
const _NM = path.join(__dirname, '..', 'node_modules');
const _CDN_MAP = [
  [/react-dom\.production\.min\.js/, path.join(_NM, 'react-dom/umd/react-dom.production.min.js')],
  [/react\.production\.min\.js/,     path.join(_NM, 'react/umd/react.production.min.js')],
  [/three\.min\.js/,                 path.join(_NM, 'three/build/three.min.js')],
  [/GLTFLoader\.js/,                 path.join(_NM, 'three/examples/js/loaders/GLTFLoader.js')],
  [/SkeletonUtils\.js/,              path.join(_NM, 'three/examples/js/utils/SkeletonUtils.js')],
  [/babel(\.min)?\.js/,              path.join(_NM, '@babel/standalone/babel.min.js')],
  [/phaser(\.min)?\.js/,             path.join(_NM, 'phaser/dist/phaser.min.js')],
];
export async function installCdnRoutes(page) {
  await page.route(/^https?:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)\//, route => {
    const url = route.request().url();
    const hit = _CDN_MAP.find(([rx]) => rx.test(url));
    if (hit && fs.existsSync(hit[1])) {
      return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(hit[1]) });
    }
    return route.continue();
  });
}

/* [giro 737 PO-885] quanto si cerca il tasto «Inizia il provino» in openMatch (guardiano clic-737). */
export const tempoProvino737 = () => ((process.env.CPM_NO_G737 === '1' || process.env.__CPM_NO_G737 === '1') ? 9000 : 30000);
export async function clickByText(page, src, timeout = 9000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const h = await page.evaluateHandle(s => { const rx = new RegExp(s, 'i'); return [...document.querySelectorAll('button')].find(b => rx.test((b.textContent || '').trim())) || null; }, src);
    /* [7.367.0 misurato sul gate] IL CICLO DI RIPROVA NON POTEVA RIPROVARE. Il bottone lo si cerca in un
       ciclo con un budget di `timeout` ms, ma il click portava dentro il PROPRIO timeout di Playwright (30s
       di default) e, prima di tornare, aspetta «scheduled navigations to finish». Quando quell'attesa si
       impianta — successo sul gate completo, dove la pagina di live-smoke nasce in un browser gia' carico di
       una run da 617s — il singolo click brucia 30s, sfonda la finestra dei 9s del ciclo e ESCE per
       eccezione: il ciclo di riprova non vede mai il secondo tentativo. Il `timeout` del ciclo era una
       promessa che il click poteva disattendere da solo.
       Il primo tentativo di correzione — limitare il click a una fetta del budget — ha fatto FALLIRE TUTTO
       («"Inizia il provino" non trovato», 0 Situations esaminate), e la bocciatura e' stata istruttiva: se
       accorciare l'attesa fa fallire OGNI click, allora quell'attesa non si conclude quasi mai da sola, e i
       30s di prima non erano un margine ma il tempo che ci voleva per arrendersi. Il click va a segno — il
       log Playwright dice «click action done» — e resta appeso DOPO, su «waiting for scheduled navigations
       to finish». Ma qui navigazione non ce n'e': e' una SPA, la pagina non cambia mai.
       Quindi: click vero con un tetto breve, e se quel tetto scatta si RIDISPACCIA il click in pagina, che
       e' lo stesso handler React senza nessuna attesa di navigazione. Misurato: 4 esecuzioni isolate di
       live-smoke su 7.367.0 verdi, 0 pageerror — il rosso non veniva dal gioco. */
    const el = h.asElement();
    /* [giro 737 PO-885] UN CLIC SOLO, E SAPERE SE E' ARRIVATO. Misurato con 7 processi insieme (misura-737.mjs, 41 aperture):
       il clic su «Inizia il provino» scade SEMPRE a 3 s, perche' il gestore monta la partita dentro il clic e tiene occupata la
       pagina 45-250 s; il ridispaccio aspettava la fine del montaggio e poi cliccava comunque una SECONDA volta (20 aperture tracciate:
       17 volte su un tasto gia' staccato, quindi senza effetto; 3 volte il primo clic non era arrivato e il secondo era quello buono).
       Ora il tasto porta un contatore dei clic ricevuti: se il primo e' arrivato non se ne manda un altro (un tasto che resta attaccato
       non riceve due volte lo stesso gestore). Rosso: CPM_NO_G737=1 (comportamento di prima). */
    const g737 = !(process.env.CPM_NO_G737 === '1' || process.env.__CPM_NO_G737 === '1');
    if (el) {
      if (g737) await el.evaluate(b => { if (!b.__clk737On) { b.__clk737On = 1; b.__clk737 = 0; b.addEventListener('click', () => { b.__clk737 = (b.__clk737 | 0) + 1; }, true); } }).catch(() => {});
      try { await el.click({ timeout: 3000 }); return true; }
      catch (e) {
        /* il click e' andato a segno, ad appendersi e' l'ATTESA DI NAVIGAZIONE: qui non c'e' navigazione da
           aspettare, e' una SPA. Si ridispaccia in pagina — stesso handler React, zero attese di pagina.
           [giro 737] ...solo se il primo non e' arrivato (contatore del tasto, letto quando la pagina si libera). */
        try {
          if (g737 && await el.evaluate(b => (b.__clk737 | 0) > 0)) return true;
          await el.evaluate(b => b.click()); return true;
        } catch (e2) {
          /* [giro 737] il ridispaccio fallisce quando la pagina non c'e' piu' (misurato: renderer crollato durante il montaggio, sotto
             carico di memoria): si dice QUESTO, non «Timeout 3000ms» del primo clic, che e' scaduto solo perche' la pagina era occupata. */
          if (g737 && Date.now() >= end) throw new Error(`clic su «${src}»: ridispaccio fallito (${String(e2 && e2.message || e2).split('\n')[0]}); il clic di Playwright era scaduto: ${String(e.message).split('\n')[0]}`);
          if (Date.now() >= end) throw e;
        }
      }
    }
    await sleep(200);
  }
  return false;
}

/* Apre il gioco con ?cpmtest=1, raggiunge un match (provino), carica tutte le SITUATIONS.
   Ritorna { total, consoleErrors } e lascia la pagina pronta per forceSituation(). */
async function openMatchBase780(page, port, opts) {
  const _params = new URLSearchParams({ cpmtest: '1' });
  /* [giro 683 PO-880] banco forzato: il motore del possesso non nasce prima di LOAD_ALL (src/15). Misurato: sotto carico 4 pagine su 14
     lo facevano nascere nel provino, e le scene forzate partivano con le posizioni logiche ferme (difensori ~8 u piu' indietro). */
  if (!(opts && opts.skipLoadAll)) _params.set('banco683', '1');
  if (opts && opts.query) Object.entries(opts.query).forEach(([key, value]) => { if (value != null) _params.set(key, String(value)); });
  const url = `http://localhost:${port}/CARRIER-MANAGER-AV.html?${_params.toString()}`;
  /* [7.213.0] il timeout era 30s: il sorgente è cresciuto (2.9 MB) e Babel in-browser, su software-GL cloud,
     impiega 14-22s a transpilare — sotto carico (più pagine aperte dai check) sforava e faceva abortire l'INTERA
     passata del gate (FATAL su openMatch → 0 Situations e tutti i check verdi a vuoto: un falso «pass» pericoloso).
     La store build precompila il JSX offline, quindi è un costo del solo harness. */
  await page.goto(url, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 40000 });/* [30/09 segnalazione Codex] le opzioni sono il TERZO argomento: al secondo erano l'arg della funzione e valeva il default 30 s */
  if (!await clickByText(page, 'Nuova carriera')) throw new Error('flusso: "Nuova carriera" non trovato');
  await sleep(700);
  /* [7.496.0 F1b] IL NOME E' OPZIONALE, E CAMBIARLO CAMBIA LA PARTITA. Il seed di partita nasce da
     avversario+stagione+settimana+NOME: con «Validator» fisso, N aperture producono N volte LA STESSA
     partita. La prima baseline del libro mastro l'ha mostrato — tre giri con seed di autoplay diversi
     davano 14 eventi, 1 gol e 2 tiri IDENTICI: non erano tre partite, era una ripetuta tre volte.
     Default invariato, quindi nessun chiamante esistente cambia comportamento. */
  const _nome = (opts && opts.name) || 'Validator';
  await page.evaluate(n => { const i = document.querySelector('input[type="text"],input:not([type])'); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, n); i.dispatchEvent(new Event('input', { bubbles: true })); } }, _nome);
  if (!await clickByText(page, 'INIZIA I PROVINI')) throw new Error('flusso: "INIZIA I PROVINI" non trovato');
  await sleep(400);
  /* [giro 737 PO-885] il tasto del provino si cerca per 30 s, non 9: misurato con 7 processi insieme, fino a 13,5 s fra il clic su
     «Inizia i provini» e il tasto trovato (pagina contesa: ogni lettura della pagina aspetta). Il controllo resta: se il tasto non
     arriva, l'apertura fallisce come prima. Rosso CPM_NO_G737=1 = 9 s. */
  if (!await clickByText(page, 'Inizia il provino', tempoProvino737())) throw new Error('flusso: "Inizia il provino" non trovato');
  await page.waitForFunction(() => typeof window.__CPM_FORCE_SIT === 'function' && typeof window.__CPM_STATE === 'function' && typeof window.__CPM_PROBE === 'function', null, { timeout: 120000 });/* [giro 503] 30 → 120 s: sotto carico (tre pagine, CPU x4 come il runner) il provino montava in 30-60 s e volo-482 finiva «non giudicato: Timeout 30000ms» su scelte intere. Il tetto serve a non appendersi (PROCESSO, regola 4): se scade, l'eccezione resta. *//* [30/09] terzo argomento; 30 s = il limite che valeva di fatto finora (il 20000 scritto non era mai applicato) */
  // [5.76.0 ARC-1a] skipLoadAll: lascia la partita REALE in `playing` (clock vero, niente force) — per il live-smoke
  if (opts && opts.skipLoadAll) { await sleep(300); return { total: 0 }; }
  if (opts && opts.attesaProvino) await sleep(opts.attesaProvino); /* [giro 683] solo guardiano banco-683: una pagina lenta, deterministica */
  const total = await page.evaluate(() => window.__CPM_LOAD_ALL());
  await sleep(500);
  return { total };
}

/* [giro 780 PO-987] openMatch con il TETTO PER MEMORIA e la perdita DICHIARATA.
   Misurato (misura-780.mjs): una partita aperta pesa ~1,9 GB la prima pagina di un browser e ~1,2 GB ogni pagina in piu' (renderer ~1 GB che
   cresce + processo grafico software); 7-8 processi con 3 partite ciascuno superano i 16 GB della macchina, senza swap il kernel uccide
   un processo e la pagina sparisce («Target page, context or browser has been closed») in punti diversi dell'apertura.
   1) Prima di aprire, l'apertura attende (lib/memoria-780.mjs: prenotazioni condivise fra i processi + MemAvailable) che ci sia posto.
   2) Se la pagina sparisce lo stesso, l'errore lo dice con i numeri (memoria disponibile, browser vivo?) e porta il marchio «perdita-780»,
      cosi' chi chiama (apriPartita780) puo' riprovare UNA volta su una pagina nuova, dichiarandolo. Mai in silenzio.
   Rosso CPM_NO_G780=1 = come prima (nessuna attesa, errore grezzo). Guardiano: npm run memoria-780. */
export async function openMatch(page, port, opts) {
  await attesaMemoria780({ etichetta: 'openMatch: ' });
  try { return await openMatchBase780(page, port, opts); }
  catch (e) {
    if (!(process.env.CPM_NO_G780 === '1' || process.env.__CPM_NO_G780 === '1') && isPerdita780(e)) {
      const c = causaPerdita780(page);
      const err = new Error(`perdita-780: la pagina e' sparita durante l'apertura (memoria disponibile ${c.dispMB} MB, browser ${c.browserVivo === null ? 'n.d.' : (c.browserVivo ? 'vivo' : 'caduto')}, pagina ${c.paginaChiusa ? 'chiusa' : 'n.d.'}): ${String(e.message).split('\n')[0]}`);
      err.perdita780 = c; throw err;
    }
    throw e;
  }
}
/* [giro 780] Apre una pagina nuova e ci monta la partita; se la pagina sparisce durante l'apertura ne apre UN'altra (riprova dichiarata su
   stderr e in `ripresa780`). `prepara(page)` (facoltativo) gira su ogni pagina nuova prima di openMatch (es. installCdnRoutes, listener).
   Ritorna {page, total, riprese}. L'errore che non e' una perdita di pagina esce com'e'. */
export async function apriPartita780(br, port, opts = {}, { viewport, pagina, prepara, riprove = 1 } = {}) {
  let ultimo = null;
  for (let k = 0; k <= riprove; k++) {
    const page = await br.newPage(pagina || (viewport ? { viewport } : undefined));/* [giro 794] `pagina` = opzioni complete di newPage (es. deviceScaleFactor) */
    try {
      await installCdnRoutes(page);
      if (prepara) await prepara(page);
      const r = await openMatch(page, port, opts);
      return { page, total: r && r.total, riprese: k };
    } catch (e) {
      ultimo = e; try { await page.close(); } catch (e2) {}
      if (!e.perdita780 || k >= riprove) throw e;
      console.error(`[ripresa-780] pagina sparita all'apertura (tentativo ${k + 1}/${riprove + 1}): ${String(e.message).slice(0, 200)} — riapro`);
    }
  }
  throw ultimo;
}

/* Forza la situation gi, lascia assestare la camera, opzionalmente congela il frame (dt=0).
   Ritorna lo stato completo (__CPM_STATE) dopo l'assestamento. */
export async function forceSituation(page, gi, { settle = 650, freeze = false, choose = false } = {}) {
  await page.evaluate(([i, c]) => window.__CPM_FORCE_SIT(i, c), [gi, choose]);
  await sleep(settle);
  if (freeze) { await page.evaluate(() => { window.__CPM_FROZEN = true; }); await sleep(120); }
  const state = await page.evaluate(() => window.__CPM_STATE());
  return state;
}

export async function freeze(page) { await page.evaluate(() => { window.__CPM_FROZEN = true; }); await sleep(120); }
export async function unfreeze(page) { await page.evaluate(() => { window.__CPM_FROZEN = false; }); }

/* Campiona la traiettoria del POST-HIGHLIGHT: forza gi (choose), risolve l'azione k e
   poll camera/palla/giocatori a intervalli per la finestra data. Ritorna { gi, durMs, frames }.
   Usato dai check Fase 3 (durata dinamica, fluidità camera, coerenza animazioni, movimento tattico). */
export async function samplePostHighlight(page, gi, { settle = 600, k = 0, pollMs = 110, windowMs = 1100, apri = true, apriMaxMs = 6000, apriQuietMs = 600 } = {}) {
  await page.evaluate(([i, c]) => window.__CPM_FORCE_SIT(i, c), [gi, true]);
  await sleep(settle);
  /* [giro 271] SI RISOLVE A SCENA APERTA, NON DOPO UN TEMPO FISSO. MISURATO (misura-271, pagina nuova per prova, 17 prove con esito
     fallito su gi0): sul banco lo stacco di scena e' spento e alla forzatura l'eroe salta al suo punto mentre il pallone, se in quel
     fotogramma non c'e' un nero vivo, ci ARRIVA VIAGGIANDO dalla scena di prima (47 u, ~1 s di scena). Dopo 600 ms reali era ancora
     in viaggio in 10 prove su 17 (a 30-40 u dall'eroe): risolvendo li', sull'esito fallito la camera del giro 241 (dietro l'eroe
     sulla retta pallone→eroe) va dall'altra parte del campo — stacco d'esito di 41,7-49,2 u contro 8,6-9,8 col pallone ai piedi.
     E' il «salto camera 41,9 > 30» di post-highlight: rosso in 3 corse del gate su 6 (1 su 3 sulla base senza il giro 265, 2 su 3
     con), sempre gi0, sempre 41,9-45,3. Nel gioco fra l'apertura e la scelta passano l'introduzione e il movimento: il giocatore non
     puo' scegliere col pallone in viaggio. Ora si aspetta l'EVENTO (pallone fermo per `quietMs`), col tetto `apriMaxMs`; se il tetto
     scade lo dice il campione (`aperta.ok=false`) e chi giudica lo conta come non giudicato. `apri:false` = comportamento di prima. */
  let aperta = null;
  if (apri) aperta = await waitBallSettle(page, { maxMs: apriMaxMs, quietMs: apriQuietMs, minMs: 0, pollMs: 110 });
  await page.evaluate(kk => window.__CPM_RESOLVE(kk), k);
  const frames = []; const end = Date.now() + windowMs; let durMs = null;
  while (Date.now() < end) {
    const d = await page.evaluate(() => ({
      dur: window.__CPM_RESULT_DUR || null,
      cut: (typeof window.__CPM_CUTLIVE === 'function') ? window.__CPM_CUTLIVE() : false,
      probe: typeof window.__CPM_PROBE === 'function' ? window.__CPM_PROBE() : null,
      st: typeof window.__CPM_STATE === 'function' ? window.__CPM_STATE() : null,
    }));
    if (d.dur) durMs = d.dur;
    if (d.probe && d.probe.ok) frames.push({
      /* [7.502.0] QUANDO e' stato preso il campione. Senza, chi confronta due fotogrammi misura una
         DISTANZA e la chiama salto — ma fra due poll possono passare 110 ms o 400, e la stessa camera
         che scorre liscia produce numeri diversi: e' velocita' x intervallo, la trappola gia' pagata due
         volte su questo repo (7.360 sul pallone, 7.478 sul varco). Il tempo va portato dietro. */
      t: Date.now(),
      cut: d.cut||false,
      cam: d.probe.camera,
      ball: d.probe.ball ? d.probe.ball.world : null,
      players: (d.st && d.st.players) ? d.st.players.map(p => ({ x: p.x, y: p.y })) : null,
      phase: d.st ? d.st.phase : null,
    });
    await sleep(pollMs);
  }
  return { gi, durMs, frames, aperta };
}

/* MOTION sampler (B2): forza gi al framing interattivo (choose), SBLOCCA il render (dt>0) e campiona le
   posizioni MESH reali (__CPM_STATE().players, derivate da mesh.position) durante la fase ATTIVA off-ball,
   SENZA risolvere l'azione. Ritorna metriche di vivacità: quanti giocatori si muovono davvero + salto max.
   Usato dal check `motion` (No Dead Players / liveness off-ball). */
export async function sampleMotion(page, gi, { settle = 500, pollMs = 100, windowMs = 9000, minScene = 0, maxWindowMs = windowMs } = {}) {
  await page.evaluate(([i, c]) => window.__CPM_FORCE_SIT(i, c), [gi, true]);
  await sleep(settle);
  await page.evaluate(() => { window.__CPM_FROZEN = false; }); // off-ball AI gira solo con dt>0
  /* [7.536.0] LA FINESTRA SEGUE LA SCENA, NON L'OROLOGIO DEL TEST. La misura di reattività (#24: «un
     difensore arriva a impegnare il portatore?») campionava un secondo d'OROLOGIO — ma headless, sotto
     la contesa di CPU di una passata piena, in quel secondo il gioco avanza molto meno, e il difensore
     semplicemente non fa in tempo ad arrivare: la stessa build misurata due volte a macchina scarica dà
     minDist 21,0 e 22,5 (verde) e due volte sotto carico 25,4 e 26,9 (rosso). Non peggiorava la scena,
     peggiorava la misura — ed e' la trappola gia' pagata piu' volte in questa serie («lo strumento
     sbaglia prima del codice»). Ora si campiona finche' il difensore piu' vicino SMETTE di avvicinarsi
     (assestamento: 6 campioni senza progresso) con un tetto di 4s: a macchina scarica finisce presto
     come prima, sotto carico aspetta che la scena viva. La domanda del check e' «arriva o non arriva»,
     non «arriva entro un secondo del test». */
  const frames = []; const end = Date.now() + windowMs;
  /* la finestra si chiude sui SECONDI DI SCENA (window.__CPM_SCENET, somma dei dt del render-loop), non
     sull'orologio: sotto carico serve piu' tempo reale per la stessa quantita' di gioco. Tetto d'orologio
     come rete di sicurezza. Prima stesura di questo rimedio — «fermati quando il difensore smette di
     avvicinarsi» — e' stata BUTTATA con la sua misura: sotto carico il difensore si muove meno di 0,05u
     per campione e il criterio scattava subito, misurando di nuovo il carico (26,3 contro 21 isolato). */
  const sceneT0 = await page.evaluate(() => window.__CPM_SCENET || 0);
  const TARGET_SCENE = 1.2;
  let sceneNow = sceneT0;
  /* [7.999.161 motion] UN PAVIMENTO DI TEMPO DI SCENA. Il rosso «gi14 12/21 · gi79 7/21» della 7.999.161 non
     era il gioco: con la sonda tests/visual/sonda-motion-161.mjs (24 scene motIdx, bracci 160/161 alternati)
     `alive` dipende SOLO da quanta scena scorre nella finestra di 1900 ms d'orologio. Stesso tempo di scena,
     stessa vivacita' nelle due build (media del primo campione 160 contro 161: 15,4/14,0 a 0,15 s · 17,0/17,2 a
     0,20 s · 18,6/18,4 a 0,25 s; >=19 in entrambe da 0,30 s in su; pagina fresca a ~6,6 fps 19-21 in tutte e
     6 le corse). Sotto carico (fps 1,5-2,5) la finestra si chiudeva dopo 0,15-0,25 s di scena: spostamenti di
     0,3-1,0 u contro la soglia 0,7, e il verdetto lo decideva il carico della macchina (160 rossa 1 corsa su
     3 alla pari, 161 rossa 3 su 4, ENTRAMBE verdi da sole a ~4,5 fps). La soglia (0,7 u, 13/21) resta
     identica: la finestra d'orologio si allunga solo finche' la scena non ha vissuto `minScene` secondi, con
     tetto `maxWindowMs`. A macchina scarica (0,45-0,85 s di scena in 1900 ms) non cambia niente. */
  const hardEnd = Date.now() + Math.max(windowMs, maxWindowMs);
  while (Date.now() < end || (sceneNow - sceneT0 < minScene && Date.now() < hardEnd)) {
    const st = await page.evaluate(() => (typeof window.__CPM_STATE === 'function' ? window.__CPM_STATE() : null));
    const players = ((st && st.players) || []).map(p => ({ x: p.x, y: p.y, team: p.team, gk: p.gk }));
    const ball = (st && st.ball) ? { x: st.ball.x, y: st.ball.y } : null;
    frames.push({ players, ball });
    sceneNow = await page.evaluate(() => window.__CPM_SCENET || 0);
    if (sceneNow - sceneT0 >= TARGET_SCENE && frames.length >= 8) break;
    await sleep(pollMs);
  }
  const n = frames.length ? frames[0].players.length : 0;
  const disp = new Array(n).fill(0); let maxD = 0;
  for (let f = 1; f < frames.length; f++) for (let p = 0; p < n; p++) {
    const a = frames[f - 1].players[p], c = frames[f].players[p]; if (!a || !c) continue;
    const d = Math.hypot(c.x - a.x, c.y - a.y); disp[p] += d; if (d > maxD) maxD = d;
  }
  // soglia "alive" ricalibrata 1.0→0.7u dopo il rallentamento dei movimenti (5.47.9): col gioco più lento un giocatore che si
  // sposta >0.7u nella finestra è chiaramente VIVO (morto = ~0); evita falsi "dead players" sulle situation quasi-statiche in software-GL.
  let alive = 0; for (let p = 0; p < n; p++) if (disp[p] > 0.7) alive++;
  // REACTIVITY (#24, Every Player Reacts): il portatore è home → gli away PRESSANO. Distanza minima
  // away(non-gk)→palla sull'intera finestra + n. difensori entro 15u (impegno sul portatore).
  let defMinEver = 99, defNear = 0, bxSum = 0, bxN = 0;
  for (const fr of frames) {
    if (!fr.ball) continue;
    bxSum += fr.ball.x; bxN++;
    let near = 0;
    for (const p of fr.players) { if (p.team !== 'away' || p.gk) continue; const d = Math.hypot(p.x - fr.ball.x, p.y - fr.ball.y); if (d < defMinEver) defMinEver = d; if (d < 15) near++; }
    if (near > defNear) defNear = near;
  }
  return { gi, players: n, alive, maxFrameDelta: +maxD.toFixed(1), avgDisp: +(disp.reduce((a, b) => a + b, 0) / (n || 1)).toFixed(1), defMinEver: +defMinEver.toFixed(1), defNear, ballX: bxN ? +(bxSum / bxN).toFixed(1) : null };
}

/* BALL-PATH sampler (#41): forza gi (choose), risolve l'azione e campiona la x della palla (coord gioco
   0..100, x=100 = porta attaccata) durante la conclusione. Ritorna {intent, startX, net, maxBackStep, minX}.
   Usato dal check `ball-motion` (no-boomerang / progressione coerente sulle azioni offensive). */
export async function sampleBallPath(page, gi, { settle = 450, pollMs = 90, windowMs = 1100 } = {}) {
  await page.evaluate(([i, c]) => window.__CPM_FORCE_SIT(i, c), [gi, true]);
  await sleep(settle);
  await page.evaluate(() => { window.__CPM_FROZEN = false; });
  const intent = await page.evaluate(g => (window.__CPM_SITS && window.__CPM_SITS[g] && window.__CPM_SITS[g].intent) || null, gi);
  const bx = () => page.evaluate(() => { const s = (typeof window.__CPM_STATE === 'function') && window.__CPM_STATE(); return s && s.ball ? s.ball.x : null; });
  const start = await bx();
  await page.evaluate(() => window.__CPM_RESOLVE && window.__CPM_RESOLVE(0));
  const xs = []; if (start != null) xs.push(start);
  const end = Date.now() + windowMs;
  while (Date.now() < end) { const x = await bx(); if (x != null) xs.push(x); await sleep(pollMs); }
  let maxBack = 0; for (let i = 1; i < xs.length; i++) { const d = xs[i] - xs[i - 1]; if (d < maxBack) maxBack = d; }
  return { gi, intent, startX: xs.length ? +xs[0].toFixed(1) : null, net: xs.length ? +(xs[xs.length - 1] - xs[0]).toFixed(1) : null,
    maxBackStep: +maxBack.toFixed(1), minX: xs.length ? +Math.min(...xs).toFixed(1) : null, n: xs.length };
}

/* Risolve l'azione k della Situation corrente, attende l'esito, ritorna {outcome, finalState}.
   Lo stato finale è catturato quando la PALLA SI FERMA (l'arco di conclusione — es. gol dopo
   dribbling/build-up — può durare oltre `wait` su HW lento → cattura prematura = falso positivo
   final-state, il flake storico gi=40). Polling fino a settle, cap a settleMax. */
export async function resolveAction(page, k = 0, { wait = 850, settleMax = 2800 } = {}) {
  await page.evaluate(kk => window.__CPM_RESOLVE(kk), k);
  await sleep(wait);
  const outcome = await page.evaluate(() => window.__CPM_OUTCOME);
  let finalState = await page.evaluate(() => window.__CPM_STATE());
  const t0 = Date.now();
  while (Date.now() - t0 < settleMax) {
    await sleep(120);
    const s = await page.evaluate(() => window.__CPM_STATE());
    if (!s || !s.ok || !s.ball || !finalState || !finalState.ball) { if (s) finalState = s; continue; }
    const moved = Math.hypot((s.ball.x || 0) - (finalState.ball.x || 0), (s.ball.y || 0) - (finalState.ball.y || 0));
    finalState = s;
    if (moved < 0.4) break; // palla ferma → stato finale stabile
  }
  return { outcome, finalState };
}

/* Screenshot del SOLO canvas 3D (ignora la sidebar testuale che cambia per situation).
   [7.480.0 collaudo PO sulla SUA macchina] Tre difetti, tutti visti alla prima esecuzione vera fuori da
   questo repo: (a) la clip era ritagliata su un viewport CABLATO a 900 px — giusto per la review, sbagliato
   per chiunque apra una pagina di dimensione diversa, e una clip fuori viewport manda Playwright su un
   percorso di cattura piu' lento; (b) `page.screenshot` girava senza timeout esplicito, quindi ereditava i
   30 s di default e quando la pagina era occupata moriva li'; (c) non ritentava. Ora: clip clampata al
   viewport reale, timeout dichiarato e regolabile (`CPM_SHOT_TIMEOUT`), e un secondo tentativo senza clip
   dopo una pausa — perche' la causa piu' probabile e' un istante di saturazione del render-loop, e un
   istante passa. */
export async function canvasShot(page, opts = {}) {
  const vp = (typeof page.viewportSize === 'function' && page.viewportSize()) || { width: 900, height: 900 };
  const box = await page.evaluate(v => {
    const c = document.querySelector('canvas'); if (!c) return null;
    const r = c.getBoundingClientRect();
    const x = Math.max(0, r.x), y = Math.max(0, r.y);
    return { x, y, width: Math.min(r.width, v.w - x), height: Math.min(r.height, v.h - y) };
  }, { w: vp.width, h: vp.height });
  const timeout = +(process.env.CPM_SHOT_TIMEOUT || opts.timeout || 20000);
  const clip = box && box.width > 10 && box.height > 10 ? { clip: box } : {};
  try { return await page.screenshot({ ...clip, timeout }); }
  catch (e) {
    await sleep(500);
    /* ritentativo SENZA clip: se il primo e' morto sul ritaglio, questo lo aggira; se muore anche lui,
       l'errore sale a chi chiama, che ora sa saltare l'highlight invece di morire (vedi ai-vision-review) */
    return await page.screenshot({ timeout: Math.max(10000, timeout) });
  }
}

/* dHash percettivo 64-bit (16 hex) — robusto al jitter sub-pixel. */
export function dHash(buf) {
  const png = PNG.sync.read(buf); const { width: W, height: H, data } = png; const w = 9, h = 8;
  const gray = new Float64Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.floor(x * W / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * W / w));
    const y0 = Math.floor(y * H / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * H / h));
    let s = 0, n = 0;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const i = (yy * W + xx) * 4; s += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]; n++; }
    gray[y * w + x] = s / n;
  }
  let bits = '';
  for (let y = 0; y < h; y++) for (let x = 0; x < w - 1; x++) bits += (gray[y * w + x] < gray[y * w + x + 1]) ? '1' : '0';
  let hex = ''; for (let i = 0; i < 64; i += 4) hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  return hex;
}
export function hamming(a, b) { if (!a || !b || a.length !== b.length) return 64; let d = 0; for (let i = 0; i < a.length; i++) { let x = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (x) { d += x & 1; x >>= 1; } } return d; }

/* FIRMA DI STATO DETERMINISTICA — il "risultato/hash finale" per seed fissa.
   Usa i target LOGICI (heroTarget, deterministici con __CPM_RESEED) + possessore + camera + conteggi.
   NON include la posa mesh (lerp) né i compagni in drift (validati dai check tolleranti). */
export function stateSig(s) {
  if (!s || !s.ok) return null;
  const ht = s.heroTarget || {}, cn = s.counts || {};
  // solo campi PIENAMENTE deterministici (reseed): target logico eroe + camera + conteggi.
  // NB: il possessore (geometria sul nearest player in drift) NON è deterministico → escluso dalla firma,
  // la sua correttezza è verificata dal check initial-state (palla agganciata all'eroe).
  const base = { htx: ht.x ?? null, hty: ht.y ?? null, cam: !!(s.camera && s.camera.abovePitch), ch: cn.home ?? null, ca: cn.away ?? null };
  // [5.94.0 ARC-1c] campi PURI della Situation (intent/ballState/movesCap dalla probe sitSig):
  // ampliano l'oracolo golden; le posizioni off-ball restano ESCLUSE di proposito (drift wall-clock → flaky).
  if (s.sitSig) { base.it = s.sitSig.it ?? null; base.bs = s.sitSig.bs ?? null; base.mm = s.sitSig.mm ?? null; }
  return base;
}
export const sigStr = sig => (sig ? JSON.stringify(sig) : 'null');
export const sigEq = (a, b) => sigStr(a) === sigStr(b);

/* [giro 698 PO-868] LA FINE VERA DI UNA SCENA FORZATA. Sotto forzatura hl_result non si chiude mai (6.78: campione statico), quindi
   «aspettare l'uscita da hl_result» vuol dire aspettare sempre il proprio tetto. Il gioco pero' sa quando la scena e' finita: e' quando
   l'auto-avanzamento chiama handleContinue (finestra d'esito + attesa della scena 7.461, con __CPM_CINE). src/15 lo segna in
   window.__CPM_FINE698 (solo banco; rosso __CPM_NO_G698). Uso: `const n0 = await fineScena698(page)` PRIMA di __CPM_RESOLVE, poi
   `await fineScena698(page) > n0` (o `fineScena698Dopo(page, n0)` per il record) dice se la scena e' finita. Se la pagina naviga il
   contatore riparte da zero. */
export async function fineScena698(page) { return page.evaluate(() => window.__CPM_FINE698N | 0).catch(() => 0); }
export async function fineScena698Dopo(page, n0) { return page.evaluate((n) => (window.__CPM_FINE698 || []).find(r => r.n > n) || null, n0).catch(() => null); }
