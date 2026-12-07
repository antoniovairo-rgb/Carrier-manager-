#!/usr/bin/env node
/* [giro 704, PO-908] SONDA: un'esultanza a braccia al cielo interrotta dalla fine della partita (serie dei rigori o festa) resta
   accesa? Partita di Coppa (salvataggio sintetico di lotteria-191), corpi GLB accesi. Si forza una scena da gol con l'esultanza
   imposta (`arms_up`, clip «lift»), si aspetta che l'eroe abbia le braccia al cielo (testimone __CPM_W704.lift) e in quel momento si
   chiude la partita col varco __CPM_SO_FORCE (1-1 → rigori). Poi per CPM_SEC secondi si contano i fotogrammi «orfani» (braccia al cielo
   chieste senza esultanza ne' cerimonia, testimone __CPM_W704.orf) e, dalle ossa disegnate (__CPM_VOLA366), i campioni con le mani
   sopra la testa. Uso: node sonda-704-rigori.mjs (CPM_ROSSO=1 → __CPM_NO_G704 · CPM_FOTO=file.png · CPM_SEC=40) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const mkSave = () => ({ phase: 'career', player: { name: 'Rigori Probe', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 4, week: 12, weekLived: true, age: 24, ovr: 80, tutorialDone: true, campDone: true, jerseyNumSeason: 4, presidentModalSeason: 4, seasonPledge: { season: 4, tone: 'equilibrato' },
  cup: { active: true, round: 2, eliminated: false, champion: false, results: [{ round: 1, name: 'Sedicesimi', opponent: 'FC Rovigo', homeScore: 2, awayScore: 0, won: true }] },
  calendar: [{ matchday: 992, week: 12, opponentId: 'inter', opponentName: 'FC Internazionale', isHome: true, played: false, result: null, type: 'cup', competition: 'Coppa Nazionale', cupRound: 2, cupRoundName: 'Ottavi' }],
  club: { id: 'sal', n: 'FC Salernum', a: 'SAL', p: 55, c: '#6c1f2e', c2: '#f5f5f5', nat: '🇮🇹', lg: 'Lega B' },
  stats: { 'velocità': 80, tecnica: 79, fisico: 78, 'mentalità': 80, tiro: 82, passaggio: 79, dribbling: 81, posizionamento: 80 },
  form: 70, fatigue: 10, morale: 68, contract: { duration: 3, wage: 12000, expiresAtSeason: 7 } } });

export async function rigori704(browser, port, { rosso = false, foto = null, sec = 40, vista = { width: 915, height: 412 }, fine = 'rigori' } = {}) {
  const pg = await browser.newPage({ viewport: vista, deviceScaleFactor: foto ? 2 : 1 }); await installCdnRoutes(pg);
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await pg.addInitScript(([sv, r]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_W704 = {}; if (r) window.__CPM_NO_G704 = 1; window.__CPM_REC = 1; localStorage.setItem('cpm-v3', JSON.stringify(sv)); }, [mkSave(), rosso]);
  await pg.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => document.getElementById('root')?.children.length > 0, null, { timeout: 90000 }); await sleep(1500);
  try { await pg.getByText('Continua', { exact: false }).first().click({ timeout: 6000 }); } catch (e) {}
  await pg.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 });
  for (let a = 0; a < 16; a++) { if (await pg.evaluate(() => typeof window.__CPM_PHASE === 'function')) break;
    await pg.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss(); if (C.playMatch() === true) return; C.step(); }); await sleep(1500); }
  await pg.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 8080, policy: 'seeded', tickMs: 300 }));
  await pg.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 90000 }).catch(() => {});
  await pg.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false));
  const pronti = await pg.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 300000, polling: 500 }).then(() => true).catch(() => false);
  if (!pronti) { await pg.close(); return { errore: 'corpi non pronti' }; }
  /* esultanza imposta (come esultanza-152): braccia al cielo */
  const gi = await pg.evaluate(() => { const o = window.pickCelebration; window.pickCelebration = function (c, opt) { const x = (window.CELEBRATIONS || []).find(y => y.id === 'arms_up'); return x || o(c, opt); };
    const S = window.__CPM_SITS || []; for (let i = 0; i < S.length; i++) { const s = S[i]; if (s && s.actions && s.actions[0] && s.actions[0].rew === 'goal' && !s.def && s.intent !== 'penalty') return i; } return -1; });
  if (gi < 0) { await pg.close(); return { errore: 'nessuna scena da gol' }; }
  await pg.evaluate(([g]) => { window.__CPM_FORCED_MODE = true; window.__CPM_FORCE_SIT(g, true); }, [gi]);
  await pg.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose', null, { timeout: 120000, polling: 100 }).catch(() => {});
  await sleep(600);
  await pg.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; try { window.__CPM_RESOLVE(0); } catch (e) {} });
  const alzate = await pg.waitForFunction(() => ((window.__CPM_W704 || {}).lift | 0) >= 3, null, { timeout: 180000, polling: 50 }).then(() => true).catch(() => false);
  if (!alzate) { await pg.close(); return { errore: 'l\'esultanza a braccia al cielo non e\' partita', errs }; }
  const prima = await pg.evaluate(() => ({ ...(window.__CPM_W704 || {}) }));
  await pg.evaluate(([f]) => { window.__CPM_FORCED_MODE = false; if (f === 'rigori') window.__CPM_SO_FORCE(); else window.__CPM_FORCE_CEREMONY && window.__CPM_FORCE_CEREMONY(); }, [fine]);
  const t0 = Date.now(); const C = []; let fotoFatta = false;
  while (Date.now() - t0 < sec * 1000) { await sleep(400);
    const r = await pg.evaluate(() => { const ph = window.__CPM_PHASE && window.__CPM_PHASE(); const s = window.__CPM_VOLA366 && window.__CPM_VOLA366(); const e = s && s.corpi ? s.corpi.find(c => c.eroe) : null;
      const m = e && e.mani ? Math.max(e.mani[0] ?? -9, e.mani[1] ?? -9) : null; const so = window.__CPM_SO_STATE && window.__CPM_SO_STATE();
      return { ph, y: e ? e.py : null, su0: e ? e.su : null, so: so ? so.step : null, su: m != null && e.hd ? m > e.hd[1] + 0.02 : null, g: e ? e.g : null, cl: e ? e.cl : null, W: { ...(window.__CPM_W704 || {}) } }; }).catch(() => null);
    if (!r) continue; r.t = Date.now() - t0; C.push(r);
    if (foto && !fotoFatta && r.ph === 'shootout' && r.so >= 1) { fotoFatta = true;
      /* primo piano dell'eroe: camera di prova a 6 u, disegnata una volta fuori dal ciclo (la regia non si tocca) */
      const url = await pg.evaluate(() => { try { const T = window.THREE, G = window.__CPM3D; const s = window.__CPM_VOLA366(); const e = s.corpi.find(c => c.eroe); if (!T || !G || !e) return null;
        const cam = new T.PerspectiveCamera(38, 16 / 10, 0.1, 400); cam.position.set(e.r[0] - 4.2, 1.7, e.r[2] + 4.2); cam.lookAt(e.r[0], 1.0, e.r[2]); cam.updateMatrixWorld(true);
        const cv = G.renderer.domElement, w = cv.width, h = cv.height; cam.aspect = w / h; cam.updateProjectionMatrix(); G.renderer.render(G.scene, cam); return cv.toDataURL('image/jpeg', 0.9); } catch (x) { return null; } });
      if (url) fs.writeFileSync(foto, Buffer.from(url.split(',')[1], 'base64')); }
    if (r.ph === 'ended') break; }
  await pg.close();
  /* si giudicano solo i campioni col 3D gia' nella serie e l'esultanza chiusa (sotto carico il 3D arriva alla serie qualche fotogramma dopo la partita: in quel tratto l'esultanza vera e' ancora in corso) */
  const so = C.filter(r => r.ph === 'shootout' && r.W && r.W.s === 1 && r.W.c === 0); const W = C.length ? C[C.length - 1].W : {};
  return { gi, prima, W, orf: (W.orf | 0) - (prima.orf | 0), campioni: so.length, braccia: so.filter(r => r.su).length, yMax: Math.max(0, ...so.map(r => r.y || 0)), suolaMax: Math.max(0, ...so.map(r => r.su0 || 0)), clip: [...new Set(so.map(r => r.g))], fasi: [...new Set(C.map(r => r.ph))], errs };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const R = await rigori704(b, port, { rosso: !!process.env.CPM_ROSSO, foto: process.env.CPM_FOTO || null, sec: +(process.env.CPM_SEC || 40), fine: process.env.CPM_FINE || 'rigori' });
  console.log(JSON.stringify(R));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
