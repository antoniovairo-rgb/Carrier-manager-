/* [giro 516 · PO-737 «i presentatori sono spariti»] GUARDIANO: al galà dei premi i due presentatori Rocketbox ci sono e hanno la taglia
   di una persona. Causa misurata: dal giro 403 (trame WebP, glTF-Transform) i GLB degli attori hanno i vertici INTERFOGLIATI e la conversione
   dei colori per vertice in lineare (sviluppoColore178, src/11) scorreva l'array INTERO: posizioni e indici delle ossa rovinati, corpi a lame.
   Misura: i vertici dopo la pelle (SkinnedMesh.boneTransform, testimone __CPM_PRES516 in GalaStage3D, src/16): vertici rotti (indice d'osso
   fuori dallo scheletro) e riquadro in metri. Corpi accesi (GLB), telefono 412x915, percorso del galà (apriGala → «Apri la busta»).
   Verde: entrambi presenti, 0 vertici rotti, alti 1,60-1,95 m, larghi meno di 1,1 m, almeno un colore interfogliato convertito (__CPM_G516).
   Rosso (__CPM_NO_G516 = il ciclo di prima): il difetto deve vedersi (vertici rotti o riquadro oltre 2,2 m). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const server = await startServer(); const port = server.address().port; const browser = await launchBrowser();
async function braccio(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(ctx);
  const page = await ctx.newPage(); const err = []; page.on('pageerror', e => err.push(String(e).slice(0, 160)));
  await page.addInitScript((r) => { if (r) window.__CPM_NO_G516 = true;
    const save = { phase: 'career', player: { name: 'Marco Carrasco', nation: 'Italia', avatarId: 3, proStatus: 'pro', season: 11, week: 39, age: 20, ovr: 83,
      club: { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 88, c: '#8e1f33', c2: '#f0b33a', nat: '🏴', lg: 'Premier Division' },
      stats: { 'velocità': 92, tecnica: 93, fisico: 88, 'mentalità': 92, tiro: 94, passaggio: 90, dribbling: 92, posizionamento: 93 }, form: 95, morale: 100, fatigue: 37, popularity: 90, value: 120, bankBalance: 2000000,
      contract: { duration: 3, wage: 120000, expiresAtSeason: 14 } } }; try { localStorage.setItem('cpm-v3', JSON.stringify(save)); } catch (_e) {} }, rosso);
  await page.goto(`http://127.0.0.1:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }).catch(() => {});
  await sleep(1500); try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (_e) {}
  await page.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.apriGala), null, { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => window.__CPM_CAREER && window.__CPM_CAREER.apriGala()); await sleep(2500);
  try { await page.getByText('Apri la busta', { exact: false }).first().click({ timeout: 5000 }); } catch (_e) {}
  /* si aspetta l'evento (presentatori in scena e colori convertiti al primo disegno), mai un tempo fisso; tetto 60 s */
  await page.waitForFunction(() => { const t = window.__CPM_GALA52; return !!(t && t.presentatore && t.presentatrice && typeof window.__CPM_PRES516 === 'function'); }, null, { timeout: 60000 }).catch(() => {});
  let m = null; for (let i = 0; i < 20; i++) { await sleep(500); m = await page.evaluate(() => window.__CPM_PRES516 ? window.__CPM_PRES516() : null);
    const g = await page.evaluate(() => window.__CPM_G516 || null); if (m && (rosso || (g && g.interfogliati > 0))) break; }
  const g = await page.evaluate(() => window.__CPM_G516 || null);
  await ctx.close(); return { m, g, err };
}
const [V, R] = await Promise.all([braccio(false), braccio(true)]);
await browser.close(); server.close();
const sano = p => p && !p.errore && p.n > 500 && p.rotti === 0 && p.alto >= 1.6 && p.alto <= 1.95 && p.largo < 1.1;
const rotto = p => p && !p.errore && (p.rotti > 0 || p.alto > 2.2);
const fmt = p => p ? (p.errore ? 'errore ' + p.errore : `${p.n} vertici · rotti ${p.rotti} · alto ${p.alto} m · largo ${p.largo} m`) : 'NON IN SCENA';
const okV = !!(V.m && sano(V.m.presentatore) && sano(V.m.presentatrice) && V.g && V.g.interfogliati > 0 && V.err.length === 0);
const okR = !!(R.m && (rotto(R.m.presentatore) || rotto(R.m.presentatrice)));
console.log(`\n=== GALA' · PRESENTATORI (giro 516) ===`);
console.log(`  [VERDE] presentatore: ${fmt(V.m && V.m.presentatore)}\n          presentatrice: ${fmt(V.m && V.m.presentatrice)}\n          colori interfogliati convertiti: ${V.g ? V.g.interfogliati : 0} · errori di pagina ${V.err.length}${V.err.length ? ' → ' + V.err[0] : ''}`);
console.log(`  [ROSSO __CPM_NO_G516] presentatore: ${fmt(R.m && R.m.presentatore)}\n          presentatrice: ${fmt(R.m && R.m.presentatrice)}`);
console.log(`\n  verde ${okV ? '✅' : '❌'} · rosso ${okR ? '✅ difetto visto' : '❌ CIECO'}`);
console.log(okV && okR ? '\n✅ PASS — presentatori in scena e di taglia normale; senza la correzione tornano a lame' : '\n❌ FAIL');
process.exit(okV && okR ? 0 : 1);
