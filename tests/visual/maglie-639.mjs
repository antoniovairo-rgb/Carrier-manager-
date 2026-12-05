/* Guardiano «numeri di maglia personalizzati» (giro 639 PO-823 · Antonio 05/12: «i numeri dei giocatori delle squadre devono
   essere personalizzati, non devono andare sempre dall'1 all'11»; stile «Moderni» scelto nel questionario delle 14:11).
   Braccio verde: CPM_NO_G639 non impostato. Braccio rosso: CPM_NO_G639=1 (window.__CPM_NO_G639) deve uscire ROSSO.
   A · tutte le rose di tutti i club, stagioni 1..8: ogni giocatore ha un numero 1..99, nessun doppione, titolari NON sempre 1..11.
   B · stabilita': lo stesso giocatore (stesso nome, stesso club) tiene lo stesso numero fra due stagioni consecutive (>= 95%).
   C · eroe: col suo numero riservato nessun compagno ha quel numero (rosaConEroe600), e la scelta del numero esclude i compagni.
   D · pagelle/campo 2D: _uomo918 legge il numero della rosa.
   E · partita vera (provino): le maglie 3D portano i numeri della rosa (testimone __CPM_W_MAGLIE), non 2..11 in fila. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';

const ROSSO = process.env.CPM_NO_G639 === '1';
const srv = await startServer();
const port = srv.address().port;
const br = await launchBrowser();
const page = await br.newPage();
await installCdnRoutes(page);
const errs = [];
page.on('pageerror', e => errs.push(String(e.message || e)));
await page.addInitScript(r => { window.__CPM_W_MAGLIE = {}; if (r) window.__CPM_NO_G639 = true; }, ROSSO);
let esito = 1, righe = [];
try {
  await openMatch(page, port, { skipLoadAll: true });
  await sleep(2500);
  const L = await page.evaluate(() => {
    const out = { club: 0, rose: 0, senzaNum: 0, fuori: 0, doppioni: 0, xi111: 0, xiClassici: 0, xiTot: 0, gk1: 0, gkTot: 0,
      stab: 0, stabTot: 0, ini: 0, iniTot: 0, iniNon10: 0, iniNum: {}, eroeDopp: 0, eroeTot: 0, scelta: 0, u918: 0, u918Tot: 0, esempio: null };
    const CL = (window.__CPM_CLUBS || []).slice();
    for (const c of CL) {
      out.club++;
      let prev = null;
      for (let s = 1; s <= 8; s++) {
        const R = generateTeamRoster(c, s); out.rose++;
        const nums = R.map(q => q && q.num);
        if (nums.some(n => !n)) out.senzaNum++;
        if (nums.some(n => n && (n < 1 || n > 99))) out.fuori++;
        if (new Set(nums.filter(Boolean)).size !== nums.filter(Boolean).length) out.doppioni++;
        const xi = nums.slice(0, 11);
        if ([...xi].sort((a, b) => a - b).join(',') === '1,2,3,4,5,6,7,8,9,10,11') out.xi111++;
        xi.forEach(n => { out.xiTot++; if (n >= 1 && n <= 11) out.xiClassici++; });
        out.gkTot++; if (xi[0] === 1) out.gk1++;
        if (prev) R.forEach((q, i) => { const p = prev[i]; if (p && p.name === q.name) { out.stabTot++; if (p.num === q.num) out.stab++; } });/* stesso giocatore = stesso slot e stesso nome (il pool dei nomi scorre fra gli slot al cambio di generazione: un omonimo in un altro slot e' un altro ingaggio) */
        prev = R;
        if (s === 1 && typeof rosaConEroe600 === 'function') {
          for (const hn of [10, 9, 7, 1, 99]) {
            const r = R.slice(0, 11); r[10] = { name: 'Eroe Prova', role: 'Centravanti' };
            const q = rosaConEroe600(r, c, s, hn, 'Eroe Prova'); out.eroeTot++;
            const ns = q.map(x => x.num);
            if (ns[10] !== hn || ns.slice(0, 10).includes(hn) || new Set(ns).size !== 11) out.eroeDopp++;
          }
          if (typeof _getAvailNums === 'function') {
            const av = _getAvailNums(c, s, 100, [], 10); const M = (typeof maglie600 === 'function') ? maglie600(c, s, 10) : null;
            if (M && av.length > 0 && !av.some(n => M.includes(n))) out.scelta++;
          }
          if (typeof _uomo918 === 'function') {
            for (let i = 0; i < 10; i++) { out.u918Tot++; const u = _uomo918(i, R, R, null, null); if (u && u.num === R[i].num) out.u918++; }
          }
        }
        if (s === 1 && typeof numeroIniziale639 === 'function') {
          const n = numeroIniziale639({ name: 'Prova ' + c.n, nation: 'Italia', position: 'Attaccante', club: c, season: 1 });
          out.iniTot++; const M = maglie600(c, 1, 0) || [];
          if (n >= 1 && n <= 99 && !M.includes(n)) out.ini++; if (n !== 10) out.iniNon10++; (out.iniNum[n] = (out.iniNum[n] || 0) + 1);
        }
        if (!out.esempio && s === 1) out.esempio = { club: c.n, xi: xi, panchina: nums.slice(11) };
      }
    }
    return out;
  });
  await sleep(1500);
  await page.waitForFunction(() => window.__CPM_W_MAGLIE && window.__CPM_W_MAGLIE.c2d, null, { timeout: 30000 }).catch(() => {});
  const W = await page.evaluate(() => (window.__CPM_W_MAGLIE && window.__CPM_W_MAGLIE.p) || []);
  const C2 = await page.evaluate(() => (window.__CPM_W_MAGLIE && window.__CPM_W_MAGLIE.c2d) || null);
  const casa = W.filter(x => x.t === 0 && !x.gk).map(x => x.num), osp = W.filter(x => x.t === 1 && !x.gk).map(x => x.num);
  const fila = a => a.length > 0 && a.every((n, i) => n === a[0] + i);
  righe.push(`A rose: ${L.rose} di ${L.club} club · senza numero ${L.senzaNum} · fuori 1..99 ${L.fuori} · con doppioni ${L.doppioni} · undici = 1..11 esatti ${L.xi111}`);
  righe.push(`  titolari con numero 1..11: ${(100 * L.xiClassici / Math.max(1, L.xiTot)).toFixed(1)}% · portiere titolare col n.1: ${(100 * L.gk1 / Math.max(1, L.gkTot)).toFixed(1)}%`);
  righe.push(`  esempio ${L.esempio && L.esempio.club}: titolari ${L.esempio && L.esempio.xi.join(' ')} · panchina ${L.esempio && L.esempio.panchina.join(' ')}`);
  righe.push(`B stabilita' fra stagioni: ${L.stab}/${L.stabTot} (${(100 * L.stab / Math.max(1, L.stabTot)).toFixed(1)}%)`);
  righe.push(`C eroe: rose con numero eroe doppio/sbagliato ${L.eroeDopp}/${L.eroeTot} · scelta numero che esclude i compagni ${L.scelta}/${L.club}`);
  const topIni = Object.entries(L.iniNum).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, k]) => n + '×' + k).join(' ');
  righe.push(`G numero iniziale di un giocatore nuovo (attaccante): libero nel club ${L.ini}/${L.iniTot} · diverso da 10 ${L.iniNon10}/${L.iniTot} · piu' frequenti ${topIni}`);
  righe.push(`D _uomo918 = numero della rosa: ${L.u918}/${L.u918Tot}`);
  const c2ok = !!C2 && C2.casa.length >= 10 && !C2.casa.includes(C2.eroe) && new Set(C2.casa).size === C2.casa.length && !fila(C2.casa.slice(1));
  righe.push(`F campo 2D (provino): compagni ${C2 ? C2.casa.join(' ') : '-'} · eroe ${C2 ? C2.eroe : '-'} · ${c2ok ? 'nessun doppione' : 'DOPPIONE o in fila'}`);
  righe.push(`E maglie 3D (provino): casa ${casa.join(' ')} · ospiti ${osp.join(' ')} · pageerror ${errs.length}`);
  const ok = L.rose > 0 && L.senzaNum === 0 && L.fuori === 0 && L.doppioni === 0 && L.xi111 === 0
    && L.xiClassici / L.xiTot < 0.85 && L.gk1 / L.gkTot >= 0.45
    && L.stab / Math.max(1, L.stabTot) >= 0.95 && L.stabTot > 0
    && L.eroeTot > 0 && L.eroeDopp === 0 && L.scelta === L.club && L.u918 === L.u918Tot && L.iniTot > 0 && L.ini === L.iniTot && L.iniNon10 > L.iniTot / 2
    && c2ok && osp.length >= 9 && !fila(osp) && casa.length >= 9 && !fila(casa) && errs.length === 0;
  esito = ok ? 0 : 1;
} catch (e) { righe.push('ERRORE ' + (e && e.stack || e)); esito = 1; }
await br.close(); srv.close();
for (const r of righe) console.log(r);
console.log(`braccio ${ROSSO ? 'ROSSO (CPM_NO_G639=1)' : 'VERDE'} — ${esito === 0 ? 'VERDE' : 'ROSSO'}`);
process.exit(esito);
