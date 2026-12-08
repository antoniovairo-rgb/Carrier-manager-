/* misura-762.mjs — sonda del giro 762: ripete la sezione 4 di double-tap-test (scelta d'evento) N762 volte (default 10) e stampa per
   ogni apertura il bottone cliccato, l'esito dell'attesa, i bottoni del modale e il contatore __CPM_TAP449. CPM_NO_G762=1 = attesa di prima. */
/* [P0 #4 — audit forense] UNA SOLA INTENZIONE DELL'UTENTE = UNA SOLA APPLICAZIONE.
 *
 * ROOT CAUSE: nessuna guardia di rientranza sugli handler che cambiano lo stato. Due tocchi ravvicinati
 * passavano entrambi prima che React richiudesse il modal. Misurato prima del fix: «Conferma
 * avanzamento» → due settimane in un colpo (economia doppia, partita della settimana auto-simulata
 * senza poterla giocare); scelta d'evento → effetti raddoppiati.
 *
 * Casi (piano di messa in sicurezza, FASE 4):
 *   1 click singolo → una applicazione (nessuna regressione)
 *   2 doppio click rapidissimo (stesso tick) → una sola applicazione
 *   3 click dopo il completamento → funziona ancora (nessun blocco permanente)
 *   4 evento scelto due volte → effetti applicati una volta sola
 *   5 il gioco resta usabile dopo l'operazione
 */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { contaSalvataggi543, attendiSalvataggio543 } from './lib/attese-543.mjs';
import { attendiDopoScelta762 } from './scelta-762.mjs';/* [giro 689 PO-749] si aspetta il salvataggio, mai un tempo fisso */

const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const guasti = [];

const mkSave = (extra = {}) => ({ phase: 'career', player: {
  name: 'Probe Tap', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 4, week: 12, age: 25, ovr: 80,
  campDone: true, presidentModalSeason: 4, jerseyNumSeason: 4, drawSeen: 4, mercatoSeen: 4, presentSeason: 4,
  tutorialDone: true, weekLived: true, seasonPledge: { season: 4, tone: 'equilibrato' },
  club: { id: 'mad', n: 'CF Madrid', a: 'CFM', p: 88, c: '#ffffff', c2: '#111111', nat: '🇪🇸', lg: 'Liga Ibérica' },
  stats: { 'velocità': 80, tecnica: 80, fisico: 80, 'mentalità': 80, tiro: 80, passaggio: 80, dribbling: 80, posizionamento: 80 },
  form: 60, morale: 60, fatigue: 30, popularity: 50, coachTrust: 50, value: 20, bankBalance: 100000,
  goals: 5, assists: 2, matches: 10, contract: { duration: 3, wage: 30000, expiresAtSeason: 8 }, ...extra } });

async function apri(save, rompi = false) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  page.on('pageerror', e => guasti.push('pageerror: ' + String(e.message).slice(0, 120)));
  await page.addInitScript(cfg => {
    window.__CPM_GLB = false;
    if (cfg.rompi) window.__CPM_NO_P0_4 = 1;   // toglie i lock (prova del rosso)
    localStorage.setItem('cpm-v3', JSON.stringify(cfg.sv));
  }, { sv: save, rompi });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 40000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 40000 });
  await sleep(1500);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 });
  await sleep(1200);
  return page;
}
/* ── 4: scelta d'evento cliccata due volte → effetti applicati una volta sola ── */
async function evento(rompi) {
  const page = await apri(mkSave({ weekLived: false }), rompi); await contaSalvataggi543(page);/* [giro 689] contatore armato all'apertura */
  const leggi = () => page.evaluate(() => { try { const p = JSON.parse(localStorage.getItem('cpm-v3')).player; return { fatigue: p.fatigue, pop: p.popularity, trust: p.coachTrust, morale: p.morale }; } catch (e) { return null; } });
  await page.evaluate(() => { const b2 = Array.from(document.querySelectorAll('button')).find(x => /Vivi la Settimana/i.test(x.textContent || '')); if (b2) b2.click(); });
  await page.waitForFunction(() => /IMPULSO|SPOGLIATOIO|SETTIMANA \d+ —/i.test(document.body.innerText || ''), { timeout: 30000 }).catch(() => {});
  /* [CI 28/08] IL RUNNER E' LENTO E LA SONDA ERA CIECA: sul runner GitHub (2 vCPU) il modal della
     cascata arriva DOPO lo sleep secco — tre run rossi con «scelta non trovata» mentre in locale
     e' verde. Si aspetta il BOTTONE di scelta (poll fino a 12s), non un numero di millisecondi:
     l'invariante misurato (numero di applicazioni) non cambia di una virgola. */
  await page.waitForFunction(() => {
    const inModal = (el) => { let n = el; while (n && n !== document.body) { const s = getComputedStyle(n); if (s.position === 'fixed' && (parseInt(s.zIndex) || 0) > 1000) return true; n = n.parentElement; } return false; };
    return Array.from(document.querySelectorAll('button')).some(x => { const t = (x.textContent || '').trim(); return t.length > 6 && t.length < 90 && inModal(x) && !/Home|Stagione|Club|Carriera|Agente|Opzioni|Salva|Sostieni|Idee|Gioca vs|Vivi la/i.test(t); });
  }, { timeout: 12000 }).catch(() => {});
  await attendiSalvataggio543(page, { motivo: 'evento aperto, prima della scelta' });
  const pre = await leggi();
  const n4 = await contaSalvataggi543(page);
  await page.evaluate(() => { window.__CPM_TAP449 = { adv: 0, evt: 0 }; });
  const info = await page.evaluate(() => {
    const inModal = (el) => { let n = el; while (n && n !== document.body) { const s = getComputedStyle(n); if (s.position === 'fixed' && (parseInt(s.zIndex) || 0) > 1000) return true; n = n.parentElement; } return false; };
    const c = Array.from(document.querySelectorAll('button')).filter(x => { const t = (x.textContent || '').trim(); return t.length > 6 && t.length < 90 && inModal(x) && !/Home|Stagione|Club|Carriera|Agente|Opzioni|Salva|Sostieni|Idee|Gioca vs|Vivi la/i.test(t); });
    if (!c.length) return null;
    c[0].click(); c[0].click();           // DOPPIO tap nello stesso tick
    return (c[0].textContent || '').trim().slice(0, 40);
  });
  const modal = await page.evaluate(() => { const inModal = (el) => { let n = el; while (n && n !== document.body) { const s = getComputedStyle(n); if (s.position === 'fixed' && (parseInt(s.zIndex) || 0) > 1000) return true; n = n.parentElement; } return false; };
    return Array.from(document.querySelectorAll('button')).filter(inModal).map(x => (x.textContent||'').trim().slice(0,30)); });
  const A = await attendiDopoScelta762(page, n4, info);
  const tap = await page.evaluate(() => window.__CPM_TAP449);
  console.log(JSON.stringify({ rompi, info, ok: A.ok, ms: A.ms, visto: A.visto, n4, tap, modal, pre: !!pre }));
  const post = await leggi();
  const n = await page.evaluate(() => (window.__CPM_TAP449 || {}).evt);
  await page.close();
  if (!info || !pre || !post) return null;
  return { scelta: info, n, delta: Object.fromEntries(Object.keys(pre).map(k => [k, (post[k] ?? 0) - (pre[k] ?? 0)])) };
}
const N = +(process.env.N762 || 10);
for (let i = 0; i < N; i++) await evento(i % 2 === 0);
await b.close(); srv.close(); process.exit(0);
