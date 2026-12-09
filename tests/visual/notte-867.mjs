#!/usr/bin/env node
/* [giro 867 · PO-1003] GUARDIANO notte-867 — LA NOTTE DEL MERCATO (pezzo 1).
   L'ultimo giorno di mercato (sett. 5 d'estate, 23 d'inverno) e' una schermata con un orologio dalle 18:00 a mezzanotte;
   il procuratore chiama nelle ore con offerte vere (generateTransferOffer) che scadono dopo una o due ore.
   Gioco vero (?cpmtest=1), salvataggio sintetico, tocchi veri sui tasti (data-cpm).
   A · sett. 23: riquadro sulla Home → schermata alle 18:00 → sei «Avanti di un'ora» fino a 00:00. Almeno una chiamata, ogni
       chiamata scade dopo la sua ora, a mezzanotte nessuna e' ancora aperta; «Il mercato e' chiuso» scrive player.notte867 = "3-23",
       una riga nel registro e il riquadro sparisce.
   B · sett. 23, stessa partita: le ore delle chiamate sono le stesse di A (chi chiama e quando e' seedato); «Ascolta l'offerta» sulla
       prima chiamata apre il modale OFFERTA vero con lo stesso club e chiude la notte.
   C · dove NON c'e': sett. 22 (non e' l'ultimo giorno), sett. 23 in prestito. D · c'e' anche d'estate: sett. 5.
   ROSSO window.__CPM_NO_G867: il riquadro della sett. 23 non deve esserci, altrimenti il braccio rosso e' CIECO e il guardiano esce 1.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node notte-867.mjs   (CPM_BRACCI=verde|rosso · CPM_FOTO867=1 foto a 412 px) */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const BRACCI = (process.env.CPM_BRACCI || 'verde,rosso').split(',');
const FOTO = process.env.CPM_FOTO867 ? path.join(ROOT, 'docs', 'sviluppo', 'giro867') : null; if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const CLUB = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' };
const AP = { campDone: true, presidentModalSeason: 3, jerseyNumSeason: 3, drawSeen: 3, mercatoSeen: 3, presentSeason: 3 };
function salva(over = {}) {
  const s = 78;
  return { name: 'Guardiano Notte', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: 23, weekLived: true, age: 24, ovr: s, tutorialDone: true, position: 'ATT',
    club: CLUB, stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 70, morale: 72, fatigue: 10, coachTrust: 70, popularity: 40, contract: { duration: 3, wage: 9000, expiresAtSeason: 5 }, matchHistory: [], bankBalance: 80000, u18Seasons: 1,
    hasAgent: true, agent: { id: 'ag1', name: 'Marco Gestini', style: 'boutique', rapport: 60, since: { s: 1, w: 1 }, lastCheckin: { s: 3, w: 22 } }, agentTask: null, agentStyleSeen: 3, renewWarn94: 3,
    history: [], worldMemory: [], rival: null, totalMatches: 61, totalGoals: 31, log: [], ...AP, ...over };
}
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
async function apriPagina(player, flag) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, f]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; window.__CPM_TEST867 = 1; if (f) window[f] = 1;
    if (!sessionStorage.getItem('g867')) { localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); sessionStorage.setItem('g867', '1'); } }, [player, flag]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 });
  await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} });
  await sleep(1500);
  return { page, errors };
}
const c = (page, k) => page.locator(`[data-cpm="${k}"]`);
const conta = (page, k) => c(page, k).count();
const stato = (page) => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const o = window.__CPM_CAREER.offerta635 ? window.__CPM_CAREER.offerta635() : null;
  return { notte: p.notte867 || null, log: (p.log || []).slice(0, 5), offerta: o && o.club ? o.club.n : null, n: window.__CPM_NOTTE867 || null }; });
const ora = async (page) => (await c(page, 'notte867-orologio').innerText()).split('\n')[0].trim();
const ris = {};
try {
  for (const braccio of BRACCI) {
    const flag = braccio === 'rosso' ? '__CPM_NO_G867' : null; const R = ris[braccio] = {};
    { /* A */
      const { page, errors } = await apriPagina(salva(), flag);
      R.carta = await conta(page, 'notte867');
      if (FOTO && R.carta) { await c(page, 'notte867').scrollIntoViewIfNeeded(); await sleep(300); await page.screenshot({ path: path.join(FOTO, `${braccio}-A-home-sett23.png`) }); }
      if (braccio === 'rosso') { console.log(`A rosso: riquadro della notte a schermo ${R.carta}`); await page.close(); continue; }
      if (R.carta) {
        await c(page, 'notte867-apri').click(); await sleep(500);
        R.ora0 = await ora(page); const ore = []; let maxAperte = 0, scadOk = true;
        for (let i = 0; i < 6; i++) {
          await c(page, 'notte867-avanti').click(); await sleep(350);
          const st = await stato(page); ore.push(await ora(page));
          const ch = (st.n && st.n.chiamate) || [];
          for (const x of ch) if (!(x.scad > x.h && x.scad <= 24)) scadOk = false;
          maxAperte = Math.max(maxAperte, ch.filter(x => x.stato === 'aperta').length);
          if (FOTO && i === 4) await page.screenshot({ path: path.join(FOTO, `${braccio}-A-notte-2300.png`) });
          R.ch = ch;
        }
        R.ore = ore; R.scadOk = scadOk; R.apertaMezzanotte = (R.ch || []).filter(x => x.stato === 'aperta' && x.scad <= 24).length;
        R.btnAscoltaMezzanotte = await conta(page, 'notte867-ascolta');
        if (FOTO) await page.screenshot({ path: path.join(FOTO, `${braccio}-A-mezzanotte.png`) });
        await c(page, 'notte867-chiudi').click(); await sleep(700);
        const st = await stato(page); R.notte = st.notte; R.riga = st.log.some(l => /notte del mercato/i.test(l)); R.cartaDopo = await conta(page, 'notte867'); R.modaleDopo = await conta(page, 'notte867-modale');
      }
      R.errA = errors.slice(0, 2);
      console.log(`A ${braccio}: riquadro ${R.carta} · ore ${R.ora0}→${(R.ore || []).join(',')} · chiamate ${(R.ch || []).map(x => `${x.h}:00 ${x.club} scade ${x.scad} ${x.stato}`).join(' | ')} · notte867 ${R.notte} · riga ${R.riga} · riquadro dopo ${R.cartaDopo} · errori ${errors.length}`);
      await page.close();
    }
    if (braccio === 'rosso') continue;
    { /* B */
      const { page, errors } = await apriPagina(salva(), flag);
      await c(page, 'notte867-apri').click(); await sleep(500);
      let prima = null;
      for (let i = 0; i < 6 && !prima; i++) { await c(page, 'notte867-avanti').click(); await sleep(350); const st = await stato(page); const ch = (st.n && st.n.chiamate) || []; if (ch.length) prima = ch[0]; }
      R.Bprima = prima;
      if (prima) {
        await c(page, 'notte867-ascolta').first().click(); await sleep(1200);
        const st = await stato(page); R.Boff = st.offerta; R.Bmodale = await conta(page, 'offerta23'); R.Bnotte = st.notte; R.Bchiusa = await conta(page, 'notte867-modale');
        if (FOTO) await page.screenshot({ path: path.join(FOTO, `${braccio}-B-offerta.png`) });
      }
      R.errB = errors.slice(0, 2);
      console.log(`B ${braccio}: prima chiamata ${prima ? prima.h + ':00 ' + prima.club : 'nessuna'} · modale OFFERTA ${R.Bmodale} club ${R.Boff} · notte867 ${R.Bnotte} · schermata notte chiusa ${R.Bchiusa === 0} · errori ${errors.length}`);
      await page.close();
    }
    for (const [k, over] of [['C22', { week: 22 }], ['Cprestito', { loan: { from: CLUB, season: 3, weeksLeft: 10 }, club: { ...CLUB, id: 'gnt', n: 'FC Gent' } }], ['D5', { week: 5 }]]) {
      const { page, errors } = await apriPagina(salva(over), flag);
      R[k] = await conta(page, 'notte867'); R['err' + k] = errors.slice(0, 2);
      console.log(`${k} ${braccio}: riquadro ${R[k]} · errori ${errors.length}`);
      await page.close();
    }
  }
} finally { await browser.close(); srv.close(); }

const V = ris.verde, Rr = ris.rosso;
if (V) {
  ok(V.carta === 1, `verde A: riquadro della notte sulla Home in sett. 23 (${V.carta})`);
  ok(V.ora0 === '18:00' && V.ore && V.ore[V.ore.length - 1] === '00:00' && V.ore.length === 6, `verde A: orologio 18:00 → 00:00 in sei ore (${V.ora0} → ${(V.ore || []).join(',')})`);
  ok((V.ch || []).length >= 1, `verde A: almeno una chiamata del procuratore (${(V.ch || []).length})`);
  ok(V.scadOk, 'verde A: ogni chiamata scade dopo la sua ora e entro mezzanotte');
  ok(V.btnAscoltaMezzanotte === 0, `verde A: a mezzanotte nessuna offerta si puo' piu' ascoltare (${V.btnAscoltaMezzanotte})`);
  ok(V.notte === '3-23' && V.riga && V.cartaDopo === 0 && V.modaleDopo === 0, `verde A: chiusa la notte resta segnata (notte867 ${V.notte}), riga nel registro ${V.riga}, riquadro sparito`);
  ok(V.Bprima && V.ch && V.ch[0] && V.Bprima.h === V.ch[0].h, `verde B: stessa ora della prima chiamata in due notti uguali (${V.Bprima && V.Bprima.h} / ${V.ch && V.ch[0] && V.ch[0].h})`);
  ok(V.Bmodale === 1 && V.Boff === (V.Bprima && V.Bprima.club) && V.Bnotte === '3-23' && V.Bchiusa === 0, `verde B: «Ascolta l'offerta» apre il modale OFFERTA vero (${V.Boff}) e chiude la notte`);
  ok(V.C22 === 0 && V.Cprestito === 0, `verde C: niente notte in sett. 22 (${V.C22}) ne' in prestito (${V.Cprestito})`);
  ok(V.D5 === 1, `verde D: la notte c'e' anche d'estate, sett. 5 (${V.D5})`);
  const e = [V.errA, V.errB, V.errC22, V.errCprestito, V.errD5].flat().filter(Boolean);
  ok(!e.length, `verde: nessun errore di pagina ${e[0] || ''}`);
}
if (Rr) ok(Rr.carta === 0, `rosso bocciato: senza la notte il riquadro della sett. 23 non c'e' (${Rr.carta})`);
if (fails.length) { console.log(`\n❌ notte-867: ${fails.length} controlli falliti · ${fails.slice(0, 2).join(' · ')}`); process.exit(1); }
console.log('\n✅ notte-867 verde'); process.exit(0);
