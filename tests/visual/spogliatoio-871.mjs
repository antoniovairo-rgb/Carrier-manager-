#!/usr/bin/env node
/* [giro 871 · PO-1004 «Lo spogliatoio diviso», pezzo 1] GUARDIANO spogliatoio-871.
   Due senatori (nome, ruolo, anni nel club) si scontrano; scegli da che parte stare o medi; quattro episodi a una
   settimana l'uno dall'altro con effetti su intesa e fiducia del mister. Gioco vero (?cpmtest=1), tre parti:
   A) CENSIMENTO su 60 club x 12 stagioni con funzioni vere del gioco (window.__CPM_SPOGLIATOIO871). Giudice scritto qui,
      indipendente dalla formula: gli anni dichiarati di un senatore devono coincidere con la striscia di stagioni consecutive
      in cui lo stesso nome sta nella rosa (generateTeamRoster) — o superarla solo se la striscia arriva alla stagione 1;
      i due senatori sono titolari di movimento (slot 1-10), distinti, con almeno 3 anni, e nessun altro titolare ne ha piu'
      del secondo; il tema non e' mai qualcosa che il giocatore ha gia' (capitano → mai fascia; rigori/punizioni gia' suoi →
      mai quelli); stessa risposta chiamando due volte.
   B) INTERFACCIA, due carriere: «Stai con A · linea · parlo · fine» e «mediatore · cena · taccio · fine». La card mostra i
      due nomi, i ruoli e gli anni; ogni scelta avanza l'episodio (settimana +1 fra uno e l'altro); a fine storia intesa,
      fiducia e morale sono cambiati ESATTAMENTE della somma dichiarata, il diario ha 4 pagine della storia, la saga e' chiusa
      e il perdente e' quello atteso. Foto della card a 412 px in out/spogliatoio-871/.
   C) GATTO NATURALE: per il club della prova si cerca col seme una stagione in cui la storia parte e, messa la carriera su
      quella settimana, il gioco la propone da solo (sagaView), senza forzature.
   Rosso window.__CPM_NO_G871 (l'arco non esiste) → DEVE essere bocciato. «Non giudicato» = rosso.
   Uscita 0 solo se il verde passa E il rosso e' bocciato.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node spogliatoio-871.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';

const OUT = new URL('./out/spogliatoio-871/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const CLUB = { id: 'liv', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#f5f5f5', nat: '🏴', lg: 'Premier Division' };
const AP = { campDone: true, presidentModalSeason: 3, jerseyNumSeason: 3, drawSeen: 3, mercatoSeen: 3, presentSeason: 3 };
function salva(over = {}) {
  const s = 78;
  return { name: 'Guardiano Spogliatoio', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 3, week: 8, weekLived: false, age: 27, ovr: s, tutorialDone: true, position: 'CEN',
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
  await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_SPOGLIATOIO871, null, { timeout: 25000 });
  await sleep(900);
  await page.evaluate(() => { try { window.__CPM_CAREER.resolveOpening(); } catch (e) {} try { window.__CPM_CAREER.dismiss(); } catch (e) {} try { window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} });
  await sleep(700);
  return { page, errors };
}
/* A — censimento con giudice indipendente */
async function censimento(page) {
  return page.evaluate(() => {
    const S = window.__CPM_SPOGLIATOIO871;
    const clubs = (typeof CLUBS !== 'undefined' ? CLUBS : []).filter(c => c && c.id).slice(0, 60);
    const out = { club: clubs.length, accese: 0, perClub: {}, casi: 0, conSenatori: 0, anniEsatti: 0, falli: [], temi: {}, temaVietato: 0 };
    const nomiDi = (c, s) => (generateTeamRoster(c, s) || []).map(r => r && r.name);
    for (const c of clubs) for (let s = 1; s <= 12; s++) {
      out.casi++; const m = S.seme(c, s); if (m.on) { out.accese++; out.perClub[c.id] = 1; if (m.week < 5 || m.week > 13) out.falli.push(`${c.id}/${s}: settimana ${m.week} fuori da 5-13`); }
      const sen = S.senatori(c, s), sen2 = S.senatori(c, s);
      if (JSON.stringify(sen) !== JSON.stringify(sen2)) out.falli.push(`${c.id}/${s}: risposta diversa alla seconda chiamata`);
      const ros = nomiDi(c, s);
      /* striscia indipendente: quante stagioni consecutive (fino a questa) lo stesso nome sta nello stesso slot */
      const striscia = (i) => { let k = 0; for (let t = s; t >= 1; t--) { if (nomiDi(c, t)[i] === ros[i]) k++; else break; } return k; };
      const anniTit = []; for (let i = 1; i <= 10; i++) anniTit.push(S.anni(c, s, i));
      if (!sen) { const ok = anniTit.filter(a => a >= 3).length; if (ok >= 2) out.falli.push(`${c.id}/${s}: nessun senatore ma ${ok} titolari con 3+ anni`); continue; }
      out.conSenatori++;
      if (sen.length !== 2 || sen[0].nome === sen[1].nome) out.falli.push(`${c.id}/${s}: senatori non distinti`);
      for (const x of sen) {
        if (!(x.slot >= 1 && x.slot <= 10)) out.falli.push(`${c.id}/${s}: ${x.nome} non e' un titolare di movimento (slot ${x.slot})`);
        if (ros[x.slot] !== x.nome) out.falli.push(`${c.id}/${s}: ${x.nome} non sta nello slot ${x.slot} della rosa`);
        if (x.anni < 3) out.falli.push(`${c.id}/${s}: ${x.nome} con ${x.anni} anni (< 3)`);
        const st = striscia(x.slot);
        if (x.anni === st) out.anniEsatti++;
        else if (!(st === s && x.anni > st)) out.falli.push(`${c.id}/${s}: ${x.nome} dichiara ${x.anni} anni, nella rosa ne ha ${st}`);
      }
      const minSen = Math.min(sen[0].anni, sen[1].anni);
      const piu = anniTit.filter((a, j) => a > minSen && j + 1 !== sen[0].slot && j + 1 !== sen[1].slot).length;
      if (piu) out.falli.push(`${c.id}/${s}: ${piu} titolari con piu' anni del secondo senatore`);
      /* tema: mai qualcosa che il giocatore ha gia' */
      for (const pr of [{}, { isCaptain: true }, { premiPatto227: { rig: c.id } }, { isCaptain: true, premiPatto227: { rig: c.id } }, { premiPatto227: { piaz: c.id, rig: c.id } }]) {
        const d = S.dati({ club: c, season: s, ...pr });
        if (!d) { if (!(pr.isCaptain && pr.premiPatto227 && pr.premiPatto227.rig && pr.premiPatto227.piaz)) out.falli.push(`${c.id}/${s}: nessuna storia per ${JSON.stringify(pr)}`); continue; }
        out.temi[d.tema] = (out.temi[d.tema] || 0) + 1;
        const vietato = (d.tema === 'fascia' && pr.isCaptain) || (d.tema === 'rigori' && pr.premiPatto227 && pr.premiPatto227.rig === c.id) || (d.tema === 'punizioni' && pr.premiPatto227 && pr.premiPatto227.piaz === c.id);
        if (vietato) { out.temaVietato++; out.falli.push(`${c.id}/${s}: tema «${d.tema}» che il giocatore ha gia' (${JSON.stringify(pr)})`); }
      }
    }
    out.clubAccesi = Object.keys(out.perClub).length; delete out.perClub;
    out.falli = out.falli.slice(0, 12).concat(out.falli.length > 12 ? [`… e altri ${out.falli.length - 12}`] : []);
    return out;
  });
}
const testoCard = (page) => page.evaluate(() => { const d = [...document.querySelectorAll('div')].filter(x => /Lo spogliatoio · episodio \d di 4/i.test(x.innerText || '') && x.querySelector('button') && (x.innerText || '').length > 120); d.sort((a, b) => a.innerText.length - b.innerText.length); return d[0] ? d[0].innerText : null; });
async function clicca(page, re) {
  const b = page.locator('button').filter({ hasText: re }).first();
  await b.waitFor({ state: 'visible', timeout: 8000 });
  await b.click({ timeout: 8000 });
  await sleep(500);
}
/* B — interfaccia */
async function flusso(browser, port, scelte, flags, foto) {
  const { page, errors } = await apri(browser, port, salva(), flags);
  const res = { ok: false, motivo: '' };
  try {
    const f = await page.evaluate(() => window.__CPM_CAREER.forceSaga('spogliatoio'));
    if (f !== true) { res.motivo = 'forceSaga: ' + f; return res; }
    await sleep(700);
    const s0 = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    const d = s0.sagas && s0.sagas.spogliatoio && s0.sagas.spogliatoio.d; res.d = d;
    if (!d) { res.motivo = 'dati della saga assenti'; return res; }
    res.testi = [];
    for (let ep = 0; ep < 4; ep++) {
      /* il riquadro e' una fisarmonica (Card momento): chiuso mostra solo «⚔️ Lo spogliatoio»; si apre al tocco, come fa il
         giocatore. Un tocco solo per tentativo, poi si aspetta l'apertura (un secondo tocco la richiuderebbe). */
      /* [giro 878] sonda resa stabile (sul ramo del 878 era rossa 4 volte su 4, anche col 878 spento): prima di toccare si aspetta
         il disegno (un tocco su una card gia' aperta la richiude) e si tocca l'elemento piu' interno col titolo */
      await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} });
      let tx = await testoCard(page);
      for (let q = 0; q < 5 && !tx; q++) { await sleep(400); tx = await testoCard(page); }
      for (let k = 0; k < 6 && !tx; k++) {
        const okT = await page.evaluate((t) => { const L = [...document.querySelectorAll('body *')].filter(e => (e.textContent || '').trim() === t); if (!L.length) return false; const e = L[L.length - 1]; e.scrollIntoView({ block: 'center' }); e.click(); return true; }, '⚔️ Lo spogliatoio');
        if (!okT) await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} });
        for (let q = 0; q < 8 && !tx; q++) { await sleep(400); tx = await testoCard(page); }
      }
      if (!tx) { res.motivo = `card dell'episodio ${ep + 1} non trovata (non giudicato)`; res.vista = await page.evaluate(() => (document.body.innerText || '').split('\n').filter(x => /spogliatoio|episodio|mister|tempesta|capitolo/i.test(x)).join(' / ').slice(0, 300)); console.log('    a schermo: ' + res.vista + ' · sagaView ' + JSON.stringify(await page.evaluate(() => window.__CPM_CAREER.sagaView())) + ' · settimana ' + (await page.evaluate(() => window.__CPM_CAREER.snapshot().week)) + ' · saga ' + JSON.stringify(await page.evaluate(() => window.__CPM_CAREER.snapshot().sagas))); return res; }
      if (!new RegExp(`episodio ${ep + 1} di 4`, 'i').test(tx)) { res.motivo = `a schermo un altro episodio: «${tx.slice(0, 60)}»`; return res; }
      res.testi.push(tx);
      if (ep === 0 && foto) {
        const el = page.locator('div').filter({ hasText: /Volano parole grosse/ }).filter({ has: page.locator('button') }).last();
        try { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: OUT + foto }); res.foto = OUT + foto; } catch (e) { res.fotoErr = String(e.message).slice(0, 80); }
      }
      const sc = scelte[ep];
      const re = sc === 'a' ? new RegExp('Stai con ' + d.a) : sc === 'medio' ? /mediatore/ : sc === 'linea' ? /Tieni la tua linea/ : sc === 'cena' ? /cena/ : sc === 'parlo' ? /Parli chiaro/ : sc === 'taccio' ? /Decida lei/ : /Chiudi il capitolo/;
      await clicca(page, re);
      /* [giro 878] l'episodio dopo matura fra una settimana: si sposta indietro la data dell'ultimo episodio invece di far avanzare il
         calendario, che apre le finestre della settimana sopra la Home (stessa distanza per la saga, effetti identici) */
      await page.evaluate(() => { const q = window.__CPM_CAREER.snapshot(); const g = q.sagas.spogliatoio; window.__CPM_CAREER.patch({ sagas: { ...q.sagas, spogliatoio: { ...g, w: (g.w || q.week) - 1 } } }); });
      await sleep(600);
    }
    const s1 = await page.evaluate(() => window.__CPM_CAREER.snapshot());
    res.delta = { chem: s1.teamChemistry - s0.teamChemistry, trust: s1.coachTrust - s0.coachTrust, morale: s1.morale - s0.morale };
    res.saga = s1.sagas && s1.sagas.spogliatoio;
    res.diario = (s1.diary || []).filter(x => x && x.type === 'story' && /Lo spogliatoio/.test(x.headline || '')).length;
    res.perdente = await page.evaluate(([d, ch]) => window.__CPM_SPOGLIATOIO871.perdente(d, ch), [d, res.saga && res.saga.ch]);
    res.ok = true;
  } catch (e) { res.motivo = 'flusso interrotto: ' + String(e.message).slice(0, 140); }
  finally { res.errori = errors.length; await page.close(); }
  return res;
}
function giudicaFlusso(nome, r, att) {
  const f = [];
  if (!r.ok) return [`${nome}: ${r.motivo}`];
  const d = r.d, t0 = r.testi[0] || '';
  for (const x of [d.a, d.b, String(d.ra).toLowerCase(), String(d.rb).toLowerCase()]) if (!t0.includes(x)) f.push(`${nome}: la card non dice «${x}»`);
  if (!/stagioni|primo anno/.test(t0)) f.push(`${nome}: la card non dice gli anni nel club`);
  if (r.delta.chem !== att.chem || r.delta.trust !== att.trust || r.delta.morale !== att.morale) f.push(`${nome}: effetti ${JSON.stringify(r.delta)} (attesi ${JSON.stringify(att)})`);
  if (!r.saga || !r.saga.done || (r.saga.ch || []).length !== 4) f.push(`${nome}: saga non chiusa (${JSON.stringify(r.saga)})`);
  if (r.diario !== 4) f.push(`${nome}: pagine di diario ${r.diario} (attese 4)`);
  if (r.perdente !== att.perdente(d)) f.push(`${nome}: perdente ${r.perdente} (atteso ${att.perdente(d)})`);
  if (r.errori) f.push(`${nome}: errori di pagina ${r.errori}`);
  return f;
}
/* C — gatto naturale: la storia parte da sola nella settimana del seme */
async function naturale(browser, port, flags) {
  /* le altre saghe spente dai DATI (non da un interruttore): eta' 22 (niente «ragazzo»), contratto lontano (niente «rinnovo»),
     nessun capitano fra i compagni (niente «fascia") — cosi' nella settimana del seme l'unica storia possibile e' questa */
  const { page, errors } = await apri(browser, port, salva({ age: 22, contract: { duration: 3, wage: 9000, expiresAtSeason: 99 }, teammates: [] }), flags);
  try {
    const cand = await page.evaluate(([cl]) => { const L = []; for (let s = 2; s <= 14; s++) { const m = window.__CPM_SPOGLIATOIO871.seme(cl, s); if (m.on && window.__CPM_SPOGLIATOIO871.dati({ club: cl, season: s })) L.push({ s, w: m.week }); } return L; }, [CLUB]);
    if (!cand.length) return { ok: false, motivo: 'nessuna stagione col seme (non giudicato)' };
    const { s, w } = cand[0];
    await page.evaluate(([s, w]) => { window.__CPM_CAREER.patch({ season: s, week: w, sagas: {} }); }, [s, w]);
    await sleep(700);
    const v = await page.evaluate(() => window.__CPM_CAREER.sagaView());
    const fuori = await page.evaluate(([s, w]) => { window.__CPM_CAREER.patch({ season: s, week: w + 1, sagas: {} }); return true; }, [s, w]);
    await sleep(500);
    const v2 = await page.evaluate(() => window.__CPM_CAREER.sagaView());
    return { ok: true, s, w, v, v2, stagioni: cand.length, errori: errors.length };
  } catch (e) { return { ok: false, motivo: 'interrotto: ' + String(e.message).slice(0, 120) }; }
  finally { await page.close(); }
}
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const esito = {};
try {
  for (const [braccio, flags] of [['verde', []], ['rosso', ['__CPM_NO_G871']]]) {
    console.log(`— braccio ${braccio}${flags.length ? ' (' + flags.join(',') + ')' : ''}`);
    const { page, errors } = await apri(browser, port, salva(), flags);
    const c = await censimento(page); await page.close();
    console.log(`  censimento: ${c.club} club x 12 stagioni = ${c.casi} · storia accesa ${c.accese} (club ${c.clubAccesi}) · con senatori ${c.conSenatori} · anni uguali alla striscia ${c.anniEsatti} · temi ${JSON.stringify(c.temi)} · temi vietati ${c.temaVietato} · errori ${errors.length}`);
    const f = [];
    if (c.accese < c.casi * 0.2 || c.accese > c.casi * 0.5) f.push(`censimento: la storia parte in ${c.accese}/${c.casi} stagioni (atteso circa una su tre)`);
    if (c.clubAccesi < c.club * 0.9) f.push(`censimento: solo ${c.clubAccesi}/${c.club} club la vedono almeno una volta in 12 stagioni`);
    if (c.club < 40) f.push('censimento: meno di 40 club (non giudicato)');
    if (c.conSenatori < c.casi * 0.5) f.push(`censimento: senatori solo in ${c.conSenatori}/${c.casi} casi`);
    if (c.anniEsatti < 100) f.push(`censimento: solo ${c.anniEsatti} anni confrontati esattamente con la rosa (non giudicato)`);
    for (const k of ['rigori', 'fascia', 'punizioni']) if (!c.temi[k]) f.push(`censimento: tema «${k}» mai uscito (non giudicato)`);
    f.push(...c.falli.map(x => 'censimento: ' + x));
    const r1 = await flusso(browser, port, ['a', 'linea', 'parlo', 'fine'], flags, braccio === 'verde' ? 'card-412-episodio1.png' : null);
    const r2 = await flusso(browser, port, ['medio', 'cena', 'taccio', 'fine'], flags, null);
    console.log(`  con A:      ${r1.ok ? `${r1.d.a} (${r1.d.ra}, ${r1.d.ya}) vs ${r1.d.b} (${r1.d.rb}, ${r1.d.yb}) · tema ${r1.d.tema} · effetti ${JSON.stringify(r1.delta)} · diario ${r1.diario} · perdente ${r1.perdente}` : r1.motivo}`);
    console.log(`  mediatore:  ${r2.ok ? `effetti ${JSON.stringify(r2.delta)} · diario ${r2.diario} · perdente ${r2.perdente}` : r2.motivo}`);
    if (r1.testi && r1.testi[0]) console.log('  episodio 1: «' + r1.testi[0].replace(/\s+/g, ' ').slice(0, 260) + '»');
    if (r1.foto) console.log('  foto: ' + r1.foto); if (r1.fotoErr) console.log('  foto non riuscita: ' + r1.fotoErr);
    /* somme dichiarate: A · linea · parlo · fine (A vince: ha preso posizione e ha parlato) */
    f.push(...giudicaFlusso('con A', r1, { chem: -4 - 2 - 1 + 3, trust: 1 + 0 + 3, morale: 1 + 1 + 0 + 2, perdente: d => d.b }));
    /* mediatore · cena · taccio · fine (il mister decide per anzianita': vince a) */
    f.push(...giudicaFlusso('mediatore', r2, { chem: 1 + 3 + 0 + 2, trust: 2 + 0 + 1, morale: 0 + 1 + 0 + 1, perdente: d => d.b }));
    const n = await naturale(browser, port, flags);
    console.log(`  naturale:   ${n.ok ? `stagione ${n.s} settimana ${n.w} → ${JSON.stringify(n.v)} · settimana dopo → ${JSON.stringify(n.v2)} · stagioni col seme 2-14: ${n.stagioni}` : n.motivo}`);
    if (!n.ok) f.push('naturale: ' + n.motivo);
    else {
      if (!n.v || n.v.id !== 'spogliatoio' || n.v.ep !== 0) f.push(`naturale: nella settimana del seme il gioco propone ${JSON.stringify(n.v)} (attesa la storia, episodio 1)`);
      if (n.v2 && n.v2.id === 'spogliatoio') f.push('naturale: la storia parte anche fuori dalla sua settimana');
    }
    esito[braccio] = f;
    for (const m of f) console.log('  ✗ ' + m);
    if (!f.length) console.log('  ✓ tutto verde');
  }
} finally { await browser.close(); srv.close(); }
const verdeOk = esito.verde && esito.verde.length === 0;
const rossoBocciato = esito.rosso && esito.rosso.length > 0;
console.log(`\nverde: ${verdeOk ? 'PASSA' : 'BOCCIATO'} · rosso (__CPM_NO_G871): ${rossoBocciato ? 'BOCCIATO come deve' : 'PASSA — il guardiano non vede il difetto'}`);
console.log(verdeOk && rossoBocciato ? '✅ spogliatoio-871 VERDE' : '❌ spogliatoio-871 ROSSO');
process.exit(verdeOk && rossoBocciato ? 0 : 1);
