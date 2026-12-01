#!/usr/bin/env node
/* [giro 499 PO-716 «le sagome dei tifosi e' possibile averle piu' in 3D?»] GUARDIANO `npm run folla-499`.
   La folla dello stadio sono corpi 3D low-poly istanziati (src/11 _folla499Geo + buildFolla129, forma da formaFolla499) sugli stessi
   posti delle sagome del giro 129, in partita divisi in spicchi che three scarta fuori dal quadro; se gli fps dei fotogrammi 3D
   scendono sotto la soglia la folla torna sagome (src/12, blocco «DECLASSAMENTO»). Pagine (telefono 412x915, stadio moderno_it 50k 85%):
     VERDE      forma automatica (nessuna scelta salvata), soglia di prova 1000 fps (impossibile: il declassamento DEVE scattare)
       V1 la folla nasce 3D: forma '3d', >= 8 spicchi, >= 40 triangoli per tifoso, nessun atlante disegnato
       V2 gli spicchi fuori dal quadro non si disegnano: triangoli della scena < 50% dei triangoli della folla intera
       V3 stessi tifosi delle sagome: numero e firma (posizioni, varianti, fasi) uguali alla pagina ?folla=sagome
       V4 il declassamento scatta: entro 60 s la forma e' 'sagome', nella scena non resta nessuna istanza 3D, le sagome sono n
     SAGOME     ?folla=sagome: forma 'sagome' e la scelta si ricorda in localStorage 'cpm-folla-forma'
     FORZATA    ?folla=3d + soglia 1000: dopo 30 s di scena e' ancora 3D (la scelta a mano non si declassa)
     ROSSO A    __CPM_NO_G499: la folla torna sagome → V1 deve fallire
     ROSSO B    __CPM_NO_G499B + soglia 1000: il declassamento non scatta → V4 deve fallire
   Uscita 0 solo se il verde passa tutto e i due rossi falliscono. Uso: node folla-499.mjs */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } = await import('./lib/harness.mjs');
const CROWD = { tier: 'big', fill: 0.85, awayFill: 0.6, intensity: 0.85, passion: 75, loyalty: 70, capacity: 50000, attendance: 42500, seed: 129, meteo23: '',
  profile: { market: 70, passion: 75, history: 70, loyalty: 70, econ: 60 } };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const leggi = (page) => page.evaluate(() => { const f = window.__CPM_FOLLA129 || {}; const R = window.__CPM_FOLLA499_RES; let tre = 0, sag = 0, nsag = 0, scena = null;
  try { scena = R && R.mesh; while (scena && scena.parent) scena = scena.parent; } catch (e) {}
  if (scena) scena.traverse(o => { if (o.name === 'folla129' && o.isInstancedMesh) { if (o.userData.forma499 === '3d') tre++; else { sag++; nsag += o.count; } } });
  let ri = null; try { ri = window.__CPM_RINFO769 && window.__CPM_RINFO769(); } catch (e) {}
  let ls = null; try { ls = localStorage.getItem('cpm-folla-forma'); } catch (e) {}
  return { forma: f.forma, n: f.n, sig: f.sig, triIst: f.triIst, tri: f.tri, spicchi: f.spicchi, atlas: f.atlas, decl: !!f.declassata, triScena: ri && ri.tri, tre, sag, nsag, ls,
    d: window.__CPM_FOLLA499_D || null, err: window.__CPM_FOLLA499_ERR || window.__CPM_FOLLA129_ERR || null }; });
async function pagina(o) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(ctx); const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(o => { window.__CPM_GLB = false; window.__CPM_TOD = 'night'; window.__CPM_STADIUM_TPL_FORCE = 'moderno_it'; window.__CPM_STADIUM_CAP_FORCE = o.crowd.capacity;
    window.__CPM_CROWD_OVERRIDE = o.crowd; if (o.soglia) window.__CPM_FOLLA499_SOGLIA = o.soglia; for (const k of o.no || []) window[k] = 1; }, { crowd: CROWD, ...o });
  await openMatch(page, port, { skipLoadAll: true, name: 'Folla499', query: o.query || null }); await sleep(800);
  await page.evaluate(() => window.__CPM_FORCE_SIT(13, true)); await sleep(3000);
  const a = await leggi(page); let z = a;
  if (o.attesa) { const t0 = Date.now(); while (Date.now() - t0 < o.attesa * 1000) { await sleep(2000); z = await leggi(page); if (o.finoA && z.forma === o.finoA) break; } }
  await ctx.close(); return { a, z, errs, s: o.attesa ? +((0)) : 0 };
}
const V1 = (a) => a.forma === '3d' && a.spicchi >= 8 && a.triIst >= 40 && !a.atlas;
const V4 = (z) => z.forma === 'sagome' && z.decl && z.tre === 0 && z.sag >= 1 && z.nsag === z.n;
const ver = await pagina({ soglia: 1000, attesa: 60, finoA: 'sagome' });
const sag = await pagina({ query: { folla: 'sagome' } });
const forz = await pagina({ query: { folla: '3d' }, soglia: 1000, attesa: 30 });
const rA = await pagina({ no: ['__CPM_NO_G499'] });
const rB = await pagina({ no: ['__CPM_NO_G499B'], soglia: 1000, attesa: 60, finoA: 'sagome' });
const g = []; const ok = (c, m) => { console.log(`  ${c ? '✓' : '✗'} ${m}`); if (!c) g.push(m); };
console.log('[verde] all\'inizio ' + JSON.stringify(ver.a) + '\n        alla fine ' + JSON.stringify(ver.z));
ok(V1(ver.a), `V1 folla 3D: forma ${ver.a.forma} · spicchi ${ver.a.spicchi} · ${ver.a.triIst} triangoli per tifoso · atlante ${ver.a.atlas}`);
ok(ver.a.triScena > 0 && ver.a.triScena < 0.5 * ver.a.tri, `V2 spicchi scartati: triangoli della scena ${ver.a.triScena} contro ${ver.a.tri} della folla intera (${(ver.a.triScena / ver.a.tri * 100).toFixed(1)}%)`);
ok(ver.a.n > 3000 && ver.a.n === sag.a.n && ver.a.sig === sag.a.sig, `V3 stessi tifosi: 3D ${ver.a.n} firma ${ver.a.sig} · sagome ${sag.a.n} firma ${sag.a.sig}`);
ok(V4(ver.z), `V4 declassamento: forma ${ver.z.forma} · istanze 3D rimaste ${ver.z.tre} · sagome ${ver.z.nsag}/${ver.z.n} · misura ${JSON.stringify(ver.z.d)}`);
ok(sag.a.forma === 'sagome' && sag.a.ls === 'sagome', `SAGOME ?folla=sagome: forma ${sag.a.forma}, ricordata '${sag.a.ls}'`);
ok(forz.z.forma === '3d' && forz.z.tre >= 8 && forz.a.ls === '3d', `FORZATA ?folla=3d: dopo 30 s forma ${forz.z.forma}, spicchi in scena ${forz.z.tre}, ricordata '${forz.a.ls}'`);
const errs = [...ver.errs, ...sag.errs, ...forz.errs, ...rA.errs, ...rB.errs]; ok(!errs.length && !ver.a.err, `nessun errore di pagina${errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''}${ver.a.err ? ' · ' + ver.a.err : ''}`);
const verde = !g.length;
const rossoA = !V1(rA.a), rossoB = !V4(rB.z);
console.log(`[rosso A __CPM_NO_G499] forma ${rA.a.forma} → V1 ${rossoA ? 'fallisce (visto)' : 'PASSA (il guardiano non vede)'}`);
console.log(`[rosso B __CPM_NO_G499B] dopo 60 s forma ${rB.z.forma} → V4 ${rossoB ? 'fallisce (visto)' : 'PASSA (il guardiano non vede)'}`);
await b.close(); srv.close();
console.log(`\nFOLLA-499: verde ${verde ? 'PASSA' : 'NON PASSA'} · rosso A ${rossoA ? 'visto' : 'NON visto'} · rosso B ${rossoB ? 'visto' : 'NON visto'}`);
process.exit(verde && rossoA && rossoB ? 0 : 1);
