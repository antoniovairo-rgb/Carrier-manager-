#!/usr/bin/env node
/* [giro 731, PO-875] GUARDIANO DELLA SECONDA CORSA COI RIMANDATI. Niente browser, niente rete (≈ 2 s).
   Decisione PO 8/12 07:44 «Seconda corsa sullo stesso commit»: i guardiani che il trenino del giro rimanda li gioca una seconda corsa.
   A. WORKFLOW: avvio a mano con fase/ondata/sha; gruppo di concorrenza con la fase (la seconda corsa non annulla la prima); run-name
      della seconda corsa = RUN_NAME_RIM_731 (le altre corse la contano 14); il job d'esito avvia la seconda corsa con dispatches
      fase=rimandati quando lo dice prossima731; actions: write solo nel job d'esito; nessun tag/commit/push.
   B. POSTI: la seconda corsa prende min(14, 18 − occupate); le altre corse la contano 14; simulazione: seconda corsa + 0-6 giri in
      arrivo + treno → mai oltre 18; con la seconda corsa in giro un trenino di giro trova ancora 4 posti.
   C. SCELTA: gia' giudicati (verde, rosso nuovo, rosso noto) tolti; «NON GIUDICATO» rigiocato; con la mappa vera, su src/12 la prima
      corsa a 4 macchine rimanda e le ondate a 14 li esauriscono entro ONDATE_731.
   D. STATI: ondata che li chiude → «giro/rimandati-al-treno-grande» success; ne restano → failure; riassunto «trenino-giro» su TUTTO
      il commit (prima corsa + ondata); un rosso nuovo della prima corsa resta rosso nel riassunto.
   E. PROSSIMA: prima corsa con rimandati → ondata 1; ondata con progresso → ondata+1; senza progresso o oltre ONDATE → stop; commit
      superato → stop.
   Verde col verde, rosso col rosso: CPM_NO_G731=1 (= solo il trenino del 671, nessuna seconda corsa) → il guardiano DEVE uscire rosso.
     npm run giro-731 */
import fs from 'node:fs'; import path from 'node:path';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const NO = process.env.CPM_NO_G731 === '1';
const G = await import(path.join(ROOT, 'tools/giro-671.mjs')), T = await import(path.join(ROOT, 'tools/trenino-317.mjs'));
let fall = 0; const ok = (c, m) => { console.log(`${c ? '✅' : '❌'} ${m}`); if (!c) fall++; };
if (NO) console.log('(CPM_NO_G731=1: nessuna seconda corsa — il guardiano deve uscire ROSSO)');

console.log('\n== A. workflow ==');
const W = NO ? '' : fs.readFileSync(path.join(ROOT, G.WF_GIRO), 'utf8');
const codice = W.split('\n').filter(l => !l.trim().startsWith('#')).join('\n');
ok(/workflow_dispatch:\s*\n\s+inputs:[\s\S]*fase:[\s\S]*rimandati[\s\S]*ondata:[\s\S]*sha:/.test(codice), 'avvio a mano con fase (prima|rimandati), ondata, sha');
ok(/^\s+group:\s*trenino-giro-\$\{\{\s*github\.ref\s*\}\}-\$\{\{\s*inputs\.fase/m.test(codice), 'gruppo di concorrenza per ramo E fase: la seconda corsa non annulla la prima');
ok(codice.includes(`format('${G.RUN_NAME_RIM_731}`), `run-name della seconda corsa comincia con «${G.RUN_NAME_RIM_731}» (cosi' le altre corse la contano ${G.TETTO_RIM_731})`);
ok(/piano[^\n]*--fase[^\n]*--ondata[^\n]*--sha/.test(codice), 'il piano riceve fase, ondata e sha');
ok(/if:\s*steps\.stati\.outputs\.rilancia == '1'/.test(codice) && /actions\/workflows\/trenino-giro-671\.yml\/dispatches[^\n]*inputs\[fase\]=rimandati[^\n]*inputs\[ondata\][^\n]*inputs\[sha\]/.test(codice), 'il job d\'esito avvia la seconda corsa (dispatches fase=rimandati, ondata, sha) quando prossima731 lo dice');
const jobs = codice.split('\njobs:')[1] || '', testa = codice.split('\njobs:')[0] || '';
ok(!/actions:\s*write/.test(testa) && (jobs.match(/actions:\s*write/g) || []).length === 1 && /esito:[\s\S]*actions:\s*write/.test(jobs), 'actions: write solo nel job d\'esito');
ok(!/git (tag|push|commit)\b|gh release|refs\/tags/.test(codice), 'nessun tag, commit o push');

console.log('\n== B. posti ==');
const LIM = G.MACCHINE_671 - G.RISERVA_671;
ok(G.posti731(0) === 14 && G.posti731(4) === 14 && G.posti731(8) === 10 && G.posti731(18) === 0, `posti della seconda corsa con 0/4/8/18 occupate: ${[0, 4, 8, 18].map(G.posti731).join('/')} (attesi 14/14/10/0)`);
const rim = { path: G.WF_GIRO, titolo: `${G.RUN_NAME_RIM_731} (ondata 1) sviluppo/x`, jobs: [{ status: 'in_progress' }] };
ok(G.occupate671([rim]) === G.TETTO_RIM_731, `una seconda corsa in giro conta ${G.occupate671([rim])} macchine (attese ${G.TETTO_RIM_731})`);
ok(G.posti671(G.occupate671([rim])) === 4, `con la seconda corsa in giro un trenino di giro trova ${G.posti671(G.occupate671([rim]))} posti (attesi 4)`);
let peggio = 0;
for (const treno of [false, true]) for (let n = 0; n <= 6; n++) {
  const altri = treno ? [{ path: G.WF_TRENO, jobs: [{ status: 'in_progress' }] }] : [];
  const pr = G.posti731(G.occupate671(altri)), corse = [...altri, ...(pr ? [rim] : [])]; let vere = (treno ? G.TETTO_TRENO_671 : 0) + pr;
  for (let i = 0; i < n; i++) { const p = G.posti671(G.occupate671(corse)); vere += p; corse.push({ path: G.WF_GIRO, jobs: [{ status: 'in_progress' }] }); }
  peggio = Math.max(peggio, vere); }
ok(!NO && peggio <= LIM, `seconda corsa + treno sì/no + 0-6 giri: al massimo ${peggio} macchine ≤ ${LIM}`);

console.log('\n== C. scelta ==');
const S = (g, state, description) => ({ context: 'giro/' + g, state, description });
const prima = [S('b', 'failure', 'NON GIUDICATO (vale come rosso)'), S('a', 'success', 'verde · 12 s'), S('b', 'success', 'verde'),/* l'API: dal piu' recente → b NON giudicato */
  S('c', 'failure', 'ROSSO nuovo'), S('d', 'success', 'rosso noto (ROSSI-DICHIARATI di main)'), S('e', 'failure', 'NON GIUDICATO (vale come rosso)'),
  { context: 'giro/rimandati-al-treno-grande', state: 'failure', description: 'NON GIUDICATI 3 ...' }, { context: 'trenino-giro', state: 'failure', description: 'x' }];
const gg = G.giudicati731(prima);
ok(['a', 'c', 'd'].every(n => gg.has(n)) && !gg.has('b') && !gg.has('e') && !gg.has('rimandati-al-treno-grande') && gg.size === 3, `gia' giudicati: ${[...gg].join(',') || '—'} (attesi a,c,d; b ed e si rigiocano)`);
{ const mappa = T.leggiMappa(fs.readFileSync(path.join(QUI, 'ci-runner.mjs'), 'utf8')), pkg = JSON.parse(fs.readFileSync(path.join(QUI, 'package.json'), 'utf8'));
  const DUR = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/governo/DURATE-GUARDIANI.json'), 'utf8')).voci;
  const s12 = T.scegli({ toccati: ['src/12-three-match-view.jsx', 'CARRIER-MANAGER-AV.html'], mappa, mappaBase: mappa, pkg, pkgBase: pkg });
  const g12 = G.guardianiGiro671(s12, pkg.scripts, T.fuoriTreno360) || [];
  let t = G.taglia671(s12, g12, DUR, 4), stati = t.gioca.map(n => S(n, 'success', 'verde')), ondate = 0, resto = t.rimandati.length;
  console.log(`   src/12: ${g12.length} scelti, prima corsa a 4 macchine ${t.gioca.length} giocati, ${t.rimandati.length} rimandati`);
  while (resto > 0 && ondate < G.ONDATE_731) {
    const giu = G.giudicati731(stati), da = g12.filter(n => !giu.has(n)), p = G.posti731(0);
    if (!p) break; const tt = G.taglia671(s12, da, DUR, p); ondate++;
    stati = [...tt.gioca.map(n => S(n, 'success', 'verde')), ...stati]; resto = tt.rimandati.length;
    console.log(`   ondata ${ondate}: ${da.length} da giudicare, ${tt.gioca.length} giocati su ${p} macchine, ${resto} restano`); }
  ok(!NO && t.rimandati.length > 0 && resto === 0 && ondate <= G.ONDATE_731, `src/12: i ${t.rimandati.length} rimandati sono tutti giudicati in ${ondate} ondate (tetto ${G.ONDATE_731})`); }

console.log('\n== D. stati della seconda corsa ==');
const esito = { per_guardiano: { b: { classe: 'verde' }, e: { classe: 'verde' } } };
const chiusa = G.statiDaEsito(esito, { fase: 'rimandati', ondata: 1, guardiani: ['b', 'e'], rimandati: [], scoperti: [], prima });
const r = x => chiusa.find(y => y.context === x) || {};
ok(r('giro/rimandati-al-treno-grande').state === 'success', `ondata che li chiude: rimandati → ${r('giro/rimandati-al-treno-grande').state || 'assente'} «${r('giro/rimandati-al-treno-grande').description || ''}»`);
ok(r('trenino-giro').state === 'failure' && /1 rossi nuovi/.test(r('trenino-giro').description) && /3 verdi/.test(r('trenino-giro').description), `riassunto sul commit intero: ${r('trenino-giro').state} «${r('trenino-giro').description}» (c della prima corsa resta rosso)`);
const pulita = G.statiDaEsito(esito, { fase: 'rimandati', ondata: 2, guardiani: ['b', 'e'], rimandati: [], scoperti: [], prima: prima.filter(x => x.context !== 'giro/c') }).at(-1);
ok(pulita.state === 'success' && /0 non giudicati/.test(pulita.description), `senza rossi nuovi il commit diventa verde: ${pulita.state} «${pulita.description}»`);
const aperta = G.statiDaEsito({ per_guardiano: { b: { classe: 'verde' } } }, { fase: 'rimandati', ondata: 1, guardiani: ['b'], rimandati: ['e'], scoperti: [], prima });
ok(aperta.find(x => x.context === 'giro/rimandati-al-treno-grande')?.state === 'failure' && aperta.at(-1).state === 'failure', 'ne restano: rimandati e riassunto failure');
ok([...chiusa, ...aperta].every(x => x.description.length <= 140), 'descrizioni entro 140 caratteri');

console.log('\n== E. prossima ondata ==');
const P = G.prossima731;
ok(P({ fase: 'prima', ondata: 1, rimandati: 109, giudicatiOra: 77 }).rilancia === true, 'prima corsa con rimandati → parte la seconda corsa');
ok(P({ fase: 'rimandati', ondata: 1, rimandati: 20, giudicatiOra: 60 }).ondata === 2, 'ondata con progresso → ondata 2');
ok(!NO && P({ fase: 'rimandati', ondata: 1, rimandati: 20, giudicatiOra: 0 }).rilancia === false, 'ondata senza progresso → stop (niente giri a vuoto)');
ok(!NO && P({ fase: 'rimandati', ondata: G.ONDATE_731, rimandati: 5, giudicatiOra: 5 }).rilancia === false, `oltre ${G.ONDATE_731} ondate → stop`);
ok(!NO && P({ fase: 'prima', ondata: 1, rimandati: 9, giudicatiOra: 9, superato: true }).rilancia === false && P({ fase: 'prima', ondata: 1, rimandati: 0, giudicatiOra: 9 }).rilancia === false, 'commit superato o niente rimandati → stop');

console.log(`\n${fall ? '❌ ROSSO' : '✅ VERDE'} — giro-731: ${fall} controlli falliti${NO ? ' (braccio rosso: atteso ROSSO)' : ''}`);
process.exit(fall ? 1 : 0);
