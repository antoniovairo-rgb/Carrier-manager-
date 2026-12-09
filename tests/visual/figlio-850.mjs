#!/usr/bin/env node
/* [giro 850 · PO-954 «Il figlio d'arte», pezzo 1] GUARDIANO figlio-850 — dopo l'addio si riparte col figlio.
   Gioco vero, 412x915, salvataggio S12 della fixture (ritirato con __CPM_CAREER.patch, nome del padre neutro).
   Verde:
     A la pagina dell'addio mostra «Inizia la carriera di tuo figlio» (data-cpm=figlio850) anche senza soglia di punti;
     B la creazione mostra il cognome del padre fisso, la nazionalita' del padre bloccata, solo avatar con la sua carnagione;
     C creato il figlio («Luca»), la busta dei provini porta name «Luca <cognome>», la nazionalita' e player.famiglia.padre
       (nome, gol, vivaioId);
     D nelle offerte (provini sotto soglia, fuori dal banco) la PRIMA e' la Primavera del vecchio club del padre, col segno
       «Il club di tuo padre»; scelta, il salvataggio della carriera porta famiglia e la conserva a una riapertura;
     E zero errori di pagina (anche il caricamento della fixture vecchia, senza famiglia: compatibilita').
   Rosso window.__CPM_NO_G850 (com'era) → DEVE essere bocciato. Uscita 0 solo se il verde passa E il rosso e' bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node figlio-850.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro850'); fs.mkdirSync(FOTO, { recursive: true });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const PADRE = 'Marco Ferrante', COG = 'Ferrante';
const VP = { width: 412, height: 915 };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); return c; };
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html`;

async function foto(page, nome, sel) {
  try { const el = sel ? await page.$(sel) : null; if (el) await el.screenshot({ path: path.join(FOTO, nome) }); } catch (e) { }
}

async function braccio(rosso) {
  const tag = rosso ? 'rosso' : 'verde'; const r = { tag };
  const ctx = await b.newContext({ viewport: VP, reducedMotion: 'reduce' }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([s, f]) => { window.__CPM_GLB = false; if (f) window.__CPM_NO_G850 = 1;
    if (!sessionStorage.getItem('g850')) { localStorage.clear(); localStorage.setItem('cpm-v3', JSON.stringify(s)); localStorage.setItem('cpm-active', '0'); localStorage.setItem('cpm-intro-seen', '1'); sessionStorage.setItem('g850', '1'); } }, [save, rosso]);
  await page.goto(URL0 + '?cpmtest=1', { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) { }
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }).catch(() => { }); await sleep(1500);
  await page.evaluate(([n]) => { try { window.__CPM_CAREER.patch({ name: n, retired: true }); } catch (e) { } }, [PADRE]);
  /* A — la pagina dell'addio */
  await page.waitForFunction(() => /Torna al Menu Principale/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => { });
  await sleep(800);
  r.bottone = await page.$('[data-cpm="figlio850"]');
  r.vecchio = await page.getByText('Gioca come figlio', { exact: false }).count();
  if (r.bottone) { await r.bottone.scrollIntoViewIfNeeded(); await sleep(300); await page.screenshot({ path: path.join(FOTO, `${tag}-addio-412.png`), clip: await (async () => { const bb = await r.bottone.boundingBox(); return { x: 0, y: Math.max(0, bb.y - 60), width: VP.width, height: Math.min(VP.height - Math.max(0, bb.y - 60), 220) }; })() }); }
  else await page.screenshot({ path: path.join(FOTO, `${tag}-addio-412.png`), clip: { x: 0, y: VP.height - 260, width: VP.width, height: 260 } });
  console.log(`  ${tag} A: bottone nuovo ${!!r.bottone} · vecchio «Gioca come figlio/a» ${r.vecchio}`);
  const clic = r.bottone || (r.vecchio ? page.getByText('Gioca come figlio', { exact: false }).first() : null);
  if (!clic) { r.errors = errors; await ctx.close(); return r; }
  await clic.click(); await sleep(1500);
  /* B — la creazione */
  await page.waitForSelector('#cpm-nome401, input[name="cpm-hero-name"]', { timeout: 30000 }).catch(() => { });
  r.crea = await page.evaluate(() => {
    const c = document.querySelector('[data-cpm="cognome850"]'); const n = document.querySelector('[data-cpm="crea-nazione"]');
    const t = document.querySelector('[data-cpm="figlio850-testa"]');
    return { cognome: c ? c.innerText : null, naz: n ? n.value : null, bloccata: n ? n.disabled : null, testa: t ? t.innerText : null,
      avatar: [...document.querySelectorAll('.cpm-create button[title^="Carnagione"]')].map(x => x.title.split('·')[0].trim()) };
  });
  console.log(`  ${tag} B: ${JSON.stringify(r.crea)}`);
  await foto(page, `${tag}-crea-testa-412.png`, '[data-cpm="figlio850-testa"]');
  await page.fill('input[name="cpm-hero-name"]', 'Luca'); await sleep(300);
  await foto(page, `${tag}-crea-nome-412.png`, '[data-cpm="cognome850"]');
  await page.click('[data-cpm="crea-avanti-v2"]'); await sleep(2500);
  /* C — la busta dei provini */
  r.busta = await page.evaluate(() => { try { const e = JSON.parse(localStorage.getItem('cpm-trial-prog') || 'null'); return e && e.p ? { name: e.p.name, nation: e.p.nation, avatarId: e.p.avatarId, famiglia: e.p.famiglia || null, p: e.p } : null; } catch (e) { return null; } });
  console.log(`  ${tag} C: ${r.busta ? JSON.stringify({ name: r.busta.name, nation: r.busta.nation, padre: r.busta.famiglia && r.busta.famiglia.padre && { nome: r.busta.famiglia.padre.nome, gol: r.busta.famiglia.padre.gol, vivaioId: r.busta.famiglia.padre.vivaioId } }) : 'nessuna busta'}`);
  r.errors = errors.slice(); await ctx.close();
  /* D — le offerte, fuori dal banco (la ripresa dei provini vale solo li') */
  if (r.busta && r.busta.p) {
    const ctx2 = await b.newContext({ viewport: VP, reducedMotion: 'reduce' }); const p2 = await ctx2.newPage(); await installCdnRoutes(p2);
    p2.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
    const res = [{ goals: 0, assists: 1, rating: 7.0 }, { goals: 0, assists: 1, rating: 7.0 }, { goals: 2, assists: 0, rating: 7.8 }];
    await p2.addInitScript(([pl, res, f]) => { window.__CPM_GLB = false; if (f) window.__CPM_NO_G850 = 1;
      if (!sessionStorage.getItem('o850')) { localStorage.clear(); localStorage.setItem('cpm-intro-seen', '1'); localStorage.setItem('cpm-trial-prog', JSON.stringify({ ph: 'offers', p: pl, res, slot: 0 })); sessionStorage.setItem('o850', '1'); } }, [r.busta.p, res, rosso]);
    await p2.goto(URL0, { waitUntil: 'load', timeout: 90000 });
    await p2.waitForFunction(() => !!document.querySelector('.cpm-offers'), null, { timeout: 60000 }).catch(() => { }); await sleep(800);
    r.offerte = await p2.evaluate(() => [...document.querySelectorAll('.cpm-offers > *')].map(c => ({ nome: (c.querySelector('div[style*="font-weight: 700"]') || c).innerText.split('\n')[0].trim(), padre: !!c.querySelector('[data-cpm="vivaio850"]') })));
    await foto(p2, `${tag}-offerte-412.png`, '.cpm-offers');
    console.log(`  ${tag} D: offerte ${JSON.stringify(r.offerte)}`);
    try { await p2.locator('.cpm-offers > *').first().getByText('Scegli', { exact: false }).click({ timeout: 8000 }); } catch (e) { }
    await sleep(3000);
    const leggi = () => p2.evaluate(() => { try { const s = JSON.parse(localStorage.getItem('cpm-v3') || 'null'); return s && s.player ? { name: s.player.name, club: s.player.club && s.player.club.id, padre: s.player.famiglia && s.player.famiglia.padre && s.player.famiglia.padre.nome } : null; } catch (e) { return null; } });
    r.salvato = await leggi();
    await p2.reload({ waitUntil: 'load', timeout: 90000 }); await sleep(3000);
    r.riaperto = await leggi();
    console.log(`  ${tag} D: salvato ${JSON.stringify(r.salvato)} · dopo riapertura ${JSON.stringify(r.riaperto)}`);
    await ctx2.close();
  }
  r.errors = errors;
  console.log(`  ${tag} E: errori di pagina ${errors.length}${errors.length ? ' — ' + errors[0] : ''}`);
  return r;
}

function giudica(r) {
  const v = [];
  v.push(['A bottone «Inizia la carriera di tuo figlio»', !!r.bottone]);
  v.push(['B cognome fisso', !!(r.crea && r.crea.cognome && r.crea.cognome.includes(COG))]);
  v.push(['B nazionalita\' del padre bloccata', !!(r.crea && r.crea.naz === save.player.nation && r.crea.bloccata)]);
  v.push(['B solo la carnagione del padre', !!(r.crea && r.crea.avatar.length > 0 && new Set(r.crea.avatar).size === 1)]);
  const fp = r.busta && r.busta.famiglia && r.busta.famiglia.padre;
  v.push(['C nome «Luca ' + COG + '» e nazionalita\'', !!(r.busta && r.busta.name === 'Luca ' + COG && r.busta.nation === save.player.nation)]);
  v.push(['C padre in famiglia (nome, gol, vivaio)', !!(fp && fp.nome === PADRE && fp.gol === (save.player.totalGoals | 0) && fp.vivaioId)]);
  const prima = r.offerte && r.offerte[0];
  v.push(['D prima offerta = Primavera del club del padre, segnata', !!(prima && prima.padre && fp && r.offerte.filter(o => o.padre).length === 1)]);
  v.push(['D famiglia nel salvataggio e dopo la riapertura', !!(r.salvato && r.salvato.padre === PADRE && r.riaperto && r.riaperto.padre === PADRE)]);
  v.push(['E zero errori di pagina', r.errors && r.errors.length === 0]);
  return v;
}

try {
  const V = await braccio(false); const R = await braccio(true);
  console.log('\nVERDE');
  const gv = giudica(V); gv.forEach(([m, c]) => ok(c, 'verde ' + m));
  console.log('ROSSO (__CPM_NO_G850, deve essere bocciato)');
  const gr = giudica(R); const bocciato = gr.some(([, c]) => !c);
  ok(bocciato, `rosso bocciato (${gr.filter(([, c]) => !c).map(([m]) => m).join(' · ') || 'nessun controllo fallito'})`);
} finally { await b.close(); srv.close(); }
if (fails.length) { console.log(`\n❌ figlio-850: ${fails.length} controlli falliti`); process.exit(1); }
console.log('\n✅ figlio-850 verde (e rosso bocciato)'); process.exit(0);
