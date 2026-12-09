#!/usr/bin/env node
/* [giro 926 PO-1034 — rosso __CPM_NO_G926] GUARDIANO «LA PUNIZIONE DEL COMPAGNO SI VEDE».
   Come il rigore del compagno (giro 249, scena di sola visione del giro 204): se il motore calcia in porta una punizione della nostra
   squadra con un compagno, il cronometro si ferma ~5 s e il 3D rifa' QUEL calcio dal punto del fallo, con barriera e portiere.

   (A) browser, GLB ACCESO, telefono 412x915: dalla partita in corso si apre la scena con lo strumento di collaudo __CPM_VIS926_FORCE
       (stesso costruttore del gioco, vis926Da: il punto passa da fuoriArea343) per i cinque esiti del motore e da tre punti (centrale,
       di lato, e uno DENTRO l'area disegnata che deve uscire). Testimone __CPM_PUN926 (src/12, a fine fotogramma, pallone e corpi
       DISEGNATI — corpo GLB se visibile).
       VERDE per ogni scena:
         - pallone fermo sul punto fino al calcio, punto FUORI dall'area disegnata (x < 32,1 oppure |z| > 20,16);
         - barriera di 4 corpi disegnati, ciascuno fra 7,7 e 9,7 u dal pallone, sulla strada verso la porta (piu' vicini alla porta
           del pallone), e i 4 corpi in quadro;
         - battitore disegnato a meno di 1,2 u dal pallone quando parte il volo, pallone, battitore e porta in quadro prima del calcio;
         - il pallone arriva dove dice il motore: gol in rete (x > 48,6, |z| <= 3,3) · parato davanti alla linea (x < 48,4, |z| <= 3,3) ·
           palo (|z| fra 3,0 e 3,7) · fuori (|z| > 3,6) · barriera (fermato entro 1,5 u da un corpo della barriera, mai oltre x 40);
           nel volo verso la porta il pallone sopra la barriera e' alto almeno 2,0 (la scavalca);
         - in pagina il racconto «CALCIO DI PUNIZIONE» e poi l'esito scritto uguale al motore.
       ROSSO __CPM_NO_G926: aperta la stessa scena, il 3D non la gioca (nessun campione del testimone: torna la scena del rigore dal
       dischetto, cioe' cio' che si vedrebbe senza il ramo pun926).
   (B) partite VERE (partite-926.mjs): tre partite di carriera senza premio «piaz», nelle quali il motore fa calciare in porta una
       punizione al punizionista della Rosa (misurato: 29', 80', 91'), corpi spenti, velocita' 2.
       VERDE: almeno 2 punizioni dirette del compagno viste dal live (altrimenti NON GIUDICATO = rosso), tutte aperte in scena, ciascuna
       col racconto «CALCIO DI PUNIZIONE» in gioco fluido e l'esito scritto uguale al motore, testimone 3D con punto fuori dall'area
       disegnata e barriera di 4 a 7,7-9,7 u; partite finite senza errori in pagina.
       ROSSO __CPM_NO_G926: le stesse punizioni viste dal live e nessuna aperta («rosso»), nessun racconto di punizione.
   Uso: node punizione-926.mjs · CPM_SOLO=verde|rosso · CPM_SOLO_BANCO=1 (solo A) · CPM_FOTO=1 (foto in docs/sviluppo/giro926). */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, openMatch, matchPhase, sleep } from './lib/harness.mjs';
import { partite926 } from './partite-926.mjs';

const FOTO = !!process.env.CPM_FOTO, SOLO = process.env.CPM_SOLO || '';
const DIR_FOTO = path.join(ROOT, 'docs', 'sviluppo', 'giro926');
const CASI = [
  { e: 'goal', x: 79, y: 56, ty: 47 }, { e: 'saved', x: 78, y: 44, ty: 53 }, { e: 'post', x: 80, y: 60, ty: 46 },
  { e: 'wide', x: 76, y: 50, ty: 40 }, { e: 'blocked', x: 79, y: 52, ty: 50 },
  { e: 'saved', x: 86, y: 63, ty: 48, dentro: true },/* punto DENTRO l'area disegnata: deve uscire da fuoriArea343 */
];
const ESITO_TXT = { goal: 'GOOOL!', saved: 'PARATO!', blocked: 'BARRIERA!', wide: 'FUORI!', post: 'PALO!' };
const fuoriArea = (x, z) => x < 32.1 - 0.05 || Math.abs(z) > 20.16 + 0.05;
const d2 = (a, b) => Math.hypot(a[0] - b.x, a[1] - b.z);

async function braccio(rosso) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const pg = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(pg);
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await pg.addInitScript((r) => { window.__CPM_GLB = true; if (r) window.__CPM_NO_G926 = 1; }, rosso);
  await openMatch(pg, port, { name: 'Pun926' });
  const t0 = Date.now(); while (Date.now() - t0 < 60000 && (await matchPhase(pg)) !== 'playing') await sleep(400);
  const glb = await pg.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  const out = [];
  for (const [i, c] of CASI.entries()) {
    let ph = await matchPhase(pg); const t1 = Date.now(); while (ph !== 'playing' && Date.now() - t1 < 30000) { await sleep(400); ph = await matchPhase(pg); }
    await pg.evaluate(() => { window.__CPM_PUN926 = []; });
    const ap = await pg.evaluate((q) => (window.__CPM_VIS926_FORCE ? window.__CPM_VIS926_FORCE(q.e, q.x, q.y, q.ty) : 'manca'), c);
    const dom = []; const tS = Date.now(); let foto = 0;
    while (Date.now() - tS < 6200) {
      const d = await pg.evaluate(() => { const v = document.querySelector('[data-cpm="visione204"]'); return v ? v.innerText.replace(/\s+/g, ' ') : null; });
      dom.push(d);
      if (FOTO && !rosso && foto < 2) { const u = await pg.evaluate(() => { const W = window.__CPM_PUN926 || []; return W.length ? W[W.length - 1].u : -1; });
        if ((foto === 0 && u > 0.2) || (foto === 1 && u > 1.1 + 0.35)) { fs.mkdirSync(DIR_FOTO, { recursive: true }); await pg.screenshot({ path: path.join(DIR_FOTO, `926-${i}-${c.e}-${foto ? 'volo' : 'prima'}.png`) }); foto++; } }
      await sleep(250);
    }
    const W = await pg.evaluate(() => window.__CPM_PUN926 || []);
    out.push({ c, ap, W, dom });
  }
  await b.close(); srv.close();
  return { glb, errs, out };
}

function giudica(r, rosso) {
  const righe = []; let ok = true;
  if (!rosso && !r.glb) { righe.push('❌ GLB spento: la misura non vale'); ok = false; }
  if (r.errs.length) { righe.push(`❌ errori in pagina: ${r.errs.join(' | ')}`); ok = false; }
  for (const { c, ap, W, dom } of r.out) {
    const racconto = dom.some(d => d && /CALCIO DI PUNIZIONE/.test(d)); const esitoDom = (dom.filter(d => d && /!/.test(d)).pop() || '').match(/(GOOOL|PARATO|BARRIERA|FUORI|PALO)!/);
    const nome = `${c.e}${c.dentro ? ' (punto dentro l\'area)' : ''} da [${c.x},${c.y}]`;
    if (rosso) { const vista = W.length > 0; righe.push(`${vista ? '❌' : '✅'} rosso ${nome}: campioni della punizione ${W.length} (il 3D rifa' il vecchio rigore dal dischetto) · racconto in pagina ${racconto ? 'si' : 'no'}`); ok = ok && !vista; continue; }
    const mot = [];
    if (!W.length) { righe.push(`❌ ${nome}: NON GIUDICATO (nessun campione, apertura ${JSON.stringify(ap)})`); ok = false; continue; }
    const sp = W[0].spot; const pre = W.filter(w => w.u < 1.1); const volo = W.filter(w => w.u >= 1.1 && w.u <= 1.1 + w.fd); const dopo = W.filter(w => w.u > 1.1 + w.fd + 0.3);
    if (!fuoriArea(sp[0], sp[1])) mot.push(`punto in area ${JSON.stringify(sp)}`);
    if (pre.length < 2) mot.push(`prima del calcio solo ${pre.length} campioni`);
    if (pre.some(w => Math.hypot(w.ball[0] - sp[0], w.ball[2] - sp[1]) > 0.05)) mot.push('il pallone si muove prima del calcio');
    const m0 = pre[pre.length - 1] || W[0]; const muro = (m0.muro || []).filter(Boolean);
    const dm = muro.map(q => d2(sp, q)); const vers = muro.filter(q => q.x > sp[0]).length;
    if (muro.length !== 4) mot.push(`barriera di ${muro.length} corpi disegnati`);
    if (dm.some(v => v < 7.7 || v > 9.7)) mot.push(`barriera a ${dm.map(v => v.toFixed(2)).join('/')} u`);
    if (vers !== muro.length) mot.push('barriera non sulla strada della porta');
    if (!pre.length || !pre.every(w => w.inq && w.inq.b && w.inq.p)) mot.push('pallone o porta fuori quadro prima del calcio');
    if (!pre.every(w => w.inq && w.inq.k)) mot.push(`battitore fuori quadro prima del calcio in ${pre.filter(w => !(w.inq && w.inq.k)).length}/${pre.length} campioni`);
    if (!pre.some(w => w.inq && w.inq.m === 4)) mot.push(`barriera in quadro: ${Math.max(0, ...pre.map(w => (w.inq && w.inq.m) || 0))}/4`);
    const kc = volo[0] && volo[0].km ? Math.hypot(volo[0].km.x - sp[0], volo[0].km.z - sp[1]) : null;
    if (kc == null || kc > 1.2) mot.push(`battitore al calcio a ${kc == null ? 'n.d.' : kc.toFixed(2)} u dal pallone`);
    const fin = dopo[dopo.length - 1] || W[W.length - 1]; const bx = fin.ball[0], bz = Math.abs(fin.ball[2]);
    /* quota del pallone quando passa la distanza della barriera: interpolata fra i due campioni a cavallo (a pochi fotogrammi al secondo
       un campione esattamente sopra la barriera puo' non esserci) */
    const dMuro = dm.length ? dm.reduce((x, y) => x + y, 0) / dm.length : 8.7; let hMuro = null;
    { const S = W.filter(w => w.u >= 1.1 - 0.3 && w.u <= 1.1 + w.fd + 0.05).map(w => [Math.hypot(w.ball[0] - sp[0], w.ball[2] - sp[1]), w.ball[1]]);
      for (let k = 1; k < S.length; k++) if (S[k - 1][0] <= dMuro && S[k][0] >= dMuro && S[k][0] > S[k - 1][0]) { const t = (dMuro - S[k - 1][0]) / (S[k][0] - S[k - 1][0]); hMuro = S[k - 1][1] + (S[k][1] - S[k - 1][1]) * t; break; } }
    const arr = W.find(w => w.u >= 1.1 + w.fd) || fin; const az = Math.abs(arr.ball[2]);
    if (c.e === 'goal' && !(bx > 48.6 && bz <= 3.3)) mot.push(`gol non in rete ${JSON.stringify(fin.ball)}`);
    if (c.e === 'saved' && !(bx < 48.4 && bz <= 3.3)) mot.push(`parata non davanti alla linea ${JSON.stringify(fin.ball)}`);
    if (c.e === 'post' && !(az >= 3.0 && az <= 3.7 && arr.ball[0] > 47.8)) mot.push(`palo non sul palo ${JSON.stringify(arr.ball)}`);
    if (c.e === 'wide' && !(bz > 3.6)) mot.push(`fuori non largo ${JSON.stringify(fin.ball)}`);
    if (c.e === 'blocked') { const vic = Math.min(...muro.map(q => Math.hypot(W.filter(w => w.u >= 1.1 + w.fd - 0.05)[0]?.ball[0] - q.x, W.filter(w => w.u >= 1.1 + w.fd - 0.05)[0]?.ball[2] - q.z)));
      if (!(vic <= 1.5) || W.some(w => w.ball[0] > 40)) mot.push(`barriera non colpita (piu' vicino ${isFinite(vic) ? vic.toFixed(2) : 'n.d.'} u)`); }
    else if (hMuro == null) mot.push('nessun campione sopra la barriera (non giudicato)');
    else if (hMuro < 2.0) mot.push(`pallone sopra la barriera a ${hMuro.toFixed(2)} (non la scavalca)`);
    if (!racconto) mot.push('nessun racconto «CALCIO DI PUNIZIONE»');
    if (!esitoDom || esitoDom[0] !== ESITO_TXT[c.e]) mot.push(`esito scritto «${esitoDom ? esitoDom[0] : '—'}»`);
    const pass = mot.length === 0; ok = ok && pass;
    righe.push(`${pass ? '✅' : '❌'} ${nome}: punto ${JSON.stringify(sp)} · barriera ${dm.map(v => v.toFixed(1)).join('/')} u (${muro.filter(q => q.glb).length} GLB) · battitore al calcio ${kc == null ? 'n.d.' : kc.toFixed(2)} u · pallone sopra la barriera ${hMuro == null ? '—' : hMuro.toFixed(2)} · arrivo ${JSON.stringify(arr.ball)} · fine ${JSON.stringify(fin.ball)} · «${esitoDom ? esitoDom[0] : '—'}» · campioni ${W.length}${mot.length ? ' · ' + mot.join('; ') : ''}`);
  }
  return { ok, righe };
}

const NOMI_B = ['p926-1:2', 'p926-2:3', 'p926-3:4'];
function giudicaB(res, rosso) {
  const righe = []; let ok = true; let viste = 0;
  for (const r of res) {
    const mot = []; const M = r.m || []; viste += M.length;
    if (r.err || !(r.fine === 'ended' || r.fine === 'ceremony')) mot.push(`partita non finita (${r.err || r.fine})`);
    if (r.errs) mot.push(`errori in pagina ${r.errs}: ${(r.errTxt || []).join(' | ')}`);
    const racc = (r.vis || []).filter(v => /CALCIO DI PUNIZIONE/.test(v.txt));
    for (const q of M) {
      if (rosso) { if (q.aperta || q.perche !== 'rosso') mot.push(`${q.min}' aperta ${q.aperta} (${q.perche})`); continue; }
      if (!q.aperta) { mot.push(`${q.min}' ${q.nome} ${q.esito}: NON aperta (${q.perche})`); continue; }
      const es = racc.find(v => /!/.test(v.txt) && v.ph === 'playing' && Math.abs(+((v.txt.match(/· (\d+)'/) || [])[1]) - q.min) <= 2);
      if (!es) mot.push(`${q.min}': nessun esito scritto in gioco fluido`); else if (!es.txt.includes(ESITO_TXT[q.esito])) mot.push(`${q.min}': esito scritto «${es.txt}» contro ${q.esito}`);
      const W = (r.w || []).filter(w => w.esito === q.esito);
      if (!W.length) { mot.push(`${q.min}': nessun campione 3D`); continue; }
      const sp = W[0].spot; const pre = W.filter(w => w.u < 1.1); const mu = (pre[pre.length - 1] || W[0]).muro || [];
      const dm = mu.map(a => Math.hypot(a[0] - sp[0], a[1] - sp[1]));
      if (!fuoriArea(sp[0], sp[1])) mot.push(`${q.min}': punto in area ${JSON.stringify(sp)}`);
      if (mu.length !== 4 || dm.some(v => v < 7.7 || v > 9.7)) mot.push(`${q.min}': barriera ${dm.map(v => v.toFixed(2)).join('/')}`);
    }
    if (rosso && racc.length) mot.push(`${racc.length} racconti di punizione col rosso`);
    ok = ok && !mot.length;
    righe.push(`${mot.length ? '❌' : '✅'} ${rosso ? 'rosso ' : ''}${r.nome}: punizioni del compagno ${M.map(q => `${q.min}' ${q.esito} ${q.aperta ? 'aperta' : 'no(' + q.perche + ')'}`).join(', ') || '—'} · racconti ${racc.map(v => v.txt.replace(/^⚽ CALCIO DI PUNIZIONE · /, '')).join(' | ') || '—'}${mot.length ? ' · ' + mot.join('; ') : ''}`);
  }
  if (viste < 2) { ok = false; righe.push(`❌ NON GIUDICATO: ${viste} punizioni dirette del compagno nelle partite (ne servono 2)`); }
  return { ok, righe };
}
let tutto = true;
for (const rosso of [false, true]) {
  if (SOLO && SOLO !== (rosso ? 'rosso' : 'verde')) continue;
  const [r, rb] = await Promise.all([braccio(rosso), process.env.CPM_SOLO_BANCO ? Promise.resolve(null) : partite926(NOMI_B, { rosso, par: 3 })]);
  const g = giudica(r, rosso);
  console.log(`--- (A) banco, braccio ${rosso ? 'rosso __CPM_NO_G926' : 'verde'} (GLB ${r.glb ? 'acceso' : 'spento'}) ---`); for (const x of g.righe) console.log(x);
  tutto = tutto && g.ok;
  if (rb) { const gb = giudicaB(rb, rosso); console.log(`--- (B) partite vere, braccio ${rosso ? 'rosso __CPM_NO_G926' : 'verde'} ---`); for (const x of gb.righe) console.log(x); tutto = tutto && gb.ok; }
}
console.log(tutto ? '✅ punizione-926 verde (e il rosso si vede)' : '❌ punizione-926 rosso');
process.exit(tutto ? 0 : 1);
