#!/usr/bin/env node
/* [giro 240 · PO-500 decisione PO «Sì, nella 197»] GUARDIANO pelle-240: pelle e capelli dei corpi 3D coerenti con la figurina di quel
   giocatore in TUTTE le scene, con lo stesso metodo e la stessa soglia della serata di presentazione (giro 225).
   Per ogni scena il testimone del gioco (misuraPelle240, armato da window.__CPM_G240W) elenca i corpi CGTrader visibili: chi sono
   (nome = chiave della figurina), che testa hanno (variante dei capelli) e il COLORE RESO del viso (primo piano del viso con le luci
   della scena, mediana dei pixel di pelle). Il guardiano legge la figurina di quel nome (stessa funzione del gioco), campiona il viso
   sull'IMMAGINE della figurina (riquadro x 40-60%, y 36-50%, come nel giro 225) e giudica:
     · capelli: la classe della figurina e' la variante della testa 3D (nessuno scarto);
     · pelle: distanza CIE76 fra viso reso e viso della figurina <= DE_PELLE (12, la soglia del giro 225).
       - scene FERME (ingresso in campo, serata, parata: i corpi stanno in fila o al loro posto, tutti girati allo stesso modo rispetto alle
         luci): OGNI corpo entro la soglia, come nel giro 225;
       - scene IN MOVIMENTO (gioco/highlight, premiazione, festa): gli stessi corpi dell'ingresso, ma ognuno girato a modo suo rispetto ai
         riflettori. MISURATO su cinque giri verdi: lo stesso viso sta fra 3 e 14 a seconda di come e' girato, e con «ogni corpo entro 12»
         il guardiano cadeva un giro su tre per UN viso su 25 (11,7 · 12,0 · 14,4), mentre il rosso sta a 17-47. Li' il giudizio e' della
         SCENA, con la stessa soglia: mediana dei visi <= DE_PELLE e almeno QUOTA_MOV dei visi entro DE_PELLE. La soglia non cambia: cambia
         a chi si chiede (il singolo corpo e' gia' giudicato, coi suoi stessi materiali, all'ingresso). Dichiarato nel rapporto del giro 240.
   Scene: partita (ingresso · gioco/highlight · premiazione · festa: gli stessi ventidue corpi), serata di presentazione, parata.
   Gala: dalla 7.999.52 sul palco ci sono solo i presentatori (nessun corpo con figurina): non c'e' nulla da giudicare.
   Verde + rosso (window.__CPM_NO_G240) nello stesso comando: nel rosso il difetto deve vedersi in partita e parata (la serata
   resta del giro 225: la giudica presentazione-225). «Non giudicato» = rosso. Soglie fissate dopo la misura, mai da abbassare.
   [giro 630 · PO-782] Le teste COTTE si confrontano col loro ritratto sugli stessi pixel (riquadro della figurina solo per le teste del
   pacchetto): vedi rif630 piu' sotto. Rosso del metro: CPM_NO_G630=1 (o __CPM_NO_G630=1) = metro di prima, il guardiano deve uscire rosso.
   [giro 643 · PO-822] Dentro c'e' anche il controllo 606 (ex guardiano pelle-606): ogni viso cotto entro 10 dal suo ritratto, verde e rosso
   provocato nella partita del braccio verde (vedi controllo606). Solo quel controllo: npm run pelle-606 (= CPM_SCENE=partita
   CPM_SOLO=verde,rosso606). CPM_NO606=1 lo salta (solo misura).
   Uso: node pelle-240.mjs   · CPM_SOLO=verde|rosso|rosso606 · CPM_SCENE=partita,serata,parata · CPM_TOD=night|day|dusk · CPM_FOTO=prefisso
        CPM_MISURA=1 stampa le tabelle senza giudicare (taratura). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
import { misuraScena as misura606 } from './misura-532.mjs';
fs.mkdirSync('out/g240', { recursive: true });
const QUOTA_MOV = 0.75, MOVIMENTO = ['gioco', 'premiazione', 'festa'];
const DE_PELLE = 12, MIN = { ingresso: 22, gioco: 3, premiazione: 8, festa: 3, serata: 6, parata: 8 };/* corpi con figurina attesi: all'ingresso i ventidue sono tutti in scena; in gioco, premiazione e festa il gioco tiene visibili solo quelli della scena (misurati: 5, 15, 5) */
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(','), SCENE = (process.env.CPM_SCENE || 'partita,serata,parata').split(','), SCENE_TUTTE = SCENE, TOD = process.env.CPM_TOD || 'night', FOTO = process.env.CPM_FOTO || '', MISURA = !!process.env.CPM_MISURA;
/* [giro 331 · PO-610] IL RIQUADRO DEL VISO. Il primo piano del testimone punta 7 cm sopra l'osso della testa (la bocca) e leggeva un riquadro
   di lato 10% dell'altezza: con la testa che si muove (saluto della serata) il riquadro cadeva ora sulle labbra ora sulla guancia, e lo stesso
   viso stava a 2,4 o a 27 dalla figurina fra due passate (misura-331-pelle.mjs; nel treno «Rupert Hammond 12,3» due volte). Il guardiano chiede
   un riquadro di lato 36% (raggio 0,18): la mediana e' della pelle del viso e fra una passata e l'altra si muove di 2 su 255.
   Soglia e criterio invariati. CPM_RAGGIO=0.05 = la misura di prima (solo confronto). */
const RAGGIO = +(process.env.CPM_RAGGIO || 0.18);
const EXTRA602 = process.env.CPM_EXTRA ? process.env.CPM_EXTRA.split(',') : [];/* [giro 602] solo misura: bandiere in piu' in ogni braccio (es. __CPM_NO_G602) */
/* [giro 630 · PO-782, decisione PO 05/12 (questionario, scelta A)] IL RIFERIMENTO DI UNA TESTA COTTA E' IL SUO RITRATTO. Le teste cotte
   (giri 470/502/507) sono il ritratto della figurina proiettato sulla testa: il riquadro della figurina (x 40-60%, y 36-50%) cade su occhi e
   dorso del naso, che per alcuni visi e' molto piu' chiaro della zona che il primo piano 3D inquadra (Keith Carr 8,2, Noah Marshall 10,6:
   rapporto 606), e il metro segnava scuro un viso fedele. Per ogni corpo con testa cotta il testimone (rif532) ridisegna la sola testa col
   ritratto sulla STESSA camera e sugli STESSI pixel: si confrontano resa e ritratto su quei pixel (come pelle-606 e teste-chiare-532). Le teste
   del pacchetto (non cotte) restano col riquadro della figurina. Soglia, quota e criterio invariati. Rosso del metro: __CPM_NO_G630 (env
   CPM_NO_G630=1 o braccio «rosso630»): il riferimento torna il riquadro per tutti. */
const NO630 = !!(process.env.CPM_NO_G630 || process.env.__CPM_NO_G630); let NO_ARM630 = false;
const rif630 = (c, no) => (!no && c.cotta532 && c.rif532 && c.reso532) ? { rif: c.rif532, reso: c.reso532, tipo: 'ritratto' } : { rif: c.viso, reso: c.reso, tipo: 'figurina' };
const RESA = process.env.CPM_RESA ? process.env.CPM_RESA.split(',').map(Number) : null;/* solo taratura */
const VAR = { neri: 'black', castani: 'brown', biondi: 'blond', rossi: 'auburn' };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const dE = (a, c) => { const A = lab(a), C = lab(c); return Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]); };
async function pagina(flags, vp, extra) {
  const ctx = await b.newContext({ viewport: vp || { width: 375, height: 812 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  await p.addInitScript(([o, f, tod, resa, ex, process_extra]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = tod; if (resa) window.__CPM_RESA240 = resa; for (const k of f) window[k] = 1; for (const k of (process_extra || [])) window[k] = 1; for (const k in (ex || {})) window[k] = ex[k]; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, flags, TOD, RESA, extra || null, EXTRA602]);
  return { ctx, p, err };
}
async function carriera(p) {
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 120000 });
  await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
  try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200);
  try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
}
/* arma il testimone e aspetta l'esito; poi completa ogni corpo con la figurina (indice + immagine) */
async function misura(p, scena, fotoMax, attesa) {
  await p.evaluate(([s, fm, rg]) => { window.__CPM_G240W = { chiedi: true, scena: s || '', esiti: [], foto: fm ? [] : null, fotoMax: fm || 0, raggio: rg, rif532: true }; }, [scena || '', fotoMax || 0, RAGGIO]);
  await p.waitForFunction(() => { const W = window.__CPM_G240W; return W && (W.esiti.length > 0 || W.errore); }, null, { timeout: attesa || 60000 }).catch(() => {});
  return p.evaluate(async () => { const W = window.__CPM_G240W; if (!W || !W.esiti.length) return { errore: (W && W.errore) || 'il testimone non ha risposto' }; const E = W.esiti[0]; const cache = window.__c240 || (window.__c240 = {});
    for (const c of E.corpi) { if (!c.nome) continue; const fg = window.__CPM_FIG240 ? (c.tipo ? window.__CPM_FIG240(c.nome, c.tipo, c.salto || 0) : window.__CPM_FIG240(c.nome)) : null;/* [giro 553] lo staff ha la figurina «mister» */ if (!fg) continue; c.fig = { n: fg.n, k: fg.k, h: fg.h, p: fg.p };
      if (!cache[fg.file]) { cache[fg.file] = await new Promise(res => { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
            const x0 = Math.floor(cv.width * .40), y0 = Math.floor(cv.height * .36), w = Math.floor(cv.width * .60) - x0, h = Math.floor(cv.height * .50) - y0, d = g.getImageData(x0, y0, w, h).data;
            const med = k => { const a = []; for (let i = k; i < d.length; i += 4) a.push(d[i]); a.sort((x, y) => x - y); return a[a.length >> 1]; }; res([med(0), med(1), med(2)]); } catch (e) { res(null); } }; im.onerror = () => res(null); im.src = fg.file; setTimeout(() => res(null), 8000); }); }
      c.viso = cache[fg.file]; }
    return { scena: E.scena, corpi: E.corpi, altri: E.altri, maschera: E.maschera || null, foto: W.foto || null }; });
}
const salvaFoto = (r, nome) => { if (!FOTO || !r || !r.foto) return; r.foto.forEach((u, i) => { if (u) fs.writeFileSync(`${FOTO}-${nome}-viso${i}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }); };
/* RIPETIZIONE DICHIARATA: ogni scena si misura PASSATE volte a 0,7 s di distanza (le luci di una cerimonia cambiano: riflettori, fuochi,
   un viso coperto o in ombra in un fotogramma). Per ogni corpo vale la passata piu' vicina alla figurina; resta scritta anche la prima
   (dE1), che il rapporto riporta. Verde = ogni corpo entro la soglia nella sua passata migliore; vale uguale nel braccio rosso.
   Le passate si fermano prima se tutti i corpi con figurina sono gia' misurati e dentro la soglia, oppure se una testa ha i capelli
   sbagliati (in tutti e due i casi il verdetto non cambierebbe). */
const PASSATE = 3, PASSATE_CER = 8;/* scene in movimento (gioco, premiazione, festa, parata, serata): i corpi girano rispetto alle luci, e fuochi d'artificio e flash tingono i visi per un istante (misurato nella serata: lo stesso viso 224,153,116 in una passata e 186,98,76 nella successiva); otto passate a 1,2 s */
async function scena(p, etichetta, filtro, giri, fotoNome, no) { let base = null; no = no || NO630 || NO_ARM630; const cer = etichetta !== 'ingresso';
  for (let g = 0; g < (cer ? PASSATE_CER : PASSATE); g++) { const r = await misura(p, filtro, g === 0 && FOTO ? 4 : 0, giri === 'breve' ? 20000 : 0); if (r.errore) { if (!base) base = r; if (giri === 'breve' && g === 0) break; await sleep(600); continue; } if (g === 0) salvaFoto(r, fotoNome || etichetta);
    r.corpi.forEach(c => { const F = c.viso ? rif630(c, no) : null; c.rif630 = F && F.tipo; if (F && F.rif && F.reso) { c.dE = +dE(F.rif, F.reso).toFixed(1); c.dE1 = c.dE; c.storia = [c.reso.join(',')]; } });
    if (!base || base.errore) base = r; else r.corpi.forEach(c => { if (!c.nome) return; const o = base.corpi.find(x => x.nome === c.nome); if (!o) { base.corpi.push(c); return; } if (c.reso) (o.storia = o.storia || []).push(c.reso.join(',')); if (c.reso && c.dE != null && (o.dE == null || c.dE < o.dE)) { o.reso = c.reso; o.px = c.px; o.dE = c.dE; o.cotta532 = c.cotta532; o.rif532 = c.rif532; o.reso532 = c.reso532; o.rif630 = c.rif630; } });
    if (process.env.CPM_PASSATE_TUTTE) { await sleep(cer ? 1200 : 700); continue; }/* [giro 331] solo misura: tutte le passate, nessuna uscita anticipata */
    if (base && !base.errore && base.corpi.filter(c => c.nome && c.viso).every(c => c.dE != null && c.dE <= DE_PELLE)) break;
    if (base && !base.errore && MOVIMENTO.includes(etichetta)) { const L = base.corpi.filter(c => c.nome && c.viso); if (L.length && L.every(c => c.dE != null)) { const v = L.map(c => c.dE).sort((a, c) => a - c); if (v[v.length >> 1] <= DE_PELLE && v.filter(x => x <= DE_PELLE).length / v.length >= QUOTA_MOV) break; } }/* scena in movimento gia' verde: altre passate potrebbero solo migliorare i singoli corpi */
    if (base && !base.errore && base.corpi.some(c => c.nome && c.fig && VAR[c.fig.h] !== c.capelli)) break;/* una testa coi capelli sbagliati non cambia fra una passata e l'altra: la scena e' gia' rossa */ await sleep(cer ? 1200 : 700); }
  if (base) delete base.foto; return base; }
/* [giro 643 · PO-822] IL CONTROLLO DEL SINGOLO VISO (era il guardiano pelle-606, giro 606 · PO-780). Dal giro 630 pelle-240 e pelle-606
   usano lo stesso riferimento (il ritratto, testimone rif532): pelle-606 diventa un controllo di pelle-240, nella STESSA partita del braccio
   verde (una partita in meno per braccio, ~5 min di treno). Misura e soglie invariate: tre volte sei passate in gioco, per corpo la mediana
   delle passate (misuraScena di misura-532); VERDE almeno MIN606 visi cotti, OGNI viso entro DE606 dal suo ritratto. ROSSO provocato dalla
   sonda (window.__CPM_NO_G606: il gioco non ha un ramo di prima): la compensazione della testa cotta dell'eroe (K del giro 470) x K606,
   UN viso scuro fra visi giusti; dopo la misura K torna com'era, cosi' festa e premiazione del braccio verde non ne risentono.
   La quota della scena (mediana e 75% entro 12) resta il giudizio di pelle-240: questo controllo chiede in piu' il singolo viso. */
const DE606 = 10, MIN606 = 4, K606 = 0.6, GIRI606 = 3, PASSATE606 = 6;
async function controllo606(p, ph) {
  const R = {};
  await p.waitForFunction(() => { let n = 0, ok = 0; const s = window.__CPM3D && window.__CPM3D.scene; if (!s) return false; s.traverse(o => { const u = o.userData; if (u && u.chi240 && u.chi240.nome && u.chi240.ruolo !== 'arbitro') { n++; if (u.testa470 && u.testa470.pronta) ok++; } }); return n >= 20 && ok >= n - 1; }, null, { timeout: 120000 }).catch(() => {});
  const giro = async () => { const tutti = {}; for (let g = 0; g < GIRI606; g++) { const r = await misura606(p, 'partita:', PASSATE606, 0); for (const c of r.corpi) { if (/mister/i.test(c.nome)) continue; (tutti[c.nome] = tutti[c.nome] || []).push(c); } const f = String(await ph()); if (f !== 'playing' && !/^hl_/.test(f)) break; }
    const md = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
    return Object.entries(tutti).map(([nome, L]) => { const rif = [0, 1, 2].map(i => md(L.map(c => c.rif[i]))), reso = [0, 1, 2].map(i => md(L.map(c => c.reso[i]))); return { nome, n: L.reduce((s, c) => s + c.n, 0), rif, reso, dE: +dE(reso, rif).toFixed(1) }; }); };
  try { R.verde = { visi: await giro() }; } catch (e) { R.verde = { errore: String(e && e.message || e).slice(0, 200) }; }
  if (SOLO.includes('rosso') || SOLO.includes('rosso606')) { try {
      const provocato = await p.evaluate((k) => { window.__CPM_NO_G606 = 1; let nome = null, n = 0; const s = window.__CPM3D.scene; s.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || c.ruolo !== 'eroe') return; nome = c.nome; o.traverse(m => { if (!m.isMesh) return; for (const mt of [].concat(m.material)) { const f = mt && TESTE470.fatti.get(mt); if (f && f.K && !f._g606) { f.K.multiplyScalar(k); f._g606 = 1; n++; } } }); }); return { nome, materiali: n }; }, K606);
      R.rosso = { provocato, visi: await giro() };
    } catch (e) { R.rosso = { errore: String(e && e.message || e).slice(0, 200) }; }
    /* si rimette K com'era prima di festa e premiazione */
    R.ripristinati = await p.evaluate((k) => { window.__CPM_NO_G606 = 0; let n = 0; const s = window.__CPM3D && window.__CPM3D.scene; if (s) s.traverse(m => { if (!m.isMesh) return; for (const mt of [].concat(m.material)) { const f = mt && TESTE470.fatti.get(mt); if (f && f.K && f._g606) { f.K.multiplyScalar(1 / k); delete f._g606; n++; } } }); return n; }, K606).catch(() => -1); }
  return R; }
async function braccio(flags, nome) { const R = { nome, scene: {} }; NO_ARM630 = flags.includes('__CPM_NO_G630'); R.no630 = NO630 || NO_ARM630; const SCENE = flags.includes('__CPM_NO_G602') ? ['parata'] : SCENE_TUTTE;/* [giro 602] il braccio rosso della ritaratura guarda solo la parata */
  if (SCENE.includes('partita')) { const { ctx, p, err } = await pagina(flags, { width: 800, height: 450 }); try { await carriera(p); await p.evaluate(() => window.__CPM_CAREER.playMatch());
      const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null); const pronto = () => p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false);
      const clic = (re) => p.evaluate((s) => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
      /* INGRESSO: si arriva alla fase dell'ingresso in campo coi corpi pronti e si misura li', prima di saltare */
      let ing = null; for (let k = 0; k < 120 && !ing; k++) { const f = await ph(); if (f === 'walkout' && await pronto()) { await sleep(2500); ing = await scena(p, 'ingresso', 'partita:', 3, nome + '-ingresso'); break; } if (f === 'playing') break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua'); await sleep(700); }
      R.scene.ingresso = ing || { errore: 'fase di ingresso mai raggiunta coi corpi pronti' };
      if (FOTO) await p.screenshot({ path: `${FOTO}-${nome}-ingresso.png` });
      for (let k = 0; k < 80; k++) { if (await ph() === 'playing' && await pronto()) break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua|Salta'); await sleep(700); }
      await sleep(2500); if (FOTO) await p.screenshot({ path: `${FOTO}-${nome}-gioco.png` }); R.scene.gioco = await scena(p, 'gioco', 'partita:', 4, nome + '-gioco');
      if (!flags.length && !process.env.CPM_NO606) R.c606 = await controllo606(p, ph);/* [giro 643] controllo del singolo viso (ex pelle-606), solo nel braccio verde *//* a gioco vivo: fra una passata e l'altra i corpi si muovono (gioco e highlight) */
      await p.evaluate(() => window.__CPM_FORCE_CEREMONY({ name: 'FESTA', kind: 'league', light: true })); await sleep(4000); if (FOTO) await p.screenshot({ path: `${FOTO}-${nome}-festa.png` }); R.scene.festa = await scena(p, 'festa', 'partita:', 3, nome + '-festa');
      /* PREMIAZIONE: forzata dopo la festa parte solo se la festa non ha gia' chiuso la partita; se il testimone non risponde si apre una
         partita nuova e la si forza dal gioco (stessa scena, stesso giudizio) */
      const premia = async (pg, breve) => { await pg.evaluate(() => window.__CPM_FORCE_CEREMONY({ name: 'COPPA NAZIONALE', kind: 'cup' })); await sleep(5000); if (FOTO) await pg.screenshot({ path: `${FOTO}-${nome}-premiazione.png` }); return scena(pg, 'premiazione', 'partita:', breve ? 'breve' : 3, nome + '-premiazione'); };
      R.scene.premiazione = await premia(p, true);
      if (!R.scene.premiazione || R.scene.premiazione.errore) { const q = await pagina(flags, { width: 800, height: 450 }); try { await carriera(q.p); await q.p.evaluate(() => window.__CPM_CAREER.playMatch());
          for (let k = 0; k < 120; k++) { const f = await q.p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null); if (f === 'playing' && await q.p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false)) break;
            await q.p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(z => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua|Salta/i.test(z.textContent || '')); if (x) x.click(); }).catch(() => {}); await sleep(700); }
          await sleep(2500); R.scene.premiazione = await premia(q.p, false); R.premiazioneSuPartitaNuova = true; } finally { await q.ctx.close(); } }
    } catch (e) { R.scene.partitaErrore = String(e && e.message || e).slice(0, 200); } R.errPartita = err.slice(0, 3); await ctx.close(); }
  if (SCENE.includes('serata') && !flags.includes('__CPM_NO_G240')) {/* nel rosso la serata resta quella del giro 225: non si giudica (presentazione-225) e non si misura */ const { ctx, p, err } = await pagina(flags); try { await carriera(p); await p.evaluate(() => window.__CPM_CAREER.apriPresentazione(1));
      await p.waitForFunction(() => window.__CPM_PRES142 && window.__CPM_PRES142.men && window.__CPM_PRES142.men.length >= 2, null, { timeout: 90000 });
      /* si attende un EVENTO, non un tempo: le mappe dei capelli arrivano dopo i corpi e fino ad allora la testa e' quella del file (misurato: prima passata tutta fuori soglia) */
      await p.waitForFunction(() => window.__CPM_PRES142.men.every(m => { const h = m.userData && m.userData.cpmNativeHair; return h && h.applied; }), null, { timeout: 60000 }).catch(() => {}); await sleep(2500);
      R.scene.serata = await scena(p, 'serata', 'presentazione', 3, nome + '-serata'); if (FOTO) await p.screenshot({ path: `${FOTO}-${nome}-serata.png` }); } catch (e) { R.scene.serata = { errore: String(e && e.message || e).slice(0, 200) }; } R.errSerata = err.slice(0, 3); await ctx.close(); }
  if (SCENE.includes('parata')) { const { ctx, p, err } = await pagina(flags); try { await carriera(p);
      await p.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 60000 });
      await p.evaluate(() => { const pl = JSON.parse(localStorage.getItem('cpm-v3')); const el = document.createElement('div'); el.id = 'parata240'; el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000'; document.body.appendChild(el);
        ReactDOM.createRoot(el).render(React.createElement(window.__CPM_PARATA198_C, { club: pl.club, euroWin: true, avatarId: pl.avatarId || 0, heroNum: pl.jerseyNum || 9 })); });
      await p.waitForFunction(() => window.__CPM_PARATA && (window.__CPM_PARATA.cg23 || 0) >= 8, null, { timeout: 90000 });
      await p.waitForFunction(() => (window.__CPM_PARATA.men23 || []).length >= 8 && window.__CPM_PARATA.men23.every(m => { const h = m.userData && m.userData.cpmNativeHair; return h && h.applied; }), null, { timeout: 60000 }).catch(() => {}); await sleep(2500);
      R.scene.parata = await scena(p, 'parata', 'parata', 3, nome + '-parata'); if (FOTO) await p.screenshot({ path: `${FOTO}-${nome}-parata.png` }); } catch (e) { R.scene.parata = { errore: String(e && e.message || e).slice(0, 200) }; } R.errParata = err.slice(0, 3); await ctx.close(); }
  return R; }
/* giudizio di una scena: quanti corpi, quanti con nome/figurina, scarti di capelli, distanza del viso */
function giudica(S, min, no) { const o = { corpi: 0, conNome: 0, conFigurina: 0, senzaNome: 0, capelliKo: [], pelleKo: [], nonMisurati: [], dE: [], dE1: [] }; if (!S || S.errore || !S.corpi) return { ...o, errore: (S && S.errore) || 'nessuna misura' };
  o.scena = S.scena; o.altri = S.altri; o.corpi = S.corpi.length;
  for (const c of S.corpi) { if (!c.nome) { o.senzaNome++; continue; } o.conNome++; if (!c.fig || !c.viso) continue; o.conFigurina++;
    if (VAR[c.fig.h] !== c.capelli) o.capelliKo.push(`${c.nome}: figurina «${c.fig.h}», testa 3D «${c.capelli}»`);
    const F = rif630(c, no); if (!F.reso) { o.nonMisurati.push(c.nome); continue; } c.dE = +dE(F.rif, F.reso).toFixed(1); c.rif630 = F.tipo; if (F.tipo === 'ritratto') { o.cotte = (o.cotte || 0) + 1; c.dEfig = c.reso ? +dE(c.viso, c.reso).toFixed(1) : null; (o.cotteDE = o.cotteDE || []).push({ nome: c.nome, dE: c.dE, dEfig: c.dEfig }); } o.dE.push(c.dE); if (c.dE1 != null) o.dE1.push(c.dE1); if (!(c.dE <= DE_PELLE)) o.pelleKo.push(`${c.nome}: viso reso ${F.reso} contro ${F.tipo} ${F.rif} → ${c.dE}`); }
  const s = o.dE.slice().sort((a, c) => a - c); o.dEmed = s.length ? s[s.length >> 1] : null; o.dEmax = s.length ? s[s.length - 1] : null; { const q = o.dE1.slice().sort((a, c) => a - c); o.dE1med = q.length ? q[q.length >> 1] : null; o.dE1max = q.length ? q[q.length - 1] : null; } o.min = min; return o; }
const out = {}, g = [];
const QUALI = [['ingresso', 'partita'], ['gioco', 'partita'], ['premiazione', 'partita'], ['festa', 'partita'], ['serata', 'serata'], ['parata', 'parata']].filter(([, s]) => SCENE.includes(s));
for (const [nome, flags] of [['verde', []], ['rosso', ['__CPM_NO_G240']], ['rosso602', ['__CPM_NO_G602']]]) { if (!SOLO.includes(nome === 'rosso602' ? 'rosso' : nome) || (nome === 'rosso602' && !SCENE.includes('parata'))) continue; const R = await braccio(flags, nome === 'verde' ? 'dopo' : 'prima'); out[nome] = R; R.giudizio = {};
  for (const [sc, fam] of QUALI) R.giudizio[sc] = giudica(R.scene[sc], MIN[sc], R.no630); }
await b.close(); srv.close();
fs.writeFileSync(`out/g240/pelle-240${process.env.CPM_TOD ? '-' + TOD : ''}.json`, JSON.stringify(out, null, 1));
for (const nome of ['verde', 'rosso', 'rosso602']) { const R = out[nome]; if (!R) continue; console.log(`${nome.toUpperCase()} (ora ${TOD})`);
  for (const [sc, fam] of QUALI) { if (nome === 'rosso' && fam === 'serata') continue; if (nome === 'rosso602' && sc !== 'parata') continue; const G = R.giudizio[sc]; console.log(`  ${sc.padEnd(12)} ${G.errore ? 'NON GIUDICATO: ' + G.errore : `corpi ${G.corpi} · con nome ${G.conNome} · con figurina ${G.conFigurina} · senza nome ${G.senzaNome} · capelli sbagliati ${G.capelliKo.length} · viso: distanza mediana ${G.dEmed} massima ${G.dEmax} (oltre ${DE_PELLE}: ${G.pelleKo.length}) [prima passata: mediana ${G.dE1med} massima ${G.dE1max}] · non misurati ${G.nonMisurati.length} · teste cotte col ritratto ${G.cotte || 0}`}`);
    if (MISURA && R.scene[sc] && R.scene[sc].corpi) R.scene[sc].corpi.filter(c => c.fig).forEach(c => console.log(`      ${String(c.nome).padEnd(22)} ${c.ruolo || ''} volto ${c.fig.n} (${c.fig.k}, ${c.fig.h}) viso ${c.viso} · testa ${c.capelli} · reso ${c.reso} (${c.px}px) dE ${c.dE} [${c.rif630 || '-'}${c.rif532 ? ` ritratto ${c.rif532} resa ${c.reso532} · figurina→reso ${c.dEfig}` : ''}] · tinti ${c.tinti}`)); } }
if (MISURA) process.exit(0);
if (out.verde) for (const [sc, fam] of QUALI) { const G = out.verde.giudizio[sc]; const add = x => g.push(`verde · ${sc}: ${x}`);
  if (G.errore) { add('non giudicato — ' + G.errore); continue; } if (!(G.conFigurina >= G.min)) add(`non giudicato — corpi con figurina ${G.conFigurina} < ${G.min}`);
  G.capelliKo.forEach(add); if (G.nonMisurati.length) add('non giudicato — viso non misurato per ' + G.nonMisurati.join(', '));
  if (!MOVIMENTO.includes(sc)) G.pelleKo.forEach(add);
  else { const n = G.dE.length, entro = n - G.pelleKo.length; G.quota = n ? +(entro / n).toFixed(2) : null; if (!(G.dEmed <= DE_PELLE)) add(`mediana dei visi ${G.dEmed} > ${DE_PELLE}`); if (!(n && entro / n >= QUOTA_MOV)) add(`visi entro ${DE_PELLE}: ${entro} su ${n} < ${QUOTA_MOV * 100}% — ${G.pelleKo.join(' · ')}`); else if (G.pelleKo.length) console.log(`  (verde · ${sc}: ${entro} visi su ${n} entro ${DE_PELLE}; fuori: ${G.pelleKo.join(' · ')})`); } }
if (out.rosso) for (const [sc, fam] of QUALI) { if (fam === 'serata') continue; const G = out.rosso.giudizio[sc];
  if (G.errore) { g.push(`rosso · ${sc}: non giudicato — ${G.errore}`); continue; }
  /* nel rosso il difetto deve vedersi con lo STESSO metro del verde: capelli sbagliati, oppure (scene ferme) un viso oltre soglia, oppure (scene in movimento) mediana oltre soglia o quota sotto QUOTA_MOV */
  const n = G.dE.length, entro = n - G.pelleKo.length, pelleRossa = MOVIMENTO.includes(sc) ? (!(G.dEmed <= DE_PELLE) || !(n && entro / n >= QUOTA_MOV)) : G.pelleKo.length > 0;
  if (!(G.capelliKo.length > 0 || pelleRossa)) g.push(`rosso · ${sc}: il difetto non si vede (capelli sbagliati 0, pelle dentro il metro del verde)`); }
/* [giro 602 · PO-632] TARATURA DELLA PARATA. La compensazione della parata (RESA240.parata) deve CENTRARE i visi, non solo starci dentro:
   mediana dei visi <= DE_PELLE/2. Misurato alle tre ore (giro 602, su main 7.999.251): verde 3,0 · rosso (__CPM_NO_G602, la taratura col riquadro piccolo) 9,2-9,3. La soglia
   di accettazione dei visi (12) non cambia; questo e' un controllo in piu' sulla sola parata. */
if (SCENE.includes('parata')) { const T602 = DE_PELLE / 2, V = out.verde && out.verde.giudizio.parata, Q = out.rosso602 && out.rosso602.giudizio.parata;
  if (V) { if (V.errore || V.dEmed == null) g.push(`verde · parata (602): non giudicato — ${V.errore || 'nessun viso'}`); else if (!(V.dEmed <= T602)) g.push(`verde · parata (602): mediana dei visi ${V.dEmed} > ${T602}: la compensazione non centra la scena`); }
  if (SOLO.includes('rosso')) { if (!Q || Q.errore || Q.dEmed == null) g.push(`rosso602 · parata: non giudicato — ${(Q && Q.errore) || 'nessun viso'}`); else if (!(Q.dEmed > T602)) g.push(`rosso602 · parata: il difetto non si vede (mediana ${Q.dEmed} <= ${T602})`); else console.log(`  (rosso602 · parata: mediana ${Q.dEmed} > ${T602}, massima ${Q.dEmax}: il rosso si vede)`); } }
/* [giro 630 · PO-782] IL METRO DELLE TESTE COTTE. Verde: in gioco e festa (dove i corpi hanno la testa cotta) almeno MIN630 visi cotti sono
   giudicati col LORO ritratto. Rosso del metro, sugli STESSI dati (nessuna partita in piu'): col riquadro della figurina almeno un viso cotto
   fedele (<= DE_PELLE dal suo ritratto) risulta oltre DE_PELLE — la classe di PO-780 (Keith Carr in gioco: 14,0 col riquadro, 8,5 col ritratto).
   Con CPM_NO_G630=1 il guardiano giudica col metro di prima e deve uscire rosso qui. */
const MIN630 = 3;
if (out.verde && SCENE.includes('partita')) { const sc630 = ['gioco', 'festa'], V = sc630.map(sc => out.verde.giudizio[sc]).filter(G => G && !G.errore), cotte = V.flatMap(G => G.cotteDE || []);
  if (!(cotte.length >= MIN630)) g.push(`verde · metro 630: visi cotti giudicati col ritratto in gioco/festa ${cotte.length} < ${MIN630}${NO630 ? ' (CPM_NO_G630: metro di prima)' : ''}`);
  else { const falsi = cotte.filter(c => c.dE <= DE_PELLE && c.dEfig != null && c.dEfig > DE_PELLE); console.log(`  (metro 630: ${cotte.length} visi cotti col ritratto, mediana ${cotte.map(c => c.dE).sort((a, b) => a - b)[cotte.length >> 1]} · col riquadro della figurina mediana ${cotte.map(c => c.dEfig).sort((a, b) => a - b)[cotte.length >> 1]})`);
    if (SOLO.includes('rosso')) { if (!falsi.length) g.push(`rosso630 · metro: non giudicato — nessun viso cotto che il riquadro segni oltre ${DE_PELLE} (${cotte.map(c => `${c.nome} ${c.dE}/${c.dEfig}`).join(' · ')})`); else console.log(`  (rosso630 · col riquadro della figurina: ${falsi.map(c => `${c.nome} ${c.dEfig} > ${DE_PELLE}, col ritratto ${c.dE}`).join(' · ')}: il rosso si vede)`); } } }
/* [giro 643 · PO-822] CONTROLLO 606 (ex guardiano pelle-606): verde e rosso stampati per esteso, come li stampava pelle-606 */
if (out.verde && SCENE.includes('partita') && !process.env.CPM_NO606) { const C = out.verde.c606, add = x => g.push(x);
  if (!C) add('verde · controllo 606: non giudicato — misura mai partita (partita interrotta prima del gioco)'); else {
    for (const [k, B] of [['verde', C.verde], ['rosso', C.rosso]]) { if (!B) continue; console.log(`CONTROLLO 606 · ${k.toUpperCase()}${B.provocato ? ` (provocato: K×${K606} su ${B.provocato.nome}, ${B.provocato.materiali} materiali)` : ''}`); if (B.errore) { console.log('  errore: ' + B.errore); continue; }
      for (const v of B.visi.slice().sort((a, c) => c.dE - a.dE)) console.log(`  ${v.nome.padEnd(20)} passate ${String(v.n).padStart(2)} · reso ${v.reso} · ritratto ${v.rif} → ${v.dE}${v.dE > DE606 ? ' ✗' : ''}`); }
    const V = C.verde; if (V.errore) add('verde · controllo 606: non giudicato — ' + V.errore); else { if (V.visi.length < MIN606) add(`verde · controllo 606: non giudicato — visi cotti misurati ${V.visi.length} < ${MIN606}`); V.visi.filter(v => !(v.dE <= DE606)).forEach(v => add(`verde · controllo 606: ${v.nome} reso ${v.reso} contro il suo ritratto ${v.rif} → ${v.dE} > ${DE606}`)); }
    if (SOLO.includes('rosso') || SOLO.includes('rosso606')) { const Q = C.rosso; if (!Q || Q.errore) add('rosso606: non giudicato — ' + ((Q && Q.errore) || 'nessuna misura')); else if (!Q.provocato || !Q.provocato.materiali) add('rosso606: non giudicato — provocazione non applicata'); else { const v = Q.visi.find(x => x.nome === Q.provocato.nome); if (!v) add(`rosso606: non giudicato — ${Q.provocato.nome} mai misurato`); else if (!(v.dE > DE606)) add(`rosso606: il difetto non si vede (${v.nome} → ${v.dE} <= ${DE606})`); else console.log(`  (rosso606: ${v.nome} → ${v.dE} > ${DE606}: il rosso si vede; K ripristinato su ${C.ripristinati} materiali)`); }
      if (Q && Q.provocato && C.ripristinati !== Q.provocato.materiali) add(`rosso606: K ripristinato su ${C.ripristinati} materiali su ${Q.provocato.materiali}: festa e premiazione del verde non sono affidabili`); } } }
for (const nome of ['verde', 'rosso', 'rosso602']) { const R = out[nome]; if (!R) continue; for (const k of ['errPartita', 'errSerata', 'errParata']) if ((R[k] || []).length) g.push(`${nome} · errori di pagina (${k}): ${JSON.stringify(R[k])}`); if (R.scene.partitaErrore) g.push(`${nome} · partita: non giudicato — ${R.scene.partitaErrore}`); }
if (g.length) { console.log('❌ pelle-240'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ pelle-240 verde (e il rosso si vede)');
