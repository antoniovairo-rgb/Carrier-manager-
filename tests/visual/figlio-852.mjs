#!/usr/bin/env node
/* [giro 852 · PO-1081 + PO-1082 «Il figlio d'arte», pezzo 2] GUARDIANO figlio-852 — giornali e padre.
   Gioco vero, 412x915, carriera da professionista sintetica (lib partita-166) col padre in player.famiglia (come lo salva il giro 850).
   Verde:
     A tabella del padre per eta' (etaPadre852) sul salvataggio della fixture: una riga per stagione, ultima riga = somma dello storico;
       paragone alla stessa eta' nei tre casi (sotto · pari · sopra) coi numeri giusti, e caso «oltre» (figlio piu' vecchio dell'addio);
     B la rassegna (generateLocalPressAnalysis) mette il paragone nella testata dei numeri e nella riga paragone852;
     C pre-partita di una partita importante (derby forzato dal banco): riga «In tribuna c'e' tuo padre» col consiglio;
     D campo 2D della stessa partita: il posto del padre acceso in Tribuna Ovest (testimone __CPM_G852), dentro la tela;
     E partita giocata fino al fischio: nella rassegna di fine partita la riga del paragone c'e' e dice 70 gol del padre a 22 anni;
     F zero errori di pagina.
   Rosso window.__CPM_NO_G852 (com'era) → DEVE essere bocciato. Verde e rosso stampati per ultimi. «Non giudicato» = rosso.
   Foto 412 px ritagliate in docs/sviluppo/giro852/. Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node figlio-852.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, sleep } from './lib/harness.mjs';
import { apriCarriera166, apriPrompt166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro852'); fs.mkdirSync(FOTO, { recursive: true });
const fix = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const PADRE = { nome: 'Marco Ferrante', cognome: 'Ferrante', nation: 'Italia', avatarId: 0, gol: 431, assist: 120, presenze: 600, stagioni: 6,
  trofei: 3, ultimoClub: { id: 'zz-nessuno', n: 'Nessuno' }, vivaioId: null, legacyScore: 500, eta: 33,
  eta852: [[17, 3, 12], [18, 10, 40], [19, 22, 75], [20, 38, 110], [21, 55, 145], [22, 70, 180]] };
const PATCH = { famiglia: { generazione: 2, padre: PADRE, avi: [] }, history: [{ season: 1, club: 'FC Werkstadt', clubId: 'b04', goals: 12, assists: 3, matches: 30, ovr: 70, league: 'Deutsche Liga' }] };

async function braccio(rosso) {
  const tag = rosso ? 'rosso' : 'verde'; const r = { tag };
  const init = { __CPM_TIPO206: 'derby', __CPM_G852: {} }; if (rosso) init.__CPM_NO_G852 = 1;
  const A = await apriCarriera166({ nome: 'Luca Ferrante', init, patch: PATCH });
  const { page, b, srv, errs } = A;
  try {
    /* A + B — funzioni del gioco */
    r.fun = await page.evaluate(({ fp }) => {
      const P = window.__CPM_P852 || {}; const o = {};
      try { o.tab = P.etaPadre852 ? P.etaPadre852(fp) : null; } catch (e) { o.tab = 'err ' + e.message; }
      o.somma = (fp.history || []).reduce((a, h) => a + (h.goals | 0), 0);
      const pad = { nome: 'Marco Ferrante', gol: 431, presenze: 600, eta852: [[17, 3, 12], [18, 10, 40], [19, 22, 75]] };
      const fig = (eta, g) => ({ name: 'Luca Ferrante', age: eta, season: 3, goals: g, matches: 5, history: [{ season: 1, goals: 0, matches: 0 }], famiglia: { padre: pad } });
      const par = (p, x) => { try { return P.paragonePadre852 ? P.paragonePadre852(p, x) : (typeof paragonePadre852 === 'function' ? paragonePadre852(p, x) : null); } catch (e) { return 'err ' + e.message; } };
      o.sotto = par(fig(18, 5), { g: 1, m: 1 }); o.pari = par(fig(18, 9), { g: 1, m: 1 }); o.sopra = par(fig(19, 30), { g: 0, m: 1 }); o.oltre = par(fig(25, 50), null);
      try { const pr = generateLocalPressAnalysis({ won: true, drew: false, opponent: 'FC Prova', homeScore: 2, awayScore: 0 }, { goals: 1, assists: 0, rating: 7.5, name: 'Luca Ferrante', club: 'FC Werkstadt' }, { season: 3, week: 5, age: 18, paragone852: o.sotto && typeof o.sotto === 'object' ? o.sotto : null });
        o.press = { d: pr.headlines[3], riga: pr.paragone852 || null }; } catch (e) { o.press = 'err ' + e.message; }
      return o;
    }, { fp: fix.player });
    console.log(`  ${tag} A: tabella ${r.fun.tab ? (Array.isArray(r.fun.tab) ? r.fun.tab.length + ' righe, ultima ' + JSON.stringify(r.fun.tab[r.fun.tab.length - 1]) : r.fun.tab) : 'nessuna'} · somma storico ${r.fun.somma}`);
    for (const k of ['sotto', 'pari', 'sopra', 'oltre']) console.log(`  ${tag} A ${k}: ${r.fun[k] && r.fun[k].titolo ? r.fun[k].titolo + ' | ' + r.fun[k].riga : JSON.stringify(r.fun[k])}`);
    console.log(`  ${tag} B: ${JSON.stringify(r.fun.press)}`);
    /* C — pre-partita */
    await apriPrompt166(page);
    await page.evaluate(() => { const b = [...document.querySelectorAll('[data-cpm="partita23"] button')].find(x => /^Gioca la partita/.test((x.textContent || '').trim())); if (b) b.click(); });
    for (let i = 0; i < 40; i++) { const ok = await page.evaluate(() => !!document.querySelector('[data-cpm="prepartita23"]')).catch(() => false); if (ok) break;
      await page.evaluate(() => { const B = [...document.querySelectorAll('button')].filter(x => /^(Continua|Avanti|Chiudi|OK|Ok)/i.test((x.textContent || '').trim())); if (B[0]) B[0].click(); }).catch(() => {}); await sleep(400); }
    await sleep(600);
    r.pre = await page.evaluate(() => { const e = document.querySelector('[data-cpm="padre852"]'); return { c: !!document.querySelector('[data-cpm="prepartita23"]'), t: e ? e.innerText : null, vis: window.__CPM_VIS852 || null }; });
    console.log(`  ${tag} C: pre-partita ${r.pre.c} · riga ${JSON.stringify(r.pre.t)} · ${JSON.stringify(r.pre.vis)}`);
    try { const el = await page.$('[data-cpm="padre852"]') || await page.$('[data-cpm="prepartita23"]'); if (el) { const bb = await el.boundingBox();
      await page.screenshot({ path: path.join(FOTO, `${tag}-prepartita-412.png`), clip: { x: 0, y: Math.max(0, bb.y - 140), width: 412, height: Math.min(915 - Math.max(0, bb.y - 140), 260) } }); } } catch (e) {}
    /* D + E — la partita: dalla pre-partita «Vedi le formazioni», poi pilota automatico seedato fino al fischio */
    const g = { finita: false, minMax: 0 };
    await page.evaluate(() => { const b = [...document.querySelectorAll('[data-cpm="prepartita23"] button')].find(x => /^(?:Vedi le formazioni|Gioca la partita)/.test((x.textContent || '').trim())); if (b) b.click(); }).catch(() => {});
    let auto = false, foto = false; const t0 = Date.now();
    while (Date.now() - t0 < 420000) {
      const s = await page.evaluate(() => ({ f: window.__CPM_PHASE ? window.__CPM_PHASE() : null, m: window.__CPM_BALL3 ? ((window.__CPM_BALL3() || {}).c | 0) : 0, ap: typeof window.__CPM_AUTOPLAY === 'function' })).catch(() => null);
      if (!s) { await sleep(300); continue; }
      if (!auto && s.ap && /formations|walkout|playing/.test(String(s.f))) { await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 852, policy: 'seeded', tickMs: 300 })); auto = true; }
      if (!auto) await page.evaluate(() => { const B = [...document.querySelectorAll('button')].filter(x => /^(Continua|Avanti|Vai in campo|In campo|Entra in campo|Chiudi|OK|Ok)/i.test((x.textContent || '').trim())); if (B[0]) B[0].click(); }).catch(() => {});
      g.minMax = Math.max(g.minMax, s.m | 0);
      if (!foto && s.f === 'playing' && (s.m | 0) >= 3) { foto = true; await sleep(400); r.g852 = await page.evaluate(() => JSON.parse(JSON.stringify(window.__CPM_G852 || null))).catch(() => null);
        try { const cv = await page.$('canvas'); const bb = cv ? await cv.boundingBox() : null; const p = r.g852 && r.g852.pad;
          if (bb && p) { const y = Math.max(0, Math.min(915 - 260, bb.y + p.y * bb.height / r.g852.H - 130)); await page.screenshot({ path: path.join(FOTO, `${tag}-campo2d-412.png`), clip: { x: 0, y, width: 412, height: Math.min(915 - y, 260) } }); }
          else await page.screenshot({ path: path.join(FOTO, `${tag}-campo2d-412.png`), clip: { x: 0, y: 200, width: 412, height: 300 } }); } catch (e) {} }
      if (s.f === 'ended') { g.finita = true; break; }
      await sleep(250);
    }
    await sleep(1500);
    console.log(`  ${tag} D: finita ${g.finita} · minuto ${g.minMax} · testimone ${JSON.stringify(r.g852)}`);
    /* E — la rassegna: si cerca la riga in tutte le schede */
    r.rass = null; r.schede = 0;
    for (let k = 0; k < 4 && g.finita; k++) {
      await page.evaluate((k) => { const d = document.querySelectorAll('[data-cpm="puntino200"]'); if (d[k]) d[k].click(); }, k).catch(() => {}); await sleep(500); r.schede++;
      const t = await page.evaluate(() => { const e = document.querySelector('[data-cpm="paragone852"]'); return e && e.offsetParent ? e.innerText : null; }).catch(() => null);
      if (t) { r.rass = t; try { const el = await page.$('[data-cpm="paragone852"]'); await el.scrollIntoViewIfNeeded(); await sleep(300); const bb = await el.boundingBox();
        await page.screenshot({ path: path.join(FOTO, `${tag}-rassegna-412.png`), clip: { x: 0, y: Math.max(0, bb.y - 220), width: 412, height: Math.min(915 - Math.max(0, bb.y - 220), 300) } }); } catch (e) {} break; }
    }
    if (!r.rass && g.finita) { try { await page.screenshot({ path: path.join(FOTO, `${tag}-rassegna-412.png`), clip: { x: 0, y: 300, width: 412, height: 400 } }); } catch (e) {} }
    console.log(`  ${tag} E: rassegna ${JSON.stringify(r.rass)} (schede viste ${r.schede})`);
    r.finita = g.finita;
  } finally { r.errors = errs.slice(); await b.close(); srv.close(); }
  console.log(`  ${tag} F: errori di pagina ${r.errors.length}${r.errors.length ? ' — ' + r.errors[0] : ''}`);
  return r;
}

function giudica(r) {
  const v = []; const f = r.fun || {};
  const t = Array.isArray(f.tab) ? f.tab : null;
  v.push(['A tabella del padre (ultima riga = somma dello storico)', !!(t && t.length >= 2 && t[t.length - 1][1] === f.somma && t.every((x, i) => !i || x[0] === t[i - 1][0] + 1 || x[0] > t[i - 1][0]))]);
  const ok = (x, tipo, pg, fg) => !!(x && typeof x === 'object' && x.tipo === tipo && x.padre.g === pg && x.figlio.g === fg && x.titolo.includes(String(pg)) && x.riga.includes(String(fg)));
  v.push(['A paragone sotto (18 anni: padre 10, figlio 6)', ok(f.sotto, 'sotto', 10, 6)]);
  v.push(['A paragone pari (18 anni: 10 e 10)', ok(f.pari, 'pari', 10, 10)]);
  v.push(['A paragone sopra (19 anni: padre 22, figlio 30)', ok(f.sopra, 'sopra', 22, 30)]);
  v.push(['A paragone oltre (25 anni: il padre aveva smesso a 22 gol)', !!(f.oltre && f.oltre.tipo === 'oltre' && /già smesso/.test(f.oltre.titolo))]);
  v.push(['B rassegna: testata dei numeri e riga col paragone', !!(f.press && typeof f.press === 'object' && /Marco Ferrante/.test(f.press.d || '') && /10 gol/.test(f.press.riga || ''))]);
  v.push(['C pre-partita: «In tribuna c\'è tuo padre» + consiglio', !!(r.pre && r.pre.t && /In tribuna c.è tuo padre/.test(r.pre.t) && /«.{12,}»/.test(r.pre.t))]);
  const p = r.g852 && r.g852.pad;
  v.push(['D campo 2D: posto del padre in tribuna, dentro la tela', !!(p && r.g852.nome === 'Marco Ferrante' && p.x > 0 && p.y > 0 && p.x < r.g852.W && p.y < r.g852.H && p.top >= 0 && p.top + p.fs <= r.g852.H)]);
  v.push(['E rassegna di fine partita: 70 gol del padre a 22 anni', !!(r.finita && r.rass && /22 anni/.test(r.rass) && /70 gol/.test(r.rass))]);
  v.push(['F zero errori di pagina', r.errors && r.errors.length === 0]);
  return v;
}

const V = await braccio(false); const R = await braccio(true);
const gv = giudica(V), gr = giudica(R); const bocciato = gr.some(([, c]) => !c);
console.log('\nVERDE'); gv.forEach(([m, c]) => console.log((c ? '  ✓ ' : '  ✗ ') + 'verde ' + m));
console.log('ROSSO (__CPM_NO_G852, deve essere bocciato)');
console.log((bocciato ? '  ✓ ' : '  ✗ ') + `rosso bocciato (${gr.filter(([, c]) => !c).map(([m]) => m).join(' · ') || 'nessun controllo fallito'})`);
const fails = gv.filter(([, c]) => !c).length + (bocciato ? 0 : 1);
if (fails) { console.log(`\n❌ figlio-852: ${fails} controlli falliti`); process.exit(1); }
console.log('\n✅ figlio-852 verde (e rosso bocciato)'); process.exit(0);
