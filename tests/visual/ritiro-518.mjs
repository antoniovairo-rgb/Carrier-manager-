#!/usr/bin/env node
/* [giro 518 · PO-739 «Migliorare le scene 3d del ritiro, scenetta troppo ripetitiva e mancano diversi dettagli (es. Cartelloni pubblicitari,
   qualche spettatore, ecc, ecc). Evitare scroll!»] GUARDIANO ritiro-518 — `npm run ritiro-518`. Gioca il racconto vero del ritiro (GLB acceso).
   VERDE (nessuna bandiera):
     S  scene diverse: sul racconto naturale (412x838) ogni pagina ha una scena diversa e una FIRMA diversa, misurata dal testimone
        __CPM_R518 sui corpi (zona del gruppo · repertorio delle clip · attori visibili · oggetti di scena), non sull'id; e con le scene
        forzate (__CPM_R518_FORZA, solo banco) tutte e dieci le scene hanno firme diverse fra loro e dalla foto.
     A  arredi: cartelloni >= 8, spettatori >= 12, due panchine, gazebo, tribunetta, borracce, il preparatore; nel quadro: cartelloni su
        almeno meta' delle pagine col campo vivo, spettatori su almeno due.
     N  niente scorrimento a 412x838 · 375x762 (= testo al 110%) · 360x780: su ogni pagina, «La tua risposta» compresa, nessun elemento del
        racconto fuori dalla finestra (sopra o sotto), nessuna scheda che scorre dentro, nessuno scorrimento orizzontale, ogni tasto >= 44 px.
        375x667 si misura e si DICHIARA (non giudicato).
     E  zero errori di pagina.
   ROSSO (__CPM_NO_G518 = giro 489): deve cadere su S (stessa firma su tutte le pagine), A (nessun arredo) e N (a 375x762 la scheda di
   «La tua risposta» scorre). «Non giudicato» = rosso.
   Uso: node ritiro-518.mjs · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { percorri } from './misura-518.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(',');
const GIUDICATE = [[412, 838], [375, 762], [360, 780]], DICHIARATA = [375, 667];
const FORZA = ['corsa', 'coni', 'scatti', 'stretching', 'riposo', 'tifosi', 'arrivo', 'mister', 'partitella'];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const vivi = R => R.pagine.filter(p => p.firma && p.firma.r518 && p.firma.r518.modo !== 'foto');
function giudicaScroll(R, vp, add) {
  if (!R.pagine.length) { add(`${vp}: non giudicato — nessuna pagina`); return; }
  if (R.pagine.length < 7) add(`${vp}: solo ${R.pagine.length} pagine percorse`);
  for (const p of R.pagine) { const s = p.scroll; const nome = `${vp} p${p.n + 1} «${p.firma.titolo}»`;
    if (!s) { add(`${nome}: non giudicato`); continue; }
    if (s.margine < 0 || s.top < 0) add(`${nome}: fuori dalla finestra (sopra ${s.top}, margine sotto ${s.margine})`);
    if (s.schede.length) add(`${nome}: la scheda scorre (${JSON.stringify(s.schede)})`);
    if (s.dx > 0) add(`${nome}: scorrimento orizzontale ${s.dx}px`);
    s.bott.filter(x => x.h < 44).forEach(x => add(`${nome}: tasto «${x.t}» alto ${x.h}px`)); }
  const ult = R.pagine[R.pagine.length - 1]; if (!(ult && ult.firma && /risposta/i.test(ult.firma.titolo || ''))) add(`${vp}: «La tua risposta» non raggiunta`);
}
const esiti = {};
async function braccio(nome, init) {
  const I = []; const add = m => I.push(m); const R = {};
  /* racconto naturale a 412x838: scene e firme */
  R.nat = await percorri(b, port, GIUDICATE[0], init);
  const V = vivi(R.nat);
  if (V.length < 6) add(`non giudicato — solo ${V.length} pagine col testimone`);
  const sc = V.map(p => p.firma.r518.scena), fi = R.nat.pagine.map(p => p.firma.r518 && p.firma.r518.firma);
  if (new Set(sc).size !== sc.length) add(`scene ripetute fra le pagine: ${sc.join(' · ')}`);
  if (new Set(fi).size !== fi.length) add(`firme ripetute fra le pagine: ${[...new Set(fi.filter((f, i) => fi.indexOf(f) !== i))].join(' ‖ ')}`);
  const og = V[0] && V[0].firma.r518.oggetti || {};
  if (!(og.cartelloni >= 8)) add(`cartelloni: ${og.cartelloni}`); if (!(og.spettatori >= 12)) add(`spettatori: ${og.spettatori}`);
  if (!(og.panchine >= 2 && og.gazebo >= 1 && og.tribuna >= 1 && og.borracce > 0 && og.staff >= 1)) add(`arredi mancanti: ${JSON.stringify(og)}`);
  const qC = V.filter(p => p.firma.r518.inQuadro.cartelloni > 0).length, qS = V.filter(p => p.firma.r518.inQuadro.spettatori > 0).length;
  if (qC * 2 < V.length) add(`cartelloni nel quadro solo su ${qC}/${V.length} pagine`); if (qS < 2) add(`spettatori nel quadro solo su ${qS} pagine`);
  giudicaScroll(R.nat, '412x838', add);
  /* tutte e dieci le scene (forzate) */
  R.forza = await percorri(b, port, GIUDICATE[0], { ...init, __CPM_R518_FORZA: FORZA }, null, 2200);
  const per = {}; [...R.nat.pagine, ...R.forza.pagine].forEach(p => { const r = p.firma.r518; if (r && !per[r.scena]) per[r.scena] = r.firma; });
  const ids = Object.keys(per); const fs = Object.values(per);
  if (nome === 'verde' && ids.length < 11) add(`scene viste: ${ids.length}/11 (${ids.join(',')})`);
  ids.forEach((a, i) => ids.slice(i + 1).forEach(c => { if (per[a] === per[c]) add(`scene «${a}» e «${c}» con la stessa firma (${per[a]})`); }));
  if (nome !== 'verde' && new Set(fs).size > 2) add(`(rosso) ${new Set(fs).size} firme diverse`);
  /* niente scorrimento alle altre misure */
  for (const vp of GIUDICATE.slice(1)) { const r = await percorri(b, port, vp, init, null, 1300); giudicaScroll(r, vp.join('x'), add); R[vp.join('x')] = r; }
  const dich = await percorri(b, port, DICHIARATA, init, null, 1300); R.dich = dich;
  const err = [R.nat, R.forza, dich, ...GIUDICATE.slice(1).map(v => R[v.join('x')])].flatMap(r => r.err || []); if (err.length) add(`errori di pagina: ${err.slice(0, 3).join(' | ')}`);
  console.log(`\n== ${nome.toUpperCase()}`);
  R.nat.pagine.forEach(p => console.log(`  p${p.n + 1} ${String(p.firma.titolo).padEnd(36)} ${p.firma.r518 ? p.firma.r518.scena.padEnd(11) + p.firma.r518.firma + ' · quadro ' + JSON.stringify(p.firma.r518.inQuadro) : '-'} · margine ${p.scroll && p.scroll.margine}`));
  console.log('  scene/firme:', JSON.stringify(per));
  console.log(`  375x667 (dichiarata): ${dich.pagine.map(p => `p${p.n + 1} ${p.scroll ? (p.scroll.schede.length ? 'SCORRE' : 'margine ' + p.scroll.margine) : '-'}`).join(' · ')}`);
  console.log(`  difetti (${I.length}):`); I.forEach(m => console.log('   - ' + m));
  esiti[nome] = I; return I;
}
let ok = true;
if (SOLO.includes('verde')) { const I = await braccio('verde', {}); if (I.length) ok = false; }
if (SOLO.includes('rosso')) { const I = await braccio('rosso', { __CPM_NO_G518: true });
  const S = I.some(m => /firme ripetute|scene ripetute|stessa firma/.test(m)), A = I.some(m => /cartelloni|spettatori|arredi/.test(m)), N = I.some(m => /375x762 p.*scorre/.test(m));
  console.log(`\nROSSO: cade su S ${S} · A ${A} · N(375x762) ${N}`); if (!(S && A && N)) { ok = false; console.log('  il guardiano NON vede il difetto del giro 489'); } }
await b.close(); srv.close();
console.log(ok ? '\n✅ ritiro-518 VERDE' : '\n❌ ritiro-518 ROSSO'); process.exit(ok ? 0 : 1);
