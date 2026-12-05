#!/usr/bin/env node
/* [giro 623, PO-798] SONDA sulle PARTITE VERE (non guardiano): tacco e rabona in partita normale. Salvataggi veri con dribbling
   55 (s1), 68 (s5), 86 (s12) x semi (il nome cambia col seme, quindi cambia la partita), corpi spenti per la velocita'. Conta le
   scene costruite dal motore (__CPM_P6) e quante offrono «tacco» o «rabona»; quando una scena le offre la sonda sceglie quella
   opzione e legge la variante giocata dal 3D (__CPM_GESTURE().hlVariant: heel / cross_rabona). Altrimenti sceglie (seme+indice)%n.
   CPM_FLAGS (bracci, es. __CPM_NO_G623), CPM_SALVA, CPM_SEMI, CPM_PAR, CPM_OUT. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const FX = (f) => JSON.parse(fs.readFileSync(new URL('./fixtures/' + f, import.meta.url)));
const SALVA = { s1: 'save-c177-s1w15.json', s5: 'save-c177-s5w20.json', s12: 'save-190-s12-ovr93.json' };
const FLAGS = (process.env.CPM_FLAGS || '').split(',').filter(Boolean);
const SEMI = (process.env.CPM_SEMI || '1,2').split(',').map(Number), SAVES = (process.env.CPM_SALVA || 's1,s5,s12').split(',');
const PAR = +(process.env.CPM_PAR || 3), OUT = process.env.CPM_OUT || 'out/misura-623-vere.json';
const TMAX = +(process.env.CPM_TMAX || 900000), STALLO = +(process.env.CPM_STALLO || 240000);
const RE = /\btacc(o|hetto)\b|rabona/i;
const srv = await startServer(); const b = await launchBrowser();
async function gioca(sk, sd) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const raw = FX(SALVA[sk]); let ls; const ritocca = (sv) => { const p = sv.player || sv; p.name += ' ' + sd; return sv; };
  if (raw['cpm-v3']) { ls = { ...raw }; ls['cpm-v3'] = JSON.stringify(ritocca(JSON.parse(ls['cpm-v3']))); delete ls['cpm-v3-riserva']; delete ls['cpm-match-resume']; }
  else ls = { 'cpm-v3': JSON.stringify(ritocca(JSON.parse(JSON.stringify(raw)))) };
  ls['cpm-match-speed'] = '2';
  await page.addInitScript(([s, arm]) => { window.__CPM_GLB = false; window.__CPM_REC = true; window.__CPM_P6 = [];
    for (const f of arm) window[f] = 1; for (const k in s) { try { localStorage.setItem(k, s[k]); } catch (e) {} } }, [ls, FLAGS]);
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 });
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 });
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 120000 }).catch(() => {});
  await page.evaluate((s) => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'mano', tickMs: 150 }), sd);
  const t0 = Date.now(), fatte = {}, giocate = []; let prog = '', tProg = t0, chiusa = 'tetto', mMax = 0, attesa = null;
  while (Date.now() - t0 < TMAX) {
    const st = await page.evaluate(() => ({ ph: window.__CPM_PHASE(), c: window.__CPM_CURSIT(), a: window.__CPM_ACTS ? window.__CPM_ACTS() : [], m: window.__CPM_CLOCK ? window.__CPM_CLOCK() : null,
      v: window.__CPM_GESTURE ? ((window.__CPM_GESTURE() || {}).hlVariant || null) : null })).catch(() => null);
    if (!st) { chiusa = 'pagina'; break; } if (st.m > mMax) mMax = st.m;
    if (attesa && st.v && /^hl_(move|result)$/.test(st.ph || '')) { attesa.v = st.v; }/* l'ultima variante vista dopo la scelta: in hl_choose il 3D porta ancora quella dell'opzione di prima */
    if (attesa && !/^hl_/.test(st.ph || '')) { giocate.push(attesa); attesa = null; }
    if (st.ph === 'ended' || st.ph === 'ceremony') { chiusa = 'fine'; break; }
    const k = st.ph + '|' + st.m + '|' + (st.c ? st.c.i : ''); if (k !== prog) { prog = k; tProg = Date.now(); } else if (Date.now() - tProg > STALLO) { chiusa = 'stallo'; break; }
    if (st.ph === 'hl_choose' && st.c && !fatte[st.c.i] && st.a.length) {
      let k2 = (sd + st.c.i) % st.a.length; const sp = st.a.findIndex(l => RE.test(l)); if (sp >= 0) k2 = sp;
      await page.evaluate((k) => { const R = window.__CPM_RESEED; window.__CPM_RESEED = undefined; try { return window.__CPM_RESOLVE(k); } finally { window.__CPM_RESEED = R; } }, k2);
      fatte[st.c.i] = 1; if (sp >= 0) attesa = { min: st.m, az: st.a[sp], v: null };
    }
    await sleep(100);
  }
  if (attesa) giocate.push(attesa);
  const P6 = await page.evaluate(() => window.__CPM_P6 || []).catch(() => []);
  await ctx.close();
  const off = P6.filter(q => (q.az || []).some(l => RE.test(l)));
  return { sk, sd, chiusa, mMax, s: Math.round((Date.now() - t0) / 1000), scene: P6.length, perTipo: P6.reduce((o, q) => { o[q.tipo] = (o[q.tipo] || 0) + 1; return o; }, {}),
    offerte: off.map(q => ({ min: q.min, tipo: q.tipo, az: q.az.filter(l => RE.test(l)) })), giocate };
}
const lavori = []; for (const sk of SAVES) for (const sd of SEMI) lavori.push({ sk, sd });
const fatti = []; let p = 0;
await Promise.all(Array.from({ length: Math.min(PAR, lavori.length) }, async () => { while (p < lavori.length) { const i = p++;
  try { fatti[i] = await gioca(lavori[i].sk, lavori[i].sd); } catch (e) { fatti[i] = { ...lavori[i], err: String(e).slice(0, 160), scene: 0, offerte: [], giocate: [] }; }
  const f = fatti[i]; console.log(`${f.sk} seme ${f.sd} (${f.chiusa || 'err'}, ${f.s || '-'} s, ${f.mMax || '-'}') scene del motore ${f.scene} ${JSON.stringify(f.perTipo || {})} · con tacco/rabona ${f.offerte.length}${f.err ? ' ERR ' + f.err : ''}`);
  for (const o of f.offerte) console.log(`  offerta ${o.min}' ${o.tipo}: ${o.az.join(' / ')}`);
  for (const g of f.giocate) console.log(`  giocata ${g.min}' «${g.az}» → variante ${g.v}`); } }));
await b.close(); srv.close();
fs.mkdirSync('out', { recursive: true }); fs.writeFileSync(OUT, JSON.stringify({ flags: FLAGS, fatti }, null, 1));
for (const sk of SAVES) { const F = fatti.filter(f => f && f.sk === sk); const sc = F.reduce((a, f) => a + f.scene, 0), of = F.reduce((a, f) => a + f.offerte.length, 0);
  const g = F.flatMap(f => f.giocate); console.log(`misura-623-vere ${FLAGS.join(',') || 'verde'} ${sk}: scene ${sc} · offerte tacco/rabona ${of}` + (sc ? ` (${(100 * of / sc).toFixed(1)}%)` : '') + ` · giocate ${g.length} · varianti ${g.map(x => x.v).join(',') || '-'}`); }
