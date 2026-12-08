/* ============================================================================
   doppio-762-test.mjs — GUARDIANO del giro 762 (PO-959 + PO-1002): la scelta d'evento di double-tap non resta «non giudicata»
   quando il modale estratto non cambia il giocatore.
   Bracci:
     A (provocato) «Vivi la Settimana», modale aperto, NESSUNA scelta applicata: il gioco non salva. Verde: attesa giudicata entro
       il tetto. Rosso (CPM_NO_G762=1, l'attesa di prima): tetto 15 s scaduto → «non giudicato», codice 1.
     B (vero) una scelta d'impulso applicata UNA volta: deve restare obbligatoria la scrittura DOPO la scelta (la riparazione non
       spegne l'attesa vera). Fino a 8 aperture, perche' il modale e' estratto a caso.
     C (osservato) se una delle aperture estrae il riepilogo «✅ Capito», lo si clicca e si misura l'attesa (il caso del banco).
   Stampa braccio e motivo per ultimi. Il tetto (15 s) e la soglia non cambiano.
   ============================================================================ */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { contaSalvataggi543, attendiSalvataggio543, NON_GIUDICATI_543 } from './lib/attese-543.mjs';
import { attendiDopoScelta762 } from './scelta-762.mjs';
const ROSSO = process.env.CPM_NO_G762 === '1';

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

const inModalSrc = `(el) => { let n = el; while (n && n !== document.body) { const s = getComputedStyle(n); if (s.position === 'fixed' && (parseInt(s.zIndex) || 0) > 1000) return true; n = n.parentElement; } return false; }`;
async function apriEvento() {
  const page = await apri(mkSave({ weekLived: false }), false); await contaSalvataggi543(page);
  await page.evaluate(() => { const b2 = Array.from(document.querySelectorAll('button')).find(x => /Vivi la Settimana/i.test(x.textContent || '')); if (b2) b2.click(); });
  await page.waitForFunction((src) => { const inModal = (0, eval)('(' + src + ')');
    return Array.from(document.querySelectorAll('button')).some(x => { const t = (x.textContent || '').trim(); return t.length > 6 && t.length < 90 && inModal(x) && !/Home|Stagione|Club|Carriera|Agente|Opzioni|Salva|Sostieni|Idee|Gioca vs|Vivi la/i.test(t); });
  }, inModalSrc, { timeout: 30000 }).catch(() => {});
  await attendiSalvataggio543(page, { motivo: 'evento aperto, prima della scelta' });
  const n4 = await contaSalvataggi543(page);
  await page.evaluate(() => { window.__CPM_TAP449 = { adv: 0, evt: 0 }; });
  return { page, n4 };
}
const clicca = (page, re) => page.evaluate(({ src, re }) => { const inModal = (0, eval)('(' + src + ')');
  const c = Array.from(document.querySelectorAll('button')).filter(x => { const t = (x.textContent || '').trim(); return t.length > 6 && t.length < 90 && inModal(x) && !/Home|Stagione|Club|Carriera|Agente|Opzioni|Salva|Sostieni|Idee|Gioca vs|Vivi la/i.test(t); });
  const k = re ? c.find(x => new RegExp(re, 'i').test(x.textContent || '')) : c[0];
  if (!k) return { tutti: c.map(x => (x.textContent || '').trim().slice(0, 30)) };
  k.click(); return { info: (k.textContent || '').trim().slice(0, 40) };
}, { src: inModalSrc, re });

const esito = [];
/* A — provocato: nessuna scelta applicata */
{
  const { page, n4 } = await apriEvento();
  const ng0 = NON_GIUDICATI_543.length;
  const r = await attendiDopoScelta762(page, n4, null);
  await page.close();
  esito.push({ braccio: 'A', ok: r.ok && NON_GIUDICATI_543.length === ng0, ms: r.ms, applicata: r.applicata });
  console.log(`A) nessuna scelta applicata: attesa ${r.ok ? 'giudicata' : 'NON giudicata'} in ${r.ms} ms`);
}
/* B — vero: impulso applicato una volta (e C osservato se esce «Capito») */
let B = null, C = null;
for (let i = 0; i < 8 && !B; i++) {
  const { page, n4 } = await apriEvento();
  const capito = await clicca(page, 'Capito');
  if (capito.info) {
    const r = await attendiDopoScelta762(page, n4, capito.info);
    C = { ok: r.ok, ms: r.ms, applicata: r.applicata };
    console.log(`C) riepilogo «${capito.info}» cliccato: attesa ${r.ok ? 'giudicata' : 'NON giudicata'} in ${r.ms} ms (applicata ${r.applicata})`);
    await page.close(); continue;
  }
  const k = await clicca(page, null);
  const r = await attendiDopoScelta762(page, n4, k.info);
  const evt = await page.evaluate(() => (window.__CPM_TAP449 || {}).evt || 0);
  await page.close();
  if (evt > 0) { B = { ok: r.ok, ms: r.ms, applicata: r.applicata, dopo: /dopo|applicata/.test(r.motivo) }; console.log(`B) impulso «${k.info}» applicato ${evt} volta: attesa della scrittura dopo la scelta ${r.ok ? 'giudicata' : 'NON giudicata'} in ${r.ms} ms`); }
  else console.log(`   apertura ${i + 1}: «${k.info}» non e' un impulso (evt 0), riprovo`);
}
await b.close(); srv.close();

if (!esito[0].ok) guasti.push('(A) nessuna scelta applicata: attesa non giudicata (tetto 15 s)');
if (!B) guasti.push('(B) nessun impulso estratto in 8 aperture: sonda cieca');
else if (!B.ok || !B.applicata) guasti.push(`(B) impulso applicato ma attesa della scrittura dopo la scelta non giudicata (ok ${B.ok} · applicata ${B.applicata})`);
if (C && !C.ok) guasti.push('(C) riepilogo «Capito»: attesa non giudicata');
console.log(`\nC osservato: ${C ? 'si' : 'no (il riepilogo non e\' uscito in queste aperture: il caso resta coperto dal braccio A)'}`);
console.log(`braccio ${ROSSO ? 'ROSSO (CPM_NO_G762=1, attesa di prima)' : 'VERDE'}`);
console.log(guasti.length ? `❌ FAIL — ${guasti.join(' · ')}` : '✅ DOPPIO-762 OK (scelta non applicata: attesa giudicata · scelta applicata: scrittura dopo la scelta ancora pretesa)');
process.exitCode = guasti.length ? 1 : 0;
