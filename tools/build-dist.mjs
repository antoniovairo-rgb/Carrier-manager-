#!/usr/bin/env node
/* ============================================================================
   CPM — BUILD DI PACKAGING (roadmap Play Store 1.1 + 1.2)
   ----------------------------------------------------------------------------
   Produce dist/index.html SELF-CONTAINED e OFFLINE per il packaging (Capacitor/AAB):
     • 1.1 PRECOMPILA il JSX offline (@babel/standalone, preset react) → niente Babel-in-browser
     • 1.2 INLINE React/ReactDOM/Three/GLTFLoader/SkeletonUtils dai node_modules locali → niente CDN
   Il SORGENTE (CARRIER-MANAGER-AV.html) resta INVARIATO: questa è una build separata.
   Le librerie locali sono le devDependencies del gate (tests/visual/node_modules), versioni esatte
   che il sorgente fissa (react/react-dom 18.2.0, three 0.128.0, @babel/standalone 7.23.6).
   ============================================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NM = path.join(ROOT, 'tests', 'visual', 'node_modules');
const require = createRequire(import.meta.url);
const Babel = require(path.join(NM, '@babel', 'standalone'));
const SRC = path.join(ROOT, 'CARRIER-MANAGER-AV.html');
/* [7.999.11] --web: la STESSA build precompilata per il sito (GitHub Pages), senza il flag della build store — taccuino di collaudo,
   feature AI e strumenti restano come nella versione sorgente. Misurato: avvio fino alla home 6,9 s → 0,3 s, memoria JS 80 → 6 MB
   (collaudo PO: «si riavvia l'app quando la metto pochi secondi in background» — Android chiude le schede che pesano). */
const WEB = process.argv.includes('--web');
/* [giro 237 PO-502] --babel-browser: ritirata DICHIARATA (e braccio rosso del guardiano web-237). Produce la pagina web SENZA
   tradurre il JSX: tiene il blocco <script type="text/babel"> e inlina babel-standalone, cioe' come il sorgente. Scrive in
   dist-web-babel/ (mai in dist-web/, che e' quella che il deploy pubblica). Solo con --web. */
const BABEL_BROWSER = WEB && process.argv.includes('--babel-browser');
const DIST = path.join(ROOT, WEB ? (BABEL_BROWSER ? 'dist-web-babel' : 'dist-web') : 'dist');
const lib = p => fs.readFileSync(path.join(NM, p), 'utf8');

const t0 = Date.now();
let html = fs.readFileSync(SRC, 'utf8');
const srcKB = (Buffer.byteLength(html) / 1024) | 0;

// ---- 1.1 — estrai e PRECOMPILA il blocco JSX (<script type="text/babel">) ----
const BABEL_TAG = '<script type="text/babel" data-presets="react">';
const bStart = html.indexOf(BABEL_TAG);
if (bStart < 0) { console.error('FATAL: blocco <script type="text/babel"> non trovato'); process.exit(1); }
const contentStart = bStart + BABEL_TAG.length;
const bClose = html.lastIndexOf('</script>'); // il blocco babel è l'ultimo script (subito prima di </body>)
if (bClose <= contentStart) { console.error('FATAL: chiusura </script> del blocco babel non trovata'); process.exit(1); }
const jsx = html.slice(contentStart, bClose);
console.log(`JSX estratto: ${(Buffer.byteLength(jsx) / 1024) | 0} KB → transpilazione...`);
let compiled;
if (BABEL_BROWSER) { compiled = null; console.log('--babel-browser: JSX NON tradotto (ritirata dichiarata, giro 237)'); }
else try { compiled = Babel.transform(jsx, { presets: ['react'], compact: false, comments: false, sourceMaps: false }).code; }
catch (e) { console.error('FATAL: transpilazione Babel fallita:', e.message); process.exit(1); }
if (compiled != null) console.log(`JSX transpilato: ${(Buffer.byteLength(compiled) / 1024) | 0} KB`);

// ---- 1.2 — inline delle librerie locali al posto delle CDN ----
// blocco CDN: dal commento BL-01 (riga ~60) fino al fallback babel (riga ~70). Lo sostituiamo con i bundle locali inline.
const cdnStart = html.indexOf('<!-- 5.39.1 (BL-01)');
const cdnEndAnchor = "document.write('<script src=\"https://cdn.jsdelivr.net/npm/@babel/standalone";
const cdnEndLine = html.indexOf(cdnEndAnchor);
if (cdnStart < 0 || cdnEndLine < 0) { console.error('FATAL: blocco CDN non individuato (ancore cambiate?)'); process.exit(1); }
const cdnEnd = html.indexOf('</script>', cdnEndLine) + '</script>'.length;
const inlined = [
  '<!-- BUILD PACKAGING: librerie inline dai node_modules locali (offline, niente CDN). Babel-standalone RIMOSSO: JSX precompilato. -->',
  `<script>${lib('react/umd/react.production.min.js')}</script>`,
  `<script>${lib('react-dom/umd/react-dom.production.min.js')}</script>`,
  `<script>${lib('three/build/three.min.js')}</script>`,
  `<script>${lib('three/examples/js/loaders/GLTFLoader.js')}</script>`,
  `<script>${lib('three/examples/js/utils/SkeletonUtils.js')}</script>`,
  ...(BABEL_BROWSER ? [`<script>${lib('@babel/standalone/babel.min.js')}</script>`] : []),
].join('\n');

// ---- assembla la dist (sostituzioni dalla FINE verso l'INIZIO per non invalidare gli indici) ----
if (!BABEL_BROWSER) html = html.slice(0, bStart) + '<script>\n' + compiled + '\n</script>' + html.slice(bClose + '</script>'.length);
html = html.slice(0, cdnStart) + inlined + html.slice(cdnEnd);
// 1.6 — flag BUILD STORE: disattiva la feature AI (zero chiamate esterne, Data Safety "nessun dato").
// 6 — STORAGE NATIVO anti-eviction: SOLO in app Capacitor nativa fornisce window.storage backed by
//     @capacitor/preferences (il wrapper `storage` del gioco lo usa già al posto di localStorage, che
//     su WebView può essere soggetto a eviction). No-op nel browser/gate (window.Capacitor assente).
const _headInject = '<head>\n'
  + (WEB ? '' : '<script>window.__CPM_STORE_BUILD=true;/* build store offline: feature AI disattivata (roadmap 1.6) */</script>\n')
  + '<script>(function(){try{var C=window.Capacitor;if(C&&C.isNativePlatform&&C.isNativePlatform()&&typeof C.registerPlugin==="function"){var P=C.registerPlugin("Preferences");window.storage={set:function(k,v){return P.set({key:k,value:v});},get:function(k){return P.get({key:k});},delete:function(k){return P.remove({key:k});}};}}catch(e){}})();/* storage nativo anti-eviction (roadmap 6) */</script>';
html = html.replace('<head>', _headInject);

// ---- scrivi dist + copia assets/ e sw.js ----
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'index.html'), html);
const assetsSrc = path.join(ROOT, 'assets');
/* [giro 39 — PO-171] il CH38 vero (footballer*.glb + anim-*.glb in radice di assets/, 11,3 MB) non lo carica piu' nessuna scena:
   resta nel repo per i varchi di prova (__CPM_NO_CH38_PREFETCH, __CPM_SETBODY907) ma non entra nel pacchetto store.
   CPM_DIST_CON_CH38=1 lo rimette. Il corpo «regular» (korward-regular-*) resta: la partita lo monta ancora. */
const CON_CH38 = !!process.env.CPM_DIST_CON_CH38;
const _ch38Dist = /[\\/]assets[\\/](footballer[a-z-]*\.glb|anim-[a-z-]+\.glb)$/;
let _ch38Esclusi = 0;
/* [giro 116 — PO-322] file che il gioco NON referenzia: fuori dal pacchetto store.
   (a) assets/source/ = sorgenti d'autore (originali CGTrader tutti tolti il 13/11: FBX/OBJ/TEXTURES.zip col giro 184, .blend e CHARACTER.glb su decisione PO) — nessuna riga di src/ li apre,
       solo gli script Python di tools/ (render offline); distribuirli in un AAB e' anche un rischio di licenza.
   (b) README.md dentro assets/ (documentazione).
   (c) elenco ESPLICITO di file di assets/ il cui nome non compare in nessun sorgente (src/, CARRIER-MANAGER-AV.html, sw.js): misurato con
       grep del nome; i file a nome COSTRUITO a runtime (portraits/, avatar-N, anim-*, hair-colors/, korward-regular-*) restano TUTTI.
   CPM_DIST_CON_SORGENTI=1 rimette tutto. Dopo la copia, controllo: ogni './assets/...' letterale della pagina deve esistere nella dist. */
const CON_SORGENTI = !!process.env.CPM_DIST_CON_SORGENTI;
const _srcDist = /[\\/]assets[\\/]source([\\/]|$)|[\\/]assets[\\/].*README\.md$|[\\/]assets[\\/](hyper-casual-korward-(animated|football|football-(black|brown|red))\.glb|cgtrader-review-lod[12]\.glb|cgtrader-unreal-axis-[a-z-]+\.glb|cgtrader-ajax-shirt-review\.png|hero-highlight-portrait-v1\.(png|webp))$/;   /* [giro 180c] clip Rohr: fuori finche' il gioco non le carica (decisione madre 180b §6.4) · [giro 240 PO-499, decisione PO «Posa ora, clip nella 197»] ORA IL GIOCO LE CARICA (saluto della serata di presentazione, src/16 _salutoClip240): assets/cgtrader-clip-rohr.glb ENTRA nel pacchetto. Licenza registrata in docs/governo/CREDITI-fonti.md; gli ORIGINALI Rohr restano fuori (riga _origDist qui sotto) */
let _srcEsclusi = 0;
/* [giro 184 — PO-374, decisione PO 12/11 «Toglierli dal repo»] gli ORIGINALI dei pacchetti di terzi (CGTrader, Mixamo, Anderson
   Rohr: FBX, OBJ/MTL, BVH, uasset, zip/7z/rar, cartella originals/, nomi *_ue5/*_iclone) non entrano MAI nel pacchetto, nemmeno con
   CPM_DIST_CON_SORGENTI=1: la licenza ne vieta la ridistribuzione. Gli originali CGTrader sono stati tolti dal repo il 13/11
   (restano nella storia git, nessun force push); questa riga e' la rete se un file del genere ricomparisse. Guardiano licenze-184. */
const _origDist = /[\\/]originals([\\/]|$)|\.(fbx|obj|mtl|bvh|uasset|zip|7z|rar)$/i;
const _origNome = /(_ue5|_iclone)\.[a-z0-9]+$/i;
let _origEsclusi = 0;
const _sz = s => { const st = fs.statSync(s); if (!st.isDirectory()) return st.size; let t = 0; for (const f of fs.readdirSync(s)) t += _sz(path.join(s, f)); return t; };
if (fs.existsSync(assetsSrc)) fs.cpSync(assetsSrc, path.join(DIST, 'assets'), { recursive: true,
  filter: s => {
    if (_origDist.test(s) || _origNome.test(s)) { _origEsclusi += _sz(s); return false; }   /* [giro 184] mai, nemmeno con CPM_DIST_CON_SORGENTI */
    if (!CON_CH38 && _ch38Dist.test(s)) { _ch38Esclusi += fs.statSync(s).size; return false; }
    if (!CON_SORGENTI && _srcDist.test(s)) { _srcEsclusi += _sz(s); return false; }
    return true; } });
console.log(`CH38 escluso dal pacchetto: ${(_ch38Esclusi / 1048576).toFixed(2)} MB${CON_CH38 ? ' (CPM_DIST_CON_CH38: incluso)' : ''}`);
if (_origEsclusi) console.log(`Originali di pacchetti di terzi esclusi: ${(_origEsclusi / 1048576).toFixed(2)} MB (sempre)`);
console.log(`Sorgenti/non referenziati esclusi: ${(_srcEsclusi / 1048576).toFixed(2)} MB${CON_SORGENTI ? ' (CPM_DIST_CON_SORGENTI: inclusi)' : ''}`);
{ const miss = new Set(); for (const m of html.matchAll(/['"`]\.\/(assets\/[A-Za-z0-9_./-]+\.(?:glb|png|webp|jpg|jpeg|json|wav|mp3|ogg|js))['"`]/g)) if (!fs.existsSync(path.join(DIST, m[1])) && (CON_CH38 || !_ch38Dist.test('/' + m[1]))) miss.add(m[1]); /* CH38 e' escluso di proposito (giro 39) */
  if (miss.size) { console.error('FATAL: file referenziati dalla pagina ma assenti dalla dist:\n  ' + [...miss].join('\n  ')); process.exit(3); } }
/* [7.310.1] la dist copiava SOLO sw.js: manifest e icone PWA restavano fuori, e la pagina — che le
   referenzia con <link rel="manifest"> e <link rel="icon"> — chiedeva `icon-192.png` a ogni avvio
   ottenendo un 404 (misurato con validate-dist: unico errore di console della build offline).
   Nella WebView Capacitor e' una richiesta fallita a ogni lancio; se la dist viene servita come PWA
   e' proprio l'installabilita' a saltare, perche' il manifest non c'e'. */
for (const f of ['sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) { const s = path.join(ROOT, f); if (fs.existsSync(s)) fs.copyFileSync(s, path.join(DIST, f)); }

/* [giro 923 PO-636] AVVISO DI AGGIORNAMENTO: il sito pubblica accanto alla pagina un file minuscolo con la versione di questa build.
   La pagina gia' aperta lo rilegge (senza cache) e, se e' piu' nuova della sua, offre «Aggiorna». Solo la build WEB (lo store
   si aggiorna da Play, e li' non c'e' un sito da rileggere). La versione e' quella scritta nel sorgente: nessun secondo posto da tenere allineato. */
if (WEB && !BABEL_BROWSER) {
  const _v923 = (fs.readFileSync(path.join(ROOT, 'CARRIER-MANAGER-AV.html'), 'utf8').match(/const GAME_VERSION="([0-9.]+)"/) || [])[1];
  if (!_v923) { console.error('FATAL: GAME_VERSION non trovata, impossibile scrivere version.json'); process.exit(3); }
  fs.writeFileSync(path.join(DIST, 'version.json'), JSON.stringify({ versione: _v923 }) + '\n');
}

const outKB = (Buffer.byteLength(html) / 1024) | 0;
const hasCDN = /https?:\/\/(cdnjs|cdn\.jsdelivr)/.test(html);
const hasBabelTag = html.includes('type="text/babel"');
console.log(`\n=== BUILD DIST ===`);
console.log(`sorgente ${srcKB}KB → dist/index.html ${outKB}KB · assets copiati: ${fs.existsSync(path.join(DIST, 'assets'))} · manifest+icone: ${['manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'].every(f => fs.existsSync(path.join(DIST, f)))}`);
console.log(`CDN residue: ${hasCDN ? '❌ ANCORA PRESENTI' : '✅ nessuna'} · Babel-in-browser: ${hasBabelTag ? '❌ ancora presente' : '✅ rimosso (JSX precompilato)'}`);
console.log(`tempo ${((Date.now() - t0) / 1000).toFixed(1)}s`);
if (hasCDN || (hasBabelTag && !BABEL_BROWSER)) process.exit(2);
if (BABEL_BROWSER) { console.log('⚠️ dist-web-babel: Babel nel browser (solo ritirata/prova del rosso, NON da pubblicare)'); process.exit(0); }
console.log('✅ dist offline pronta per il packaging (1.3 Capacitor)');
