#!/usr/bin/env node
/* [giro 916 · PO-1117] GUARDIANO corsa-916 — «la Corsa alla prima squadra sulla Home mostra Convocazioni · Presenze · Gol».
   I numeri vengono da p.ps153 (giro 912) tramite ps153Di912, nella card «Corsa alla prima squadra» della Home della Primavera.
   V) VERDE: con un salvataggio Primavera che ha ps153 {chiamate:2, presenze:3, gol:1}, la card porta la riga
      «Convocazioni 2 · Presenze 3 · Gol 1» (data-cpm="corsa916"), nessun errore di pagina.
   R) ROSSO: CPM_ROSSO916=1 accende __CPM_NO_G916 (= prima del giro): la riga non c'e' → il guardiano DEVE uscire 1.
   Foto: ogni braccio salva uno screenshot 412x915 della card (out/corsa-916-<verde|rosso>.png); il rosso e' il «prima».
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node corsa-916.mjs */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import { mkdirSync } from 'node:fs';

const ROSSO = process.env.CPM_ROSSO916 === '1';
const fails = [], oks = [];
const ok = (c, m) => { (c ? oks : fails).push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };

function savePlayer() {
  const s = 66;
  return { name: 'Guardiano Corsa', nation: 'Italia', avatarId: 0, proStatus: 'u18', season: 1, week: 12, weekLived: true, age: 17, ovr: s, tutorialDone: true, position: 'Attaccante',
    campDone: true, presidentModalSeason: 1, jerseyNumSeason: 1, drawSeen: 1, mercatoSeen: 1, presentSeason: 1,
    club: { id: 'milan', n: 'FC Rossoneri Primavera', a: 'RSN', p: 78, c: '#dc2626', c2: '#0f0f0f', nat: '🇮🇹', lg: 'Primavera 1', isU18: true },
    stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 80, morale: 70, fatigue: 10, coachTrust: 70, contract: { duration: 1, wage: 200 },
    matchHistory: [], goals: 1, assists: 0, matches: 3, totalMatches: 3, totalGoals: 1, totalAssists: 0,
    ps153: { s: 1, chiamate: 2, presenze: 3, gol: 1, assist: 0, ultimaW: 11, conv: null, partite: [] } };
}

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
mkdirSync(new URL('./out/', import.meta.url), { recursive: true });

try {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  const pl = savePlayer();
  await page.addInitScript(([p, rosso]) => {
    window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G916 = 1;
    if (!sessionStorage.getItem('g916')) { sessionStorage.setItem('g916', '1'); localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: p })); }
  }, [pl, ROSSO]);
  await page.goto(URL0, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_CAREER.get, null, { timeout: 30000 });
  await page.waitForTimeout(800);

  const riga = await page.evaluate(() => { const e = document.querySelector('[data-cpm="corsa916"]'); return e ? e.textContent.trim() : null; });
  const card = page.locator('[data-cpm="ip163"]').first();
  const n = await card.count();
  if (n) { await card.scrollIntoViewIfNeeded().catch(() => {}); await card.screenshot({ path: new URL(`./out/corsa-916-${ROSSO ? 'rosso' : 'verde'}.png`, import.meta.url).pathname }).catch(() => {}); }
  /* il braccio rosso (riga assente) deve FALLIRE qui: il guardiano esce 1 */
  ok(riga === 'Convocazioni 2 · Presenze 3 · Gol 1', `riga della Corsa: «${riga}»`);
  ok(n === 1, 'la card «Corsa alla prima squadra» e\' sulla Home');
  ok(errors.length === 0, `nessun errore di pagina (${errors.join(' | ')})`);
  await page.close();
} catch (e) {
  ok(false, 'eccezione: ' + (e && e.stack || e).toString().slice(0, 300));
} finally {
  await browser.close(); srv.close();
}
console.log(`\n${ROSSO ? '[ROSSO __CPM_NO_G916] ' : ''}corsa-916: ${oks.length} ok · ${fails.length} ko`);
process.exit(fails.length ? 1 : 0);
