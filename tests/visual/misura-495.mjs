/* [giro 495] sonda (non guardiano): larghezze della barra della partita del provino (strisce, centro, nomi) a 360-1280 px; CPM_FLAGS=__CPM_NO_G495 o __CPM_NO_G475 per i bracci di confronto, CPM_CSS per provare una regola. */
/* sonda del giro 495: geometria della barra della partita (larghezze di strisce, nomi, centro, tasti) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const FL = (process.env.CPM_FLAGS || '').split(',').filter(Boolean);
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
for (const [w, touch] of [[360, true], [375, false], [390, false], [390, true], [412, true], [1280, false]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript((fl) => { window.__CPM_GLB = false; for (const f of fl) window[f] = 1; }, FL);
  await openMatch(page, port, { skipLoadAll: true, name: 'Collaudo Barra' });
  for (let i = 0; i < 40; i++) { await sleep(500); if (await page.evaluate(() => !!document.querySelector('[data-cpm="barra-nome-182"]')) && i > 6) break; }
  await sleep(800);
  if (process.env.CPM_CSS) await page.evaluate((c) => { const st = document.createElement('style'); st.textContent = c; document.head.appendChild(st); window.__css495 = st.sheet ? st.sheet.cssRules.length : -1; }, process.env.CPM_CSS); await sleep(300);
  const m = await page.evaluate(() => { const q = s => document.querySelector(s); const W = e => e ? Math.round(e.getBoundingClientRect().width) : null;
    const b = q('[data-cpm="barra"]'); const bw = W(b), dw = document.documentElement.clientWidth; const kids = [...b.children].map(W);
    return { cr: window.__css495, pad: getComputedStyle(b).paddingLeft, sty: document.querySelectorAll('style').length, mm: matchMedia('(max-width:599px)').matches, bw, dw, kids, nomi: [...document.querySelectorAll('[data-cpm="barra-nome-182"]')].map(e => W(e) + ':' + e.innerText.trim()), cmd: W(q('[data-cpm="comandi475"]')), ris: W(q('[data-cpm="risultato-v2"]')) }; });
  console.log(w, touch ? 'touch' : 'mouse', JSON.stringify(m));
  await ctx.close();
}
await browser.close(); srv.close();
