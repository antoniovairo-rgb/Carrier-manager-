#!/usr/bin/env node
/* [mister in tuta · decisione PO 09/12] SONDA FOTOGRAFICA (non guardiano): il mister nello spogliatoio prima della partita (banco 854)
   e nell'ufficio dei colloqui (862), nei due bracci: verde (tuta) e __CPM_NO_GTUTA (giacca di prima). Foto in out/foto-tuta/.
   Uso: node foto-tuta.mjs */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const OUT = new URL('./out/foto-tuta/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const PROPS = { club: CLUB, avatarId: 2, heroNum: 9, heroName: 'Giro Prova', compagni: COMP, mister: { name: 'Mister Valli', style: 'Pressing' }, tipo: 'derby' };
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const esiti = [];
for (const [tag, NO] of [['dopo', []], ['prima', ['__CPM_NO_GTUTA']]]) {
  /* spogliatoio: banco, scena ferma mentre parla il mister */
  { const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }), page = await ctx.newPage(); await installCdnRoutes(page);
    await page.addInitScript(no => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); for (const k of no) window[k] = 1; }, NO);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => typeof window.__CPM_APRI854 === 'function', null, { timeout: 90000 }).catch(() => {});
    const ok = await page.evaluate(p => typeof window.__CPM_APRI854 === 'function' ? window.__CPM_APRI854(p) : 'assente', PROPS);
    await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 90000 }).catch(() => {});
    for (const t of [6.2, 9.0]) { await page.evaluate(x => { window.__CPM_FERMA854 = x; }, t); await page.waitForFunction(x => { const G = window.__CPM_G854 || {}; return G.tScena >= x - 0.05; }, t, { timeout: 60000 }).catch(() => {}); await sleep(2500);
      await page.screenshot({ path: OUT + `${tag}-spogliatoio-${String(t).replace('.', '_')}s.png` }); await page.evaluate(() => { window.__CPM_FERMA854 = null; }); }
    esiti.push({ tag, scena: 'spogliatoio', aperta: ok }); await ctx.close(); }
  /* ufficio: colloquio «panchina» dal salvataggio */
  { const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }), page = await ctx.newPage(); await installCdnRoutes(page);
    await page.addInitScript(([s, no]) => { window.__CPM_GLB = true; window.__CPM_UFFICIO862 = 1; for (const k of no) window[k] = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [save, NO]);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(1500);
    await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(600);
    await page.evaluate(() => window.__CPM_CAREER.misterUfficio862('panchina'));
    await page.waitForFunction(() => window.__CPM_UFF862 && window.__CPM_UFF862.pronta, null, { timeout: 90000 }).catch(() => {});
    await sleep(9000);
    const st = await page.evaluate(() => window.__CPM_UFF862 ? { abito: window.__CPM_UFF862.abito } : null);
    await page.screenshot({ path: OUT + `${tag}-ufficio.png`, clip: { x: 0, y: 0, width: 412, height: 385 } });
    esiti.push({ tag, scena: 'ufficio', ...st }); await ctx.close(); }
}
console.log(JSON.stringify(esiti));
await browser.close(); srv.close();
