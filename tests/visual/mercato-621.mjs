#!/usr/bin/env node
/* [giro 621 · PO-795] GUARDIANO mercato-621 — quando compare, il riquadro del mercato invernale e' in cima alla Home.
   PO (5/12, al telefono): il riquadro «Mercato invernale aperto — fino alla settimana 23 · Vai dal procuratore» stava sotto la
   scheda giocatore (eroe-v2) e i riquadri Fiducia/Popolarita' (gradini235-home): «Deve essere in primo piano quando compare».
   Gioco vero (?cpmtest=1), salvataggio sintetico del giro 199 (pro, sotto contratto) alle settimane 19 (apertura) e 23 (ultima),
   al telefono 412x915 e al PC 1366x768:
     P) la card mercato621 c'e', comincia sopra la piega e sta SOPRA la scheda giocatore, i riquadri Fiducia/Popolarita' e il tasto
        principale (avanza23); il testo e' quello di prima; il tocco su «Vai dal procuratore» apre la scheda Agente;
     F) alla settimana 30 (fuori finestra) la card non c'e'.
   Rosso window.__CPM_NO_G621 (= Home di prima: card dopo forma/fiducia) → DEVE essere bocciato su P.
   «Non giudicato» (un elemento non trovato) = rosso. Zero errori di pagina. Foto in docs/collaudo-po/621-*.png.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node mercato-621.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { salva, apri } from './misura-199.mjs';

const FOTO = path.join(ROOT, 'docs', 'collaudo-po'); fs.mkdirSync(FOTO, { recursive: true });
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const VISTE = [['telefono', 412, 915], ['pc', 1366, 768]];
const SETT = [[19, /Mercato invernale aperto/i], [23, /Ultima settimana di mercato/i]];
const base = (week) => salva({ week, sponsorDecl: { tier: 'locale', season: 3 } });

async function misura(page) {
  return page.evaluate(() => {
    for (const el of document.querySelectorAll('*')) if (el.scrollTop) el.scrollTop = 0; window.scrollTo(0, 0);
    const vis = (sel) => [...document.querySelectorAll(sel)].filter(x => x.offsetParent !== null)[0] || null;
    const top = (el) => el ? Math.round(el.getBoundingClientRect().top) : null;
    const merc = vis('[data-cpm="mercato621"]');
    const tasto = merc ? [...merc.querySelectorAll('button')].find(b => /Vai dal procuratore/i.test(b.innerText || '')) : null;
    return { H: window.innerHeight, merc: top(merc), testo: merc ? merc.innerText.replace(/\s+/g, ' ').slice(0, 90) : null,
      tasto: !!tasto, eroe: top(vis('[data-cpm="eroe-v2"]')), gradini: top(vis('[data-cpm="gradini235-home"]')),
      avanza: top(vis('[data-cpm="avanza23"]')) };
  });
}
function giudica(m, re) {
  if (m.merc == null) return [false, 'non giudicato: card mercato621 assente'];
  if (m.eroe == null) return [false, 'non giudicato: scheda giocatore (eroe-v2) assente'];
  if (!m.tasto) return [false, 'tasto «Vai dal procuratore» assente'];
  if (!re.test(m.testo || '')) return [false, `testo cambiato: «${m.testo}»`];
  if (!(m.merc < m.H)) return [false, `mercato sotto la piega (${m.merc} >= ${m.H})`];
  for (const [k, v] of [['scheda giocatore', m.eroe], ['Fiducia/Popolarità', m.gradini], ['tasto principale', m.avanza]])
    if (v != null && !(m.merc < v)) return [false, `mercato@${m.merc} non sopra ${k}@${v}`];
  return [true, `mercato@${m.merc} · avanza@${m.avanza} · eroe@${m.eroe} · gradini@${m.gradini} · H ${m.H}`];
}

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
try {
  for (const [rosso, flags] of [[false, []], [true, ['__CPM_NO_G621']]]) {
    console.log(rosso ? '\nROSSO __CPM_NO_G621 (Home di prima): deve essere bocciato' : 'VERDE');
    for (const [nome, w, h] of VISTE) for (const [wk, re] of SETT) {
      const a = await apri(browser, port, base(wk), flags, w, h);
      await a.page.evaluate(() => { try { window.__CPM_CAREER.goTab('dashboard'); window.__CPM_CAREER.dismiss(); } catch (e) {} }); await sleep(600);
      const m = await misura(a.page);
      await a.page.screenshot({ path: path.join(FOTO, `621-${rosso ? 'prima' : 'dopo'}-${nome}-w${wk}.png`) });
      let [v, msg] = giudica(m, re);
      console.log(`    ${nome} W${wk}: «${m.testo}» · errori ${a.errors.length}`);
      if (!rosso && v) { /* il tocco porta ancora dal procuratore */
        await a.page.locator('[data-cpm="mercato621"] button').filter({ hasText: /Vai dal procuratore/i }).first().click(); await sleep(700);
        const t = await a.page.evaluate(() => { try { return window.__CPM_CAREER.tab ? window.__CPM_CAREER.tab() : null; } catch (e) { return null; } });
        const via = await a.page.evaluate(() => !document.querySelector('[data-cpm="mercato621"]') || [...document.querySelectorAll('[data-cpm="mercato621"]')].every(x => x.offsetParent === null));
        if (!(t === 'agente' || (t == null && via))) { v = false; msg = `il tocco su «Vai dal procuratore» non apre l'Agente (tab ${t})`; }
      }
      if (!rosso) ok(v && !a.errors.length, `${nome} W${wk} P verde: ${msg}${a.errors.length ? ' · errori ' + a.errors.join(' | ') : ''}`); else ok(!v, `${nome} W${wk} P rosso bocciato (${msg})`);
      await a.page.close();
    }
    if (!rosso) for (const [nome, w, h] of VISTE) { /* F: fuori finestra niente card */
      const b = await apri(browser, port, base(30), flags, w, h);
      await sleep(400); const mf = await misura(b.page);
      ok(mf.merc == null && mf.eroe != null && !b.errors.length, `${nome} F: W30 → card ${mf.merc == null ? 'assente' : 'ANCORA @' + mf.merc} · eroe@${mf.eroe}`);
      await b.page.close();
    }
  }
} finally { await browser.close(); srv.close(); }
console.log(fails.length ? `\n❌ mercato-621 ROSSO (${fails.length}): ${fails.join(' · ')}` : '\n✅ mercato-621 VERDE — quando compare, il mercato invernale e\' in cima alla Home; rosso __CPM_NO_G621 bocciato');
process.exit(fails.length ? 1 : 0);
