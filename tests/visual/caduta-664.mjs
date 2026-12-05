#!/usr/bin/env node
/* [giro 664 — PO-848] GUARDIANO «DOPO IL FALLO L'EROE RESTA A TERRA». Nella fase «a terra» (orologio della caduta 7.999.8 da 1,45 a 2,45 s)
   l'eroe era gia' in piedi: MISURATO, la guardia «un gesto per azione» (7.396, chiave _gKey396) scartava la seconda e la terza clip della
   caduta (mx-fallen-idle, mx-standing-up) e a fine inciampo la clip sfumava sulla posa ferma (testa da 0,07 a 1,51 m in 0,7 s).
   Rosso __CPM_NO_G664 (src/12: la caduta e' esentata da quella guardia).
   Misura: scena 150 «Dribbling provocatorio — il fallo c'e'!» RIUSCITA (win_freekick), corpi GLB accesi, teatro acceso, una pagina nuova per
   ognuna delle quattro clip della scivolata (come fallo-631/caduta-654). Il GIOCO scrive a ogni fotogramma della caduta (__CPM_G664, in
   entrambi i bracci, tempo di scena): gesto montato, clip, altezza di testa e bacino sopra la radice.
     VERDE (4 clip su 4): fra 1,6 e 2,45 s di orologio la testa non sale mai sopra 0,6 m, «a terra» e «rialzarsi» montate, e a fine
            rialzata (orologio 4,2-4,4 s) l'eroe e' di nuovo in piedi (testa >= 1,2 m).
     ROSSO: testa sopra 1,2 m nella fase «a terra» su almeno 3 clip.
     Meno di 4 cadute arrivate oltre 2,45 s: NON GIUDICATO = rosso.
   Uso: node caduta-664.mjs · CPM_SOLO=verde|rosso · CPM_CLIP=slide-tackle,... */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import { CLIP631 } from './misura-631.mjs';
const SOLO = process.env.CPM_SOLO || '';
const CLIP = process.env.CPM_CLIP ? process.env.CPM_CLIP.split(',') : CLIP631;
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
export async function caduta664(b, port, clip, flags = '') {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([c, fl]) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_VAR23_FORZA = { tackle: c }; window.__CPM_G664 = []; (fl || '').split(',').filter(Boolean).forEach(x => { window[x] = 1; }); }, [clip, flags]);
  await openMatch(page, port, { name: 'Caduta664' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const glb = await page.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  await forceSituation(page, 150, { settle: 900, choose: true }); await sleep(1500);
  await page.evaluate(() => { window.__CPM_G664 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
  const t0 = Date.now(); while (Date.now() - t0 < 40000) { await sleep(500); const c = await page.evaluate(() => { const W = window.__CPM_G664 || []; return W.length ? W[W.length - 1].c : 0; }); if (c > 4.45) break; const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph !== 'hl_result' && Date.now() - t0 > 3000) break; }
  const W = await page.evaluate(() => window.__CPM_G664 || []); await ctx.close();
  const terra = W.filter(r => r.c >= 1.6 && r.c <= 2.45 && r.h != null), fine = W.filter(r => r.c >= 4.2 && r.c <= 4.4 && r.h != null);
  return { clip, glb, errori, n: W.length, cMax: W.length ? Math.max(...W.map(r => r.c)) : 0, nTerra: terra.length,
    testaTerra: terra.length ? Math.max(...terra.map(r => r.h)) : null, testaFine: fine.length ? Math.max(...fine.map(r => r.h)) : null,
    gesti: [...new Set(W.map(r => r.g).filter(Boolean))] };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = []; const R = [];
    for (const c of CLIP) { const x = await caduta664(b, port, c, rosso ? '__CPM_NO_G664' : ''); R.push(x);
      console.log(`[${nome}] ${c.padEnd(19)} fotogrammi ${x.n} · orologio fino a ${f(x.cMax)} s · testa max a terra (1,6-2,45 s) ${f(x.testaTerra)} m su ${x.nTerra} · testa a fine rialzata ${f(x.testaFine)} m · gesti ${x.gesti.join('>')}${x.errori.length ? ' · errore ' + x.errori[0] : ''}`); }
    const mis = R.filter(x => x.glb && x.nTerra >= 3 && x.cMax >= 2.45);
    if (R.some(x => !x.glb)) motivi.push('corpi GLB non accesi: non giudicato');
    if (R.some(x => x.errori.length)) motivi.push('errori di pagina');
    if (mis.length < CLIP.length) motivi.push(`non giudicato: ${mis.length} cadute misurate oltre 2,45 s (servono ${CLIP.length})`);
    else if (!rosso) { const su = mis.filter(x => x.testaTerra > 0.6); if (su.length) motivi.push(`a terra l'eroe si rialza: ${su.map(x => x.clip + ' ' + f(x.testaTerra)).join(', ')}`);
      const sg = mis.filter(x => !(x.gesti.includes('fallen') && x.gesti.includes('standUp'))); if (sg.length) motivi.push(`clip della caduta non montate: ${sg.map(x => x.clip).join(', ')}`);
      const nf = mis.filter(x => !(x.testaFine >= 1.2)); if (nf.length) motivi.push(`a fine rialzata non e' in piedi: ${nf.map(x => x.clip + ' ' + f(x.testaFine)).join(', ')}`); }
    else { const su = mis.filter(x => x.testaTerra >= 1.2); if (su.length < 3) motivi.push(`il rosso non riproduce: testa >= 1,2 m a terra solo su ${su.length}/${CLIP.length}`); }
    righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? "senza la riparazione l'eroe e' in piedi nella fase a terra" : "l'eroe resta a terra e poi si rialza"}`);
    if (motivi.length) esito = 1; }
  console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ caduta-664 ROSSO' : '\n✅ caduta-664 VERDE (verde + rosso)');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
}
