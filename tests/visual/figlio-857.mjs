#!/usr/bin/env node
/* [giro 857 · PO-1083 + PO-1084 «Il figlio d'arte», pezzo 3] GUARDIANO figlio-857 — la famiglia fuori dalla creazione.
   Gioco vero, 412x915, carriera da professionista sintetica (lib partita-166) col padre e un nonno in player.famiglia (come li salva il giro 850).
   Verde:
     A Home (dashboard): sotto il nome «👨‍👦 Figlio di Marco Ferrante» (data-cpm=figlio857-home);
     B Profilo: fisarmonica «La famiglia» con nonno, padre (431 gol · 120 assist · 600 presenze) e «Tu» coi numeri di oggi;
     C pagina dell'addio: la stessa «La famiglia» accanto all'Albo d'Oro;
     D scheda del salvataggio nel menu: «Figlio di Marco Ferrante» (data-cpm=figlio857-slot), dopo una riapertura della pagina;
     E zero errori di pagina.
   Rosso window.__CPM_NO_G857 (com'era) → DEVE essere bocciato. Verde e rosso stampati per ultimi. «Non giudicato» = rosso.
   Foto 412 px ritagliate in docs/sviluppo/giro857/. Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node figlio-857.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, sleep } from './lib/harness.mjs';
import { apriCarriera166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro857'); fs.mkdirSync(FOTO, { recursive: true });
const PADRE = { nome: 'Marco Ferrante', cognome: 'Ferrante', nation: 'Italia', avatarId: 0, gol: 431, assist: 120, presenze: 600, stagioni: 16,
  trofei: 3, ultimoClub: { id: 'zz-nessuno', n: 'FC Partenope' }, vivaioId: null, legacyScore: 500, eta: 35 };
const NONNO = { nome: 'Giorgio Ferrante', cognome: 'Ferrante', nation: 'Italia', avatarId: 0, gol: 88, assist: 40, presenze: 310, stagioni: 12, trofei: 0, ultimoClub: null };
const PATCH = { famiglia: { generazione: 3, padre: PADRE, avi: [NONNO] } };

async function foto(page, sel, nome, sopra = 40, alto = 220, x0 = 0) {
  try { const el = await page.$(sel); if (!el) return; await el.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(400); const bb = await el.boundingBox();
    const y = Math.max(0, bb.y - sopra); await page.screenshot({ path: path.join(FOTO, nome), clip: { x: x0, y, width: 412 - x0, height: Math.min(915 - y, alto) } }); } catch (e) {}
}
const testo = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : null; }, sel).catch(() => null);

async function braccio(rosso) {
  const tag = rosso ? 'rosso' : 'verde'; const r = { tag };
  const init = { __CPM_FIS_APERTE: true }; if (rosso) init.__CPM_NO_G857 = 1;
  const A = await apriCarriera166({ nome: 'Luca Ferrante', init, patch: PATCH });
  const { page, b, srv, errs } = A;
  try {
    /* A — Home */
    await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(800);
    r.home = await testo(page, '[data-cpm="figlio857-home"]');
    await foto(page, '[data-cpm="eroe-v2"]', `${tag}-home-412.png`, 20, 150);
    console.log(`  ${tag} A home: ${JSON.stringify(r.home)}`);
    /* B — Profilo */
    await page.evaluate(() => window.__CPM_CAREER.goTab('profile')); await sleep(1200);
    r.prof = await page.evaluate(() => { const c = document.querySelector('[data-cpm="famiglia857"]'); if (!c) return null;
      return { righe: [...c.querySelectorAll('[data-cpm="famiglia857-riga"]')].map(x => x.innerText.replace(/\s+/g, ' ')), tu: (c.querySelector('[data-cpm="famiglia857-tu"]') || {}).innerText || null }; });
    r.snap = await page.evaluate(() => { const s = window.__CPM_CAREER.snapshot(); return { g: s.totalGoals | 0, m: s.totalMatches | 0 }; }).catch(() => null);
    await foto(page, '[data-cpm="famiglia857"]', `${tag}-profilo-412.png`, 50, 260);
    console.log(`  ${tag} B profilo: ${JSON.stringify(r.prof)} · numeri di oggi ${JSON.stringify(r.snap)}`);
    /* C — pagina dell'addio */
    await page.evaluate(() => { try { window.__CPM_CAREER.patch({ retired: true }); } catch (e) { } });
    for (let i = 0; i < 30; i++) { /* l'addio apre con la sua scena («Fine di un'era» · Continua →): si avanza fino alla pagina */
      if (await page.evaluate(() => /Torna al Menu Principale/i.test(document.body.innerText)).catch(() => false)) break;
      await page.evaluate(() => { const B = [...document.querySelectorAll('button')].filter(x => /^(Continua|Avanti|Salta|Rivivi la carriera)/i.test((x.textContent || '').trim())); if (B[0]) B[0].click(); }).catch(() => {}); await sleep(700); }
    await sleep(900);
    r.addio = await page.evaluate(() => { const c = document.querySelector('[data-cpm="famiglia857"]'); return c ? c.querySelectorAll('[data-cpm="famiglia857-riga"]').length + ' | ' + c.innerText.replace(/\s+/g, ' ') : null; });
    r.addioVista = await page.evaluate(() => /Torna al Menu Principale/i.test(document.body.innerText));
    await foto(page, '[data-cpm="famiglia857"]', `${tag}-addio-412.png`, 50, 260);
    console.log(`  ${tag} C addio (pagina ${r.addioVista}): ${JSON.stringify(r.addio)}`);
    /* D — scheda del salvataggio, dopo una riapertura (il salvataggio automatico ha scritto la famiglia) */
    await sleep(1500);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 });
    await page.waitForFunction(() => /Rivivi il finale|Continua/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => { }); await sleep(800);
    r.slot = await testo(page, '[data-cpm="figlio857-slot"]');
    r.slotVisto = await page.evaluate(() => /Rivivi il finale|Continua/i.test(document.body.innerText));
    await foto(page, r.slot ? '[data-cpm="figlio857-slot"]' : '.cpm-slots', `${tag}-slot-412.png`, 40, 150, 64); /* senza il volto della figurina */
    console.log(`  ${tag} D slot (menu ${r.slotVisto}): ${JSON.stringify(r.slot)}`);
  } finally { r.errors = errs.slice(); await b.close(); srv.close(); }
  console.log(`  ${tag} E: errori di pagina ${r.errors.length}${r.errors.length ? ' — ' + r.errors[0] : ''}`);
  return r;
}

function giudica(r) {
  const v = []; const p = r.prof;
  v.push(['A Home: «Figlio di Marco Ferrante» sotto il nome', !!(r.home && /Figlio di Marco Ferrante/.test(r.home))]);
  v.push(['B Profilo: nonno e padre coi loro numeri', !!(p && p.righe.length === 2 && /Nonno.*Giorgio Ferrante.*88 gol/i.test(p.righe[0]) && /Padre.*Marco Ferrante.*431 gol.*120 assist.*600 presenze.*16 stagioni.*3 trofei.*FC Partenope/i.test(p.righe[1]))]);
  v.push(['B Profilo: «Tu» coi numeri di oggi', !!(p && p.tu && r.snap && /Luca Ferrante/.test(p.tu) && p.tu.includes(`${r.snap.g} gol`) && p.tu.includes(`${r.snap.m} presenze`))]);
  v.push(['C addio: «La famiglia» accanto all\'Albo d\'Oro', !!(r.addioVista && r.addio && /^2 \|/.test(r.addio) && /431 gol/.test(r.addio))]);
  v.push(['D scheda del salvataggio: «Figlio di Marco Ferrante»', !!(r.slotVisto && r.slot && /Figlio di Marco Ferrante/.test(r.slot))]);
  v.push(['E zero errori di pagina', r.errors && r.errors.length === 0]);
  return v;
}

const V = await braccio(false); const R = await braccio(true);
const gv = giudica(V), gr = giudica(R); const bocciato = gr.some(([, c]) => !c);
console.log('\nVERDE'); gv.forEach(([m, c]) => console.log((c ? '  ✓ ' : '  ✗ ') + 'verde ' + m));
console.log('ROSSO (__CPM_NO_G857, deve essere bocciato)');
console.log((bocciato ? '  ✓ ' : '  ✗ ') + `rosso bocciato (${gr.filter(([, c]) => !c).map(([m]) => m).join(' · ') || 'nessun controllo fallito'})`);
const fails = gv.filter(([, c]) => !c).length + (bocciato ? 0 : 1);
if (fails) { console.log(`\n❌ figlio-857: ${fails} controlli falliti`); process.exit(1); }
console.log('\n✅ figlio-857 verde (e rosso bocciato)'); process.exit(0);
