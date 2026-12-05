#!/usr/bin/env node
/* [7.999.138 PO-202, decisione PO 05/10 «correggi entrambe»] GUARDIANO su una partita vera dal salvataggio S12 (autoplay, seme fisso),
   fino al fischio finale. Il tempo fermo delle scene si restituisce TUTTO: al fischio il debito di passi deve essere saldato.
   MISURATO (24 partite per passo): la 7.999.137 giocava 84,5 minuti di motore contro i 94 della simulata; con il fermo sull'occasione
   e il debito senza tetto, pagato fino a 8 passi a battito e prima del fischio, gli avversari tirano 9,7 volte contro le 9,9 del
   brain da solo (erano 6,5). VERDE: debito residuo 0 al fischio e almeno 22 passi pagati. ROSSO (__CPM_NO_TEMPO138): resta debito
   non pagato al fischio, oppure il pagato non copre l'aperto. Uso: node tempo-138.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
/* [giro 625 PO-800] VIVAIO di nomi: dalla 7.999.250 la partita del nome fisso ha meno scene e il vecchio tetto (66 passi) basta per
   caso: il braccio rosso paga tutto (154/154) e il difetto non si vede (treno grande del 5/12 e banco, giro 612). Come il giro 603: si
   gioca prima il ROSSO sul vivaio (nome dell'eroe + suffisso) fino alla prima partita in cui il difetto si vede, poi il VERDE sulla
   STESSA partita. Soglie invariate. CPM_NOME625=<suffisso> gioca solo quel nome. */
const VIVAIO = process.env.CPM_NOME625 != null ? [process.env.CPM_NOME625] : ['', ...Array.from({ length: 11 }, (_, i) => ' T625-' + (i + 1))];
const srv = await startServer(); const b = await launchBrowser(); const esito = {};
const visto = (R) => (R.fase === 'ended' || R.fase === 'ceremony') && (R.residuo > 0 || R.pagato < R.aperto);
async function gioca(rosso, suff) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(s => { window.__CPM_GLB = false; window.__CPM_REC = true; if (s.r) { window.__CPM_NO_TEMPO138 = 1; window.__CPM_NO_P6 = 1; window.__CPM_NO_INT226 = 1; /* [PO-226] e le interazioni a orologio: col sistema nuovo, meno pause, il calendario che faceva vedere il difetto non c'e' piu' (sviluppatrice giro 10) */ /* [giro 77, «instabile: rosso al primo tentativo»] il rosso NON spegne piu' il seme (__CPM_NO_SEME, messo al 7.999.162): senza SEME-a la ripresa dopo ogni scena riceve eroe e pallone RESI dal 3D a tempo reale, quindi la partita del rosso cambiava a ogni giro. MISURATO, stessa build, stesso seme: debito aperto del rosso 264 · 132 · 154 · 198 in quattro corse (cieco 3 su 4: con 6-9 scene a 4 passi a battito il vecchio tetto basta), il verde 132 identico 4 su 4. Col seme acceso il rosso e' riproducibile (3 corse, 308 aperti / 242 pagati, identiche scena per scena) e il tetto di 66 si vede (66 passi persi): oggi il seme da solo NON copre il difetto. */ /* [7.999.148] il rosso rimette anche le scene del catalogo: con le scene del Passo 6 (piu' brevi) il vecchio tetto bastava per caso */ } if (s.g636 && !s.r) window.__CPM_NO_G636 = 1;/* [giro 636 PO-804] CPM_NO_G636=1: il braccio verde col difetto rimesso (fischio dopo l'ultimo highlight senza aspettare il debito): il guardiano deve uscire rosso */ localStorage.setItem('cpm-match-speed', '2')/* [giro 557 PO-748] '4' fuori da MATCH_SPEEDS: il gioco lo riscriveva a 1×; '2' e' il 2× vero */; const c = { ...s }; delete c.r; localStorage.setItem('cpm-v3', JSON.stringify(c)); }, { ...save, player: { ...save.player, name: save.player.name + suff }, r: rosso, g636: !!process.env.CPM_NO_G636 });
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 2021, policy: 'seeded', tickMs: 150 }));
  const t0 = Date.now(); let ph = '';
  while (Date.now() - t0 < 480000) { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph === 'ended' || ph === 'ceremony') break; await sleep(1000); }
  const r = await page.evaluate(() => ({ pagato: window.__CPM_MIN202 | 0, residuo: window.__CPM_DEB202 | 0, aperto: window.__CPM_DEB202T | 0 }));
  const e = { nome: suff || '(fisso)', fase: ph, ...r }; console.log((rosso ? 'rosso ' : 'verde ') + JSON.stringify(e)); await ctx.close(); return e;
}
if (process.env.CPM_SOLO_VERDE625) { for (const suff of VIVAIO) await gioca(false, suff); await b.close(); srv.close(); process.exit(0); }/* [giro 625] solo misura: verde su ogni nome del vivaio */
for (const suff of VIVAIO) { esito.rosso = await gioca(true, suff); if (visto(esito.rosso)) { esito.verde = await gioca(false, suff); break; } }
if (!esito.verde) esito.verde = { fase: 'non giocato', residuo: -1, pagato: 0, aperto: 0 };
await b.close(); srv.close();
const V = esito.verde, R = esito.rosso, g = [];
if (!((V.fase === 'ended' || V.fase === 'ceremony') && V.residuo === 0 && V.pagato >= 22 && V.pagato >= V.aperto)) g.push('verde: debito non saldato al fischio ' + JSON.stringify(V));
if (!visto(R)) g.push('rosso: il difetto non si vede ' + JSON.stringify(R));
if (g.length) { console.log('❌ tempo-138'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ tempo-138 verde (e il rosso si vede)');
