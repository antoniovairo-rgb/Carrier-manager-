#!/usr/bin/env node
/* [giro 671, PO-865] GUARDIANO DEL TRENINO DEL GIRO AL PUSH. Niente browser, niente rete (≈ 3 s).

   A. WORKFLOW (.github/workflows/trenino-giro-671.yml): parte al push di sviluppo/** e claude/** (mai lavoro/**, prova/**, main);
      concorrenza PER RAMO con annullo; max-parallel dal piano; solo lettura sui contenuti (nessun contents: write, nessun tag,
      nessun commit/push); stati del commit con statuses: write; senza posti i guardiani non partono; ROSSI-DICHIARATI letti da main.
   B. POSTI (tools/giro-671.mjs): mai piu' di 4 per corsa, mai dentro i 2 posti riservati del giro 514. Simulazione: con il treno
      appena partito (solo il job del piano) e da 0 a 6 giri che arrivano uno dopo l'altro, le macchine vere a regime stanno sempre
      in 20 − 2. Braccio rosso interno sempre giocato: contando solo i job vivi (il treno nel piano vale 1) si sfora.
   C. STATI: verde → success · rosso nuovo → failure · rosso noto → success «rosso noto» · non giudicato e guardiano scelto senza riga
      → failure · file scoperti → failure · riassunto «trenino-giro» success solo se pulito.
   D. SCELTA: con la mappa vera, un giro su src/16 gioca la sua riga + le sentinelle; un giro che tocca un file scoperto (lib/harness)
      NON diventa mappa intera: righe toccate + sentinelle, e il file e' dichiarato.
   E. COSTANTI legate: tetto del treno = TETTO_GRANDE/TETTO_TRENINO di ci-treno-308; riserva = RISERVA514 di deploy-326.
   F. PIANO VERO sul ramo corrente (senza rete: una macchina sola, dichiarato).

   Verde col verde e rosso col rosso: CPM_NO_G671=1 = trenino del giro 317 portato pari pari (workflow letto da origin/main, dove non
   esiste; posti ignorati; non giudicati e rossi noti verdi; file scoperti taciuti) → il guardiano DEVE uscire rosso.
     npm run giro-671 */
import fs from 'node:fs'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const NO = process.env.CPM_NO_G671 === '1';
const G = await import(path.join(ROOT, 'tools/giro-671.mjs')), T = await import(path.join(ROOT, 'tools/trenino-317.mjs'));
let fall = 0; const ok = (c, m) => { console.log(`${c ? '✅' : '❌'} ${m}`); if (!c) fall++; };
if (NO) console.log('(CPM_NO_G671=1: trenino del giro 317 sui giri — il guardiano deve uscire ROSSO)');
const leggi = rel => { if (!NO) return fs.readFileSync(path.join(ROOT, rel), 'utf8'); try { return execFileSync('git', ['show', `origin/main:${rel}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };

/* ------------------------------------------------ A. workflow */
console.log('\n== A. il workflow del giro ==');
const W = leggi(G.WF_GIRO);
ok(W.length > 0, `${G.WF_GIRO} presente`);
const testa = W.split('\njobs:')[0];
const rami = ((testa.match(/push:\s*\n\s+branches:\s*\[([^\]]*)\]/) || [])[1] || '').split(',').map(x => x.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
ok(JSON.stringify(rami) === JSON.stringify(G.RAMI_671), `push su ${JSON.stringify(rami)} (attesi ${JSON.stringify(G.RAMI_671)}; mai lavoro/**, prova/**, main: li giudica il treno)`);
const conc = testa.match(/^concurrency:\s*\n\s+group:\s*([^\n#]+?)\s*\n\s+cancel-in-progress:\s*(\S+)/m) || [];
ok(/\$\{\{\s*github\.ref\s*\}\}/.test(conc[1] || '') && conc[2] === 'true' && !/treno-guardiani/.test(conc[1] || ''), `concorrenza per ramo con annullo: «${conc[1] || 'assente'}» cancel-in-progress ${conc[2] || '-'} (separata dal treno)`);
ok(/max-parallel:\s*\$\{\{\s*fromJSON\(needs\.piano\.outputs\.paralleli/.test(W), 'max-parallel dai posti del piano');
ok(/^permissions:\s*\n\s+contents:\s*read/m.test(testa) && !/contents:\s*write/.test(W), 'solo lettura sui contenuti (nessun contents: write)');
const codice = W.split('\n').filter(l => !l.trim().startsWith('#')).join('\n');
ok(!/git (tag|push|commit)\b|gh release|refs\/tags/.test(codice), 'nessun tag, nessun commit, nessun push (ogni tag v* pubblica su Play; il rilascio e\' del treno)');
ok(/statuses:\s*write/.test(W) && /giro-671\.mjs stati/.test(W), 'stati del commit scritti dal job d\'esito (statuses: write)');
ok(/if:\s*needs\.piano\.outputs\.posti != '0'/.test(W), 'senza posti i guardiani non partono');
ok(/git show origin\/main:docs\/governo\/ROSSI-DICHIARATI\.json/.test(W), 'rossi noti letti da ROSSI-DICHIARATI di main');
ok(/continue-on-error:\s*true/.test(W) && /esegui/.test(W), 'un guardiano rosso non fa fallire la corsa (niente mail «Run failed»)');

/* ------------------------------------------------ B. posti */
console.log('\n== B. posti: mai oltre 4, mai dentro i 2 riservati ==');
const LIM = G.MACCHINE_671 - G.RISERVA_671;
ok(G.posti671(0) === 4 && G.posti671(16) === 2 && G.posti671(18) === 0 && G.posti671(30) === 0, `posti con 0/16/18/30 occupate: ${[0, 16, 18, 30].map(G.posti671).join('/')} (attesi 4/2/0/0)`);
const corsaTreno = fase => ({ path: G.WF_TRENO, jobs: fase === 'piano' ? [{ status: 'in_progress', name: 'Piano' }] : Array.from({ length: 30 }, (_, i) => ({ status: i < 18 ? 'in_progress' : 'queued', name: 'p' + i })) });
const corsaGiro = () => ({ path: G.WF_GIRO, jobs: [{ status: 'in_progress', name: 'Piano del trenino del giro' }] });
const simula = (treno, nGiri) => { const altri = treno ? [corsaTreno('piano')] : [], presi = [];
  for (let i = 0; i < nGiri; i++) { const p = G.posti671(G.occupate671([...altri, ...presi.map(corsaGiro)])); presi.push(p); }
  const vere = (treno ? G.TETTO_TRENO_671 : 0) + presi.reduce((a, b) => a + b, 0); return { presi, vere }; };
let peggio = 0; for (const tr of [false, true]) for (let n = 0; n <= 6; n++) { const s = simula(tr, n); peggio = Math.max(peggio, s.vere); }
ok(peggio <= LIM, `simulazione treno sì/no × 0-6 giri in arrivo: al massimo ${peggio} macchine a regime ≤ ${LIM} (restano ${G.MACCHINE_671 - peggio} posti: deploy + custode)`);
ok(JSON.stringify(simula(false, 6).presi) === JSON.stringify(NO ? [4, 4, 4, 4, 4, 4] : [4, 4, 4, 4, 2, 0]), `sei giri senza treno: posti ${JSON.stringify(simula(false, 6).presi)} (attesi [4,4,4,4,2,0])`);
ok(G.occupate671([{ path: '.github/workflows/deploy-pages.yml', jobs: [{ status: 'in_progress' }, { status: 'completed' }] }]) === 1, 'un deploy in corsa conta i suoi job vivi');
{ /* braccio rosso interno: il treno nel piano conta come 1 */
  const salva = process.env.CPM_NO_G671; process.env.CPM_NO_G671 = '1';
  const ingenuo = G.occupate671([corsaTreno('piano')]); process.env.CPM_NO_G671 = salva || ''; if (salva === undefined) delete process.env.CPM_NO_G671;
  const vere = G.TETTO_TRENO_671 + Math.max(0, Math.min(4, LIM - ingenuo));
  ok(vere > LIM, `braccio rosso interno: contando i soli job vivi il treno nel piano vale ${ingenuo} e a regime si arriva a ${vere} > ${LIM}`); }

/* ------------------------------------------------ C. stati */
console.log('\n== C. stati del commit ==');
const esito = { per_guardiano: { a: { classe: 'verde', s: 10 }, b: { classe: 'rosso_nuovo' }, c: { classe: 'rosso_noto' }, d: { classe: 'non_giudicato' } } };
const st = G.statiDaEsito(esito, { guardiani: ['a', 'b', 'c', 'd', 'e'], scoperti: [] }), di = c => st.find(x => x.context === 'giro/' + c) || {};
ok(di('a').state === 'success' && /verde/.test(di('a').description), `verde → ${di('a').state} «${di('a').description}»`);
ok(di('b').state === 'failure', `rosso nuovo → ${di('b').state}`);
ok(di('c').state === 'success' && /rosso noto/.test(di('c').description), `rosso noto → ${di('c').state} «${di('c').description}»`);
ok(di('d').state === 'failure' && /NON GIUDICATO/.test(di('d').description), `non giudicato → ${di('d').state}`);
ok(di('e').state === 'failure' && /NON GIUDICATO/.test(di('e').description), `scelto ma senza riga (parte persa) → ${di('e').state}`);
const r1 = st.at(-1); ok(r1.context === 'trenino-giro' && r1.state === 'failure', `riassunto con rossi: ${r1.state} «${r1.description}»`);
const pul = G.statiDaEsito({ per_guardiano: { a: { classe: 'verde' }, c: { classe: 'rosso_noto' } } }, { guardiani: ['a', 'c'], scoperti: [] }).at(-1);
ok(pul.state === 'success', `riassunto pulito (verdi + noti): ${pul.state} «${pul.description}»`);
const sc = G.statiDaEsito({ per_guardiano: { a: { classe: 'verde' } } }, { guardiani: ['a'], scoperti: ['tests/visual/lib/harness.mjs'] });
ok(sc.some(x => x.context === 'giro/file-non-coperti' && x.state === 'failure') && sc.at(-1).state === 'failure', 'file senza riga di mappa → «non giudicato» e riassunto failure');
const vuoto = G.statiDaEsito(null, { guardiani: ['a', 'b'], scoperti: [], posti: 0 });
ok(vuoto.filter(x => x.state === 'failure').length === 3 && /nessun posto/.test(vuoto.at(-1).description), 'nessun posto: tutti non giudicati e lo dice');
ok(st.every(x => x.description.length <= 140), 'descrizioni entro i 140 caratteri di GitHub');

/* ------------------------------------------------ D. scelta sulla mappa vera */
console.log('\n== D. scelta sulla mappa vera ==');
const mappa = T.leggiMappa(fs.readFileSync(path.join(QUI, 'ci-runner.mjs'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(QUI, 'package.json'), 'utf8'));
const s16 = T.scegli({ toccati: ['src/16-glb-corpi.jsx', 'CARRIER-MANAGER-AV.html', 'docs/sviluppo/RAPPORTO-giro999.md'], mappa, mappaBase: mappa, pkg, pkgBase: pkg });
const g16 = G.guardianiGiro671(s16, pkg.scripts, T.fuoriTreno360) || [];
ok(s16.tipo === 'trenino' && mappa.CATENE.sentinelle.every(n => !pkg.scripts[n] || g16.includes(n)), `giro su src/16: la scelta 317 da' ${g16.length} guardiani, sentinelle comprese`);
const DUR = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/governo/DURATE-GUARDIANI.json'), 'utf8')).voci;
{ const s12 = T.scegli({ toccati: ['src/12-three-match-view.jsx', 'tests/visual/giro-671.mjs', 'tests/visual/package.json'], mappa, mappaBase: mappa, pkg, pkgBase: { ...pkg, scripts: Object.fromEntries(Object.entries(pkg.scripts).filter(([k]) => k !== 'giro-671')) } });
  const g12 = G.guardianiGiro671(s12, pkg.scripts, T.fuoriTreno360) || [], t = G.taglia671(s12, g12, DUR, 4);
  const somma = (t.gioca || []).reduce((a, n) => a + ((DUR[n] && DUR[n].s) || 300), 0), propri = (t.gioca || []).includes('giro-671');
  ok(!NO && t.rimandati.length > 0 && t.gioca.length + t.rimandati.length === g12.length, `giro su src/12 (${g12.length} guardiani scelti): ${(t.gioca || []).length} giocati, ${t.rimandati.length} rimandati al treno grande e dichiarati`);
  const sent = mappa.CATENE.sentinelle.filter(n => pkg.scripts[n]);
  ok(!NO && propri && sent.every(n => t.gioca.includes(n)), 'prima il guardiano del giro, poi le sentinelle, poi il resto');
  const extra = somma - [...new Set(['giro-671', ...sent])].reduce((a, n) => a + ((DUR[n] && DUR[n].s) || 300), 0);
  ok(!NO && (somma <= 4 * G.CAPACITA_671 || extra <= 0), `capacita': ${Math.round(somma / 60)} min di banco giocati ≤ ${4 * G.CAPACITA_671 / 60} (4 macchine × ${G.CAPACITA_671 / 60} min, ~100 min di runner per parte)`);
  const sr = G.statiDaEsito({ per_guardiano: {} }, { guardiani: t.gioca || [], rimandati: t.rimandati, scoperti: [] });
  ok(sr.some(x => x.context === 'giro/rimandati-al-treno-grande' && x.state === 'failure'), 'i rimandati hanno il loro stato «non giudicato»'); }
const sh = T.scegli({ toccati: ['tests/visual/lib/harness.mjs', 'src/16-glb-corpi.jsx'], mappa, mappaBase: mappa, pkg, pkgBase: pkg });
const gh = G.guardianiGiro671(sh, pkg.scripts, T.fuoriTreno360);
ok(sh.tipo === 'completo' && Array.isArray(gh) && gh.length > 0 && g16.every(n => gh.includes(n)) && gh.length < Object.keys(pkg.scripts).length / 2, `giro con un file scoperto: ${gh ? gh.length + ' guardiani (righe toccate + sentinelle), non la mappa intera' : 'MAPPA INTERA'}`);

/* ------------------------------------------------ E. costanti legate */
console.log('\n== E. costanti legate al treno e a deploy-326 ==');
const PIANO = fs.readFileSync(path.join(QUI, 'ci-treno-308.mjs'), 'utf8'), D326 = fs.readFileSync(path.join(QUI, 'deploy-326.mjs'), 'utf8');
const tG = +((PIANO.match(/TETTO_GRANDE\s*=\s*(\d+)/) || [])[1]), tT = +((PIANO.match(/TETTO_TRENINO\s*=\s*(\d+)/) || [])[1]);
ok(G.TETTO_TRENO_671 === Math.max(tG, tT), `tetto del treno: ${G.TETTO_TRENO_671} = max(${tG}, ${tT}) di ci-treno-308`);
ok(G.RISERVA_671 === +((D326.match(/RISERVA514\s*=\s*(\d+)/) || [])[1]), `riserva: ${G.RISERVA_671} = RISERVA514 di deploy-326`);
ok(G.TETTO_671 <= 4 && G.TETTO_671 <= G.MACCHINE_671 - G.RISERVA_671, `tetto del giro ${G.TETTO_671} ≤ 4 e ≤ ${G.MACCHINE_671} − ${G.RISERVA_671}`);

/* ------------------------------------------------ F. piano vero, senza rete */
console.log('\n== F. piano vero sul ramo corrente ==');
let p = null; try { p = JSON.parse(execFileSync('node', [path.join(ROOT, 'tools/giro-671.mjs'), 'piano'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, GH_TOKEN: '', GITHUB_TOKEN: '', GITHUB_REPOSITORY: '', GITHUB_OUTPUT: '', GITHUB_STEP_SUMMARY: '' }, stdio: ['ignore', 'pipe', 'ignore'] })); } catch { }
ok(!!p && p.guardiani.length >= 17 && p.posti === 1, `piano: ${p ? `${p.guardiani.length} guardiani, ${p.posti} macchina (senza elenco delle corse: prudente), obiettivo ${p.obiettivo_s} s` : 'NON CALCOLATO'}`);

console.log(`\n${fall ? '❌ ROSSO' : '✅ VERDE'} — giro-671: ${fall} controlli falliti${NO ? ' (braccio rosso: atteso ROSSO)' : ''}`);
process.exit(fall ? 1 : 0);
