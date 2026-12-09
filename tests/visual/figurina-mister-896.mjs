#!/usr/bin/env node
/* [giro 896 · PO-799 «statura e peso sulla figurina del mister»] GUARDIANO figurina-mister-896.
   La figurina del mister stampa «cm · kg» dallo STESSO seme del suo corpo in panchina: statura da hashStr('statura553/'+slug)
   (1,70-1,86, come staff553 in src/16) e corporatura da appearanceFromSeed(hashStr('mister/'+slug)).girth, peso con la formula dei
   giocatori. VERDE: per 6 nomi di mister, datiFigurina23('mister',nome) dà cm nell'intervallo 170-186, kg = 22,4·h²·girth e cm uguale
   alla statura di staff553 (se la funzione è pronta). ROSSO (__CPM_NO_G896): cm e kg vuoti. «Non giudicato» = rosso. Uso: node figurina-mister-896.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const NOMI = ['Mario Rossi', 'Antonio Bianchi', 'Luca Verdi', 'Franco Neri', 'Giorgio Costa', 'Paolo Ferri'];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(nome, flags) {
  const R = { nome, righe: [], errore: null };
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' });
  await installCdnRoutes(ctx);
  const p = await ctx.newPage();
  try {
    await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load' });
    for (const f of flags) await p.evaluate(f => { window[f] = true; }, f);
    await p.waitForFunction(() => typeof datiFigurina23 === 'function' && typeof appearanceFromSeed === 'function' && typeof hashStr === 'function', null, { timeout: 60000 });
    await sleep(300);
    R.righe = await p.evaluate(async (nomi) => { try { if (typeof voltiPronti225 === 'function') await voltiPronti225(8000); } catch (e) {} return nomi.map(n => {
      const D = datiFigurina23('mister', n, n);
      const sl = _slugVolto(n);
      const h = 1.70 + (hashStr('statura553/' + sl) % 17) / 100;
      const gg = appearanceFromSeed(hashStr('mister/' + sl)).girth;
      const cmAttesi = Math.round(h * 100), kgAttesi = Math.round(22.4 * (cmAttesi / 100) * (cmAttesi / 100) * gg);
      let staffCm = null;
      try { const s = (typeof staff553 === 'function') ? staff553(n, 'mister/ospiti') : null; if (s && s.casaM) staffCm = Math.round(s.casaM.h * 100); } catch (e) {}
      return { n, cm: D.cm, kg: D.kg, cmAttesi, kgAttesi, staffCm };
    }); }, NOMI);
  } catch (e) { R.errore = String(e && e.message || e).slice(0, 200); }
  finally { await ctx.close(); }
  return R;
}
const V = await braccio('verde', []);
const Ro = await braccio('rosso', ['__CPM_NO_G896']);
await b.close(); srv.close();
const g = [];
for (const R of [V, Ro]) {
  console.log(`${R.nome.toUpperCase()}:`);
  (R.righe || []).forEach(r => console.log(`  ${r.n}: figurina ${r.cm} cm · ${r.kg} kg · attesi ${r.cmAttesi} cm · ${r.kgAttesi} kg · staff553 ${r.staffCm ?? 'non pronto'}`));
  if (R.errore) g.push(`${R.nome}: non giudicato — ${R.errore}`);
}
if (!V.errore) {
  if (V.righe.length !== NOMI.length) g.push(`verde: righe ${V.righe.length} invece di ${NOMI.length}`);
  V.righe.forEach(r => {
    if (!(r.cm >= 170 && r.cm <= 186)) g.push(`verde: ${r.n} statura ${r.cm} fuori 170-186`);
    if (r.cm !== r.cmAttesi || r.kg !== r.kgAttesi) g.push(`verde: ${r.n} figurina ${r.cm}/${r.kg} diversa da ${r.cmAttesi}/${r.kgAttesi}`);
    if (r.staffCm == null) g.push(`verde: ${r.n} staff553 non pronto (non giudicato)`);
    else if (r.staffCm !== r.cm) g.push(`verde: ${r.n} figurina ${r.cm} cm contro corpo in panchina ${r.staffCm} cm`);
  });
}
if (!Ro.errore) {
  if (Ro.righe.some(r => r.cm != null || r.kg != null)) g.push('rosso: con __CPM_NO_G896 la figurina stampa ancora cm/kg (il rosso non si vede)');
}
if (g.length) { console.log('❌ figurina-mister-896'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ figurina-mister-896 verde (e il rosso si vede)');
