#!/usr/bin/env node
/* SONDA giro 598 (PO-769) — «in scivolata e in allungo il piede arriva al pallone?». Scene forzate col pilota del banco, corpi GLB accesi,
   teatro acceso (stesso pilota di misura-381-scene). A ogni fotogramma delle fasi hl_* legge __CPM_SCIV381 (src/12) e, per ogni corpo che
   suona una clip di contrasto (tackle · slide-tackle · mx-soccer-tackle* · allungo582 · contrasto582), tiene: distanza fra le ossa del piede
   e il centro del pallone, posizione della radice, pallone, chi ha chiesto il gesto (`src`: 519 · muro · persa · fallo · intercetto ·
   passfail · cronaca; `brain`: gesto del motore; `opp`: scivolata procedurale opp_tackle; `mfx`: canale _mateFx).
   Uso: node misura-598.mjs · CPM_SCENE=18,19 · CPM_PER=4 (4 scene per tipo: passaggio, dribbling, tiro, difesa) · CPM_ESITO=success,fail · CPM_FLAG=__CPM_NO_G598 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep, fineScena698, fineScena698Dopo } from './lib/harness.mjs';
export const SCIV598 = /tackle|slide|allungo582|contrasto582/;
/* [giro 663 PO-827/850] tempoScena: le attese della sonda si contano in SECONDI DI SCENA (orologio nella pagina, stessa regola del gioco:
   ogni fotogramma vale min(dt reale, 0,05) s, zero da congelato), non in millisecondi di parete. MISURATO (misura-663, gi158 con
   mx-soccer-tackle-3, braccio rosso607): sul banco il gioco gira sempre sotto i 20 fps, quindi ogni fotogramma vale 0,05 s di scena e la
   scena va piu' piano quando la macchina e' carica; le attese fisse (900 + 1500 ms prima della scelta) davano al difensore piu' o meno
   corsa prima del taglio secondo il carico — piede-pallone 0,44/0,23 u da solo, 2,47/4,12 u con quattro processi a vuoto accanto. Con
   tempoScena: `prima` s di scena dalla forzatura alla scelta, poi l'esito per `dopo` s di scena (sotto forzatura hl_result non si chiude da
   sola: prima la finestra era 9 s di parete, cioe' 3,2 s di scena a 7 fps e 2,1 s a 4,6 fps — l'intervento veniva tagliato sotto carico).
   Rete di 60 s / 90 s di parete: una scena che non raggiunge i suoi secondi di scena si conta in `tetti` e chi giudica la tratta come non
   giudicata. */
export async function scene598(b, port, { flags = '', scene, esiti = ['success', 'fail'], nome = 'Piede598', forza = null, attesa = 9000, tempoScena = false, prima = 1.2, dopo = 3.5, valori = null, fine = !process.env.CPM_NO_FINE698, tetto = 20, leggi = null } = {}) { /* [giro 670] valori: ganci di banco con un valore (es. { __CPM_D670: 3.5 }) */ /* [giro 654] attesa: tetto in ms reali di hl_result per scena (percorso senza tempoScena) */
  /* [giro 619 PO-790] il gioco riconosce solo 'success' (src/15: ok=(__CPM_FORCE_OUTCOME==='success')): 'ok' era letto come FALLITO,
     quindi tutte le scene «ok» del giro 598 erano esiti falliti. 'ok' resta accettato e tradotto. */
  esiti = esiti.map(e => e === 'ok' ? 'success' : e);
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([fl, fz, va]) => { if (va) Object.assign(window, va); if (fz) window.__CPM_VAR23_FORZA = fz; window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_DEV628 = []; /* [giro 628] testimone della deviazione */ (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, [flags, forza, valori]); /* [giro 607] forza: impone la clip (es. { tackle: 'mx-soccer-tackle-3' }) */
  await openMatch(page, port, { name: nome });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const glb = await page.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  await page.evaluate(() => { window.__CPM_P598 = []; window.__CPM_FIN626 = []; /* [giro 626] scarto pallone-bersaglio a fine arco del taglio */ window.__CPM_INT640 = []; /* [giro 640] dopo l'intercetto: seconda scivolata e strada del pallone */ window.__CPM_R638 = []; /* [giro 638] salto della ripartenza dell'intercettore */ window.__CPM_G631 = []; /* [giro 631] tocchi sul fallo */ window.__CPM_G654 = []; /* [giro 654] scorrimento dell'eroe mentre cade */ });
  await page.evaluate((re) => { const RX = new RegExp(re); const R = window.__CPM_R598 = { fr: 0, righe: [], tag: '' }; const L = () => { try { const s = window.__CPM_SCIV381 && window.__CPM_SCIV381();
      if (s && s.errore) R.err = s.errore;
      if (s && s.corpi && !window.__CPM_FROZEN && String(s.fase || '').indexOf('hl_') === 0) { R.fr++; const tm = performance.now();
        for (const c of s.corpi) if (RX.test(c.clip) && R.righe.length < 60000) R.righe.push({ g: R.tag, sk: s.sk, fase: s.fase, tm, i: c.i, e: c.eroe ? 1 : 0, gk: c.gk ? 1 : 0, clip: c.clip, t: c.t, w: c.w, pp: c.piedePalla, py: c.pallaY, rx: c.rx, rz: c.rz, bx: c.bx, bz: c.bz, src: c.src, fx: c.fx, fpx: c.fpx, fpz: c.fpz, fpy: c.fpy, brain: c.brain, opp: c.opp ? 1 : 0, mfx: c.mfx ? 1 : 0, pg: c.piedeGambe, gfy: c.gfy, fyL: c.fyL, fyR: c.fyR, cad: s.cad8, ex: c.eroe ? null : c.gpx, ez: c.eroe ? null : c.gpz }); }
    } catch (e) { R.err = String(e); } if (window.__CPM_R598 === R) requestAnimationFrame(L); }; requestAnimationFrame(L); }, SCIV598.source);
  if (scene === 'auto' || typeof scene === 'number') { const per = typeof scene === 'number' ? scene : 4; scene = await page.evaluate((per) => { const by = {}; SITUATIONS.forEach((s, i) => { try { const h = deriveHL(s, (s.actions || [])[0]); const t = h && (h.type || h.hlType); if (s.type === 'def') (by.def = by.def || []).push(i); else if (t) (by[t] = by[t] || []).push(i); } catch (e) {} });
      const out = []; for (const t of ['pass', 'dribble', 'shot', 'def']) { const L = by[t] || []; const passo = Math.max(1, Math.floor(L.length / per)); for (let k = 0; k < per && k * passo < L.length; k++) out.push(L[k * passo]); } return out; }, per); }
  const giri = []; const visti626 = new Map(); const tetti = [], attese = [], fini = []; const pos683 = [];
  if (tempoScena) await page.evaluate(() => { const C = window.__CPM_SC663 = { s: 0, fr: 0, w0: performance.now() }; let last = performance.now(); const L = (now) => { const raw = (now - last) / 1000; last = now; if (!window.__CPM_FROZEN) { C.s += Math.min(Math.max(raw, 0), 0.05); C.fr++; } requestAnimationFrame(L); }; requestAnimationFrame(L); });
  for (const gi of scene) for (const es of esiti) {
    const n0 = await page.evaluate(() => window.__CPM_R598.righe.length);
    /* [giro 626] la stessa scena ripetuta prende un'etichetta sua (gi47/fail#2): prima i giri ripetuti si fondevano in un intervento solo, col minimo */
    const t626 = `gi${gi}/${es}`, r626 = (visti626.get(t626) || 0) + 1; visti626.set(t626, r626);
    await page.evaluate((t) => { window.__CPM_FROZEN = false; window.__CPM_R598.tag = t; }, r626 > 1 ? `${t626}#${r626}` : t626);
    if (tempoScena) { /* [giro 663] attese in secondi di scena */
      const sc = () => page.evaluate(() => window.__CPM_SC663.s);
      await page.evaluate(([i, c]) => window.__CPM_FORCE_SIT(i, c), [gi, true]); const s0 = await sc();
      const w0 = Date.now(); while ((await sc()) - s0 < prima && Date.now() - w0 < 60000) await sleep(50);
      if ((await sc()) - s0 < prima) tetti.push(`gi${gi}/${es}:prima`);
      /* [giro 698 PO-868] con `fine` (default) la scena finisce quando il GIOCO la chiude (fineScena698: handleContinue dell'auto-avanzamento,
         segnato da src/15), non dopo `dopo` s fissi: misurato (misura-698) arriva fra 4 e 7 s di scena, quindi i 3,5 s di prima tagliavano
         la coda della conclusione. `tetto` (s di scena, rete 150 s di parete) e' solo la rete: una scena che ci arriva va in `tetti` e chi
         giudica la tratta come non giudicata (cosi' fa il braccio rosso __CPM_NO_G698). fine=false = il percorso del giro 663. */
      const nf = fine ? await fineScena698(page) : 0;
      await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es); const s1 = await sc(); let fuori = false;
      const w1 = Date.now(); while (Date.now() - w1 < (fine ? 150000 : 90000)) { await sleep(100); const [ph, s, nn] = await page.evaluate(() => [window.__CPM_PHASE && window.__CPM_PHASE(), window.__CPM_SC663.s, window.__CPM_FINE698N | 0]);
        if (fine) { if ((nn > nf || ph !== 'hl_result') && s - s1 > 0.5) { fuori = true; break; } if (s - s1 >= tetto) break; }
        else if ((ph !== 'hl_result' && s - s1 > 0.5) || s - s1 >= dopo) { fuori = true; break; } }
      if (fine) fini.push({ k: `gi${gi}/${es}`, s: +((await sc()) - s1).toFixed(2), rec: fuori ? await fineScena698Dopo(page, nf) : null });
      if (!fuori) tetti.push(`gi${gi}/${es}`); attese.push(+((await sc()) - s1).toFixed(2));
    } else {
    await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500);
    pos683.push(await page.evaluate((k) => { const mp = (window.__CPM_MP && window.__CPM_MP()) || []; const av = mp.filter(q => q && q.t === 'away' && !q.gk); /* [giro 683] stato LOGICO alla scelta */
      return { k, ax: av.length ? +(av.reduce((a, q) => a + q.x, 0) / av.length).toFixed(1) : null, mp: mp.map(q => q ? [q.x, q.y] : null) }; }, t626));
    await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es);
    const t0 = Date.now(); while (Date.now() - t0 < attesa) { await sleep(300); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph !== 'hl_result' && Date.now() - t0 > 1500) break; }
    }
    const n1 = await page.evaluate(() => window.__CPM_R598.righe.length); giri.push(`gi${gi}/${es}:${n1 - n0}`);
  }
  const R = await page.evaluate(() => ({ g654: window.__CPM_G654 || [], g631: window.__CPM_G631, r638: window.__CPM_R638, int640: (window.__CPM_INT640 || []).map(({ m, ...x }) => x), fin626: window.__CPM_FIN626, dev628: window.__CPM_DEV628 || [], p598: window.__CPM_P598, fr: window.__CPM_R598.fr, righe: window.__CPM_R598.righe, err: window.__CPM_R598.err || null }));
  const sc663 = tempoScena ? await page.evaluate(() => ({ s: window.__CPM_SC663.s, fps: window.__CPM_SC663.fr / ((performance.now() - window.__CPM_SC663.w0) / 1000) })) : null;
  const extra = leggi ? await page.evaluate((L) => Object.fromEntries(L.map(k => [k, window[k] == null ? null : JSON.parse(JSON.stringify(window[k]))])), leggi) : null; /* [giro 763] testimoni in piu' letti a fine pagina */
  await ctx.close(); return { glb, errori, giri, scene, pos683, tetti, attese, fini, fps: sc663 ? +sc663.fps.toFixed(1) : null, ...R, extra };
}
/* un «intervento» = stesso giro, stesso corpo, stessa clip; peso >= 0,5 */
export function interventi598(righe) {
  const per = new Map();
  for (const r of righe) { if (r.w < 0.5 || r.gk) continue; const k = r.g + '|' + r.i + '|' + r.clip + '|' + (r.src || (r.opp ? 'opp' : '')); let p = per.get(k); if (!p) per.set(k, p = { g: r.g, i: r.i, e: r.e, clip: r.clip, n: 0, min: null, at: null, src: new Set(), brain: new Set(), opp: 0 });
    p.n++; if (r.src) p.src.add(r.src); if (r.brain) p.brain.add(r.brain); p.opp |= r.opp;
    if (r.pp != null && (p.min == null || r.pp < p.min)) { p.min = r.pp; p.at = r; } if (r.pg != null && (p.gmin == null || r.pg < p.gmin)) p.gmin = r.pg; /* [giro 631] piede → gambe dell'eroe */ if (r.fpx != null && r.bx != null) { const h = Math.hypot(r.fpx - r.bx, r.fpz - r.bz); if (p.hmin == null || h < p.hmin) p.hmin = h; } }
  return [...per.values()].filter(p => p.min != null).map(p => ({ ...p, src: [...p.src].join('+') || (p.opp ? 'opp' : (p.brain.size ? 'brain:' + [...p.brain].join('+') : '?')), brain: [...p.brain].join('+'),
    hmin: p.hmin == null ? null : +p.hmin.toFixed(2), gmin: p.gmin == null ? null : +p.gmin.toFixed(2), radice: p.at ? +Math.hypot(p.at.rx - p.at.bx, p.at.rz - p.at.bz).toFixed(2) : null, tMin: p.at ? p.at.t : null, pyMin: p.at ? p.at.py : null }));
}
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
export function riassumi598(I) {
  const gr = (f) => { const L = I.filter(f).map(x => x.min); return { n: L.length, min: L.length ? Math.min(...L) : null, med: med(L), max: L.length ? Math.max(...L) : null }; };
  return { avversari: gr(x => !x.e && !/582/.test(x.clip)), eroeScivolata: gr(x => x.e && !/582/.test(x.clip)), eroeAllungo: gr(x => x.e && x.clip.indexOf('allungo582') === 0) };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const sc = process.env.CPM_PER ? +process.env.CPM_PER : (process.env.CPM_SCENE || '18,19,31,168').split(',').map(Number);
  const R = await scene598(b, port, { flags: process.env.CPM_FLAG || '', scene: sc, esiti: (process.env.CPM_ESITO || 'success,fail').split(',') });
  console.log('scene', JSON.stringify(R.scene));
  console.log('giri', R.giri.join(' '), '| errori', R.errori.length, R.errori[0] || '', R.err || '', '| glb', R.glb, '| fotogrammi', R.fr);
  const I = interventi598(R.righe);
  for (const x of I) console.log(`  ${x.g.padEnd(12)} #${String(x.i).padEnd(2)} ${x.e ? 'EROE' : 'avv '} ${x.clip.padEnd(20)} src=${x.src.padEnd(12)} righe ${String(x.n).padEnd(3)} piede-pallone min ${x.min.toFixed(2)} · piede-gambe eroe ${x.gmin} (in pianta ${x.hmin} · t ${x.tMin} · radice-pallone ${x.radice} · pallone y ${x.pyMin})`);
  if (process.env.CPM_DUMP) { const [g, i] = process.env.CPM_DUMP.split('#'); for (const r of R.righe.filter(r => r.g === g && (i === '*' ? !r.e : i === 'E' ? r.e : String(r.i) === i))) console.log('   ', r.fase, r.clip, 't', r.t, 'w', r.w, 'radice', r.rx, r.rz, 'fx', r.fx, 'piede', r.fpx, r.fpz, r.fpy, 'pallone', r.bx, r.bz, r.py, 'pp', r.pp, r.src || '', r.opp ? 'opp' : ''); }
  if (process.env.CPM_DUMP) console.log('P598', (R.p598 || []).map(x => x.k + ':' + x.taglio + ':' + x.fd + '@' + x.t + (x.tocco ? 'T' : '')).join(' '));
  console.log('RIASSUNTO ' + JSON.stringify(riassumi598(I)));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
