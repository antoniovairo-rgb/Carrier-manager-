#!/usr/bin/env node
/* [giro 312, PO-600] GUARDIANO DEL RILASCIO AUTOMATICO (tools/rilascio-vagone-312.mjs). Niente browser, niente gioco.

   A. la DECISIONE su esiti finti: rilascia con soli rossi dichiarati; NON rilascia con un rosso nuovo, un non giudicato,
      una parte mancante, la mappa non intera, l'interruttore spento (file o variabile), il ramo mosso, nessuna unione.
   B. il PERCORSO VERO su un remoto finto (clone locale --shared, rami lavoro/prova-312 e main, [giro 338] NESSUN ramo di
      appoggio): decidi → prepara → pubblica. Si giudica cio' che arriva sul remoto: GAME_VERSION +1 con la nota, check-src
      IDENTICO sul main pubblicato, main = unione --no-ff (main precedente + lavoro) = tag annotato, lavoro avanzato di un solo
      commit, ROSSI-DICHIARATI.versione, ULTIMO-RILASCIO.json, conflitto in docs/governo risolto con main, nessun ramo nuovo.
      [giro 338] Con CPM_NO_G338=1 (percorso di prima, che pretende il ramo di appoggio) il guardiano DEVE uscire rosso. Poi: un rosso nuovo NON tocca il remoto; un ramo mosso dopo la decisione
      fa rifiutare il push atomico (nessun ramo cambia).

   Verde col verde e rosso col rosso: il caso «rosso nuovo» si gioca anche con la guardia spenta (senzaGuardia) e DEVE
   rilasciare, altrimenti il guardiano non guarda niente. Con CPM_NO_G312=1 la guardia e' spenta anche nel braccio verde:
   il guardiano deve uscire ROSSO (braccio da provare: `CPM_NO_G312=1 npm run rilascio-312` → uscita 1).

 [giro 505, PO-720] A: regola pura dei tag mancanti (tagMancanti). B4: «due versioni manuali senza tag» su un secondo remoto finto —
   il rilascio crea i due tag annotati sui commit giusti (l'ultimo «X: …» di main, non il commit di governo dopo) nello STESSO push.
   Rosso: CPM_NO_G505=1 = comportamento di prima (nessun tag) → B4 cade, uscita 1.
 [giro 559, decisione PO 04/12 «No: un giro toglie il recupero»] B4 ROVESCIATO: con le stesse due versioni manuali senza tag il
   rilascio tagga SOLO la propria versione (T+3); T+1 e T+2 restano senza tag sul remoto, il tag esistente non si tocca, nel push
   c'e' un tag solo. La regola pura del 505 (A) resta provata perche' e' il braccio rosso.
   Rosso: CPM_NO_G559=1 = recupero del giro 505 → B4 cade, uscita 1 (`npm run rilascio-312` gioca i due bracci).

     npm run rilascio-312            (≈ 20-40 s: un clone --shared, due build-src) */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const T = path.join(ROOT, 'tools/rilascio-vagone-312.mjs');
const R = await import(T);
/* [madre 22/11] versioni attese calcolate dalla base reale (prima scritte a mano 7.999.201/202: diventavano false appena main
   passava alla 7.999.201). Base = la piu' alta fra il gioco del ramo e quello di origin/main. */
const _vBase = [R.leggiVersione(fs.readFileSync(path.join(ROOT, R.FILE_VERSIONE), 'utf8'))];
try { _vBase.push(R.leggiVersione(execFileSync('git', ['show', 'origin/main:' + R.FILE_VERSIONE], { cwd: ROOT, encoding: 'utf8' }))); } catch {}
const V1 = R.prossimaVersione(_vBase.filter(Boolean)), V2 = R.prossimaVersione([V1]);

const NO = process.env.CPM_NO_G312 === '1';
let fall = 0; const ok = (c, m) => { console.log(`${c ? '✅' : '❌'} ${m}`); if (!c) fall++; };

/* ---------------------------------------------------------------- A. decisione */
const SHA = 'a'.repeat(40);
const base = () => ({ commit: SHA, guardiani: 4, verdi: 2, parti_attese: 2, parti_arrivate: 2, mappa_intera: true, rossi_nuovi: [], non_giudicati: [],
  rossi_noti: ['tpose-196'], rossi_noti_runner: ['salti-274'],
  per_guardiano: { a: { classe: 'verde' }, b: { classe: 'verde' }, 'tpose-196': { classe: 'rosso_noto' }, 'salti-274': { classe: 'rosso_noto_runner' } } });
const ctx = (o = {}) => ({ esito: base(), modo: 'auto', ramo: 'lavoro/201', sha: SHA, punta: SHA, interruttore: { attivo: true }, variabile: '', unioni: ['Unione sviluppo/giro312-x in lavoro/201'], senzaGuardia: NO, ...o });
const conEsito = f => { const e = base(); f(e); return e; };
const casi = [
  ['soli rossi dichiarati (noti + noti del runner)', ctx(), true],
  ['un rosso NUOVO', ctx({ esito: conEsito(e => { e.rossi_nuovi = ['difesa-220']; e.per_guardiano['difesa-220'] = { classe: 'rosso_nuovo' }; }) }), false],
  ['un NON GIUDICATO (tetto)', ctx({ esito: conEsito(e => { e.non_giudicati = ['nomi-219']; e.per_guardiano['nomi-219'] = { classe: 'non_giudicato' }; }) }), false],
  ['una parte mancante', ctx({ esito: conEsito(e => { e.parti_arrivate = 1; }) }), false],
  ['esito mancante', ctx({ esito: null }), false],
  ['mappa NON intera (elenco a mano)', ctx({ esito: conEsito(e => { e.mappa_intera = false; }) }), false],
  ['interruttore: file attivo=false', ctx({ interruttore: { attivo: false } }), false],
  ['interruttore: file mancante', ctx({ interruttore: null }), false],
  ['interruttore: variabile «spento»', ctx({ variabile: 'spento' }), false],
  ['ramo mosso dopo il commit provato', ctx({ punta: 'b'.repeat(40) }), false],
  ['esito di un altro commit', ctx({ esito: conEsito(e => { e.commit = 'c'.repeat(40); }) }), false],
  ['ramo non lavoro/**', ctx({ ramo: 'prova/x' }), false],
  ['nessuna unione dal rilascio precedente', ctx({ unioni: [] }), false],
  ['prova: interruttore spento non ferma', ctx({ modo: 'prova', ramo: 'prova-cd/lavoro-312', interruttore: { attivo: false }, esito: conEsito(e => { e.mappa_intera = false; }) }), true],
  ['prova con rosso finto', ctx({ modo: 'prova', ramo: 'prova-cd/lavoro-312', rossoFinto: true }), false],
];
console.log(`\n== A. decisione${NO ? ' (CPM_NO_G312=1: guardia SPENTA)' : ''} ==`);
for (const [n, c, atteso] of casi) { const d = R.decidi(c); ok(d.rilascia === atteso, `${n}: ${d.rilascia ? 'rilascia' : 'fermo'} (atteso ${atteso ? 'rilascia' : 'fermo'})${d.motivi.length ? ' — ' + d.motivi[0] : ''}`); }
/* braccio rosso interno: senza guardia il rosso nuovo PASSA (prova che i casi qui sopra guardano la guardia) */
const rosso = R.decidi({ ...casi[1][1], senzaGuardia: true });
ok(rosso.rilascia === true, `braccio rosso interno: con la guardia spenta il rosso nuovo rilascerebbe (${rosso.rilascia})`);
ok(R.prossimaVersione(['7.999.200', '7.999.199', '7.999.9']) === '7.999.201', 'prossima versione: 7.999.200 → 7.999.201');
ok(R.prossimaVersione(['7.999.200', '7.999.201']) === '7.999.202', 'prossima versione: tag gia\' a 7.999.201 → 7.999.202');
const nota = R.componiNota({ versione: '7.999.201', precedente: '7.999.200', unioni: ['Unione sviluppo/a in lavoro/201', 'Unione */ x\ny in lavoro/201'], corsa: '9' });
ok(!nota.includes('*/') && !nota.includes('\n') && nota.includes('Unione sviluppo/a in lavoro/201'), 'nota su una riga, senza «*/», coi titoli delle unioni');

/* [giro 338] ripiego dichiarato: un file di governo che main non ha si legge dal ramo di appoggio, solo se esiste ancora */
{ const tab = { 'M:a': 1, 'P:a': 2, 'P:b': 3 }, leggi = (r, f) => tab[`${r}:${f}`] ?? null;
  const x1 = R.leggiConRipiego338(leggi, 'a', 'M', 'P'), x2 = R.leggiConRipiego338(leggi, 'b', 'M', 'P'), x3 = R.leggiConRipiego338(leggi, 'b', 'M', null), x4 = R.leggiConRipiego338(leggi, 'c', 'M', 'P');
  ok(x1.valore === 1 && x1.da === 'main' && x2.valore === 3 && x2.da === 'ripiego 338' && x3.valore === null && x4.valore === null,
    `[338] ripiego: main vince (${x1.da}) · manca su main → appoggio (${x2.da}) · appoggio cancellato → niente (${x3.valore}) · manca ovunque → niente (${x4.valore})`); }

/* [giro 505] regola pura dei tag mancanti */
{ const st = [
    { sha: 's0', oggetto: 'BACKLOG: x', versione: '7.999.220' },
    { sha: 's1', oggetto: '7.999.221: unione di lavoro/206 (rilascio automatico del vagone)', versione: '7.999.221' },
    { sha: 's2', oggetto: 'Governo: deroga', versione: '7.999.221' },
    { sha: 's3', oggetto: '7.999.221: risolti i segni di conflitto', versione: '7.999.221' },
    { sha: 's4', oggetto: 'Governo: 7.999.221 pubblicata a mano', versione: '7.999.221' },
    { sha: 's5', oggetto: 'Unione sviluppo/x in lavoro/207', versione: '7.999.222' },
    { sha: 's6', oggetto: 'Governo: y', versione: '7.999.222' },
    { sha: 's7', oggetto: '7.999.223: unione di lavoro/208', versione: '7.999.223' },
    { sha: 's8', oggetto: '7.999.224: unione di lavoro/209', versione: '7.999.224' }];
  const t = R.tagMancanti({ storia: st, tagEsistenti: ['7.999.220', '7.999.219'], versioneNuova: '7.999.223' });
  ok(JSON.stringify(t.map(x => [x.versione, x.commit])) === JSON.stringify([['7.999.221', 's3'], ['7.999.222', 's5']]),
    `[505] regola: 221 → ultimo «7.999.221: …» (s3), 222 senza titolo → primo commit con la versione (s5), 220 gia' taggata e 223 in rilascio esclusi: ${JSON.stringify(t.map(x => [x.versione, x.commit]))}`);
  ok(R.tagMancanti({ storia: st, tagEsistenti: [], versioneNuova: '7.999.224' }).length === 0, '[505] senza nessun tag v* non si recupera niente');
  /* [giro 511] rilasci a mano del PO: titolo «X — …», con un commit di governo PRIMA (stessa versione) e dopo */
  const st2 = [
    { sha: 'g0', oggetto: 'Governo: PO-722 precisato', versione: '7.999.223' },
    { sha: 'pre224', oggetto: 'Governo: preparazione', versione: '7.999.224' },
    { sha: '406263a9', oggetto: '7.999.224 — volti: teste pronte prima del fischio (giro 502) + nasi (giro 507), rilascio manuale PO', versione: '7.999.224' },
    { sha: 'g1', oggetto: 'Governo: 7.999.224 volti pubblicata a mano', versione: '7.999.224' },
    { sha: '4fdd468b', oggetto: '7.999.225 — prepartita: tasto «momenti salienti» (giri 509+510), rilascio manuale PO', versione: '7.999.225' },
    { sha: 'g2', oggetto: 'Governo: PO-725', versione: '7.999.225' }];
  const t2 = R.tagMancanti({ storia: st2, tagEsistenti: ['7.999.223'], versioneNuova: '7.999.226' });
  ok(JSON.stringify(t2.map(x => [x.versione, x.commit])) === JSON.stringify([['7.999.224', '406263a9'], ['7.999.225', '4fdd468b']]),
    `[511] rilasci a mano «X — …»: 224 → 406263a9 e 225 → 4fdd468b per titolo, non il commit di governo prima: ${JSON.stringify(t2.map(x => [x.versione, x.commit]))}`); }

/* ---------------------------------------------------------------- B. percorso vero su un remoto finto */
console.log('\n== B. percorso vero su un remoto finto ==');
const TMP = fs.mkdtempSync(path.join(process.env.CPM_TMP || os.tmpdir(), 'rilascio-312-'));
const g = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const chi = ['-c', 'user.name=prova', '-c', 'user.email=prova@example.invalid'];
const node = (cwd, ...a) => spawnSync('node', [T, ...a, '--cwd', cwd], { cwd, encoding: 'utf8', env: { ...process.env, CPM_RILASCIO_AUTO: '', CPM_REF_BLOCCO: '', CPM_CORSA: 'p312', GITHUB_OUTPUT: '', GITHUB_STEP_SUMMARY: '' } });
try {
  const REM = path.join(TMP, 'remoto.git'), W = path.join(TMP, 'lavoro');
  const HEAD = g(ROOT, 'rev-parse', 'HEAD');
  const main0 = g(ROOT, 'rev-parse', 'origin/main');
  /* [giro 338] il lavoro finto parte dall'antenato comune fra HEAD e main (prima origin/lavoro/200, che una sessione non ha sempre in
     locale): main ha commit di governo che il lavoro non ha, e partire da main faceva andare in conflitto il MONTAGGIO della prova */
  const lav0 = g(ROOT, 'merge-base', HEAD, main0);
  g(TMP, 'init', '-q', '--bare', REM);
  fs.writeFileSync(path.join(REM, 'objects/info/alternates'), path.join(ROOT, '.git/objects') + '\n');
  for (const [r, s] of [['main', main0], ['lavoro/prova-312', lav0]]) g(REM, 'update-ref', `refs/heads/${r}`, s);
  g(TMP, 'clone', '-q', '--shared', REM, W);
  const rami0 = g(REM, 'for-each-ref', '--format=%(refname)', 'refs/heads');
  /* [giro 338] main: interruttore acceso + una modifica in docs/governo che va in conflitto col campo versione del lavoro */
  g(W, 'checkout', '-q', '-B', 'm', 'origin/main');
  fs.writeFileSync(path.join(W, R.FILE_INTERRUTTORE), JSON.stringify({ attivo: true }) + '\n');
  /* [giro 426] lo scenario porta il SUO blocco (spento): prima ereditava il BLOCCO-RILASCI vero di origin/main, e un treno grande che
     bloccava i rilasci (corsa 45920908452) faceva fermare B2 e rosso questo guardiano — che entrava a sua volta nel blocco */
  if (process.env.CPM_NO_G426 !== '1') /* rosso del giro 426: lo scenario torna a leggere il blocco vero */
  fs.writeFileSync(path.join(W, 'docs/governo/BLOCCO-RILASCI.json'), JSON.stringify({ _: 'blocco finto dello scenario rilascio-312 (giro 426)', attivo: false, rossi: [], sbloccati: [], storia: [] }, null, 1) + '\n');
  const fr = path.join(W, R.FILE_ROSSI), jr = JSON.parse(fs.readFileSync(fr, 'utf8')); jr._ = jr._ + ' (modificato su main)'; jr.versione = '7.999.200-main'; fs.writeFileSync(fr, JSON.stringify(jr, null, 1) + '\n');
  g(W, 'add', '-A'); g(W, ...chi, 'commit', '-q', '-m', 'Governo: interruttore acceso (prova)'); g(W, 'push', '-q', 'origin', 'HEAD:refs/heads/main');
  const main1 = g(W, 'rev-parse', 'HEAD');
  /* main ha un commit di governo che il lavoro non ha: l'unione --no-ff lo deve conservare */
  /* lavoro: unione del ramo di sviluppo, come la fa la sessione madre */
  /* [giro 546] il ramo di sviluppo finto ha SEMPRE un commit suo sopra HEAD: girato su main (HEAD = origin/main) l'unione di HEAD
     non faceva nessun commit («Already up to date»), quindi «nessuna unione … in lavoro/…» e a cascata «tag v<X> sconosciuto».
     Rosso CPM_NO_G546=1: si unisce HEAD come prima. */
  let svil546 = HEAD;
  if (process.env.CPM_NO_G546 !== '1') { g(W, 'checkout', '-q', '-B', 'svil546', HEAD); g(W, ...chi, 'commit', '-q', '--allow-empty', '-m', 'giro 546: commit del ramo di sviluppo finto'); svil546 = g(W, 'rev-parse', 'HEAD'); }
  g(W, 'checkout', '-q', '-B', 'lav', 'origin/lavoro/prova-312');
  g(W, ...chi, 'merge', '-q', '--no-ff', svil546, '-m', 'Unione sviluppo/giro312-rilascio-automatico in lavoro/prova-312');
  g(W, 'push', '-q', 'origin', 'HEAD:refs/heads/lavoro/prova-312');
  const sha = g(W, 'rev-parse', 'HEAD');
  const esito = f => { const e = { ...base(), commit: sha }; if (f) f(e); const p = path.join(TMP, 'esito.json'); fs.writeFileSync(p, JSON.stringify(e)); return p; };
  const dec = path.join(TMP, 'decisione.json');

  /* B1. rosso nuovo: fermo, remoto intatto */
  const refs = () => g(REM, 'for-each-ref', '--format=%(refname) %(objectname)');
  const prima = refs();
  let x = node(W, 'decidi', '--esito', esito(e => { e.rossi_nuovi = ['difesa-220']; e.per_guardiano['difesa-220'] = { classe: 'rosso_nuovo' }; }), '--modo', 'auto', '--ramo', 'lavoro/prova-312', '--sha', sha, '--uscita', dec);
  let d = JSON.parse(fs.readFileSync(dec, 'utf8'));
  ok(d.rilascia === false, `B1 rosso nuovo: ${d.rilascia ? 'RILASCIA' : 'fermo'} — ${d.motivi.join(' | ') || 'nessun motivo'}`);
  if (!d.rilascia) { x = node(W, 'prepara', '--decisione', dec); ok(x.status !== 0, 'B1 «prepara» rifiuta una decisione di fermo'); }
  ok(refs() === prima, 'B1 remoto intatto');

  /* B2. soli rossi dichiarati: rilascia davvero */
  x = node(W, 'decidi', '--esito', esito(), '--modo', 'auto', '--ramo', 'lavoro/prova-312', '--sha', sha, '--uscita', dec);
  d = JSON.parse(fs.readFileSync(dec, 'utf8'));
  ok(d.rilascia === true && d.versione === V1, `B2 soli rossi dichiarati: ${d.rilascia ? 'rilascia' : 'fermo'} ${d.versione} — ${d.motivi.join(' | ')}`);
  ok(d.unioni.length === 1 && /giro312/.test(d.nota), `B2 nota dai titoli delle unioni: «${(d.nota || '').slice(0, 120)}…»`);
  x = node(W, 'prepara', '--decisione', dec); ok(x.status === 0, 'B2 prepara' + (x.status ? ': ' + (x.stderr || x.stdout).slice(-400) : ''));
  ok(/docs\/governo\/ROSSI-DICHIARATI\.json/.test(x.stdout), 'B2 conflitto in docs/governo risolto con la versione di main');
  x = node(W, 'pubblica', '--decisione', dec); ok(x.status === 0, 'B2 pubblica' + (x.status ? ': ' + (x.stderr || '').slice(-400) : ''));
  const rm = r => g(REM, 'rev-parse', r);
  const mainN = rm('refs/heads/main'), lavN = rm('refs/heads/lavoro/prova-312');
  ok(rm('refs/tags/v' + V1 + '^{commit}') === mainN, 'B2 main = tag v' + V1 + '');
  ok(g(REM, 'for-each-ref', '--format=%(refname)', 'refs/heads') === rami0, 'B2 [338] sul remoto nessun ramo nuovo: solo lavoro e main (niente ramo di appoggio)');
  ok(g(REM, 'cat-file', '-t', 'refs/tags/v' + V1 + '') === 'tag', 'B2 tag annotato (messaggio leggibile senza credenziali)');
  ok(g(REM, 'rev-parse', lavN + '^') === sha && g(REM, 'rev-list', '--count', `${sha}..${lavN}`) === '1', 'B2 lavoro avanzato di UN commit sopra quello provato');
  ok(g(REM, 'rev-parse', mainN + '^1') === main1 && g(REM, 'rev-parse', mainN + '^2') === lavN, 'B2 [338] main = unione --no-ff (main precedente + lavoro)');
  ok(g(REM, 'merge-base', '--is-ancestor', main0, mainN) === '' , 'B2 main avanzato in fast-forward');
  const C = path.join(TMP, 'controllo'); g(TMP, 'clone', '-q', '--shared', '-b', 'main', REM, C);
  ok(R.leggiVersione(fs.readFileSync(path.join(C, 'CARRIER-MANAGER-AV.html'), 'utf8')) === V1, 'B2 il main pubblicato porta GAME_VERSION ' + V1 + ' nel gioco');
  const ck = spawnSync('node', ['tools/check-src.mjs'], { cwd: C, encoding: 'utf8' }); ok(ck.status === 0, 'B2 check-src IDENTICO sul main pubblicato');
  const u = JSON.parse(fs.readFileSync(path.join(C, R.FILE_ULTIMO), 'utf8')); ok(u.versione === V1 && u.tag === 'v' + V1 + '' && u.commit_provato === sha, 'B2 ULTIMO-RILASCIO.json sul main');
  const rr = JSON.parse(fs.readFileSync(path.join(C, R.FILE_ROSSI), 'utf8')); ok(rr.versione === V1 && /modificato su main/.test(rr._), 'B2 ROSSI-DICHIARATI: versione ' + V1 + ', resto di main');
  ok(fs.existsSync(path.join(C, R.FILE_INTERRUTTORE)), 'B2 interruttore di main conservato');

  /* B3. ramo mosso dopo la decisione: il push atomico deve essere rifiutato e nessun ramo cambia */
  g(W, 'fetch', '-q', 'origin');
  g(W, 'checkout', '-q', '-B', 'svil2', HEAD); fs.writeFileSync(path.join(W, 'bis-312.txt'), 'bis\n'); g(W, 'add', 'bis-312.txt'); g(W, ...chi, 'commit', '-q', '-m', 'giro 312 bis');
  g(W, 'checkout', '-q', '-B', 'lav2', 'origin/lavoro/prova-312');
  g(W, ...chi, 'merge', '-q', '--no-ff', 'svil2', '-m', 'Unione sviluppo/giro312-bis in lavoro/prova-312');
  const sha2 = g(W, 'rev-parse', 'HEAD'); g(W, 'push', '-q', 'origin', 'HEAD:refs/heads/lavoro/prova-312');
  x = node(W, 'decidi', '--esito', (() => { const p = esito(); const e = JSON.parse(fs.readFileSync(p)); e.commit = sha2; fs.writeFileSync(p, JSON.stringify(e)); return p; })(), '--modo', 'auto', '--ramo', 'lavoro/prova-312', '--sha', sha2, '--uscita', dec);
  d = JSON.parse(fs.readFileSync(dec, 'utf8')); ok(d.rilascia === true && d.versione === V2, `B3 secondo vagone: ${d.versione}`);
  x = node(W, 'prepara', '--decisione', dec); ok(x.status === 0, 'B3 prepara');
  g(W, 'checkout', '-q', '-B', 'intruso', sha2); fs.writeFileSync(path.join(W, 'intruso.txt'), 'x\n'); g(W, 'add', 'intruso.txt'); g(W, ...chi, 'commit', '-q', '-m', 'commit arrivato durante il rilascio');
  g(W, 'push', '-q', 'origin', 'HEAD:refs/heads/lavoro/prova-312');
  const prima3 = refs();
  x = node(W, 'pubblica', '--decisione', dec); ok(x.status !== 0, 'B3 push atomico RIFIUTATO col ramo mosso');
  ok(refs() === prima3, 'B3 nessun ramo e nessun tag cambiato sul remoto');

  /* B4. [giro 505] due versioni manuali senza tag: secondo remoto finto. main: tag v<T> sul commit di governo, poi «T+1: unione…»,
     una riparazione «T+1: risolti…», un commit di governo, «T+2: unione…», un commit di governo; il lavoro parte da li' e rilascia T+3. */
  const REM2 = path.join(TMP, 'remoto505.git'), W2 = path.join(TMP, 'lavoro505');
  g(TMP, 'init', '-q', '--bare', REM2);
  fs.writeFileSync(path.join(REM2, 'objects/info/alternates'), path.join(ROOT, '.git/objects') + '\n' + path.join(REM, 'objects') + '\n');
  g(REM2, 'update-ref', 'refs/heads/main', main1);
  g(TMP, 'clone', '-q', '--shared', REM2, W2);
  g(W2, 'checkout', '-q', '-B', 'm', 'origin/main');
  const T0 = R.leggiVersione(fs.readFileSync(path.join(W2, R.FILE_VERSIONE), 'utf8'));
  const T1 = R.prossimaVersione([T0]), T2 = R.prossimaVersione([T1]), T3 = R.prossimaVersione([T2]);
  g(W2, ...chi, 'tag', '-a', 'v' + T0, '-m', 'tag di partenza (prova 505)');
  const manuale = v => { for (const f of [R.FILE_VERSIONE, 'CARRIER-MANAGER-AV.html']) { const fp = path.join(W2, f); fs.writeFileSync(fp, R.alzaVersione(fs.readFileSync(fp, 'utf8'), v, `[${v}] rilascio manuale (prova 505)`)); }
    g(W2, 'add', '-A'); g(W2, ...chi, 'commit', '-q', '-m', `${v}: unione di lavoro/x (rilascio manuale, prova 505)`); return g(W2, 'rev-parse', 'HEAD'); };
  const commitFile = (f, msg) => { fs.writeFileSync(path.join(W2, f), msg + '\n'); g(W2, 'add', '-A'); g(W2, ...chi, 'commit', '-q', '-m', msg); return g(W2, 'rev-parse', 'HEAD'); };
  manuale(T1);
  const fix1 = commitFile('fix-505.txt', `${T1}: risolti i segni di conflitto (prova 505)`);
  commitFile('docs/governo/prova-505.txt', `Governo: ${T1} pubblicata a mano [skip ci]`);
  const m2 = manuale(T2);
  commitFile('docs/governo/prova-505.txt', `Governo: ${T2} pubblicata a mano [skip ci]`);
  g(W2, 'push', '-q', '--follow-tags', 'origin', 'HEAD:refs/heads/main');
  g(W2, 'push', '-q', 'origin', 'refs/tags/v' + T0);
  g(W2, 'checkout', '-q', '-B', 'svil505', 'HEAD'); commitFile('svil-505.txt', 'giro 505 prova');
  g(W2, 'fetch', '-q', 'origin'); g(W2, 'checkout', '-q', '-B', 'lav505', 'origin/main');
  g(W2, ...chi, 'merge', '-q', '--no-ff', 'svil505', '-m', 'Unione sviluppo/giro505-tag-mancanti in lavoro/prova-505');
  g(W2, 'push', '-q', 'origin', 'HEAD:refs/heads/lavoro/prova-505');
  const sha5 = g(W2, 'rev-parse', 'HEAD'), dec5 = path.join(TMP, 'decisione505.json');
  const es5 = path.join(TMP, 'esito505.json'); fs.writeFileSync(es5, JSON.stringify({ ...base(), commit: sha5 }));
  x = node(W2, 'decidi', '--esito', es5, '--modo', 'auto', '--ramo', 'lavoro/prova-505', '--sha', sha5, '--uscita', dec5);
  d = JSON.parse(fs.readFileSync(dec5, 'utf8'));
  ok(d.rilascia === true && d.versione === T3, `B4 [505] rilascia ${d.versione} (atteso ${T3}) — ${d.motivi.join(' | ')}`);
  /* [giro 559] nessun tag dei rilasci manuali: la decisione lo dichiara e non ne elenca nessuno (col rosso 559 tornerebbero v<T1>, v<T2>) */
  ok((d.tag_mancanti || []).length === 0 && d.note.some(n => /\[giro 559\] tag dei rilasci manuali non recuperati/.test(n)),
    `B4 [559] nessun tag manuale deciso: ${JSON.stringify((d.tag_mancanti || []).map(t => [t.tag, t.commit.slice(0, 8)]))} (il recupero del 505 darebbe v${T1}→${fix1.slice(0, 8)}, v${T2}→${m2.slice(0, 8)})`);
  x = node(W2, 'prepara', '--decisione', dec5); ok(x.status === 0, 'B4 prepara' + (x.status ? ': ' + (x.stderr || x.stdout).slice(-400) : ''));
  x = node(W2, 'pubblica', '--decisione', dec5); ok(x.status === 0, 'B4 pubblica' + (x.status ? ': ' + (x.stderr || '').slice(-400) : ''));
  const r2 = r => { const y = spawnSync('git', ['rev-parse', '-q', '--verify', r], { cwd: REM2, encoding: 'utf8' }); return y.status === 0 ? y.stdout.trim() : null; };
  ok(r2(`refs/tags/v${T1}`) === null && r2(`refs/tags/v${T2}`) === null, `B4 [559] sul remoto le versioni manuali restano senza tag: v${T1} ${r2(`refs/tags/v${T1}`) ? 'PRESENTE' : 'assente'} · v${T2} ${r2(`refs/tags/v${T2}`) ? 'PRESENTE' : 'assente'}`);
  ok(r2(`refs/tags/v${T0}^{commit}`) === main1, `B4 [505/559] tag esistente v${T0} non toccato`);
  const tagRem = g(REM2, 'tag', '--list', 'v*').split('\n').filter(Boolean).sort();
  ok(r2(`refs/tags/v${T3}^{commit}`) === r2('refs/heads/main') && JSON.stringify(tagRem) === JSON.stringify(['v' + T0, 'v' + T3].sort())
    && JSON.stringify([...new Set([...x.stdout.matchAll(/refs\/tags\/([^:\s]+)/g)].map(m => m[1]))]) === JSON.stringify(['v' + T3]),
    `B4 [559] un tag solo nel push del rilascio ${T3} (tag nel push: ${[...new Set([...x.stdout.matchAll(/refs\/tags\/([^:\s]+)/g)].map(m => m[1]))].join(', ')} · sul remoto: ${tagRem.join(', ')})`);
} catch (err) { ok(false, 'percorso B interrotto: ' + (err.stderr || err.message).toString().slice(-600)); }
finally { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {} }

console.log(`\n${fall ? `❌ ROSSO: ${fall} controlli falliti` : '✅ VERDE'}${NO ? ' (CPM_NO_G312=1: atteso ROSSO)' : ''}`);
if (process.env.CPM_NO_G559 === '1') console.log('(CPM_NO_G559=1: recupero dei tag del giro 505, atteso ROSSO)');
process.exit(fall ? 1 : 0);
