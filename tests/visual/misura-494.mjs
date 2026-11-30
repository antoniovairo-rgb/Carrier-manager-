#!/usr/bin/env node
/* [giro 494] SONDA del titolo dell'highlight col carattere di sistema ingrandito. Il guardiano testo-grande-400 misura la partita in un
   istante che cade (sul runner lento) a volte dentro un highlight: la madre ha visto `titolo-hl-v2 · line-clamp · 430/200`, in locale
   4 corse su 4 non lo incontrano. Qui lo si PROVOCA: ogni situation forzata, testo al CPM_SCALA% (200), larghezza CPM_LARG (430),
   e si conta il titolo troncato dal line-clamp (scrollHeight > clientHeight + 1, la stessa regola del guardiano). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const W = +(process.env.CPM_LARG || 430), PC = +(process.env.CPM_SCALA || 200);
const srv = await startServer(); const port = srv.address().port; const br = await launchBrowser();
const ctx = await br.newContext({ viewport: { width: W, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
const page = await ctx.newPage(); await installCdnRoutes(page);
const { total } = await openMatch(page, port);
await page.addStyleTag({ content: `html{-webkit-text-size-adjust:${PC}%!important;text-size-adjust:${PC}%!important}` }); await sleep(400);
/* braccio di riferimento: CPM_SENZA494=1 rimette al titolo la regola di prima (2 righe, interlinea 1,05) */
if (process.env.CPM_SENZA494 === '1') await page.addStyleTag({ content: '.cpm-tg400 [data-cpm="titolo-hl-v2"]{line-height:1.05!important;display:-webkit-box!important;-webkit-line-clamp:2!important;overflow:hidden!important}' });
const scelteMale = [], tagliati = [], visti = new Set(); let misurati = 0;
for (let gi = 0; gi < total; gi++) {
  await page.evaluate(i => window.__CPM_FORCE_SIT(i, true), gi); await sleep(260);
  const r = await page.evaluate(() => { const t = document.querySelector('[data-cpm="titolo-hl-v2"]'); if (!t) return null; const s = getComputedStyle(t);
    return { testo: t.textContent, sh: t.scrollHeight, ch: t.clientHeight, fs: parseFloat(s.fontSize), clamp: s.webkitLineClamp, tg: document.documentElement.classList.contains('cpm-tg400'),
      scelte: (() => { const tr = t.getBoundingClientRect(); const b = [...document.querySelectorAll('[data-cpm="scelta-v2"]')].map(x => x.getBoundingClientRect()).filter(q => q.width > 0);
        return { n: b.length, fuori: b.filter(q => q.bottom > innerHeight + 1 || q.right > innerWidth + 1).length, coperte: b.filter(q => q.top < tr.bottom - 1 && q.bottom > tr.top + 1 && q.left < tr.right && q.right > tr.left).length }; })() }; });
  if (!r) continue; misurati++; if (r.scelte.fuori || r.scelte.coperte) scelteMale.push(`${gi} scelte ${r.scelte.n} fuori ${r.scelte.fuori} coperte ${r.scelte.coperte}`); if (visti.has(r.testo)) continue; visti.add(r.testo);
  if (r.sh > r.ch + 1) tagliati.push(`${gi} «${r.testo}» ${r.sh}/${r.ch} corpo ${r.fs}px clamp ${r.clamp}`);
}
console.log(`larghezza ${W} · testo ${PC}% · situations ${total} · titoli misurati ${misurati} · titoli diversi ${visti.size} · troncati ${tagliati.length}`);
tagliati.slice(0, 12).forEach(x => console.log('  ' + x));
console.log(`scelte fuori schermo o coperte dal titolo: ${scelteMale.length}`); scelteMale.slice(0, 8).forEach(x => console.log('  ' + x));
if (process.env.CPM_FOTO494) { await page.evaluate(() => window.__CPM_FORCE_SIT(3, true)); await sleep(900); await page.screenshot({ path: process.env.CPM_FOTO494 }); }
await br.close(); srv.close(); process.exit(misurati ? 0 : 2);
