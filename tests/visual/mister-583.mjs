/* [giro 583 · PO-767] NESSUN COGNOME DI ALLENATORE REALE, NEMMENO NEI SALVATAGGI VECCHI.

   «Mister Allegri» non nasceva piu' dal gioco (COACH_NAMES bonificata nella 5.96), ma restava scritto in player.coach dei
   salvataggi creati prima: tre salvataggi del PO in fixtures/ lo portano ancora. La lista di controllo del copyright
   (_CR_PLAYERS) non conosceva gli allenatori, quindi ne' l'audit ne' la pulizia al caricamento (pulisciNomiReali190) li vedevano.

   Due bracci, stessa pagina tradotta:
     VERDE  (com'e' spedito)        — la migrazione dei tre salvataggi non lascia nessun cognome della lista allenatori, il mister
                                      resta «Mister <cognome>», due caricamenti danno lo stesso nome (deterministico, idempotente);
                                      l'audit e' pulito e, se un cognome di allenatore rientra in COACH_NAMES, lo segnala.
     ROSSO  (__CPM_NO_G583)        — la lista di prima: «Mister Allegri» resta e l'audit non vede un allenatore in COACH_NAMES.
   Il guardiano passa solo se il verde e' pulito E il rosso mostra il difetto (altrimenti non separa).

   Uso: CPM_CHROME=/opt/pw-browsers/chromium node mister-583.mjs                                                            */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, sleep, __dirname } from './lib/harness.mjs';

const FIX = ['save-194-cl194-dal-vivo.json', 'save-194-primavera-w38.json', 'save-195-primavera-w39.json']
  .map(f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures', f), 'utf8')));
const srv = await startServer(); const port = srv.address().port;
const ris = {};
for (const braccio of ['verde', 'rosso']) {
  const browser = await launchBrowser();
  const page = await browser.newPage();
  await installCdnRoutes(page);
  let errori = 0; page.on('pageerror', () => { errori++; });
  if (braccio === 'rosso') await page.addInitScript(() => { window.__CPM_NO_G583 = true; });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => typeof window._auditCopyright === 'function' && typeof window.__CPM_MIGRATE === 'function', { timeout: 60000 });
  await sleep(300);
  ris[braccio] = await page.evaluate((fix) => {
    const lista = (typeof _CR_COACHES583 !== 'undefined') ? _CR_COACHES583 : [];
    const L = 'A-Za-zÀ-ÖØ-öø-ÿ';
    const rx = new RegExp('(^|[^' + L + '])(' + lista.join('|') + ')(?![' + L + '])');
    const salv = fix.map(s => {
      const a = window.__CPM_MIGRATE(JSON.parse(JSON.stringify(s.player))).player;
      const b = window.__CPM_MIGRATE(JSON.parse(JSON.stringify(s.player))).player;
      const c = window.__CPM_MIGRATE(JSON.parse(JSON.stringify(a))).player;
      const { name, ...resto } = a;                      /* il nome dell'eroe l'ha scelto il giocatore: non si giudica */
      const m = JSON.stringify(resto).match(rx);
      return { prima: s.player.coach && s.player.coach.name, dopo: a.coach && a.coach.name,
        reale: m ? m[2] : null, forma: /^Mister [A-ZÀ-Ö]/.test((a.coach && a.coach.name) || ''),
        stabile: JSON.stringify(a.coach) === JSON.stringify(b.coach) && JSON.stringify(c.coach) === JSON.stringify(a.coach) };
    });
    const pulito = window._auditCopyright();
    COACH_NAMES.push('Allegri'); let sonda = [];
    try { sonda = window._auditCopyright().filter(h => /Allegri/.test(h)); } finally { COACH_NAMES.pop(); }
    return { lista: lista.length, salv, audit: pulito.length, auditPrimi: pulito.slice(0, 5), vedeAllenatore: sonda.length > 0 };
  }, FIX);
  ris[braccio].errori = errori;
  await browser.close();
}
await new Promise(r => srv.close(r));

console.log('\n=== GIRO 583 · COGNOMI DI ALLENATORI REALI ===');
for (const b of ['verde', 'rosso']) {
  const r = ris[b];
  console.log(`  ${b.padEnd(6)} lista allenatori ${r.lista} · audit ${r.audit} rilievi · l'audit vede un allenatore in COACH_NAMES: ${r.vedeAllenatore} · errori ${r.errori}`);
  r.salv.forEach((s, i) => console.log(`         salvataggio ${i + 1}: «${s.prima}» → «${s.dopo}» · cognome reale rimasto: ${s.reale || 'nessuno'} · forma ok ${s.forma} · stabile ${s.stabile}`));
}
const V = ris.verde, R = ris.rosso, guai = [];
if (!V.lista) guai.push('VERDE: la lista degli allenatori non esiste');
V.salv.forEach((s, i) => {
  if (s.reale) guai.push(`VERDE: nel salvataggio ${i + 1} resta il cognome reale «${s.reale}»`);
  if (!s.forma) guai.push(`VERDE: nel salvataggio ${i + 1} il mister non e' piu' «Mister <cognome>» (${s.dopo})`);
  if (!s.stabile) guai.push(`VERDE: nel salvataggio ${i + 1} il nome cambia fra due caricamenti`);
});
if (V.audit) guai.push(`VERDE: l'audit copyright trova ${V.audit} rilievi: ${V.auditPrimi.join(' | ')}`);
if (!V.vedeAllenatore) guai.push('VERDE: l\'audit non segnala «Allegri» messo in COACH_NAMES');
if (!R.salv.some(s => /Allegri/.test(s.dopo || ''))) guai.push('ROSSO: «Mister Allegri» non resta nel braccio di prima: il guardiano non separa');
if (R.vedeAllenatore) guai.push('ROSSO: l\'audit di prima vede gia\' l\'allenatore: il guardiano non separa');
if (V.errori || R.errori) guai.push(`errori di pagina: verde ${V.errori} · rosso ${R.errori}`);
if (guai.length) { console.log('\n❌ FAIL'); guai.forEach(g => console.log('  · ' + g)); process.exit(1); }
console.log('\n✅ PASS — nessun cognome di allenatore reale nei salvataggi del PO ne\' nel gioco; il rosso lascia «Mister Allegri».');
