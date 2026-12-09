#!/usr/bin/env node
/* [giro 889 · PO-1097] GUARDIANO arrivo-889. Quando il senatore sconfitto (giro 871) viene ceduto a gennaio (giro 878), chi prende
   il suo posto in rosa si presenta: una pagina di diario e un avviso con nome, ruolo e club di provenienza, deterministici.
   Gioco vero (?cpmtest=1), due parti:
   A) CENSIMENTO con funzioni vere (60 club x stagioni 2-10, secondo senatore ceduto): il nome dichiarato da arrivo889 e' quello che la
      rosa ha nello slot con la cessione registrata, il ruolo e' quello dello slot, il club di provenienza esiste, non e' il tuo ne'
      quello dove va il ceduto; due chiamate danno lo stesso risultato; il registro _PART878 resta com'era (vuoto) dopo la chiamata.
   B) INTERFACCIA, due carriere (saluto · silenzio): lo scontro chiuso, settimana 19, card della cessione, scelta. Dopo: nel diario una
      pagina «Il nuovo arrivato» con nome, ruolo, provenienza e il nome del ceduto; nella coda degli avvisi (__CPM_NOTIFQ223) un avviso
      «Nuovo arrivo» con nome e provenienza; il nuovo e' nella rosa del club della stagione; la pagina della cessione resta; 0 errori.
   Rosso window.__CPM_NO_G889 → DEVE essere bocciato. «Non giudicato» = rosso. Uscita 0 solo se verde passa E rosso bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node arrivo-889.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';

const OUT = new URL('./out/arrivo-889/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const CLUB = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' };
const AP = { campDone: true, presidentModalSeason: 3, jerseyNumSeason: 3, drawSeen: 3, mercatoSeen: 3, presentSeason: 3 };
function salva(over = {}) {
  const s = 78;
  return { name: 'Guardiano Arrivo', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: 8, weekLived: false, age: 27, ovr: s, tutorialDone: true, position: 'CEN',
    club: CLUB, stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 70, morale: 70, fatigue: 10, coachTrust: 70, teamChemistry: 60, popularity: 40, contract: { duration: 3, wage: 9000, expiresAtSeason: 5 }, matchHistory: [], matches: 0, goals: 0, assists: 0, bankBalance: 80000, u18Seasons: 1,
    history: [], worldMemory: [], rival: null, totalMatches: 120, totalGoals: 20, log: [], diary: [], sagas: {}, ...AP, ...over };
}
async function apri(browser, port, player, flags, vw = 412) {
  const page = await browser.newPage({ viewport: { width: vw, height: 915 } });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, fl]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; for (const f of fl) window[f] = 1; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); }, [player, flags]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 });
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_SPOGLIATOIO871 && !!window.__CPM_SENATORE878, null, { timeout: 25000 });
  await sleep(900);
  await page.evaluate(() => { try { window.__CPM_CAREER.resolveOpening(); } catch (e) {} try { window.__CPM_CAREER.dismiss(); } catch (e) {} try { window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} });
  await sleep(700);
  return { page, errors };
}

const testoCard = (page, re) => page.evaluate((src) => { const R = new RegExp(src, 'i'); const d = [...document.querySelectorAll('div')].filter(x => R.test(x.innerText || '') && x.querySelector('button') && (x.innerText || '').length > 100); d.sort((a, b) => a.innerText.length - b.innerText.length); return d[0] ? d[0].innerText : null; }, re);
async function apriCard(page, titolo, re) {
  await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} });
  let tx = await testoCard(page, re);
  for (let q = 0; q < 5 && !tx; q++) { await sleep(400); tx = await testoCard(page, re); }/* prima di toccare si aspetta il disegno: un tocco su una card gia' aperta la richiude */
  for (let k = 0; k < 6 && !tx; k++) {
    /* un tocco per tentativo sull'elemento piu' interno col titolo (il click di Playwright a volte finisce su un livello sopra);
       se il titolo non c'e' si chiudono le finestre e si torna alla Home */
    const ok = await page.evaluate((t) => { const L = [...document.querySelectorAll('body *')].filter(e => (e.textContent || '').trim() === t); if (!L.length) return false; const e = L[L.length - 1]; e.scrollIntoView({ block: 'center' }); e.click(); return true; }, titolo);
    if (!ok) await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} });
    for (let q = 0; q < 8 && !tx; q++) { await sleep(400); tx = await testoCard(page, re); }
  }
  return tx;
}
/* la fisarmonica puo' richiudersi fra la lettura e il tocco (un altro riquadro che compare la ridisegna): se il tasto non c'e'
   si riapre la card e si riprova, fino a 4 volte; il tocco resta uno solo */
async function clicca(page, re, titolo, reCard) {
  for (let k = 0; k < 4; k++) {
    const b = page.locator('button').filter({ hasText: re }).first();
    try { await b.waitFor({ state: 'visible', timeout: 4000 }); await b.click({ timeout: 4000 }); await sleep(500); return; } catch (e) {}
    if (titolo) await apriCard(page, titolo, reCard); else await sleep(500);
  }
  const info = await page.evaluate(() => ({ btn: [...document.querySelectorAll('button')].map(b => (b.innerText || '').trim().slice(0, 30)).filter(Boolean).slice(0, 14), sv: window.__CPM_CAREER.sagaView(), w: window.__CPM_CAREER.snapshot().week }));
  throw new Error('tasto ' + re + ' mai disponibile · ' + JSON.stringify(info));
}

async function censimento(page) {
  return page.evaluate(() => {
    const S = window.__CPM_SPOGLIATOIO871, P = window.__CPM_SENATORE878, X = window.__CPM_ARRIVO889;
    const out = { casi: 0, ok: 0, nulli: 0, falli: [], da: new Set() };
    if (!X) { out.falli.push('__CPM_ARRIVO889 assente'); out.da = 0; return out; }
    const clubs = (typeof CLUBS !== 'undefined' ? CLUBS : []).filter(c => c && c.id && !c.isU18).slice(0, 60);
    for (const c of clubs) for (let s = 2; s <= 10; s++) {
      P.registra([]); const sen = S.senatori(c, s); if (!sen) continue;
      const L = sen[1]; const d = { L: L.nome, slot: L.slot, s, cl: c.id, dest: 'Club Di Prova' };
      out.casi++;
      const a1 = X.arrivo(c, d), a2 = X.arrivo(c, d);
      if (!a1) { out.nulli++; out.falli.push(`${c.id}/${s}: nessun arrivo`); continue; }
      const reg = JSON.stringify(window.__CPM_SENATORE878.dep(c, L.slot, s));
      P.registra([{ cl: c.id, slot: L.slot, s, nome: L.nome }]);
      const r = (generateTeamRoster(c, s) || [])[L.slot]; P.registra([]);
      const f = [];
      if (JSON.stringify(a1) !== JSON.stringify(a2)) f.push('due chiamate diverse');
      if (reg !== 'null') f.push('registro sporcato: ' + reg);
      if (!r || a1.nome !== r.name) f.push(`nome ${a1.nome} ma in rosa ${r && r.name}`);
      if (a1.nome === L.nome) f.push('il nuovo ha il nome del ceduto');
      if (!r || a1.ruolo !== r.role) f.push(`ruolo ${a1.ruolo} ma in rosa ${r && r.role}`);
      const dc = CLUBS.find(x => x && x.n === a1.da);
      if (!dc) f.push(`provenienza ${a1.da} non e' un club`); else if (dc.id === c.id || dc.n === d.dest) f.push(`provenienza ${a1.da} = club proprio o destinazione`);
      out.da.add(a1.da);
      if (f.length) out.falli.push(`${c.id}/${s}: ${f.join('; ')}`); else out.ok++;
    }
    out.da = out.da.size;
    out.falli = out.falli.slice(0, 8).concat(out.falli.length > 8 ? [`… e altri ${out.falli.length - 8}`] : []);
    return out;
  });
}
async function flusso(browser, port, scelte, saluto, flags) {
  const { page, errors } = await apri(browser, port, salva({ age: 22, contract: { duration: 3, wage: 9000, expiresAtSeason: 99 }, teammates: [] }), flags);
  const res = { ok: false, motivo: '' };
  try {
    await page.evaluate(() => { try { window.__CPM_CAREER.patch({ momentsFired: (CAREER_MOMENTS || []).map(m => m && m.id).filter(Boolean) }); } catch (e) {} });
    await sleep(400);
    const f = await page.evaluate(() => window.__CPM_CAREER.forceSaga('spogliatoio'));
    if (f !== true) { res.motivo = 'forceSaga: ' + f + ' (non giudicato)'; return res; }
    await sleep(600);
    /* lo scontro si chiude dai DATI (le quattro scelte le giudica spogliatoio-871): qui conta solo gennaio */
    await page.evaluate((ch) => { const q = window.__CPM_CAREER.snapshot(); const g = q.sagas.spogliatoio; window.__CPM_CAREER.patch({ sagas: { ...q.sagas, spogliatoio: { ...g, st: 4, ch, done: true } } }); }, scelte);
    await sleep(400);
    const sg = await page.evaluate(() => window.__CPM_CAREER.snapshot().sagas.spogliatoio);
    if (!sg || !sg.done || !sg.d || !sg.d.a) { res.motivo = 'scontro non chiuso (non giudicato)'; return res; }
    res.L = await page.evaluate(([d, ch]) => window.__CPM_SPOGLIATOIO871.perdente(d, ch), [sg.d, sg.ch]);
    await page.evaluate(() => window.__CPM_CAREER.patch({ week: 19 })); await sleep(700);
    await page.evaluate(() => { window.__CPM_NOTIFQ223 = []; });
    const tx = await apriCard(page, '🧳 La cessione', 'La cessione · episodio 1 di 1');
    if (!tx) { res.motivo = 'a gennaio la card della cessione non c\'e\' (non giudicato) · ' + JSON.stringify(await page.evaluate(() => window.__CPM_CAREER.sagaView())); return res; }
    await clicca(page, saluto ? /davanti a tutti/ : /senza una parola/, '🧳 La cessione', 'La cessione · episodio 1 di 1');
    await sleep(900);
    const s1 = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    res.saga = s1.sagas && s1.sagas.senatore878;
    if (!res.saga || !res.saga.done) { res.motivo = 'cessione non avvenuta (non giudicato)'; return res; }
    res.atteso = await page.evaluate(([c, d]) => window.__CPM_ARRIVO889 && window.__CPM_ARRIVO889.arrivo(c, d), [s1.club, res.saga.d]);
    res.rosa = await page.evaluate(([s]) => (generateTeamRoster(window.__CPM_CAREER.snapshot().club, s) || []).map(r => r && r.name), [s1.season]);
    res.cessione = (s1.diary || []).filter(x => x && /La cessione/.test(x.headline || '')).length;
    res.pagina = (s1.diary || []).filter(x => x && /nuovo arrivato/i.test(x.headline || '')).map(x => x.headline + ' — ' + x.body);
    res.avvisi = await page.evaluate(() => (window.__CPM_NOTIFQ223 || []).filter(m => /Nuovo arrivo/.test(m)));
    res.ok = true; return res;
  } catch (e) { res.motivo = 'flusso interrotto: ' + String(e.message).slice(0, 140); return res; }
  finally { res.errori = errors.length; try { await page.close(); } catch (e) {} }
}
function giudica(nome, r) {
  if (!r.ok) return [`${nome}: ${r.motivo}`];
  const f = [], a = r.atteso;
  if (!a) return [`${nome}: arrivo889 non dichiara nessuno (non giudicato)`];
  if (!r.rosa.includes(a.nome)) f.push(`${nome}: ${a.nome} non e' nella rosa della stagione`);
  if (r.rosa.includes(r.L)) f.push(`${nome}: il ceduto ${r.L} e' ancora in rosa`);
  if (r.cessione !== 1) f.push(`${nome}: pagine della cessione nel diario ${r.cessione} (attesa 1)`);
  const ru = String(a.ruolo).toLowerCase();
  if (r.pagina.length !== 1) f.push(`${nome}: pagine «Il nuovo arrivato» ${r.pagina.length} (attesa 1)`);
  else { const p = r.pagina[0]; for (const [k, v] of [['nome', a.nome], ['ruolo', ru], ['provenienza', a.da], ['ceduto', r.L]]) if (!p.includes(v)) f.push(`${nome}: la pagina non dice ${k} «${v}»`); }
  if (r.avvisi.length !== 1) f.push(`${nome}: avvisi «Nuovo arrivo» ${r.avvisi.length} (atteso 1)`);
  else for (const v of [a.nome, ru, a.da]) if (!r.avvisi[0].includes(v)) f.push(`${nome}: l'avviso non dice «${v}»`);
  if (r.errori) f.push(`${nome}: errori di pagina ${r.errori}`);
  return f;
}
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const esito = {};
try {
  for (const [braccio, flags] of [['verde', []], ['rosso', ['__CPM_NO_G889']]]) {
    console.log(`— braccio ${braccio}${flags.length ? ' (' + flags.join(',') + ')' : ''}`);
    const f = [];
    const { page, errors } = await apri(browser, port, salva(), flags);
    const c = await censimento(page); await page.close();
    console.log(`  censimento: ${c.casi} cessioni · arrivi coerenti con la rosa ${c.ok} · nulli ${c.nulli} · club di provenienza diversi ${c.da} · errori ${errors.length}`);
    if (c.casi < 100) f.push(`censimento: solo ${c.casi} casi (non giudicato)`);
    f.push(...c.falli.map(x => 'censimento: ' + x));
    const r1 = await flusso(browser, port, ['a', 'linea', 'parlo', 'fine'], true, flags);
    const r2 = await flusso(browser, port, ['b', 'linea', 'taccio', 'fine'], false, flags);
    for (const [n, r] of [['saluto', r1], ['silenzio', r2]]) console.log(`  ${n}: ${r.ok ? `ceduto ${r.L} · arrivo ${JSON.stringify(r.atteso)}\n    diario «${(r.pagina[0] || '—').slice(0, 220)}»\n    avviso «${r.avvisi[0] || '—'}»` : r.motivo}`);
    f.push(...giudica('saluto', r1), ...giudica('silenzio', r2));
    esito[braccio] = f;
    for (const m of f) console.log('  ✗ ' + m);
    if (!f.length) console.log('  ✓ tutto verde');
  }
} finally { await browser.close(); srv.close(); }
const verdeOk = esito.verde && esito.verde.length === 0;
const rossoBocciato = esito.rosso && esito.rosso.length > 0;
console.log(`\nverde: ${verdeOk ? 'PASSA' : 'BOCCIATO'} · rosso (__CPM_NO_G889): ${rossoBocciato ? 'BOCCIATO come deve' : 'PASSA — il guardiano non vede il difetto'}`);
console.log(verdeOk && rossoBocciato ? '✅ arrivo-889 VERDE' : '❌ arrivo-889 ROSSO');
process.exit(verdeOk && rossoBocciato ? 0 : 1);
