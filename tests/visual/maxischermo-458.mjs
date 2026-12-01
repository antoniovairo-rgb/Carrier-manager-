#!/usr/bin/env node
/* [giro 458 PO-593, foto PO docs/collaudo-po/220-tabellone-ingresso.jpg] GUARDIANO del maxischermo e delle scritte dello stadio.
   Percorso vero (sonda-458: salvataggio → partita → ingresso → inno → gioco → highlight), corpi 3D accesi, telefono 390x844 dpr 2.
   VERDE (tre tipologie: provincia 3.000 di notte · inglese 30.000 di giorno · tedesco 50.000 di notte, ingresso da FINALE = coreografia
   piu' grande e inno; piu' la partita della foto del PO, FC Forgeham–FC Colnemead, ingresso normale, di giorno):
     - COPERTURA: in OGNI campione con la coreografia in quadro (>= 400 px) il pannello ne copre al massimo il 5%;
     - ARTEFATTI: in OGNI campione col pannello in quadro (>= 200 px) al massimo il 2% dei suoi pixel e' coperto da ostacoli fissi
       (gradinate, tifosi, bandiere, tetti; fumogeni e coriandoli dell'ingresso esclusi: passano davanti di proposito);
     - LEGGIBILITA': cifre del punteggio >= 10 px CSS in almeno un campione per corsa; >= 7 px in ogni campione col pannello intero in
       quadro e almeno 400 px;
     - giudicati: almeno 8 campioni d'ingresso con la coreografia in quadro per tipologia (nella partita normale: 4), almeno 3 col pannello
       in quadro; nessun errore di pagina. «Non giudicato» = rosso.
   ROSSO __CPM_NO_G458 (inglese 30.000 di notte, finale): il maxischermo torna al centro della curva → copertura > 5% in almeno un campione.
   PIOGGIA (i «quadratini e puntini bianchi» della foto del PO erano gocce disegnate come quadrati pieni): nella partita del PO, forzata
   a pioggia (__CPM_WFX458), la goccia ha una trama e al massimo il 25% dei suoi texel e' pieno; col rosso torna il quadrato (100%).
   SCRITTE: nella partita della foto del PO le scritte disegnate (striscioni, coreografia, nome dello stadio) non contengono parole vere
   del 453 ne' il nome di prima («Sheffield», «Steelers»); l'audit del copyright esteso (STADIO-458) da' 0 voci; col rosso
   __CPM_NO_G458B l'audit ne da' almeno una (anni di fondazione dei club veri sugli striscioni dei club rinominati).
   Uso: CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node maxischermo-458.mjs */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, ROOT } from './lib/harness.mjs';
import { misura458 } from './sonda-458.mjs';
const DIR = process.env.CPM_FOTO_DIR || path.join(ROOT, 'tests', 'visual', 'out', 'giro458'); fs.mkdirSync(DIR, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const VERDI = [{ tpl: 'provincia', cap: 3000, tod: 'night', tipo: 'finale' }, { tpl: 'inglese', cap: 30000, tod: 'day', tipo: 'finale' }, { tpl: 'tedesco', cap: 50000, tod: 'night', tipo: 'finale' }];
const PO = { tpl: null, cap: null, tod: 'day', tipo: 'normale', casa: 'shu', avv: 'wat', wfx: 'rain' };/* la foto del PO: giorno, pioggia (i quadratini) */
const ROSSO = { tpl: 'inglese', cap: 30000, tod: 'night', tipo: 'finale', rosso: true, hl: false, wfx: 'rain' };
const campioni = (o) => [...o.ingresso, ...o.inno, ...o.gioco, ...o.hl].filter(m => m && !m.errore);
function giudica(o, minIng) {
  const C = campioni(o); const conCoreo = C.filter(m => m.pxCoreo >= 400), conBoard = C.filter(m => m.pxBoard >= 200 && !m.dietro);
  const ingCoreo = o.ingresso.filter(m => m && m.pxCoreo >= 400).length;
  const copreMax = conCoreo.reduce((a, m) => Math.max(a, m.copre || 0), 0), copertiMax = conBoard.reduce((a, m) => Math.max(a, m.coperti || 0), 0);
  const interi = conBoard.filter(m => m.pxBoard >= 400 && m.inQuadro >= 0.95), cifreMin = interi.reduce((a, m) => Math.min(a, m.cifrePx), 1e9), cifreMax = conBoard.reduce((a, m) => Math.max(a, Math.min(m.cifrePx, 400)), 0);
  const ok = o.walk && !o.errore && o.errori.length === 0 && ingCoreo >= minIng && conBoard.length >= 3 && copreMax <= 0.05 && copertiMax <= 0.02 && cifreMax >= 10 && (interi.length === 0 || cifreMin >= 7);
  return { ok, txt: `${o.caso}: giudicati coreografia ${conCoreo.length} (ingresso ${ingCoreo}) · pannello ${conBoard.length} · copertura max ${(copreMax * 100).toFixed(2)}% · ostacoli fissi max ${(copertiMax * 100).toFixed(2)}% · cifre ${interi.length ? cifreMin.toFixed(1) : '-'}..${cifreMax.toFixed(1)} px · pannello ${JSON.stringify(o.sintesi.pos)} · errori ${o.errori.length}${o.errore ? ' · ' + o.errore : ''}`, copreMax };
}
const esiti = [];
for (const c of VERDI) { const o = await misura458(b, port, { ...c, foto: `guardiano-${c.tpl}-${c.tod}`, dir: DIR }); const g = giudica(o, 8); esiti.push([g.ok, 'verde ' + g.txt]); }
const oPO = await misura458(b, port, { ...PO, foto: 'guardiano-po-day', dir: DIR }); const gPO = giudica(oPO, 4);
/* scritte della partita del PO */
const VERE = ['sheffield', 'steelers', 'hornets', 'watford', 'blades', 'bramall', 'owls'];
const norm = (t) => ' ' + String(t || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
const scritte = oPO.scritte || []; const sbagliate = scritte.filter(t => VERE.some(w => norm(t).includes(' ' + w + ' ')));
const forgeham = scritte.some(t => /FORGEHAM/i.test(t));
esiti.push([gPO.ok && scritte.length >= 3 && sbagliate.length === 0 && forgeham, `verde partita della foto del PO ${gPO.txt} · scritte ${scritte.length} (${scritte.slice(0, 6).join(' | ')}) · con parole vere ${sbagliate.length}${sbagliate.length ? ' ' + sbagliate.join(' | ') : ''} · nome nuovo FORGEHAM ${forgeham}`]);
const oR = await misura458(b, port, { ...ROSSO, foto: null }); const gR = giudica(oR, 8);
esiti.push([oR.walk && oR.errori.length === 0 && gR.copreMax > 0.05, 'rosso __CPM_NO_G458 (il maxischermo torna al centro della curva): ' + gR.txt]);
const pv = oPO.pioggia || {}, pr = (oR.pioggia || {});
esiti.push([pv.meteo === 'rain' && pv.trama === true && pv.pieni > 0 && pv.pieni <= 0.25, `verde pioggia (partita del PO): meteo ${pv.meteo} · trama ${pv.trama} · texel pieni della goccia ${pv.pieni} (soglia <= 0,25: una striscia, non un quadrato)`]);
esiti.push([pr.meteo === 'rain' && pr.trama === false && pr.pieni === 1, `rosso __CPM_NO_G458 pioggia: meteo ${pr.meteo} · trama ${pr.trama} · texel pieni ${pr.pieni} (quadrato pieno)`]);
/* audit delle scritte dello stadio, verde e rosso */
/* [giro 500 PO-718] Dopo i giri 460/464 (decisioni PO 28/11: 26 club tornano al nome di prima del 453) i 14 club ancora rinominati non
   hanno piu' un anno «vero» in CLUB_FOUNDED (misurato: 14 su 14 null), quindi il rosso __CPM_NO_G458B non poteva piu' produrre il suo
   difetto: sulla 7.999.221 «cadeva» solo perche' l'audit dava 3197 voci estranee (le parole dei 26 nomi ripristinati, che rendevano rosso
   anche il verde). Ora: (1) la sonda INIETTA un anno in CLUB_FOUNDED per il primo club ancora rinominato (inietta=true) e il rosso 458B
   deve trovare proprio la voce «anno di fondazione»; con la stessa iniezione senza rosso l'audit resta a 0 (la correzione 458 regge);
   (2) il rosso __CPM_NO_G500C (nessuna eccezione 460/464 nelle scritte dello stadio) deve rivedere le voci dei nomi ripristinati. */
async function audit(flag, inietta) { const ctx = await b.newContext(); await installCdnRoutes(ctx); const page = await ctx.newPage(); if (flag) await page.addInitScript(k => { window[k] = true; }, flag);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => typeof window._auditCopyright === 'function', null, { timeout: 120000 });
  const h = await page.evaluate((inj) => { let id = null; if (inj) { id = Object.keys(CLUB_NOMI_453).find(k => !CLUB_FOUNDED[k]) || null; if (id) CLUB_FOUNDED[id] = 1888; }/* anno della sonda, non un dato */
    const r = window._auditCopyright(); if (id) delete CLUB_FOUNDED[id]; return r; }, !!inietta); await ctx.close(); return h.filter(x => /STADIO-458/.test(x)); }
const aV = await audit(null), aVi = await audit(null, true), aR = await audit('__CPM_NO_G458B', true), aR500 = await audit('__CPM_NO_G500C');
const anni = aR.filter(x => /anno di fondazione/.test(x));
esiti.push([aV.length === 0, `verde audit scritte dello stadio: ${aV.length} voci${aV.length ? ' · ' + aV.slice(0, 3).join(' | ') : ''}`]);
esiti.push([aVi.length === 0, `verde audit con un anno iniettato su un club rinominato: ${aVi.length} voci${aVi.length ? ' · ' + aVi.slice(0, 3).join(' | ') : ''}`]);
esiti.push([anni.length >= 1, `rosso __CPM_NO_G458B audit scritte dello stadio (anno iniettato): ${anni.length} voci «anno di fondazione» su ${aR.length} · ${anni.slice(0, 2).join(' | ')}`]);
esiti.push([aR500.length >= 1, `rosso __CPM_NO_G500C (nessuna eccezione 460/464 nelle scritte): ${aR500.length} voci · ${aR500.slice(0, 2).join(' | ')}`]);
await b.close(); srv.close();
const ok = esiti.every(e => e[0]);
for (const [v, t] of esiti) console.log((v ? '✅ ' : '❌ ') + t);
console.log(ok ? '✅ maxischermo-458 verde (e i rossi si vedono)' : '❌ maxischermo-458 rosso');
process.exit(ok ? 0 : 1);
