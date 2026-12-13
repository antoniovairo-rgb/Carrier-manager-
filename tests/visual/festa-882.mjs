#!/usr/bin/env node
/* [giro 882 · PO-1009 «La festa nello spogliatoio»] GUARDIANO NON-gate festa-882, GLB acceso.
   REGOLE (funzioni vere del gioco, in pagina):
     1) QUANDO   contaFesta882: vittoria in Coppa (2-1), in coppa europea (fuori 0-3), nel derby di campionato -> si';
                 vittoria di campionato non derby, pareggio o sconfitta in coppa, Nazionale, provino, Primavera -> no
     2) DECISIVO golDecisivo882: 3-1 con [compagno, avversario, tu, compagno] -> decide il tuo (2° gol dei tuoi); 1-0 servito da te -> il compagno «per X»
     3) DATI     datiFesta882: il marcatore compagno si ritrova nella rosa dal cognome; un nome che la rosa non riconosce = un compagno senza nome (mai tu)
     4) DIARIO   vocefesta882 + capFoto882: la voce ha tipo festa882, testo con avversario e minuto, foto; su 6 feste restano solo le ultime 4 foto
     5) STATICO  contaFesta882 si chiama SOLO dal «Torna alla dashboard» di LiveMatch (src/15): le partite simulate non aprono la scena
   BANCO (scena montata da sola con __CPM_APRI854 + prop `festa`, telefono 412x915), due aperture (tu marcatore · compagno marcatore):
     6) CORPI    >= 8 corpi (marcatore, eroe, ballerini, chi porta il secchio, mister), corpi inchiodati al loro punto (deriva < 0,05 m)
     7) BALLO    nel momento 0 i compagni hanno una clip di ballo in corsa (>= 4 corpi con clip DANZE882 che avanza)
     8) SECCHIO  il secchio compare sopra la testa del marcatore (bocca >= 0,15 m sopra la testa) e >= 60% delle gocce passa sulla sua testa; pozza a terra
     9) MISTER   il mister ride: testa all'indietro >= 0,15 rad nel momento 2, riga «… ride» visibile
    10) FOTO     lo scatto esiste (3-30 KB, non nero: luminanza media > 20) e la polaroid lo mostra nel momento 3
    11) DURATA   momenti 0..4 visti in ordine, fine da sola fra 7 e 8,6 s di scena; «Salta» visibile in ogni campione
    12) SALTA    terza apertura: «Salta» nel gavettone -> fine «salta» entro 1,5 s
    13) TERRA    nessuna correzione della suola oltre 1,5 m/s; la regola delle spalle (146) gira
    14) MUSICA   la scena chiede la musica della festa (AudioMgr.festa882, testimone __CPM_FES882A.chieste)
   PARTITA VERA (verde, CPM_NO_VERA=1 per saltarla): salvataggio save-190, partita giocata dal pilota, al post-partita punteggio e
     competizione della scena forzati a 2-1 in coppa (__CPM_SC882F, solo banco: il risultato registrato resta quello vero) ->
     «Torna» -> la festa -> fine -> in carriera l'ultima voce del diario e' «festa882» con la foto (data:image/jpeg).
   Rosso window.__CPM_NO_G882 = nessuna scena, nessuna voce, nessuna musica: QUANDO tutto «no», banco senza festa.
   Uso: node festa-882.mjs · CPM_SOLO=verde|rosso (parziale: non vale) · CPM_FOTO=1 foto in docs/sviluppo/giro882/ */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const SOLO = process.env.CPM_SOLO || '', FOTO = !!process.env.CPM_FOTO, VERA = !process.env.CPM_NO_VERA;
const DIR = new URL('../../docs/sviluppo/giro882/', import.meta.url).pathname; if (FOTO) fs.mkdirSync(DIR, { recursive: true });
const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
const HERO = 'Giro Prova';
const festa = (eroe) => ({ io: 2, lo: 1, tipo: 'coppa', etichetta: 'Coppa', marcEroe: eroe, marcNome: eroe ? HERO : 'Simone Leone', marcNum: eroe ? null : 8, marcInRosa: true, minuto: 78, misterNome: 'Carlo Bruni', risata: 'Il secchio stasera lo pago io!', avv: 'AC Lombarda', seme: 1 });
const props = (eroe) => ({ club: CLUB, avatarId: 2, heroNum: 9, heroName: HERO, compagni: COMP, tipo: 'festa', festa: festa(eroe), mister: { name: 'Carlo Bruni', style: 'Offensivo' } });
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();

async function pagina(NO, extra) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 }), page = await ctx.newPage();
  await installCdnRoutes(page); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([no]) => { window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); for (const k of no) window[k] = 1; }, [NO]);
  if (extra) await page.addInitScript(extra.fn, extra.arg);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await page.waitForFunction(() => document.readyState === 'complete', null, { timeout: 30000 });
  return { ctx, page, errs };
}
const visibile = (sel) => `(()=>{const b=document.querySelector('${sel}');if(!b)return false;const r=b.getBoundingClientRect();return r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&r.width>0;})()`;

async function scena(page, eroe, azione, tag) {
  const ok = await page.evaluate(p => { window.__CPM_FINE854 = null; return typeof window.__CPM_APRI854 === 'function' ? window.__CPM_APRI854(p) : 'assente'; }, props(eroe));
  if (ok !== true) return { aperta: false, motivo: 'banco: ' + ok };
  const o = { aperta: true, festa: false, campioni: 0, salta: 0, beat: [], ballo: 0, rigaMister: false, polaroid: false };
  await page.waitForFunction(() => window.__CPM_G854 && (window.__CPM_G854.pronta || window.__CPM_G854.errore), null, { timeout: 90000 }).catch(() => {});
  const t0 = Date.now(); let fatto = false, tClic = null; const foto = {};
  while (Date.now() - t0 < 60000) {
    const c = await page.evaluate(`(()=>{const G=window.__CPM_G854||{},D=window.__CPM_G854_DBG,f=document.querySelector('[data-cpm="frase882"]');let balla=0;
      if(D&&D.S&&D.S.ballano)for(const u of D.S.ballano){const a=u.cur;if(a&&/^rohr-(swaying-arms|hands-up-swaying|clapping-hands-up|fist-up-cheering)$/.test(a.getClip().name)&&a.isRunning()&&!a.paused&&a.time>0)balla++;}
      const im=document.querySelector('[data-cpm="foto882"] img');
      return {b:G.beat,s:G.tScena,fine:G.fine,festa:!!document.querySelector('[data-festa882="1"]'),salta:${visibile('[data-cpm="salta854"]')},balla,
        riga:f&&getComputedStyle(f).opacity>0.5?f.textContent:'',pol:!!(im&&im.src&&im.src.indexOf('data:image/jpeg')===0&&im.naturalWidth>0),
        gav:G.gav||null,foto:G.foto||null,beats:G.beats||null,polG:!!G.polaroid,corpi:G.corpi,spalle:G.spalle,piedi:G.piedi,fineS:G.fineS||null,mus:G.musica,a:window.__CPM_FES882A?window.__CPM_FES882A.chieste:0};})()`);
    if (c.beats) o.beats = c.beats; if (c.polG) o.polaroid = true;
    if (c.fine) { o.fine = c.fine; o.fineS = c.fineS; o.gav = c.gav || o.gav; o.foto = c.foto || o.foto; o.spalle = c.spalle; o.piedi = c.piedi; o.a = c.a; break; }
    o.campioni++; if (c.salta) o.salta++; o.festa = o.festa || c.festa; if (c.b != null && o.beat[o.beat.length - 1] !== c.b) o.beat.push(c.b);
    if (c.b === 0) o.ballo = Math.max(o.ballo, c.balla); if (c.b === 2 && /ride/.test(c.riga)) o.rigaMister = true; if (c.b === 3 && c.pol) o.polaroid = true;
    o.corpi = c.corpi; o.gav = c.gav; o.foto = c.foto; o.spalle = c.spalle; o.piedi = c.piedi; o.a = c.a;
    if (FOTO && tag !== 'salta') for (const [k, ok2] of [['1-ballo', c.b === 0 && c.s > 0.8 && c.s < 1.8], ['2-gavettone', c.b === 1 && c.s > 3.35 && c.s < 3.9], ['3-mister', c.b === 2 && c.s > 5.3 && c.s < 5.9], ['4-foto-campione', false]]) if (ok2 && !foto[k]) { foto[k] = 1; await page.screenshot({ path: DIR + `882-${tag}-${k}.jpg`, type: 'jpeg', quality: 80 }); }
    if (azione === 'salta' && !fatto && c.b === 1) { fatto = true; await page.evaluate(() => { window.__T882 = null; document.addEventListener('click', () => { if (window.__T882 == null) window.__T882 = performance.now(); }, { capture: true, once: true }); }); await page.click('[data-cpm="salta854"]'); tClic = await page.evaluate(() => window.__T882); }/* l'ora del clic la prende la pagina: l'attesa di page.click e' della sonda, non del gioco */
    await sleep(120);
  }
  if (tClic) o.dopoClic = (o.fine && o.fine.pn) ? +((o.fine.pn - tClic) / 1000).toFixed(2) : null;
  return o;
}

async function banco(NO) {
  const out = {}; const { ctx, page, errs } = await pagina(NO);
  try {
    out.regole = await page.evaluate((HERO) => { const X = window.__CPM_882; if (!X) return null;
      const pro = { proStatus: 'pro', club: { id: 'x1' } }, f = (cx, h, a, casa, p, opp) => !!X.conta({ context: cx, player: p || pro, result: { homeScore: h, awayScore: a, isHome: casa }, oppId: opp || 'y' });
      /* un derby vero dal registro del gioco */
      let dA = null, dB = null; try { const k = Object.keys(DERBIES)[0]; if (k) { const [a, b] = k.split('-'); dA = a; dB = b; } } catch (e) {}
      const proD = { proStatus: 'pro', club: { id: dA } };
      const quando = { coppa21: f('cup', 2, 1, true), euroFuori03: f('euro_ko', 3, 0, false), sconfittaFuori: f('cup', 1, 5, false), vittoriaFuori51: f('cup', 5, 1, false),/* [giro 940] il punteggio e' gia' dal lato dell'eroe */ derby: dA ? f('career', 1, 0, true, proD, dB) : 'nessun derby',
        campionato: f('career', 3, 0, true), coppaPari: f('cup', 1, 1, true), coppaPersa: f('cup', 0, 2, true), naz: f('national', 2, 0, true), provino: f('trial', 2, 0, true), primavera: f('cup', 2, 0, true, { proStatus: 'u18' }) };
      const ev1 = [{ min: 10, type: 'goal', txt: '⚽ Gol di Leone' }, { min: 30, type: 'opp_goal', txt: '😨 Gol di Rossi' }, { min: 55, type: 'player_goal', txt: "⚽ Tuo gol al 55'" }, { min: 80, type: 'goal', txt: '⚽ Gol di Riva' }];
      const ev2 = [{ min: 64, type: 'player_assist', txt: "🎯 Assist per Conti al 64'" }];
      const decisivo = { a: X.gol(ev1, 3, 1), b: X.gol(ev2, 1, 0) };
      const rosa = [{ name: HERO, num: 9 }, { name: 'Davide Conti', num: 4 }, { name: 'Simone Leone', num: 8 }];
      const d = { io: 1, lo: 0, tipo: 'coppa', coppa: 'Coppa', derby: null };
      const dati = { comp: X.dati({ name: HERO, season: 2, week: 5 }, rosa, d, ev2, 'Carlo Bruni', 2, 5, 'AC Lombarda'), ignoto: X.dati({ name: HERO }, rosa, d, [{ min: 5, type: 'goal', txt: '⚽ Gol di un compagno' }], null, 2, 5, '') };
      const v = X.voce({ season: 2, week: 5 }, { ...dati.comp, foto: 'data:image/jpeg;base64,AAAA' });
      const sei = Array.from({ length: 6 }, (_, i) => ({ type: 'festa882', week: i, foto: 'data:image/jpeg;base64,' + i })).concat([{ type: 'story', week: 9 }]);
      const cap = X.capFoto(sei).map(e => !!e.foto);
      return { quando, decisivo, dati, voce: v, cap, T: X.T }; }, HERO);
    out.statico = await page.evaluate(() => null);
    out.tu = await scena(page, true, null, 'tu');
    out.comp = await scena(page, false, null, 'compagno');
    out.salta = await scena(page, true, 'salta', 'salta');
    if (FOTO) {/* la polaroid a tempo di scena fermo (__CPM_FERMA854, solo banco): a 2x il momento di 0,8 s cade fra due campioni */
      await page.evaluate(p => { window.__CPM_FERMA854 = 6.75; window.__CPM_APRI854(p); }, props(true));
      await page.waitForFunction(() => window.__CPM_G854 && window.__CPM_G854.polaroid, null, { timeout: 90000 }).catch(() => {}); await sleep(1500);
      await page.screenshot({ path: DIR + '882-tu-4-foto.jpg', type: 'jpeg', quality: 80 }); await page.evaluate(() => { window.__CPM_FERMA854 = null; });
    }
  } catch (e) { out.motivo = String(e.message).slice(0, 200); }
  out.errs = errs; await ctx.close();
  return out;
}

function statico() {
  const s15 = fs.readFileSync(new URL('../../src/15-live-match.jsx', import.meta.url), 'utf8');
  const altri = ['src/18-career-app.jsx', 'src/17-home-create-offers.jsx', 'src/14-motore-possesso.jsx'].filter(f => fs.existsSync(new URL('../../' + f, import.meta.url))).map(f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8'));
  const chiamate15 = (s15.match(/contaFesta882\(\{/g) || []).length, altrove = altri.reduce((n, t) => n + (t.match(/contaFesta882\(/g) || []).length, 0);
  const nelFine = /const handleEnd=\(\)=>\{[\s\S]{0,4000}contaFesta882\(\{/.test(s15);
  return { chiamate15, altrove, nelFine };
}

async function vera() {
  const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
  const v = {};
  const { ctx, page, errs } = await pagina([], { fn: s => { window.__CPM_FESTA882 = 1; window.__CPM_SC882F = { homeScore: 2, awayScore: 1, isHome: true, context: 'cup' }; localStorage.setItem('cpm-match-speed', '2'); if (!localStorage.getItem('cpm-v3')) localStorage.setItem('cpm-v3', JSON.stringify(s)); }, arg: SAVE });
  try {
    await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    v.diarioPrima = await page.evaluate(() => (window.__CPM_CAREER.snapshot().diary || []).length);
    v.play = await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const fase = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 30; k++) { if (await page.evaluate(() => typeof window.__CPM_PHASE === 'function')) break; await sleep(500); }
    await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 882, policy: 'seeded', tickMs: 300 }));
    const tE = Date.now(); while (Date.now() - tE < 420000) { v.fase = await fase(); if (v.fase === 'ended' || await page.$('[data-cpm="spogliatoio854"]')) break; await sleep(1500); }
    await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false)).catch(() => {});
    v.ended = v.fase === 'ended';
    if (!(await page.$('[data-cpm="spogliatoio854"]'))) { for (let k = 0; k < 6; k++) { await page.evaluate(() => { const b = document.querySelector('[data-cpm="post-continua-v2"]') || document.querySelector('[data-cpm="salta200"]'); if (b) b.click(); }); await sleep(800); if (await page.$('[data-cpm="spogliatoio854"]')) break; } }
    v.scena = !!(await page.$('[data-cpm="spogliatoio854"][data-festa882="1"]'));
    v.sc = await page.evaluate(() => window.__CPM_SC882 || null);
    await page.waitForFunction(() => !!window.__CPM_FINE882, null, { timeout: 60000 }).catch(() => {});
    v.fine = await page.evaluate(() => window.__CPM_FINE882 || null);
    await sleep(3000);
    v.voce = await page.evaluate(() => { try { const d = window.__CPM_CAREER.snapshot().diary || []; const e = d.filter(x => x && x.type === 'festa882').pop(); return e ? { body: e.body, foto: !!(e.foto && e.foto.indexOf('data:image/jpeg') === 0), kb: e.foto ? +(e.foto.length / 1024).toFixed(1) : 0, n: d.length } : null; } catch (e) { return 'err ' + e.message; } });
  } catch (e) { v.motivo = String(e.message).slice(0, 200); }
  v.errs = errs; await ctx.close();
  v.ok = !!(v.scena && v.fine && v.fine.come === 'fine' && v.fine.foto && v.voce && v.voce.foto && /Gavettone/.test(v.voce.body || '') && !(errs || []).length);
  return v;
}

function giudica(b, st) {
  const R = []; const add = (n, ok, m) => R.push({ n, ok: !!ok, m });
  const g = b.regole || {}, q = g.quando;
  add('QUANDO', q && q.coppa21 && q.euroFuori03 && q.derby === true && q.vittoriaFuori51 && !q.sconfittaFuori && !q.campionato && !q.coppaPari && !q.coppaPersa && !q.naz && !q.provino && !q.primavera, JSON.stringify(q));
  const d = g.decisivo;
  add('DECISIVO', d && d.a && d.a.eroe === true && d.a.min === 55 && d.b && d.b.eroe === false && d.b.nome === 'Conti' && d.b.min === 64, JSON.stringify(d));
  const da = g.dati;
  add('DATI', da && da.comp.marcEroe === false && da.comp.marcNome === 'Davide Conti' && da.comp.marcNum === 4 && da.comp.minuto === 64 && da.ignoto.marcEroe === false && da.ignoto.marcNome === null, JSON.stringify(da ? { c: [da.comp.marcNome, da.comp.marcNum, da.comp.minuto], i: [da.ignoto.marcEroe, da.ignoto.marcNome] } : null));
  add('DIARIO', g.voce && g.voce.type === 'festa882' && /AC Lombarda/.test(g.voce.body) && /64'/.test(g.voce.body) && /Davide Conti/.test(g.voce.body) && g.voce.foto && JSON.stringify(g.cap) === JSON.stringify([false, false, true, true, true, true, false]), JSON.stringify({ body: g.voce && g.voce.body, cap: g.cap }));
  add('STATICO', st.chiamate15 === 1 && st.altrove === 0 && st.nelFine, JSON.stringify(st));
  const sc = [b.tu || {}, b.comp || {}];
  add('CORPI', sc.every(o => o.festa && o.corpi >= 8 && o.gav && o.gav.deriva < 0.05), sc.map(o => `festa ${o.festa} corpi ${o.corpi} deriva ${o.gav && o.gav.deriva}`).join(' · '));
  add('BALLO', sc.every(o => o.ballo >= 4), sc.map(o => o.ballo).join('/'));
  add('SECCHIO', sc.every(o => o.gav && o.gav.secchio && o.gav.sopraTesta >= 0.15 && o.gav.gocce > 0 && o.gav.sullaTesta >= 0.6 * o.gav.gocce && o.gav.pozza >= 0.3), sc.map(o => JSON.stringify(o.gav && { su: o.gav.sopraTesta, g: o.gav.gocce, t: o.gav.sullaTesta, p: o.gav.pozza, m: o.gav.maniD })).join(' · '));
  add('MISTER', sc.every(o => o.gav && o.gav.ride >= 0.15 && o.rigaMister), sc.map(o => `${o.gav && o.gav.ride} rad · riga ${o.rigaMister}`).join(' · '));
  add('FOTO', sc.every(o => o.foto && o.foto.kb >= 3 && o.foto.kb <= 30 && o.foto.lum > 20 && o.polaroid), sc.map(o => JSON.stringify(o.foto) + ' polaroid ' + o.polaroid).join(' · '));
  add('DURATA', sc.every(o => JSON.stringify(o.beats) === '[0,1,2,3,4]' && o.fine && o.fine.come === 'fine' && o.fineS >= 7 && o.fineS <= 8.6 && o.campioni > 0 && o.salta === o.campioni), sc.map(o => `${JSON.stringify(o.beats)} (campionati ${JSON.stringify(o.beat)}) fine ${o.fine && o.fine.come} a ${o.fineS}s · salta ${o.salta}/${o.campioni}`).join(' · '));
  const z = b.salta || {};
  add('SALTA', z.fine && z.fine.come === 'salta' && z.dopoClic != null && z.dopoClic <= 1.5, `fine ${z.fine && z.fine.come} dopo ${z.dopoClic}s`);
  add('TERRA', sc.every(o => o.piedi && o.piedi.n === 0 && o.spalle > 0), sc.map(o => `scatti ${o.piedi && o.piedi.n} max ${o.piedi && o.piedi.max} m/s spalle ${o.spalle}`).join(' · '));
  add('MUSICA', sc.every(o => o.a >= 1), sc.map(o => o.a).join('/'));
  add('ERRORI', !(b.errs || []).length, JSON.stringify((b.errs || []).slice(0, 3)));
  return R;
}

const esiti = {}; const st = statico();
for (const [nome, NO] of [['verde', []], ['rosso', ['__CPM_NO_G882']]]) {
  if (SOLO && SOLO !== nome && SOLO !== 'vera') continue; if (SOLO === 'vera') break;
  const b = await banco(NO), r = giudica(b, st);
  esiti[nome] = { r, verde: r.every(x => x.ok) };
  fs.mkdirSync('out/g882', { recursive: true }); fs.writeFileSync(`out/g882/${nome}.json`, JSON.stringify({ b, r }, null, 1));
}
if (VERA && (!SOLO || SOLO === 'verde' || SOLO === 'vera')) esiti.vera = await vera();
await browser.close(); srv.close();
if (esiti.vera) console.log(`PARTITA VERA: ${esiti.vera.ok ? 'VERDE' : 'ROSSO'} ${JSON.stringify(esiti.vera).slice(0, 700)}`);
for (const nome of ['verde', 'rosso']) { const e = esiti[nome]; if (!e) continue; console.log(`\n── braccio ${nome}: ${e.verde ? 'VERDE' : 'ROSSO'}`); for (const x of e.r) console.log(`  ${x.ok ? '✓' : '✗'} ${x.n.padEnd(9)} ${String(x.m).slice(0, 320)}`); }
const ROSSI = ['QUANDO', 'CORPI', 'SECCHIO', 'FOTO'];
const ok = esiti.verde && esiti.verde.verde && esiti.rosso && ROSSI.every(n => !esiti.rosso.r.find(x => x.n === n).ok) && (!VERA || (esiti.vera && esiti.vera.ok));
console.log(SOLO ? `\nfesta-882: corsa parziale (${SOLO}), non vale` : `\nfesta-882: ${ok ? 'PASS (verde VERDE · rosso ROSSO su ' + ROSSI.join('/') + (VERA ? ' · partita vera VERDE' : ' · partita vera NON girata') + ')' : 'FAIL'}`);
process.exit(SOLO ? 0 : (ok ? 0 : 1));
