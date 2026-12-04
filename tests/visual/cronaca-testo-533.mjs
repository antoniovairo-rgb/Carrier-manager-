#!/usr/bin/env node
/* [giro 533 · PO-732] LA CRONACA NON SI TAGLIA COL TESTO GRANDE.
   Dal giro 513: chi ha il carattere di sistema al 200% (telefono 375 px) vede il sottopancia della cronaca
   (data-cpm="com661", src/15) tagliato a tre righe (-webkit-line-clamp 3) e perde la fine della frase.
   testo-grande-400 lo vedeva solo a lotteria, secondo la riga di cronaca presente al momento della foto.

   COME MISURA (deterministica): prende dal sorgente la riga PIU' LUNGA del repertorio della cronaca (BG_MATCH,
   src/05), ne riempie i segnaposto con cognomi lunghi, la forza nel sottopancia con __CPM_HUD_FORCE insieme a
   una voce del mister e, per ogni larghezza (360/375/412) e scala del testo (100/130/200%, `text-size-adjust`
   sulla radice come testo-grande-400), legge sui rettangoli del DOM:
     tagliato   — il testo della riga ha scrollHeight > clientHeight + 1 (righe nascoste dal taglio);
     voci       — intersezione fra il sottopancia e la colonna delle voci (data-cpm="voci") > 0 px²;
     fuori      — la cima del sottopancia sopra il bordo alto dello schermo.
   Ogni misura controlla che la riga in pagina sia QUELLA forzata e che la scala sia davvero in pagina
   (corpo del testo / corpo a 100% = scala ± 3%); altrimenti la misura e' «non giudicata» = rosso.

   VERDE: tutte le misure giudicate, nessun taglio, nessuna sovrapposizione con le voci, nulla fuori schermo.
   ROSSO (prova che il guardiano vede): CPM_ROSSO533=1 accende window.__CPM_NO_G533 (torna il taglio a tre
   righe): deve trovare almeno un taglio a 200% e uscire 1 — il braccio rosso esce 0 se il guardiano ha visto.

   Uso: npm run cronaca-testo-533   [CPM_ROSSO533=1] [CPM_LARG=375]
*/
import fs from 'node:fs';
import path from 'node:path';

if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, ROOT } = await import('./lib/harness.mjs');

const ROSSO = process.env.CPM_ROSSO533 === '1';
const LARG = (process.env.CPM_LARG || '360,375,412').split(',').map(Number);
const ALT = { 360: 780, 375: 812, 412: 915 };
const SCALE = [100, 130, 200];

/* la riga piu' lunga del repertorio, letta dal sorgente (cresce col repertorio) */
const src = fs.readFileSync(path.join(ROOT, 'src', '05-cronaca-stadi-formazioni.jsx'), 'utf8');
const righe = []; { const re = /\btxt:\s*"((?:[^"\\]|\\.)+)"/g; let m; while ((m = re.exec(src))) righe.push(JSON.parse('"' + m[1] + '"')); }
if (!righe.length) { console.log('❌ repertorio non trovato in src/05'); console.log('ESITO cronaca-testo-533: uscita 1 · MOTIVO non giudicato'); process.exit(1); }
const NOMI = { H: 'Castellammare', H2: 'Bonaventura', H3: 'Santangelo', A: 'Wojciechowski', GKH: 'Abbondanzieri', GKA: 'Vandenbroucke' };
const riempi = t => t.replace(/\{(\w+)\}/g, (_, k) => NOMI[k] || 'Montecatini');
righe.sort((a, b) => riempi(b).length - riempi(a).length);
const RIGA = riempi(righe[0]);
console.log(`cronaca-testo-533 · ${ROSSO ? 'BRACCIO ROSSO (__CPM_NO_G533)' : 'braccio verde'} · repertorio ${righe.length} righe · la piu' lunga ${RIGA.length} caratteri:\n  «${RIGA}»`);

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: LARG[0], height: ALT[LARG[0]] || 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 120)));
await installCdnRoutes(page);
await page.addInitScript(r => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G533 = true; }, ROSSO);
await openMatch(page, port, { skipLoadAll: true, name: 'Cronaca Grande' });
await page.waitForFunction(() => { try { return window.__CPM_PHASE() === 'playing'; } catch (e) { return false; } }, null, { timeout: 60000 }).catch(() => {});

async function scala(pc) {
  await page.evaluate(pc => {
    let st = document.getElementById('__g533'); if (!st) { st = document.createElement('style'); st.id = '__g533'; document.head.appendChild(st); }
    st.textContent = `html{-webkit-text-size-adjust:${pc}%!important;text-size-adjust:${pc}%!important}*,*::before,*::after{transition:none!important;animation:none!important}`;
  }, pc);
}
const MISURA = riga => {
  const com = document.querySelector('[data-cpm="com661"]'); if (!com) return { assente: true };
  const testo = com.querySelector('[data-cpm="com661-testo"]') || [...com.querySelectorAll('div')].filter(d => !d.querySelector('div')).sort((a, b) => (b.textContent || '').length - (a.textContent || '').length)[0];
  if (!testo) return { assente: true };
  const r = com.getBoundingClientRect(); const vr = ['voci', 'panchina'].map(k => document.querySelector(`[data-cpm="${k}"]`)).filter(Boolean).map(n => n.getBoundingClientRect()).filter(b => b.height > 0)
    .reduce((a, b) => !a ? { top: b.top, bottom: b.bottom, left: b.left, right: b.right, height: b.height } : { top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom), left: Math.min(a.left, b.left), right: Math.max(a.right, b.right), height: 1 }, null);
  const inter = vr && vr.height > 0 ? Math.max(0, Math.min(r.bottom, vr.bottom) - Math.max(r.top, vr.top)) * Math.max(0, Math.min(r.right, vr.right) - Math.max(r.left, vr.left)) : 0;
  const lgN = document.querySelector('[data-cpm="linguette918"]'); const lg = lgN ? lgN.getBoundingClientRect() : null;
  const pan = lg && lg.height > 0 ? Math.max(0, Math.min(r.bottom, lg.bottom) - Math.max(r.top, lg.top)) * Math.max(0, Math.min(r.right, lg.right) - Math.max(r.left, lg.left)) : 0;
  const saN = document.querySelector('[data-cpm="salta"]'); const sa = saN ? saN.getBoundingClientRect() : null;
  const sal = sa && sa.height > 0 ? Math.max(0, Math.min(r.bottom, sa.bottom) - Math.max(r.top, sa.top)) * Math.max(0, Math.min(r.right, sa.right) - Math.max(r.left, sa.left)) : 0;
  const fs = parseFloat(getComputedStyle(testo).fontSize), lh = parseFloat(getComputedStyle(testo).lineHeight) || fs * 1.32;
  return { k: testo.dataset.scala533 || '-', suo: (testo.textContent || '').trim() === riga.trim(), fs, righe: Math.round(testo.scrollHeight / lh), visibili: Math.round(testo.clientHeight / lh),
    tagliato: testo.scrollHeight > testo.clientHeight + 1, top: Math.round(r.top), bottom: Math.round(r.bottom), vTop: vr ? Math.round(vr.top) : null, vBot: vr ? Math.round(vr.bottom) : null, voci: Math.round(inter), H: innerHeight,
    lgBot: lg && lg.height > 0 ? Math.round(lg.bottom) : null, pannello: Math.round(pan), saTop: sa && sa.height > 0 ? Math.round(sa.top) : null, salta: Math.round(sal) };
};

const esiti = []; const nonGiudicate = [];
/* due scene: gioco normale, e «uscito dal campo» (__CPM_FORCE_SUBOFF: tasto Salta, colonna delle voci e sottopancia
   alzati di 46 px, 7.543/7.899) — l'unica in cui la fascia bassa ha un terzo occupante */
for (const scena of ['gioco', 'uscito'])
for (const w of LARG) {
  if (scena === 'uscito' && w === LARG[0]) { await page.evaluate(() => { try { window.__CPM_FORCE_SUBOFF && window.__CPM_FORCE_SUBOFF(); } catch (e) {} }); await sleep(700); }
  await page.setViewportSize({ width: w, height: ALT[w] || 812 });
  let base = null;
  for (const pc of SCALE) {
    await scala(pc);
    let m = null;
    for (let tent = 0; tent < 6; tent++) {
      await page.waitForFunction(() => { try { return window.__CPM_PHASE() === 'playing'; } catch (e) { return false; } }, null, { timeout: 90000 }).catch(() => {});
      await page.evaluate(riga => window.__CPM_HUD_FORCE && window.__CPM_HUD_FORCE({ com: riga, coach: '«Stringete le linee e ripartite!»' }), RIGA);
      await sleep(450);
      m = await page.evaluate(MISURA, RIGA).catch(e => ({ errore: String(e.message).slice(0, 80) }));
      if (m && m.suo) break;
    }
    if (!m || m.assente || m.errore || !m.suo) { nonGiudicate.push(`${scena} ${w}/${pc}%: ${!m ? 'niente misura' : m.assente ? 'sottopancia assente' : m.errore || 'la riga in pagina non e\' quella forzata'}`); continue; }
    if (pc === 100) base = m.fs / (parseFloat(m.k) || 1);
    else if (!base || Math.abs(m.fs / (parseFloat(m.k) || 1) / base - pc / 100) > 0.03 * pc / 100) { nonGiudicate.push(`${scena} ${w}/${pc}%: corpo ${m.fs} contro ${base} a 100% — la scala non e' in pagina`); continue; }
    const dif = [m.tagliato ? `TAGLIATO (${m.visibili} righe su ${m.righe})` : null, m.voci > 0 ? `SOPRA LE VOCI (${m.voci} px²)` : null, m.pannello > 0 ? `SOPRA IL PANNELLO (${m.pannello} px²)` : null, m.salta > 0 ? `SOPRA IL TASTO SALTA (${m.salta} px²)` : null, m.top < 0 ? `FUORI (cima ${m.top})` : null].filter(Boolean);
    esiti.push({ scena, w, pc, ...m, dif });
    console.log(`  ${scena.padEnd(6)} ${w}px ${String(pc).padStart(3)}% · corpo ${m.fs.toFixed(1)} (x${m.k}) · righe ${m.righe} (visibili ${m.visibili}) · sottopancia ${m.top}-${m.bottom} · voci ${m.vTop}-${m.vBot} · fondo pannello ${m.lgBot}${m.saTop != null ? ' · cima Salta ' + m.saTop : ''} · ${dif.length ? '❌ ' + dif.join(' · ') : 'ok'}`);
    if (pc === 200 && w === 375 && scena === 'gioco') { try { await page.screenshot({ path: path.join(ROOT, 'tests', 'visual', 'out', `cronaca-533-${ROSSO ? 'rosso' : 'verde'}-375-200.png`) }); } catch (_e) {} }
  }
  await scala(100);
}
await browser.close(); srv.close();
if (errori.length) console.log(`errori di pagina: ${errori.length} → ${errori.slice(0, 3).join(' | ')}`);
nonGiudicate.forEach(n => console.log(`  ⚠️ non giudicata: ${n}`));
const tagli = esiti.filter(e => e.tagliato).length, sopra = esiti.filter(e => e.voci > 0 || e.pannello > 0 || e.salta > 0).length, fuori = esiti.filter(e => e.top < 0).length;
const salte = esiti.filter(e => e.scena === 'uscito' && e.saTop != null).length;
console.log(`misure ${esiti.length} · non giudicate ${nonGiudicate.length} · tagliate ${tagli} · sopra voci/pannello/Salta ${sopra} · fuori schermo ${fuori} · scene «uscito» col tasto Salta ${salte}`);
if (ROSSO) {
  const vede = tagli > 0 && esiti.some(e => e.tagliato && e.pc === 200);
  console.log(vede ? '✅ prova del rosso: col taglio a tre righe il guardiano trova la riga tagliata a 200%' : '❌ prova del rosso fallita: il guardiano non vede il taglio');
  console.log(`ESITO cronaca-testo-533 (rosso): uscita ${vede ? 0 : 1}`); process.exit(vede ? 0 : 1);
}
const ok = nonGiudicate.length === 0 && esiti.length === 2 * LARG.length * SCALE.length && salte === LARG.length * SCALE.length && tagli === 0 && sopra === 0 && fuori === 0 && errori.length === 0;
console.log(ok ? '✅ la riga piu\' lunga si legge intera a ogni scala e larghezza, senza toccare le voci' : '❌ cronaca tagliata, sopra le voci, fuori schermo o misura non giudicata');
console.log(`ESITO cronaca-testo-533: uscita ${ok ? 0 : 1}`);
process.exit(ok ? 0 : 1);
