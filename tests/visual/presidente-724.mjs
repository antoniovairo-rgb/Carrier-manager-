#!/usr/bin/env node
/* [giro 724 · PO-960] GUARDIANO presidente-724.
   Salvataggio fixtures/save-c177-s5w20 (stagione 5, nessun trofeo di club). Si aggiunge un trofeo vinto SOLO con la Nazionale nella
   stagione precedente, con le due forme vere del gioco (src/18): Europeo/Mondiale {isNational, type:"int"} e Coppa delle Nazioni
   {isNational} senza type. Si chiede al presidente la frase d'apertura per 300 nomi.
     N per ciascuna forma: nessuna frase «Da campioni in carica» / «Difendere il titolo»
     K controllo: stesso stato con un campionato vinto col club attuale → quelle frasi escono (il guardiano non e' cieco)
   Rosso: __CPM_NO_G724 (CPM_ROSSO=1) = com'era: il trofeo della Nazionale fa parlare il presidente da campione in carica. */
import fs from 'node:fs';
const ROSSO = process.env.CPM_ROSSO === '1';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 } })).newPage(); await installCdnRoutes(page);
const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G724 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} } try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
const out = await page.evaluate(() => {
  const P = window.__CPM_CAREER.snapshot(); const s = P.season || 1;
  const Q = pl => { const q = new Set(); for (let i = 0; i < 300; i++) q.add(getPresidentOpeningQuote({ ...pl, name: 'N' + i })); return [...q]; };
  const club = (P.trophies || []).filter(t => !t.isNational && t.type !== 'int');
  const forme = {
    europeo: { season: s - 1, club: P.nation || 'Italia', league: 'Europeo', isNational: true, type: 'int' },
    nazioni: { season: s - 1, club: P.nation || 'Italia', league: 'Coppa delle Nazioni', isNational: true },
  };
  const r = { s, club: P.club && P.club.n, trClub: club.length, forme: {} };
  for (const k of Object.keys(forme)) r.forme[k] = Q({ ...P, trophies: [...(P.trophies || []), forme[k]] });
  r.ctl = Q({ ...P, trophies: [...(P.trophies || []), forme.europeo, { season: s - 1, club: P.club && P.club.n, league: P.club && P.club.lg }] });
  return r;
});
await browser.close(); srv.close();
const X = /campioni in carica|Difendere il titolo/;
const d = [];
console.log(`stagione ${out.s} al ${out.club} · trofei di club ${out.trClub}`);
if (out.trClub) d.push(`[giudicato?] il salvataggio ha gia' trofei di club — non giudicato`);
for (const [k, q] of Object.entries(out.forme)) {
  const bad = q.filter(x => X.test(x));
  console.log(`  N ${k} (solo Nazionale): frasi da campione ${bad.length}/${q.length}`);
  if (bad.length) d.push(`[N] trofeo ${k} della Nazionale: il presidente parla da campione in carica (${bad.length} frasi)`);
}
const ctl = out.ctl.filter(x => X.test(x));
console.log(`  K controllo (campionato col club): frasi da campione ${ctl.length}/${out.ctl.length}`);
if (!ctl.length) d.push(`[K] col titolo di club le frasi da campione non escono — non giudicato`);
if (err.length) d.push('[err] ' + err.slice(0, 3).join(' | '));
for (const x of d) console.log('  ' + x);
const nonG = d.some(x => /non giudicato|\[err\]/.test(x));
if (ROSSO) {
  const ok = !nonG && d.filter(x => x.startsWith('[N]')).length === 2;
  console.log(ok ? `✅ presidente-724 ROSSO come atteso: con __CPM_NO_G724 il trofeo della Nazionale fa dire «campioni in carica»` : `❌ presidente-724: il rosso non riproduce il difetto${nonG ? ' (non giudicato)' : ''}`);
  process.exit(ok ? 0 : 1);
}
const ok = !d.length;
console.log(ok ? `✅ presidente-724 VERDE: «campioni in carica» solo per i trofei del club attuale` : `❌ presidente-724: ${d.length} rilievi`);
process.exit(ok ? 0 : 1);
