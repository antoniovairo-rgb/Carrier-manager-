#!/usr/bin/env node
/* [giro 846 — PO-860] GUARDIANO «L'INCIAMPO PARTE AL TOCCO DEL FALLO, NON PRIMA». Dal giro 631 l'orologio della caduta (7.999.8) resta
   fermo a 0 finche' il piede del difensore non tocca la gamba dell'eroe; ma con l'orologio a 0 la fase era gia' «trip» e la clip
   dell'inciampo veniva montata e scorreva durante l'attesa: al tocco era gia' avanti e l'eroe finiva giu' troppo presto.
   Rosso __CPM_NO_G846 (src/12: durante l'attesa del tocco la fase della caduta e' nulla).
   Misura: scena 150 «Dribbling provocatorio — il fallo c'e'!» RIUSCITA, corpi GLB accesi, teatro acceso, una pagina nuova per corsa,
   le quattro clip della scivolata (CLIP631) ripetute CPM_RIP volte. Il GIOCO scrive a ogni fotogramma dopo il tocco (__CPM_G664, tempo
   di scena, in entrambi i bracci): orologio della caduta, gesto montato, tempo della clip, altezza della testa sopra la radice.
   Due numeri per corsa, entrambi contati DAL TOCCO (orologio della caduta):
     clip0 = tempo della clip dell'inciampo nel primo fotogramma in cui e' montata dopo il tocco (0 = parte al tocco);
     giu   = orologio al primo fotogramma con la testa sotto 0,6 m («a terra»).
     VERDE: su tutte le corse misurate clip0 <= 0,15 s (meno il tempo gia' passato sull'orologio) e giu >= 0,65 s (soglia dalla misura: prima 0,15-0,55 s, dopo 0,70-0,90 s su 8 corse; il tempo vero di caduta e' quello
            della clip dell'inciampo, che ora parte da 0).
     ROSSO: su almeno una corsa clip0 >= 0,3 s oltre l'orologio (l'inciampo scorreva prima del tocco).
     Meno corse misurate del previsto (orologio oltre 1,6 s, inciampo montato): NON GIUDICATO = rosso.
   Uso: node inciampo-846.mjs · CPM_SOLO=verde|rosso · CPM_CLIP=slide-tackle,... · CPM_RIP=2 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import { CLIP631 } from './misura-631.mjs';
const SOLO = process.env.CPM_SOLO || '';
const CLIP = process.env.CPM_CLIP ? process.env.CPM_CLIP.split(',') : CLIP631;
const RIP = Math.max(1, +(process.env.CPM_RIP || 2));
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
export async function inciampo846(b, port, clip, flags = '', nome = 'Inciampo846') {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([c, fl]) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_VAR23_FORZA = { tackle: c }; window.__CPM_G664 = []; (fl || '').split(',').filter(Boolean).forEach(x => { window[x] = 1; }); }, [clip, flags]);
  await openMatch(page, port, { name: nome });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const glb = await page.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  await forceSituation(page, 150, { settle: 900, choose: true }); await sleep(1500);
  await page.evaluate(() => { window.__CPM_G664 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
  const t0 = Date.now(); while (Date.now() - t0 < 40000) { await sleep(400); const c = await page.evaluate(() => { const W = window.__CPM_G664 || []; return W.length ? W[W.length - 1].c : 0; }); if (c > 1.7) break; const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph !== 'hl_result' && Date.now() - t0 > 3000) break; }
  const W = await page.evaluate(() => window.__CPM_G664 || []); await ctx.close();
  const pt = W.find(r => r.g === 'trip' && r.clip && r.t != null);
  const giu = W.find(r => r.h != null && r.h < 0.6);
  return { clip, glb, errori, n: W.length, cMax: W.length ? Math.max(...W.map(r => r.c)) : 0,
    c0: pt ? pt.c : null, clip0: pt ? pt.t : null, anticipo: pt ? +(pt.t - pt.c).toFixed(2) : null, giu: giu ? giu.c : null, h0: W.length ? W[0].h : null };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = []; const R = [];
    for (let r = 0; r < RIP; r++) for (const c of CLIP) { const x = await inciampo846(b, port, c, rosso ? '__CPM_NO_G846' : '', 'Inciampo' + r); R.push(x);
      console.log(`[${nome}] ${c.padEnd(19)} corsa ${r + 1} · fotogrammi ${x.n} · orologio fino a ${f(x.cMax)} s · inciampo montato a ${f(x.c0)} s con la clip a ${f(x.clip0)} s (anticipo ${f(x.anticipo)} s) · a terra (testa < 0,6 m) a ${f(x.giu)} s dal tocco · testa al tocco ${f(x.h0)} m${x.errori.length ? ' · errore ' + x.errori[0] : ''}`); }
    const mis = R.filter(x => x.glb && x.cMax >= 1.6 && x.clip0 != null);
    const att = CLIP.length * RIP;
    if (R.some(x => !x.glb)) motivi.push('corpi GLB non accesi: non giudicato');
    if (R.some(x => x.errori.length)) motivi.push('errori di pagina');
    const giuV = mis.map(x => x.giu).filter(x => x != null);
    console.log(`[${nome}] riepilogo: ${mis.length}/${att} corse misurate · anticipo della clip max ${f(Math.max(...mis.map(x => x.anticipo)))} s · a terra dal tocco min ${f(giuV.length ? Math.min(...giuV) : null)} s · mediana ${f(giuV.length ? giuV.slice().sort((a, b) => a - b)[giuV.length >> 1] : null)} s`);
    if (mis.length < att) motivi.push(`non giudicato: ${mis.length} corse misurate (servono ${att})`);
    else if (!rosso) { const pr = mis.filter(x => x.anticipo > 0.15); if (pr.length) motivi.push(`l'inciampo scorreva prima del tocco: ${pr.map(x => x.clip + ' ' + f(x.anticipo)).join(', ')}`);
      const ve = mis.filter(x => !(x.giu >= 0.65)); if (ve.length) motivi.push(`a terra troppo presto (o mai): ${ve.map(x => x.clip + ' ' + f(x.giu)).join(', ')}`); }
    else { const pr = mis.filter(x => x.anticipo >= 0.3); if (!pr.length) motivi.push("il rosso non riproduce: in nessuna corsa l'inciampo scorreva prima del tocco"); }
    righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? "senza la riparazione l'inciampo parte prima del tocco" : "l'inciampo parte al tocco e l'eroe va giu' col tempo della clip"}`);
    if (motivi.length) esito = 1; }
  console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ inciampo-846 ROSSO' : '\n✅ inciampo-846 VERDE (verde + rosso)');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
}
