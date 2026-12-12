#!/usr/bin/env node
/* [Voce nuova: ripresa dal background] GUARDIANO «dopo il background si rientra nella stessa scheda, allo stesso punto, senza passare
   dall'elenco degli slot». Pagina NON di collaudo (l'auto-ripresa e' spenta sotto ?cpmtest=1), carriera sintetica con 3 slot.
   Misura per braccio (verde | rosso __CPM_NO_RIPRESA_VELOCE+__CPM_NO_SCORRI_RIPRESA):
     V1 entra in carriera da sola (nessuna Home) ·  V2 la scheda salvata e' quella aperta ·  V3 lo scorrimento torna a ~y salvato (±4)
     V4 il rientro con scorrimento vecchio (>30 min) NON scorre · V5 prima dell'ingresso in carriera la lista slot NON e' stata letta
        (verde: letture di localStorage dei tre slot prima del primo render di carriera = solo lo slot attivo).
   Verde: V1-V5 vere. Rosso: V3 e V5 false. Uso: node ripresa-background.mjs · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SOLO = process.env.CPM_SOLO || '';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(nome, flags, vecchio) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(([fl, vec]) => {
    window.__CPM_GLB = false; fl.forEach(f => { window[f] = 1; });
    if (sessionStorage.getItem('seme')) return; sessionStorage.setItem('seme', '1');
    const save = JSON.stringify({ phase: 'career', saveVersion: 9, player: { name: 'Sim Ripresa', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 3, age: 20, ovr: 70, tutorialDone: true,
      club: { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' },
      stats: { 'velocità': 70, tecnica: 69, fisico: 68, 'mentalità': 70, tiro: 72, passaggio: 69, dribbling: 71, posizionamento: 70 }, form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 6000, expiresAtSeason: 5 } } });
    ['cpm-v3', 'cpm-v3-s2', 'cpm-v3-s3'].forEach(k => localStorage.setItem(k, save));
    localStorage.setItem('cpm-active', '1'.replace('1', '0')); localStorage.setItem('cpm-active-tab', 'standings');
    localStorage.setItem('cpm-active-scroll', JSON.stringify({ s: 'standings', y: 260, t: Date.now() - (vec ? 40 * 60000 : 1000) }));
    window.__fineCar = false; 
    const gi = Storage.prototype.getItem; window.__letture = [];
    Storage.prototype.getItem = function (k) { if (k === 'cpm-active-tab') window.__fineCar = true; window.__letture.push(k + '@' + (window.__fineCar ? 'dopo' : 'prima')); return gi.call(this, k); };
  }, [flags, vecchio]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html`, { waitUntil: 'load', timeout: 60000 });
  const home = await page.waitForFunction(() => !!document.querySelector('.cpm-scroll'), { timeout: 60000 }).then(() => false, () => true);
  await sleep(2500);
  const r = await page.evaluate((nomeX) => { const el = document.querySelector('.cpm-scroll'); const l = window.__letture || [];
    const seq = l.join(' '); return { seq, y: el ? Math.round(el.scrollTop) : null, max: el ? el.scrollHeight - el.clientHeight : null, tab: localStorage.getItem('cpm-active-tab'),
      slotPrima: l.filter(x => /^cpm-v3(-s[23])?(-riserva)?@prima$/.test(x)).length, slotTot: l.filter(x => /^cpm-v3(-s[23])?(-riserva)?@/.test(x)).length }; }, nome);
  if (process.env.CPM_LOG) console.log(nome, r.seq);
  await ctx.close();
  return { nome, home, ...r, errori: err.length };
}
const out = [];
if (SOLO !== 'rosso') { out.push(await braccio('verde', [], false)); out.push(await braccio('verde-vecchio', [], true)); }
if (SOLO !== 'verde') out.push(await braccio('rosso', ['__CPM_NO_RIPRESA_VELOCE', '__CPM_NO_SCORRI_RIPRESA'], false));
console.table(out.map(({ seq, ...o }) => o));
await b.close(); srv.close();
const v = out.find(o => o.nome === 'verde'), vv = out.find(o => o.nome === 'verde-vecchio'), ro = out.find(o => o.nome === 'rosso');
const fail = [];
if (v && v.slotPrima > 1) fail.push(`V5 prima del caricamento si leggono ${v.slotPrima} chiavi di slot (attese <=1)`);
if (ro && ro.slotPrima <= 1) fail.push(`ROSSO: l'interruttore non riporta la lista slot prima dell'ingresso (${ro.slotPrima})`);
if (v) { if (v.home) fail.push('V1 non entra in carriera'); if (v.tab !== 'standings') fail.push('V2'); if (!(v.max >= 256 ? Math.abs(v.y - 260) <= 4 : v.y > 0)) fail.push(`V3 y=${v.y} max=${v.max}`); if (v.errori) fail.push('errori pagina'); }
if (vv && vv.y > 4) fail.push(`V4 scorre con dato vecchio y=${vv.y}`);
if (ro && ro.y > 4) fail.push('ROSSO: lo scorrimento torna lo stesso (interruttore non spegne)');
if (fail.length) { console.log('ROSSO', fail); process.exit(1); } console.log('VERDE');
