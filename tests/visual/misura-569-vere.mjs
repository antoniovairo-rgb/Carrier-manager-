#!/usr/bin/env node
/* [giro 569] SONDA sulle PARTITE VERE (non guardiano): «il pallone resta fermo sulla testa prima del colpo».
   Salvataggi veri x semi (il nome cambia col seme, quindi cambia la partita), corpi accesi, costruzione e teatro accesi.
   A ogni scelta aperta, se fra le azioni c'e' un colpo di testa la sonda lo sceglie; quando la scena si chiude legge il testimone
   __CPM_TESTA33 (testa vera dell'eroe e pallone, solo nelle scene di testa) e calcola le stesse misure del guardiano testa-569
   (sosta entro 0,6 u prima dell'arco · velocita' d'avvicinamento nell'ultimo 0,1 s · distanza all'arco).
   CPM_FLAGS (bracci, es. __CPM_NO_G569), CPM_SALVA, CPM_SEMI, CPM_PAR, CPM_TIPO (tipo d'occasione chiesto al motore, vuoto = come il gioco). */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { misura } from './testa-569.mjs';
const FX = (f) => JSON.parse(fs.readFileSync(new URL('./fixtures/' + f, import.meta.url)));
const SALVA = { s1: 'save-c177-s1w15.json', s5: 'save-c177-s5w20.json', s12: 'save-190-s12-ovr93.json' };
const FLAGS = (process.env.CPM_FLAGS || '').split(',').filter(Boolean);
const SEMI = (process.env.CPM_SEMI || '1,2').split(',').map(Number), SAVES = (process.env.CPM_SALVA || 's1,s5').split(',');
const PAR = +(process.env.CPM_PAR || 2), TIPO = process.env.CPM_TIPO || '', TMAX = +(process.env.CPM_TMAX || 420000);
const TESTA = /testa|incorn|stacco|tuffo|spizz/i;
const srv = await startServer(); const b = await launchBrowser();
async function gioca(sk, sd) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const raw = FX(SALVA[sk]); let ls; const ritocca = (sv) => { const p = sv.player || sv; p.name += ' ' + sd; return sv; };
  if (raw['cpm-v3']) { ls = { ...raw }; ls['cpm-v3'] = JSON.stringify(ritocca(JSON.parse(ls['cpm-v3']))); delete ls['cpm-v3-riserva']; delete ls['cpm-match-resume']; }
  else ls = { 'cpm-v3': JSON.stringify(ritocca(JSON.parse(JSON.stringify(raw)))) };
  ls['cpm-match-speed'] = '2';
  await page.addInitScript(([s, arm, tipo]) => { window.__CPM_GLB = true; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1; window.__CPM_TESTA33_REC = 1; window.__CPM_REALWAIT = 1; if (tipo) window.__CPM_TIPO_OCC = tipo;
    for (const f of arm) window[f] = 1; for (const k in s) { try { localStorage.setItem(k, s[k]); } catch (e) {} } }, [ls, FLAGS, TIPO]);
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 });
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 });
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 120000 }).catch(() => {});
  await page.evaluate((s) => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'mano', tickMs: 150 }), sd);
  const t0 = Date.now(), fatte = {}, righe = []; let chiusa = 'tetto', mMax = 0, aperta = null, scelte = 0;
  while (Date.now() - t0 < TMAX) {
    const st = await page.evaluate(() => ({ ph: window.__CPM_PHASE(), c: window.__CPM_CURSIT(), a: window.__CPM_ACTS ? window.__CPM_ACTS() : [], m: window.__CPM_CLOCK ? window.__CPM_CLOCK() : null })).catch(() => null);
    if (!st) { chiusa = 'pagina'; break; } if (st.m > mMax) mMax = st.m;
    const inHL = /^hl_/.test(st.ph || '');
    if (aperta && !inHL) {
      const W = await page.evaluate(() => ({ f: (window.__CPM_TESTA33 || {}).f || [], g: window.__CPM_G569 || [], bu: window.__CPM_BU43 || [] }));
      const beat = []; for (const q of W.bu) { const kk = q[1] + q[2] + q[3]; if (!beat.length || beat[beat.length - 1].k !== kk) beat.push({ k: kk, d: [q[0], q[2], q[3]] }); }
      righe.push({ nome: `${sk}/${sd} ${aperta.min}'`, testo: aperta.t, az: aperta.az, n: W.f.length, beat: beat.map(x => x.d.join(':')).join(' '), m: W.f.length ? misura(W.f) : null, g: W.g[0] || null });
      aperta = null;
    }
    if (st.ph === 'ended' || st.ph === 'ceremony') { chiusa = 'fine'; break; }
    if (st.ph === 'hl_choose' && st.c && !fatte[st.c.i] && st.a.length) {
      fatte[st.c.i] = 1; scelte++;
      const it = st.a.map((l, i) => TESTA.test(l) ? i : -1).filter(i => i >= 0);
      const k2 = it.length ? it[(sd + st.c.i) % it.length] : (sd + st.c.i) % st.a.length;
      if (it.length) { await page.evaluate(() => { window.__CPM_TESTA33 = null; window.__CPM_G569 = []; window.__CPM_BU43 = []; }); aperta = { t: st.c.t, az: st.a[k2], min: st.m }; await sleep(800); }
      await page.evaluate((k) => { const R = window.__CPM_RESEED; window.__CPM_RESEED = undefined; try { return window.__CPM_RESOLVE(k); } finally { window.__CPM_RESEED = R; } }, k2).catch(() => {});
    }
    await sleep(100);
  }
  await ctx.close();
  return { sk, sd, chiusa, mMax, scelte, s: Math.round((Date.now() - t0) / 1000), righe };
}
const lavori = []; for (const sk of SAVES) for (const sd of SEMI) lavori.push({ sk, sd });
const fatti = []; let p = 0;
await Promise.all(Array.from({ length: Math.min(PAR, lavori.length) }, async () => { while (p < lavori.length) { const i = p++;
  try { fatti[i] = await gioca(lavori[i].sk, lavori[i].sd); } catch (e) { fatti[i] = { ...lavori[i], err: String(e).slice(0, 160), righe: [] }; }
  const f = fatti[i]; console.log(`${f.sk} seme ${f.sd} (${f.chiusa || 'err'}, ${f.s || '-'} s, ${f.mMax || '-'}', scelte ${f.scelte || 0}) scene di testa ${f.righe.length}${f.err ? ' ERR ' + f.err : ''}`);
  for (const r of f.righe) console.log(`  ${r.nome} «${(r.testo || '').slice(0, 34)}» → «${(r.az || '').slice(0, 26)}» fotogrammi ${r.n} ${r.m ? `sosta ${r.m.sosta} s · v ${r.m.v} u/s · d all'arco ${r.m.dArco}` : 'senza arco/testimone'} rimedio ${r.g ? 'si' : 'no'} | costruzione ${r.beat || 'nessuna'}`); } }));
await b.close(); srv.close();
const tutte = fatti.flatMap(f => (f && f.righe) || []).filter(r => r.m);
console.log(`\nmisura-569-vere ${FLAGS.join(',') || 'verde'}: partite ${fatti.length}, scene di testa misurate ${tutte.length}`);
if (tutte.length) console.log('sosta (s):', tutte.map(r => r.m.sosta).join(' · '), '| v (u/s):', tutte.map(r => r.m.v).join(' · '), '| sotto 10 u/s:', tutte.filter(r => !(r.m.v >= 10)).length);
