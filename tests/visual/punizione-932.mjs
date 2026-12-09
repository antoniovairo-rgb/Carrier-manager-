#!/usr/bin/env node
/* [giro 932 PO-1127 — rosso __CPM_NO_G932] GUARDIANO «LA PUNIZIONE DELL'EROE GIA' CALCIATA DAL MOTORE SI VEDE».
   Come il rigore dell'eroe gia' calciato (giro 204) e la punizione del compagno (giro 926): quando la scena della punizione dell'eroe
   trova il piazzato gia' calciato dal motore (ramo «gia' calciato» del giro 191, src/15), invece di sparire si apre la scena di sola
   visione della punizione (vis926Da: punto del fallo fuori area, barriera, portiere, esito del motore) con l'EROE battitore.

   (A) browser, GLB ACCESO, telefono 412x915: la scena si apre con lo strumento di collaudo __CPM_VIS926_FORCE(esito,x,y,ty,eroe=true)
       (stesso costruttore del gioco). Testimone __CPM_PUN926 (src/12, a fine fotogramma, corpi DISEGNATI).
       VERDE per ogni esito (gol, parata, fuori, barriera):
         - battitore = l'eroe in tutti i campioni (kmHero), disegnato a meno di 1,2 u dal pallone quando parte il volo, in quadro prima
           del calcio; il suo corpo 3D suona la clip «kick» (peso >= 0,3) fra la rincorsa e il volo;
         - barriera di 4 corpi a 7,7-9,7 u dal pallone, punto fuori dall'area disegnata;
         - il pallone arriva dove dice il motore (stesse regole di punizione-926);
         - in pagina «CALCIO DI PUNIZIONE», la stella ⭐ col nome dell'eroe e l'esito scritto uguale al motore.
       ROSSO __CPM_NO_G932: aperta la stessa scena, il battitore 3D NON e' l'eroe (torna un compagno) e in pagina nessuna stella.
   (B) gioco vero, ramo provocato: partite del giro 204 (sonda-rigore-139, salvataggio s12 col premio, strumento
       __CPM_PROVA_GIACALCIATO204 = niente ponte: il motore calcia il piazzato prima che la scena si apra) con CPM_K=0 (nessun rigore:
       restano le punizioni). Giudica ogni punizione dell'eroe trovata gia' calciata (testimone __CPM_PUN932M, src/15):
       VERDE: tutte aperte in scena di sola visione. Se nelle partite il ramo non si presenta, (B) e' dichiarato NON ESERCITATO (non rosso:
       il ramo e' raro per costruzione, il ponte del giro 191 lo previene) e il giudizio resta (A).
       ROSSO: le stesse punizioni chiuse («rosso»).
   Uso: node punizione-932.mjs · CPM_SOLO=verde|rosso · CPM_SOLO_BANCO=1 (solo A) · CPM_B_NOMI=a,b (partite di B). */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, openMatch, matchPhase, sleep } from './lib/harness.mjs';

const SOLO = process.env.CPM_SOLO || '';
const OUT = process.env.CPM_TMP || '/tmp';
const CASI = [
  { e: 'goal', x: 79, y: 56, ty: 47 }, { e: 'saved', x: 78, y: 44, ty: 53 },
  { e: 'wide', x: 76, y: 50, ty: 40 }, { e: 'blocked', x: 79, y: 52, ty: 50 },
];
const ESITO_TXT = { goal: 'GOOOL!', saved: 'PARATO!', blocked: 'BARRIERA!', wide: 'FUORI!', post: 'PALO!' };
const NOME = 'Pun932';
const fuoriArea = (x, z) => x < 32.1 - 0.05 || Math.abs(z) > 20.16 + 0.05;

async function braccio(rosso) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const pg = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(pg);
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await pg.addInitScript((r) => { window.__CPM_GLB = true; if (r) window.__CPM_NO_G932 = 1; }, rosso);
  await openMatch(pg, port, { name: NOME });
  const t0 = Date.now(); while (Date.now() - t0 < 60000 && (await matchPhase(pg)) !== 'playing') await sleep(400);
  const glb = await pg.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  const out = [];
  for (const c of CASI) {
    let ph = await matchPhase(pg); const t1 = Date.now(); while (ph !== 'playing' && Date.now() - t1 < 30000) { await sleep(400); ph = await matchPhase(pg); }
    await pg.evaluate(() => { window.__CPM_PUN926 = []; });
    const ap = await pg.evaluate((q) => (window.__CPM_VIS926_FORCE ? window.__CPM_VIS926_FORCE(q.e, q.x, q.y, q.ty, true) : 'manca'), c);
    const dom = []; const tS = Date.now();
    while (Date.now() - tS < 6200) {
      dom.push(await pg.evaluate(() => { const v = document.querySelector('[data-cpm="visione204"]'); return v ? v.innerText.replace(/\s+/g, ' ') : null; }));
      await sleep(250);
    }
    out.push({ c, ap, W: await pg.evaluate(() => window.__CPM_PUN926 || []), dom });
  }
  await b.close(); srv.close();
  return { glb, errs, out };
}

function giudica(r, rosso) {
  const righe = []; let ok = true;
  if (!r.glb) { righe.push('❌ GLB spento: la misura non vale'); ok = false; }
  if (r.errs.length) { righe.push(`❌ errori in pagina: ${r.errs.join(' | ')}`); ok = false; }
  for (const { c, ap, W, dom } of r.out) {
    const stella = dom.some(d => d && d.includes('⭐') && d.toUpperCase().includes(NOME.toUpperCase()));
    const racconto = dom.some(d => d && /CALCIO DI PUNIZIONE/.test(d));
    const esitoDom = (dom.filter(d => d && /!/.test(d)).pop() || '').match(/(GOOOL|PARATO|BARRIERA|FUORI|PALO)!/);
    const nome = `${c.e} da [${c.x},${c.y}]`;
    if (!W.length) { righe.push(`❌ ${rosso ? 'rosso ' : ''}${nome}: NON GIUDICATO (nessun campione, apertura ${JSON.stringify(ap)})`); ok = false; continue; }
    const eroeSempre = W.every(w => w.kmHero), eroeMai = W.every(w => !w.kmHero);
    if (rosso) { const visto = eroeMai && !stella; righe.push(`${visto ? '✅' : '❌'} rosso ${nome}: battitore eroe in ${W.filter(w => w.kmHero).length}/${W.length} campioni · stella in pagina ${stella ? 'si' : 'no'}`); ok = ok && visto; continue; }
    const mot = [];
    const sp = W[0].spot; const pre = W.filter(w => w.u < 1.1); const volo = W.filter(w => w.u >= 1.1 && w.u <= 1.1 + w.fd); const dopo = W.filter(w => w.u > 1.1 + w.fd + 0.3);
    if (!eroeSempre) mot.push(`battitore eroe solo in ${W.filter(w => w.kmHero).length}/${W.length} campioni`);
    if (!fuoriArea(sp[0], sp[1])) mot.push(`punto in area ${JSON.stringify(sp)}`);
    if (pre.length < 2) mot.push(`prima del calcio solo ${pre.length} campioni`);
    if (pre.some(w => Math.hypot(w.ball[0] - sp[0], w.ball[2] - sp[1]) > 0.05)) mot.push('il pallone si muove prima del calcio');
    const m0 = pre[pre.length - 1] || W[0]; const muro = (m0.muro || []).filter(Boolean);
    const dm = muro.map(q => Math.hypot(q.x - sp[0], q.z - sp[1]));
    if (muro.length !== 4 || dm.some(v => v < 7.7 || v > 9.7)) mot.push(`barriera ${muro.length} a ${dm.map(v => v.toFixed(2)).join('/')} u`);
    if (!pre.length || !pre.every(w => w.inq && w.inq.k)) mot.push(`eroe fuori quadro prima del calcio in ${pre.filter(w => !(w.inq && w.inq.k)).length}/${pre.length}`);
    const kc = volo[0] && volo[0].km ? Math.hypot(volo[0].km.x - sp[0], volo[0].km.z - sp[1]) : null;
    if (kc == null || kc > 1.2) mot.push(`eroe al calcio a ${kc == null ? 'n.d.' : kc.toFixed(2)} u dal pallone`);
    const clip = W.filter(w => w.u >= 0.6 && w.u <= 1.1 + w.fd + 0.2 && w.kg === 'kick' && w.kgw >= 0.3);
    if (!clip.length) mot.push(`clip «kick» dell'eroe mai vista (clip viste: ${[...new Set(W.map(w => w.kg))].join(',')})`);
    /* l'eroe resta dove ha calciato */
    const kDopo = dopo.filter(w => w.km).map(w => Math.hypot(w.km.x - sp[0], w.km.z - sp[1])); const kMax = kDopo.length ? Math.max(...kDopo) : null;
    if (kMax != null && kMax > 1.5) mot.push(`eroe dopo il calcio a ${kMax.toFixed(2)} u dal punto`);
    const fin = dopo[dopo.length - 1] || W[W.length - 1]; const bx = fin.ball[0], bz = Math.abs(fin.ball[2]);
    if (c.e === 'goal' && !(bx > 48.6 && bz <= 3.3)) mot.push(`gol non in rete ${JSON.stringify(fin.ball)}`);
    if (c.e === 'saved' && !(bx < 48.4 && bz <= 3.3)) mot.push(`parata non davanti alla linea ${JSON.stringify(fin.ball)}`);
    if (c.e === 'wide' && !(bz > 3.6)) mot.push(`fuori non largo ${JSON.stringify(fin.ball)}`);
    if (c.e === 'blocked' && W.some(w => w.ball[0] > 40)) mot.push('barriera non colpita');
    if (!racconto) mot.push('nessun racconto «CALCIO DI PUNIZIONE»');
    if (!stella) mot.push('nessuna ⭐ col nome dell\'eroe');
    if (!esitoDom || esitoDom[0] !== ESITO_TXT[c.e]) mot.push(`esito scritto «${esitoDom ? esitoDom[0] : '—'}»`);
    ok = ok && !mot.length;
    righe.push(`${mot.length ? '❌' : '✅'} ${nome}: eroe battitore ${W.filter(w => w.kmHero).length}/${W.length} · al calcio ${kc == null ? 'n.d.' : kc.toFixed(2)} u · clip kick in ${clip.length} campioni · dopo il calcio max ${kMax == null ? '—' : kMax.toFixed(2)} u · barriera ${dm.map(v => v.toFixed(1)).join('/')} · fine ${JSON.stringify(fin.ball)} · «${esitoDom ? esitoDom[0] : '—'}»${mot.length ? ' · ' + mot.join('; ') : ''}`);
  }
  return { ok, righe };
}

/* (B) ramo provocato nel gioco vero */
const NOMI_B = (process.env.CPM_B_NOMI || 'p932-1,p932-2,p932-3').split(',');
const giocaB = (rosso) => new Promise((ok) => { const f = `${OUT}/punizione-932-${rosso ? 'rosso' : 'verde'}.json`; try { fs.unlinkSync(f); } catch (e) {}
  const p = spawn('node', ['sonda-rigore-139.mjs'], { env: { ...process.env, CPM_NOMI: NOMI_B.join(','), CPM_PAR: String(NOMI_B.length), CPM_K: '0', CPM_PROD: '1', CPM_PROVA204: '1', CPM_OUT: f, CPM_PIAZ: '1', CPM_ROSSO932: rosso ? '1' : '' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', d => { log += d; }); p.stderr.on('data', d => { log += d; });
  p.on('close', () => { let J = null; try { J = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) {} ok({ J, log }); }); });
function giudicaB(r, rosso) {
  const res = (r.J && r.J.res) || []; if (!res.length) return { ok: false, righe: [`❌ (B) nessun risultato dalla sonda: ${r.log.slice(-400)}`] };
  const M = res.flatMap(x => (x.pun932 || []).map(q => ({ ...q, p: x.nome })));
  const errs = res.reduce((a, x) => a + (x.errs | 0), 0);
  if (!M.length) return { ok: errs === 0, righe: [`${errs ? '❌' : '⚪'} (B) ${rosso ? 'rosso ' : ''}NON ESERCITATO: nessuna punizione dell'eroe trovata gia' calciata in ${res.length} partite (errori in pagina ${errs}) — giudica (A)`] };
  const bad = M.filter(q => rosso ? (q.aperta || q.perche !== 'rosso') : !q.aperta);
  return { ok: !bad.length && errs === 0, righe: [`${bad.length || errs ? '❌' : '✅'} (B) ${rosso ? 'rosso ' : ''}${M.map(q => `${q.p} ${q.min}' ${q.ult && q.ult.nome} ${q.ult && q.ult.esito} ${q.aperta ? 'aperta' : 'no(' + q.perche + ')'}`).join(', ')} · errori ${errs}`] };
}

let tutto = true;
for (const rosso of [false, true]) {
  if (SOLO && SOLO !== (rosso ? 'rosso' : 'verde')) continue;
  const [r, rb] = await Promise.all([braccio(rosso), process.env.CPM_SOLO_BANCO ? Promise.resolve(null) : giocaB(rosso)]);
  const g = giudica(r, rosso);
  console.log(`--- (A) banco, braccio ${rosso ? 'rosso __CPM_NO_G932' : 'verde'} (GLB ${r.glb ? 'acceso' : 'spento'}) ---`); for (const x of g.righe) console.log(x);
  tutto = tutto && g.ok;
  if (rb) { const gb = giudicaB(rb, rosso); for (const x of gb.righe) console.log(x); tutto = tutto && gb.ok; }
}
console.log(tutto ? '✅ punizione-932 verde (e il rosso si vede)' : '❌ punizione-932 rosso');
process.exit(tutto ? 0 : 1);
