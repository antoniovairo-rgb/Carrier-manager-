#!/usr/bin/env node
/* [giro 484 · PO-711] GUARDIANO home-484 — appena cambia il club la presentazione e' la PRIMA cosa della Home.
   PO (7.999.220, al telefono, appena passato in prestito): la card «Presentazione · <club> — Il flash dei fotografi — Vai in sala
   stampa» stava sotto la scheda giocatore (eroe-v2) e i riquadri Fiducia/Popolarita' (gradini235-home): «Deve essere in primo piano
   appena cambio squadra!».
   Gioco vero (?cpmtest=1), salvataggio sintetico del giro 199 in PRESTITO (loan.parentClub, presentedClub assente), al telefono
   412x915 e al PC 1366x768:
     P) la card presentazione484 c'e', comincia sopra la piega, e sta SOPRA la scheda giocatore, i riquadri Fiducia/Popolarita', il
        tasto principale (avanza23, se c'e') e la sezione «Da decidere» (scelte199, se c'e'); nessun riquadro largo della Home le sta
        sopra (il primo [data-cpm] visibile sotto le schede e' lei); il tocco su «Vai in sala stampa» apre la sala stampa;
     F) a presentazione fatta (presentedClub = club attuale) la card sparisce.
   Rosso window.__CPM_NO_G484 (= Home di prima: card dopo forma/fiducia) → DEVE essere bocciato su P.
   «Non giudicato» (un elemento non trovato) = rosso. Zero errori di pagina. Foto in docs/collaudo-po/484-*.png.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node home-484.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { salva, apri } from './misura-199.mjs';

const FOTO = path.join(ROOT, 'docs', 'collaudo-po'); fs.mkdirSync(FOTO, { recursive: true });
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const VISTE = [['telefono', 412, 915], ['pc', 1366, 768]];
/* club inventato del banco: in prestito dal club del giro 199 */
const NUOVO = { id: 'ala484', n: 'FC Costa Alta', a: 'CAL', p: 62, c: '#0ea5e9', c2: '#ffffff', nat: '🏳️', lg: 'Premier Division' };
const PARENT = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 90, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' };
const prestito = (over = {}) => salva({ club: NUOVO, loan: { parentClub: PARENT, untilSeason: 3, weeks: 20 }, sponsorDecl: { tier: 'locale', season: 3 }, ...over });

async function misura(page) {
  return page.evaluate(() => {
    for (const el of document.querySelectorAll('*')) if (el.scrollTop) el.scrollTop = 0; window.scrollTo(0, 0);
    const vis = (sel) => [...document.querySelectorAll(sel)].filter(x => x.offsetParent !== null)[0] || null;
    const top = (el) => el ? Math.round(el.getBoundingClientRect().top) : null;
    const pres = vis('[data-cpm="presentazione484"]');
    const tasto = pres ? [...pres.querySelectorAll('button')].find(b => /sala stampa/i.test(b.innerText || '')) : null;
    return { H: window.innerHeight, pres: top(pres), testo: pres ? pres.innerText.replace(/\s+/g, ' ').slice(0, 80) : null,
      tasto: !!tasto, eroe: top(vis('[data-cpm="eroe-v2"]')), gradini: top(vis('[data-cpm="gradini235-home"]')),
      avanza: top(vis('[data-cpm="avanza23"]')), scelte: top(vis('[data-cpm="scelte199"]')) };
  });
}
function giudica(m) {
  if (m.pres == null) return [false, 'non giudicato: card presentazione484 assente'];
  if (m.eroe == null) return [false, 'non giudicato: scheda giocatore (eroe-v2) assente'];
  if (!m.tasto) return [false, 'tasto «Vai in sala stampa» assente'];
  if (!(m.pres < m.H)) return [false, `presentazione sotto la piega (${m.pres} >= ${m.H})`];
  for (const [k, v] of [['scheda giocatore', m.eroe], ['Fiducia/Popolarità', m.gradini], ['tasto principale', m.avanza], ['Da decidere', m.scelte]])
    if (v != null && !(m.pres < v)) return [false, `presentazione@${m.pres} non sopra ${k}@${v}`];
  return [true, `presentazione@${m.pres} · eroe@${m.eroe} · gradini@${m.gradini} · avanza@${m.avanza} · scelte@${m.scelte} · H ${m.H}`];
}

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
try {
  for (const [rosso, flags] of [[false, []], [true, ['__CPM_NO_G484']]]) {
    console.log(rosso ? '\nROSSO __CPM_NO_G484 (Home di prima): deve essere bocciato' : 'VERDE');
    for (const [nome, w, h] of VISTE) {
      const a = await apri(browser, port, prestito(), flags, w, h);
      await a.page.evaluate(() => { try { window.__CPM_CAREER.goTab('dashboard'); window.__CPM_CAREER.dismiss(); } catch (e) {} }); await sleep(600);
      const m = await misura(a.page);
      await a.page.screenshot({ path: path.join(FOTO, `484-${rosso ? 'prima' : 'dopo'}-${nome}.png`) });
      let [v, msg] = giudica(m);
      console.log(`    ${nome}: «${m.testo}» · errori ${a.errors.length}`);
      if (!rosso && v) { /* il tocco apre ancora la sala stampa */
        await a.page.locator('[data-cpm="presentazione484"] button').filter({ hasText: /sala stampa/i }).first().click(); await sleep(800);
        const aperta = await a.page.evaluate(() => /Benvenuto a/i.test(document.body.innerText || ''));
        if (!aperta) { v = false; msg = 'il tocco su «Vai in sala stampa» non apre la sala stampa'; }
      }
      if (!rosso) ok(v && !a.errors.length, `${nome} P verde: ${msg}${a.errors.length ? ' · errori ' + a.errors.join(' | ') : ''}`); else ok(!v, `${nome} P rosso bocciato (${msg})`);
      await a.page.close();
      if (!rosso) { /* F: a presentazione fatta la card sparisce */
        const b = await apri(browser, port, prestito({ presentedClub: NUOVO.id }), flags, w, h);
        await sleep(400); const mf = await misura(b.page);
        ok(mf.pres == null && mf.eroe != null && !b.errors.length, `${nome} F: presentazione fatta → card ${mf.pres == null ? 'assente' : 'ANCORA @' + mf.pres} · eroe@${mf.eroe}`);
        await b.page.close();
      }
    }
  }
} finally { await browser.close(); srv.close(); }
console.log(fails.length ? `\n❌ home-484 ROSSO (${fails.length}): ${fails.join(' · ')}` : '\n✅ home-484 VERDE — dopo il cambio di club la presentazione e\' la prima cosa della Home; rosso __CPM_NO_G484 bocciato');
process.exit(fails.length ? 1 : 0);
