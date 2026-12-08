#!/usr/bin/env node
/* [giro 476 · PO-706, 28/11 «nella partita 2D metti un pulsante per passare ai momenti salienti e viceversa!»] GUARDIANO del passaggio
   a caldo fra campo 2D con la cronaca e soli momenti salienti — `npm run passaggio-476`.
   Stesso salvataggio, stessa settimana, stesso pilota seedato, corpi accesi (GLB), telefono 390x844 (tocco, deviceScaleFactor 2):
     R) riferimento: la partita intera in 2D, senza toccare niente;
     P) la stessa partita con QUATTRO passaggi fatti col pulsante (data-cpm="salienti476"), da un osservatore dentro la pagina:
        1. gioco fluido, minuto >= 10: 2D -> salienti;
        2. introduzione della prima scena dopo il 10': salienti -> 2D (cambio a scena in corso);
        3. gioco fluido, minuto >= 50: 2D -> salienti;
        4. SCELTA (hl_choose) della prima scena dopo il 50': salienti -> 2D (cambio durante la scelta).
   Controlli (P):
     A pulsante presente in gioco fluido e nelle scene, area di tocco >= 44x44, etichetta che dice il verso;
     B tutti e quattro i passaggi fatti; dopo 1 e 3 il velo dei salienti copre il campo e il minuto corre a lotti (<= 400 ms reali per
       minuto); dopo 2 e 4, al ritorno in gioco fluido, niente velo, campo 2D disegnato e minuto a orologio (>= 600 ms per minuto);
     C a scena in corso il cambio non la interrompe: 150 ms dopo il tocco la fase e' la stessa (intro / scelta) e il pulsante dice
       «dopo la scena»; la scelta si chiude comunque con un esito;
     D minuto e punteggio continui: campionati ogni 5 ms in tutta la partita, mai all'indietro; al tocco il minuto dopo e' >= quello prima
       e il punteggio e' lo stesso;
     E sequenza identica: libro mastro (senza ts/t, come i giri 161/166; npd compreso dal giro 756) e risultato uguali a R, partita arrivata al fischio.
   ROSSO (window.__CPM_NO_G476): il pulsante non c'e' -> A e B devono cadere (partita fermata al 20': basta).
   «Non giudicato» (partita non finita, pagina che non monta, zero scene) = rosso. Verde e rosso stampati per ultimi.
   CPM_FOTO_476=<cartella> salva le tre foto (2D col pulsante · primo highlight 3D dopo il tocco · ritorno al 2D). */
import fs from 'node:fs';
import path from 'node:path';
import { apriCarriera166, apriPrompt166, gioca166, seq166, sleep } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const NOME = process.env.CPM_G476_NOME || 'Collaudo Salienti', SEME = +(process.env.CPM_G476_SEME || 7300);
const FOTO = process.env.CPM_FOTO_476 || '';
const VP = { width: 390, height: 844 };
const INIT = { __CPM_NO_G229: true, __CPM_NO_G246: true };

/* osservatore dentro la pagina: campiona minuto e punteggio, fa i quattro tocchi nei punti dichiarati */
const OSSERVA = () => {
  const O = window.__O476 = { serie: [], tocchi: [], err: [], piano: 0, tScena: null };
  const cl = () => (window.__CPM_CLOCK ? window.__CPM_CLOCK() : (window.__CPM_BALL3 ? ((window.__CPM_BALL3() || {}).c | 0) : null));
  const sc = () => { const x = window.__CPM_SCORE && window.__CPM_SCORE(); return x ? [x.home | 0, x.away | 0] : null; };
  let ult = '', fP = null, sceneDopo10 = 0, sceneDopo50 = 0;
  /* [giro 789 · PO-999] il tratto 3 e' il tempo fra il tocco 3 e il tocco 4. Misurato su main (seme 7300, banco): tocco 3 al 50', scena d'apertura dinamica
     (_finestra879, non quella del calendario __CPM_HLTIMES) gia' al 51' → tocco 4 un minuto dopo, ~3 s di parete di cui quasi nessun campione in «playing»
     (in salienti un minuto dura ~30 ms): «velo - campo -». Non e' il gioco: la sonda ASPETTAVA un tratto lungo invece di provocarlo. Ora il tocco 4 aspetta
     la prima scelta con almeno 6 minuti di gioco fluido in salienti dopo il tocco 3 (pl789 = minuti distinti campionati in «playing»); le scene
     intermedie passano da sole, come fra i tocchi 1 e 2. */
  let pl789 = 0, mUlt789 = null;
  const tocca = (n) => { const b = document.querySelector('[data-cpm="salienti476"]'); const f = window.__CPM_PHASE ? window.__CPM_PHASE() : null;
    if (!b) { O.err.push('pulsante assente al tocco ' + n + ' (fase ' + f + ')'); return false; }
    const r = b.getBoundingClientRect(); const pr = { n, f, min: cl(), score: sc(), modoPrima: b.getAttribute('data-modo'), etichetta: (b.getAttribute('aria-label') || ''), area: [Math.round(r.width), Math.round(r.height)], t: performance.now() };
    b.click(); O.tocchi.push(pr);
    setTimeout(() => { const b2 = document.querySelector('[data-cpm="salienti476"]'); pr.dopo = { f: window.__CPM_PHASE ? window.__CPM_PHASE() : null, min: cl(), score: sc(), modo: b2 && b2.getAttribute('data-modo'), testo: b2 ? ((b2.textContent || '') + ' ' + (b2.getAttribute('aria-label') || '')).trim() : null };/* [giro 503] dal giro 490 nelle scene il tasto e' solo icona: quello che dice lo dice l'aria-label */ }, 150);
    return true; };
  const iv = setInterval(() => { try {
    const f = window.__CPM_PHASE ? window.__CPM_PHASE() : null, m = cl(), s = sc();
    const k = f + '|' + m + '|' + (s ? s.join('-') : '');
    if (k !== ult) { ult = k; O.serie.push([performance.now() | 0, f, m, s ? s[0] : null, s ? s[1] : null, !!document.querySelector('[data-cpm="solo-166-velo"]'), !!document.querySelector('[data-cpm="campo2d"]')]); }
    if (O.piano === 3 && f === 'playing' && m != null && m !== mUlt789) { mUlt789 = m; pl789++; }
    if (f !== fP) { if (f === 'hl_intro' && m > 10) sceneDopo10++; if (f === 'hl_intro' && m > 50) sceneDopo50++; fP = f; }
    if (O.piano === 0 && f === 'playing' && m >= 10) { if (tocca(1)) O.piano = 1; else O.piano = 9; }
    else if (O.piano === 1 && f === 'hl_intro' && sceneDopo10 >= 1) { if (tocca(2)) O.piano = 2; else O.piano = 9; }
    else if (O.piano === 2 && f === 'playing' && m >= 50) { if (tocca(3)) O.piano = 3; else O.piano = 9; }
    else if (O.piano === 3 && f === 'hl_choose' && sceneDopo50 >= 1 && pl789 >= 6) { if (tocca(4)) O.piano = 4; else O.piano = 9; }
    if (f === 'ended') clearInterval(iv);
  } catch (e) { O.err.push(String(e && e.message || e).slice(0, 120)); } }, 5);
};

async function partita({ rosso = false, tocchi = false, foto = false } = {}) {
  const A = await apriCarriera166({ init: rosso ? { ...INIT, __CPM_NO_G476: true } : INIT, nome: NOME, vp: VP, mobile: true, glb: true, vel: '2', dsf: FOTO ? 2 : 1 });/* [giro 503] densita' 1 (tocco e isMobile restano): a densita' 2 il gioco fluido 2D costava ~25 s di parete per minuto sul banco (rasterizzazione software delle due tele), contro ~2,5 a densita' 1 — oltre 25 min a partita; nessun controllo giudica pixel (l'area del tasto e' in px CSS). Le foto restano a densita' 2. */
  let r = { finita: false, ev: [], note: ['non aperta'] }, O = null;
  try {
    if (!A.W) return { r, O, errs: A.errs, W: null };
    await apriPrompt166(A.page);
    if (tocchi) await A.page.evaluate(OSSERVA);
    let fotoS = null; const F = [];
    if (foto && FOTO) { fs.mkdirSync(FOTO, { recursive: true });
      F.push({ nome: '2d', file: path.join(FOTO, '476-2d-pulsante.png'), quando: s => s.f === 'playing' && !s.v && s.m >= 8 && s.m < 10 });
      F.push({ nome: 'hl', file: path.join(FOTO, '476-dopo-tocco-highlight.png'), quando: s => { if (s.f === 'hl_choose' && s.m > 10 && s.m < 50) { fotoS = s.m; return true; } return false; } });
      F.push({ nome: 'ritorno', file: path.join(FOTO, '476-ritorno-2d.png'), quando: s => fotoS != null && s.f === 'playing' && !s.v && s.m >= fotoS + 3 && s.m < 50 }); }
    r = await gioca166(A.page, 'intera', { seme: SEME, tetto: +(process.env.CPM_G476_TETTO || 1500000), fermaAlMinuto: rosso ? 20 : (+process.env.CPM_G476_MISURA || 0), foto: F.length ? F : null });
    if (tocchi) O = await A.page.evaluate(() => window.__O476 || null).catch(() => null);
    if (!rosso) r.area = O && O.tocchi.length ? O.tocchi[0].area : null;
  } finally { try { await A.b.close(); } catch (e) {} try { A.srv.close(); } catch (e) {} }
  return { r, O, errs: A.errs, W: A.W };
}

/* ms reali per minuto di gioco fluido fra t0 e t1 (dalla serie) */
function passo(serie, t0, t1) { const pl = serie.filter(x => x[0] >= t0 && x[0] <= t1 && x[1] === 'playing' && x[2] != null);
  if (pl.length < 3) return null; let ms = 0, min = 0; for (let i = 1; i < pl.length; i++) { const dm = pl[i][2] - pl[i - 1][2]; if (dm > 0 && dm <= 3 && serie.indexOf(pl[i]) === serie.indexOf(pl[i - 1]) + 1) { ms += pl[i][0] - pl[i - 1][0]; min += dm; } }
  return min >= 2 ? Math.round(ms / min) : null; }

function giudica(R, P, rosso) {
  const out = []; const ok = (nome, c, info) => out.push({ nome, ok: !!c, info: info || '' });
  const O = P.O, T = (O && O.tocchi) || [], S = (O && O.serie) || [];
  ok('A pulsante presente, area >= 44x44, etichetta col verso', T.length >= 1 && T.every(t => t.area[0] >= 44 && t.area[1] >= 44) && T[0] && /salienti/i.test(T[0].etichetta) && (!T[1] || /2D/.test(T[1].etichetta)),
    T.length ? T.map(t => `${t.n}:${t.area.join('x')} «${t.etichetta}»`).join(' · ') : ('nessun tocco · ' + ((O && O.err) || []).join(' | ')));
  const modi = T.map(t => t.dopo && t.dopo.modo);
  ok('B quattro passaggi, modo giusto dopo ogni tocco', T.length === 4 && modi.join(',') === 'salienti,2d,salienti,2d', `modi dopo il tocco: ${modi.join(',') || '-'}`);
  if (rosso) return out;
  /* B: velo e passo nei tratti */
  const tr = [];
  const tFine = S.length ? S[S.length - 1][0] : 0;
  for (let i = 0; i < T.length; i++) { const t0 = T[i].t, t1 = i + 1 < T.length ? T[i + 1].t : tFine;
    /* [giro 503] il tratto comincia DOPO il campione del tocco, senza i 300 ms di margine: in modalita' salienti i minuti corrono a ~30 ms
       l'uno e la scena seguente arriva in ~290 ms (misurato sul banco e su GitHub: «velo -», tratto vuoto). Il velo c'e' dal primo
       campione dopo il tocco (+35 ms). */
    const seg = S.filter(x => x[0] > t0 && x[0] <= t1 && x[1] === 'playing');
    tr.push({ n: T[i].n, verso: T[i].dopo && T[i].dopo.modo, velo: seg.length ? seg.filter(x => x[5]).length / seg.length : null, campo: seg.length ? seg.filter(x => x[6]).length / seg.length : null, passo: passo(S, t0 + 1, t1) }); }
  /* [giro 503] le soglie (salienti <= 400 ms/min, 2D >= 600) sono di parete e sono nate col 2D al suo passo nominale (MATCH_TICK_MS 1700 a
     velocita' 2x = 850 ms/min). Sotto carico il 2D della stessa corsa va a 4.383-5.256 ms/min e il primo lotto dei salienti a 959: la
     soglia dei salienti si riporta al passo 2D MISURATO nella corsa (fattore passo2D/850, mai sotto 1). Su una macchina scarica e' 400. */
  const p2d = tr.filter(x => x.verso === '2d' && x.passo != null).map(x => x.passo), lento = p2d.length ? Math.max(1, (p2d.reduce((a, b) => a + b, 0) / p2d.length) / 850) : 1;
  const tettoSal = Math.round(400 * lento);
  const bOk = tr.length === 4 && tr.every(x => x.velo != null && x.passo != null && (x.verso === 'salienti' ? (x.velo >= 0.9 && x.passo <= tettoSal) : (x.velo <= 0.05 && x.campo >= 0.9 && x.passo >= 600)));
  ok(`B velo e passo del minuto nei tratti (salienti: velo, <= ${tettoSal} ms/min = 400 x passo 2D/850 · 2D: campo, >= 600 ms/min)`, bOk, tr.map(x => `${x.n}→${x.verso}: velo ${x.velo == null ? '-' : Math.round(x.velo * 100) + '%'} campo ${x.campo == null ? '-' : Math.round(x.campo * 100) + '%'} ${x.passo == null ? '-' : x.passo + ' ms/min'}`).join(' · '));
  const t2 = T[1], t4 = T[3];
  ok('C cambio a scena in corso non la interrompe (intro e scelta restano, «dopo la scena»)', !!t2 && !!t4 && t2.f === 'hl_intro' && t2.dopo && /hl_intro|hl_move/.test(t2.dopo.f) && /dopo la scena/i.test(t2.dopo.testo || '') && t4.f === 'hl_choose' && t4.dopo && /hl_choose|hl_result/.test(t4.dopo.f) && /dopo la scena/i.test(t4.dopo.testo || '')
    && S.some(x => x[0] > t4.t && x[1] === 'hl_result'),
    [t2, t4].filter(Boolean).map(t => `${t.n}: ${t.f}→${t.dopo && t.dopo.f} «${t.dopo && t.dopo.testo}»`).join(' · '));
  let indietro = []; for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i]; if (a[2] != null && b[2] != null && b[2] < a[2] && !/^(ceremony|ended)$/.test(b[1])) indietro.push(`min ${a[2]}→${b[2]}`);/* [giro 503] al fischio il gioco scrive il minuto 90 di proposito (src/15: cpmEv('fine',{min:90,minVero}) e return 90) e il tabellone mostra FT: in ceremony/ended il minuto non e' a schermo */ if (a[3] != null && b[3] != null && (b[3] < a[3] || b[4] < a[4])) indietro.push(`gol ${a[3]}-${a[4]}→${b[3]}-${b[4]}`); }
  const alTocco = T.map(t => t.dopo && t.dopo.min >= t.min && JSON.stringify(t.dopo.score) === JSON.stringify(t.score));
  ok('D minuto e punteggio mai all\'indietro (campioni ogni 5 ms), continui al tocco', S.length > 50 && !indietro.length && alTocco.length === 4 && alTocco.every(Boolean),
    `${S.length} campioni · indietro ${indietro.length ? indietro.slice(0, 4).join(', ') : 0} · al tocco ${T.map(t => `${t.min}'→${t.dopo && t.dopo.min}' ${JSON.stringify(t.score)}`).join(' · ')}`);
  const a = JSON.stringify(seq166(R.r.ev)), b = JSON.stringify(seq166(P.r.ev));
  let diff = ''; if (a !== b) { const x = seq166(R.r.ev), y = seq166(P.r.ev); for (let i = 0; i < Math.max(x.length, y.length); i++) if (JSON.stringify(x[i]) !== JSON.stringify(y[i])) { diff = `prima differenza alla voce ${i}/${x.length}|${y.length}: ${String(JSON.stringify(x[i])).slice(0, 140)} | ${String(JSON.stringify(y[i])).slice(0, 140)}`; break; } }
  ok('E sequenza identica alla partita tutta in 2D (libro mastro e risultato), fischio raggiunto', R.r.finita && P.r.finita && R.r.ev.length > 10 && a === b && JSON.stringify(R.r.score) === JSON.stringify(P.r.score) && (P.r.scene | 0) >= 2,
    `riferimento ${R.r.ev.length} voci ${JSON.stringify(R.r.score)} ${R.r.minMax}' · passaggi ${P.r.ev.length} voci ${JSON.stringify(P.r.score)} ${P.r.minMax}' · scene ${P.r.scene} · ${a === b ? 'identiche' : diff}`);
  ok('nessun errore di pagina', !R.errs.length && !P.errs.length, [...R.errs, ...P.errs].slice(0, 3).join(' | ') || 'zero');
  return out;
}

const t0 = Date.now();
console.log(`Giro 476 · passaggio 2D <-> salienti · partita «${NOME}» seme ${SEME} · 390x844 tocco · GLB acceso`);
/* [giro 789] CPM_G476_MISURA=<minuto>: SOLO la passata con i quattro tocchi, fermata a quel minuto; stampa i tocchi e i campioni «playing» di ogni tratto, senza giudicare */
if (process.env.CPM_G476_MISURA) { const M = await partita({ tocchi: true }); const O = M.O || { tocchi: [], serie: [] }, T = O.tocchi || [];
  console.log('MISURA tocchi', JSON.stringify(T.map((t, i) => { const t1 = T[i + 1] ? T[i + 1].t : Infinity; const seg = O.serie.filter(x => x[0] > t.t && x[0] <= t1 && x[1] === 'playing'); return { n: t.n, f: t.f, min: t.min, dopo: t.dopo && t.dopo.f, playing: seg.length, minuti: seg.length ? [seg[0][2], seg[seg.length - 1][2]] : null, passo: passo(O.serie, t.t + 1, t1) }; })));
  { const q = []; let u = ''; for (const x of O.serie) if (x[0] > (T[2] ? T[2].t : 1e12) && x[1] !== u) { u = x[1]; q.push(x[1] + '@' + x[2]); } console.log('MISURA fasi dopo il tocco 3', q.join(' ')); }
  console.log('MISURA fine', O.serie.length, 'campioni · minuto max', M.r.minMax, (M.r.note || []).join('|')); process.exit(0); }
const R = await partita({}); console.log(`  riferimento: finita ${R.r.finita} · ${R.r.ev.length} voci · ${JSON.stringify(R.r.score)} · ${Math.round((R.r.tPartita || 0) / 1000)} s ${(R.r.note || []).join(' | ')}`);
const P = await partita({ tocchi: true, foto: true }); console.log(`  con i passaggi: finita ${P.r.finita} · ${P.r.ev.length} voci · ${JSON.stringify(P.r.score)} · ${Math.round((P.r.tPartita || 0) / 1000)} s ${(P.r.note || []).join(' | ')}`);
const Q = await partita({ rosso: true, tocchi: true }); console.log(`  rosso: fermata al ${Q.r.minMax}' ${(Q.r.note || []).join(' | ')}`);
try { fs.writeFileSync(path.join(process.env.CPM_G476_DUMP || 'out', 'passaggio-476.json'), JSON.stringify({ R: { r: R.r, errs: R.errs }, P: { r: P.r, O: P.O, errs: P.errs }, Q: { r: { minMax: Q.r.minMax, note: Q.r.note }, O: Q.O } })); } catch (e) {}
const V = giudica(R, P, false), X = giudica(R, Q, true);
const verde = V.length >= 6 && V.every(x => x.ok), rossoCade = (Q.r.minMax | 0) >= 15 && X.length === 2 && X.every(x => !x.ok);/* rosso giudicato solo su una partita davvero giocata */
console.log(`\nbraccio ROSSO (window.__CPM_NO_G476): devono cadere A e B`); for (const x of X) console.log(`  ${x.ok ? '✓' : '✗'} ${x.nome} — ${x.info}`);
console.log(`\nbraccio VERDE`); for (const x of V) console.log(`  ${x.ok ? '✓' : '✗'} ${x.nome} — ${x.info}`);
console.log(`\n${Math.round((Date.now() - t0) / 1000)} s · ROSSO ${rossoCade ? 'cade come deve' : 'NON cade'} · VERDE ${verde ? 'passa' : 'NON passa'}`);
console.log(verde && rossoCade ? '✅ passaggio-476 VERDE' : '❌ passaggio-476 ROSSO');
process.exit(verde && rossoCade ? 0 : 1);
