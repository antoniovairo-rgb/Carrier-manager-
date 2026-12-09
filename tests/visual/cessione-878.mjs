#!/usr/bin/env node
/* [giro 878 · PO-1004 «Lo spogliatoio diviso», pezzo 2] GUARDIANO cessione-878.
   A gennaio il senatore che ha perso lo scontro (giro 871) chiede la cessione e lascia il club, con un effetto sull'intesa.
   Gioco vero (?cpmtest=1), tre parti:
   A) ROSA, censimento su 60 club x 10 stagioni con funzioni vere (generateTeamRoster + registro __CPM_SENATORE878): registrata la
      cessione del secondo senatore nella stagione s, giudice scritto qui: le rose prima di s identiche a quelle senza cessione; da s
      a s+3 il ceduto non e' in rosa; il suo slot ha un altro nome; il nuovo arrivato dichiara (anniClub871) gli anni uguali alla
      striscia di stagioni in cui sta nello slot; gli altri slot quasi tutti invariati (dichiarato il conto).
   B) INTERFACCIA, due carriere giocate fino in fondo (4 episodi dello scontro, poi settimana 19):
      «con A · linea · parlo · fine» (vince A, il ceduto e' B, eri col vincitore) → «Lo saluti davanti a tutti»: intesa +5, morale +1;
      «con B · linea · taccio · fine» (il mister decide per anzianita', B perde, eri con lui) → «in silenzio»: intesa -4, morale -2,
      fiducia +1. Poi: il diario dice «ceduto, firma per <club>», la rosa del club non ha piu' il ceduto, e ricaricando il salvataggio
      ancora no. Prima della finestra (W18) l'episodio non c'e'.
   C) FUORI DAL CLUB: stessa storia ma giocatore passato a un altro club → a gennaio nessuna cessione.
   Rosso window.__CPM_NO_G878 → DEVE essere bocciato. «Non giudicato» = rosso. Uscita 0 solo se verde passa E rosso bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node cessione-878.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';

const OUT = new URL('./out/cessione-878/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const CLUB = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' };
const AP = { campDone: true, presidentModalSeason: 3, jerseyNumSeason: 3, drawSeen: 3, mercatoSeen: 3, presentSeason: 3 };
function salva(over = {}) {
  const s = 78;
  return { name: 'Guardiano Cessione', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: 8, weekLived: false, age: 27, ovr: s, tutorialDone: true, position: 'CEN',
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

/* A — la rosa senza il ceduto */
async function rosa(page) {
  return page.evaluate(() => {
    const S = window.__CPM_SPOGLIATOIO871, P = window.__CPM_SENATORE878;
    const clubs = (typeof CLUBS !== 'undefined' ? CLUBS : []).filter(c => c && c.id).slice(0, 60);
    const out = { casi: 0, uscito: 0, sostituito: 0, anniOk: 0, altriCambiati: 0, altriTot: 0, falli: [] };
    const nomi = (c, s) => (generateTeamRoster(c, s) || []).map(r => r && r.name);
    for (const c of clubs) for (let s = 2; s <= 10; s++) {
      P.registra([]); const sen = S.senatori(c, s); if (!sen) continue;
      const L = sen[1], slot = L.slot; const pulite = {}; for (let t = 1; t <= s + 3; t++) pulite[t] = nomi(c, t);
      P.registra([{ cl: c.id, slot, s, nome: L.nome }]); out.casi++;
      let ok = true;
      for (let t = 1; t < s; t++) if (JSON.stringify(nomi(c, t)) !== JSON.stringify(pulite[t])) { ok = false; out.falli.push(`${c.id}/${s}: la rosa della stagione ${t} (prima della cessione) e' cambiata`); }
      let fuori = true; for (let t = s; t <= s + 3; t++) if (nomi(c, t).includes(L.nome)) fuori = false;
      if (fuori) out.uscito++; else { ok = false; out.falli.push(`${c.id}/${s}: ${L.nome} ancora in rosa dopo la cessione`); }
      const nuovo = nomi(c, s)[slot];
      if (nuovo && nuovo !== L.nome) out.sostituito++; else out.falli.push(`${c.id}/${s}: slot ${slot} senza un nome nuovo`);
      for (let t = s; t <= s + 3; t++) {
        const n = nomi(c, t); let k = 0; for (let u = t; u >= 1; u--) { if (nomi(c, u)[slot] === n[slot]) k++; else break; }
        const a = S.anni(c, t, slot); if (a === k) out.anniOk++; else out.falli.push(`${c.id}/${s}: alla stagione ${t} lo slot ${slot} dichiara ${a} anni, in rosa ne ha ${k}`);
        for (let i = 0; i < n.length; i++) if (i !== slot) { out.altriTot++; if (n[i] !== pulite[t][i]) out.altriCambiati++; }
      }
    }
    P.registra([]);
    out.falli = out.falli.slice(0, 10).concat(out.falli.length > 10 ? [`… e altri ${out.falli.length - 10}`] : []);
    return out;
  });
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

/* B/C — la carriera: scontro in 4 episodi, poi gennaio */
async function flusso(browser, port, scelte, saluto, flags, opz = {}) {
  /* le altre saghe spente dai DATI (come il gatto naturale del 871): eta' 22, contratto lontano, nessun capitano fra i compagni */
  const { page, errors } = await apri(browser, port, salva({ age: 22, contract: { duration: 3, wage: 9000, expiresAtSeason: 99 }, teammates: [] }), flags);
  const res = { ok: false, motivo: '' };
  try {
    /* i «momenti di carriera» (finestre che coprono la Home al cambio di settimana) spenti dai DATI: tutti gia' vissuti */
    await page.evaluate(() => { try { window.__CPM_CAREER.patch({ momentsFired: (CAREER_MOMENTS || []).map(m => m && m.id).filter(Boolean) }); } catch (e) {} });
    await sleep(400);
    const f = await page.evaluate(() => window.__CPM_CAREER.forceSaga('spogliatoio'));
    if (f !== true) { res.motivo = 'forceSaga: ' + f; return res; }
    await sleep(700);
    const d = await page.evaluate(() => window.__CPM_CAREER.snapshot().sagas.spogliatoio.d); res.d = d;
    if (!d || !d.a) { res.motivo = 'dati dello scontro assenti (non giudicato)'; return res; }
    for (let ep = 0; ep < 4; ep++) {
      const tx = await apriCard(page, '⚔️ Lo spogliatoio', `Lo spogliatoio · episodio ${ep + 1} di 4`);
      if (!tx) { res.motivo = `episodio ${ep + 1} dello scontro non trovato (non giudicato) · sagaView ${JSON.stringify(await page.evaluate(() => window.__CPM_CAREER.sagaView()))} · a schermo «${await page.evaluate(() => (document.body.innerText || '').split('\n').filter(x => /spogliatoio|episodio|cessione/i.test(x)).join(' / ').slice(0, 200))}»`; return res; }
      const sc = scelte[ep];
      const re = sc === 'a' ? new RegExp('Stai con ' + d.a) : sc === 'b' ? new RegExp('Stai con ' + d.b) : sc === 'linea' ? /Tieni la tua linea/ : sc === 'parlo' ? /Parli chiaro/ : sc === 'taccio' ? /Decida lei/ : /Chiudi il capitolo/;
      await clicca(page, re, '⚔️ Lo spogliatoio', `Lo spogliatoio · episodio ${ep + 1} di 4`);
      /* l'episodio successivo matura dopo una settimana: invece di far avanzare il calendario (che apre le finestre della settimana)
         si sposta indietro di una settimana la data dell'ultimo episodio — per la saga e' la stessa distanza */
      await page.evaluate(() => { const q = window.__CPM_CAREER.snapshot(); const g = q.sagas.spogliatoio; window.__CPM_CAREER.patch({ sagas: { ...q.sagas, spogliatoio: { ...g, w: (g.w || q.week) - 1 } } }); });
      await sleep(500);
    }
    const sg = await page.evaluate(() => window.__CPM_CAREER.snapshot().sagas.spogliatoio);
    if (!sg || !sg.done) { res.motivo = 'scontro non chiuso (non giudicato)'; return res; }
    res.L = await page.evaluate(([d, ch]) => window.__CPM_SPOGLIATOIO871.perdente(d, ch), [d, sg.ch]);
    if (opz.altroClub) await page.evaluate(() => { const c = CLUBS.find(x => x.id !== 'liv' && x.lg === 'Premier Division') || CLUBS[0]; window.__CPM_CAREER.patch({ club: c }); });
    await page.evaluate(() => window.__CPM_CAREER.patch({ week: 18 })); await sleep(500);
    res.v18 = await page.evaluate(() => window.__CPM_CAREER.sagaView());
    await page.evaluate(() => window.__CPM_CAREER.patch({ week: 19 })); await sleep(700);
    res.v19 = await page.evaluate(() => window.__CPM_CAREER.sagaView());
    if (opz.altroClub) { res.ok = true; return res; }
    const s0 = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    res.prima = await page.evaluate(([L]) => (generateTeamRoster(window.__CPM_CAREER.snapshot().club, 3) || []).some(r => r && r.name === L), [res.L]);
    const tx = await apriCard(page, '🧳 La cessione', 'La cessione · episodio 1 di 1');
    if (!tx) { res.motivo = 'a gennaio la card della cessione non c\'e\''; return res; }
    res.testo = tx;
    if (opz.foto) { const el = page.locator('div').filter({ hasText: /chiede la cessione/ }).filter({ has: page.locator('button') }).last(); try { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: OUT + opz.foto }); res.foto = OUT + opz.foto; } catch (e) { res.fotoErr = String(e.message).slice(0, 80); } }
    await clicca(page, saluto ? /davanti a tutti/ : /senza una parola/, '🧳 La cessione', 'La cessione · episodio 1 di 1');
    await sleep(600);
    const s1 = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    res.delta = { chem: s1.teamChemistry - s0.teamChemistry, trust: s1.coachTrust - s0.coachTrust, morale: s1.morale - s0.morale };
    res.saga = s1.sagas && s1.sagas.senatore878;
    res.diario = (s1.diary || []).filter(x => x && /La cessione/.test(x.headline || '')).map(x => x.body).join(' | ');
    res.dopo = await page.evaluate(([L]) => [3, 4, 5].map(s => (generateTeamRoster(window.__CPM_CAREER.snapshot().club, s) || []).some(r => r && r.name === L)), [res.L]);
    res.rosaClub = await page.evaluate(() => (document.body.innerText || '').length);
    await page.close();
    /* ricarico il salvataggio: la cessione resta (dato salvato, non stato della pagina) */
    const r2 = await apri(browser, port, s1, flags);
    res.ricarico = await r2.page.evaluate(([L]) => (generateTeamRoster(window.__CPM_CAREER.snapshot().club, 3) || []).some(r => r && r.name === L), [res.L]);
    res.errori2 = r2.errors.length; await r2.page.close();
    res.ok = true; return res;
  } catch (e) { res.motivo = 'flusso interrotto: ' + String(e.message).slice(0, 140); return res; }
  finally { res.errori = errors.length; try { await page.close(); } catch (e) {} }
}
function giudica(nome, r, att) {
  if (!r.ok) return [`${nome}: ${r.motivo}`];
  const f = [];
  if (r.L !== att.L(r.d)) f.push(`${nome}: perdente ${r.L} (atteso ${att.L(r.d)})`);
  if (r.v18 && r.v18.id === 'senatore878') f.push(`${nome}: la cessione compare prima della finestra (W18)`);
  if (!r.v19 || r.v19.id !== 'senatore878') f.push(`${nome}: a W19 il gioco propone ${JSON.stringify(r.v19)} (attesa la cessione)`);
  if (!r.prima) f.push(`${nome}: prima della cessione ${r.L} non era in rosa (non giudicato)`);
  if (!new RegExp(r.L).test(r.testo || '') || !/mercato di gennaio/.test(r.testo || '')) f.push(`${nome}: la card non dice il nome del ceduto o il mercato di gennaio`);
  if (r.delta.chem !== att.chem || r.delta.trust !== att.trust || r.delta.morale !== att.morale) f.push(`${nome}: effetti ${JSON.stringify(r.delta)} (attesi ${JSON.stringify({ chem: att.chem, trust: att.trust, morale: att.morale })})`);
  if (!r.saga || !r.saga.done || !r.saga.d || r.saga.d.L !== r.L) f.push(`${nome}: cessione non salvata (${JSON.stringify(r.saga)})`);
  if (!/ceduto, firma per /.test(r.diario || '')) f.push(`${nome}: il diario non dice «ceduto, firma per …» («${(r.diario || '').slice(0, 80)}»)`);
  if ((r.dopo || []).some(Boolean)) f.push(`${nome}: dopo la cessione ${r.L} e' ancora in rosa (stagioni 3-5: ${JSON.stringify(r.dopo)})`);
  if (r.ricarico) f.push(`${nome}: ricaricando il salvataggio ${r.L} torna in rosa`);
  if (r.errori || r.errori2) f.push(`${nome}: errori di pagina ${r.errori}+${r.errori2}`);
  return f;
}
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const esito = {};
try {
  for (const [braccio, flags] of [['verde', []], ['rosso', ['__CPM_NO_G878']]]) {
    console.log(`— braccio ${braccio}${flags.length ? ' (' + flags.join(',') + ')' : ''}`);
    const f = [];
    const { page, errors } = await apri(browser, port, salva(), flags);
    const c = await rosa(page); await page.close();
    console.log(`  rosa: ${c.casi} cessioni provate · ceduto fuori ${c.uscito} · slot con nome nuovo ${c.sostituito} · anni del nuovo = striscia ${c.anniOk} · altri slot cambiati ${c.altriCambiati}/${c.altriTot} · errori ${errors.length}`);
    if (c.casi < 100) f.push(`rosa: solo ${c.casi} casi (non giudicato)`);
    if (c.altriCambiati > c.altriTot * 0.01) f.push(`rosa: ${c.altriCambiati}/${c.altriTot} nomi di altri slot cambiati (> 1%)`);
    f.push(...c.falli.map(x => 'rosa: ' + x));
    const r1 = await flusso(browser, port, ['a', 'linea', 'parlo', 'fine'], true, flags, { foto: braccio === 'verde' ? 'card-412-cessione.png' : null });
    const r2 = await flusso(browser, port, ['b', 'linea', 'taccio', 'fine'], false, flags);
    const r3 = await flusso(browser, port, ['a', 'linea', 'parlo', 'fine'], true, flags, { altroClub: true });
    for (const [n, r] of [['col vincitore', r1], ['col perdente', r2]]) console.log(`  ${n}: ${r.ok ? `ceduto ${r.L} · W18 ${JSON.stringify(r.v18)} · W19 ${JSON.stringify(r.v19)} · effetti ${JSON.stringify(r.delta)} · in rosa dopo ${JSON.stringify(r.dopo)} · dopo ricarico ${r.ricarico} · diario «${(r.diario || '').slice(0, 120)}»` : r.motivo}`);
    if (r1.testo) console.log('  card: «' + r1.testo.replace(/\s+/g, ' ').slice(0, 300) + '»');
    if (r1.foto) console.log('  foto: ' + r1.foto);
    console.log(`  altro club: ${r3.ok ? `W19 ${JSON.stringify(r3.v19)}` : r3.motivo}`);
    /* col vincitore (+3) e saluto (+2 intesa, +1 morale) */
    f.push(...giudica('col vincitore', r1, { L: d => d.b, chem: 5, trust: 0, morale: 1 }));
    /* col perdente (-3 intesa, -2 morale) e silenzio (-1 intesa, +1 fiducia) */
    f.push(...giudica('col perdente', r2, { L: d => d.b, chem: -4, trust: 1, morale: -2 }));
    if (!r3.ok) f.push('altro club: ' + r3.motivo); else if (r3.v19 && r3.v19.id === 'senatore878') f.push('altro club: la cessione parte anche se hai cambiato squadra');
    esito[braccio] = f;
    for (const m of f) console.log('  ✗ ' + m);
    if (!f.length) console.log('  ✓ tutto verde');
  }
} finally { await browser.close(); srv.close(); }
const verdeOk = esito.verde && esito.verde.length === 0;
const rossoBocciato = esito.rosso && esito.rosso.length > 0;
console.log(`\nverde: ${verdeOk ? 'PASSA' : 'BOCCIATO'} · rosso (__CPM_NO_G878): ${rossoBocciato ? 'BOCCIATO come deve' : 'PASSA — il guardiano non vede il difetto'}`);
console.log(verdeOk && rossoBocciato ? '✅ cessione-878 VERDE' : '❌ cessione-878 ROSSO');
process.exit(verdeOk && rossoBocciato ? 0 : 1);
