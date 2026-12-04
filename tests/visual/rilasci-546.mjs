/* rilasci-546.mjs — GIRO 546 (PO-747): rilasci a mano SENZA tag v<versione> (decisione PO 04/12 11:06: nessun tag dai rilasci a mano,
   ogni tag v* fa partire android-build che pubblica su Play). Il trenino (tools/trenino-317.mjs ultimoRilascio, usato anche dal
   rilascio automatico tools/rilascio-vagone-312.mjs per ricalcolare la scelta) prende l'ultimo rilascio da
   docs/governo/ULTIMO-RILASCIO.json di main quando la sua versione e' piu' alta del tag v* piu' alto.
   A. regola pura commitDaUltimo546 (titolo «X — …» / «X: …», campo commit_main, nessun commit → null).
   B. repository finto: tag v1.0.0, due rilasci a mano senza tag, ULTIMO-RILASCIO 1.0.2 → base = commit «1.0.2 — …»; un file docs/*.md
      dopo il rilascio → trenino, non treno completo; col tag v1.0.2 (rilascio automatico) vince il tag.
   C. repository vero: la base scelta su origin/main e' il commit di main che porta la versione di ULTIMO-RILASCIO.json.
   Rosso: CPM_NO_G546=1 (comportamento di prima: solo tag) → B e C cadono, uscita 1.
   D. [giro 559, decisione PO 04/12 «No: un giro toglie il recupero»] il rilascio automatico non crea tag per le versioni manuali
      (tools/rilascio-vagone-312.mjs tagManualiDaCreare = [] sulla storia di B e sulla storia vera di origin/main dopo l'ultimo tag).
      Rosso: CPM_NO_G559=1 = recupero del giro 505 → D cade, uscita 1.
     npm run rilasci-546            (≈ 2-5 s, statico, niente browser) */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { execFileSync } from 'node:child_process';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const T = await import(path.join(ROOT, 'tools/trenino-317.mjs'));
const NO = process.env.CPM_NO_G546 === '1';
let fall = 0; const ok = (c, m) => { console.log(`${c ? '✅' : '❌'} ${m}`); if (!c) fall++; };
const g = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const chi = ['-c', 'user.name=prova', '-c', 'user.email=prova@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false'];

console.log('== A. regola pura ==');
const st = [{ sha: 'g3', oggetto: 'Governo: 1.0.2 pubblicata' }, { sha: 'r2', oggetto: '1.0.2 — seconda' }, { sha: 'u2', oggetto: 'Unione sviluppo/x in main (1.0.2)' }, { sha: 'r1', oggetto: '1.0.1: prima' }];
let c = T.commitDaUltimo546({ ultimo: { versione: '1.0.2' }, storia: st });
ok(c && c.sha === 'r2', `«X — …»: 1.0.2 → ${c && c.sha} (atteso r2, non il commit di governo ne' l'unione)`);
c = T.commitDaUltimo546({ ultimo: { versione: '1.0.1' }, storia: st });
ok(c && c.sha === 'r1', `«X: …»: 1.0.1 → ${c && c.sha} (atteso r1)`);
c = T.commitDaUltimo546({ ultimo: { versione: '1.0.2', commit_main: 'abcdef1' }, storia: st, ancestore: () => true });
ok(c && c.sha === 'abcdef1', `campo commit_main in storia → ${c && c.sha}`);
c = T.commitDaUltimo546({ ultimo: { versione: '1.0.2', commit_main: 'abcdef1' }, storia: st, ancestore: () => false });
ok(c && c.sha === 'r2', `campo commit_main FUORI da main → regola del titolo (${c && c.sha})`);
c = T.commitDaUltimo546({ ultimo: { versione: '1.0.9' }, storia: st });
ok(c && c.sha === null, 'versione senza commit → dichiarata, nessun commit');
ok(T.commitDaUltimo546({ ultimo: null, storia: st }) === null && T.commitDaUltimo546({ ultimo: { versione: 'x' }, storia: st }) === null, 'file mancante o versione non valida → null');

console.log('\n== B. repository finto ==');
const TMP = fs.mkdtempSync(path.join(process.env.CPM_TMP || os.tmpdir(), 'rilasci-546-'));
try {
  const W = path.join(TMP, 'w'); fs.mkdirSync(W);
  g(W, 'init', '-q', '-b', 'main');
  const scrivi = (f, t) => { fs.mkdirSync(path.dirname(path.join(W, f)), { recursive: true }); fs.writeFileSync(path.join(W, f), t); };
  const commit = m => { g(W, 'add', '-A'); g(W, ...chi, 'commit', '-q', '-m', m); return g(W, 'rev-parse', 'HEAD'); };
  for (const f of [T.FILE_RUNNER, T.FILE_PKG]) scrivi(f, fs.readFileSync(path.join(ROOT, f), 'utf8'));/* la mappa vera: sceltaDaGit la legge dal commit */
  scrivi('src/gioco.js', 'v1.0.0\n'); scrivi(T.FILE_ULTIMO_546, JSON.stringify({ versione: '1.0.0' }) + '\n'); const c0 = commit('1.0.0 — partenza');
  g(W, ...chi, 'tag', '-a', 'v1.0.0', '-m', 'partenza');
  scrivi('src/gioco.js', 'v1.0.1\n'); scrivi(T.FILE_ULTIMO_546, JSON.stringify({ versione: '1.0.1' }) + '\n'); commit('1.0.1 — primo rilascio a mano');
  scrivi('src/gioco.js', 'v1.0.2\n'); commit('Unione sviluppo/giro-x in main (1.0.2)');
  scrivi(T.FILE_ULTIMO_546, JSON.stringify({ versione: '1.0.2', tag: 'v1.0.0' }) + '\n'); const c2 = commit('1.0.2 — secondo rilascio a mano');
  scrivi('docs/note.md', 'nota\n'); const c3 = commit('Governo: nota dopo il rilascio');
  /* il main «remoto»: refs/remotes/origin/main, come in CI dopo il fetch */
  g(W, 'update-ref', 'refs/remotes/origin/main', c3);
  const u = T.ultimoRilascio(W, 'origin', 'main');
  ok(u.sha === c2, `ultimo rilascio senza tag: ${u.sha.slice(0, 8)} (atteso «1.0.2 — …» ${c2.slice(0, 8)}, non il tag v1.0.0 ${c0.slice(0, 8)}) — ${u.come}`);
  const s = T.sceltaDaGit(W, c3);
  ok(s.base.merge_base === c2 && s.toccati.join() === 'docs/note.md' && s.tipo === 'trenino', `scelta: ${s.tipo}, ${s.toccati.length} file toccati (${s.toccati.join(', ')}) dalla base ${s.base.merge_base.slice(0, 8)}`);
  g(W, ...chi, 'tag', '-a', 'v1.0.2', c2, '-m', 'rilascio automatico (prova)');
  const u2 = T.ultimoRilascio(W, 'origin', 'main');
  ok(u2.ref === 'v1.0.2' && u2.sha === c2, `col tag della stessa versione (rilascio automatico) vince il tag: ${u2.come}`);
  g(W, 'tag', '-d', 'v1.0.2');
  scrivi(T.FILE_ULTIMO_546, JSON.stringify({ versione: '1.0.7' }) + '\n'); const c4 = commit('Governo: versione senza commit'); g(W, 'update-ref', 'refs/remotes/origin/main', c4);
  const u3 = T.ultimoRilascio(W, 'origin', 'main');
  ok(u3.ref === 'v1.0.0' && /nessun commit di main la porta/.test(u3.come), `versione del file senza commit: torna al tag e lo dichiara — ${u3.come}`);
} catch (err) { ok(false, 'B interrotto: ' + (err.stderr || err.message).toString().slice(-400)); }
finally { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {} }

console.log('\n== C. repository vero (origin/main) ==');
try {
  const main = g(ROOT, 'rev-parse', 'refs/remotes/origin/main');
  const uv = JSON.parse(g(ROOT, 'show', `${main}:${T.FILE_ULTIMO_546}`));
  const u = T.ultimoRilascio(ROOT, 'origin', 'main');
  const ogg = g(ROOT, 'log', '-1', '--format=%s', u.sha);
  const anc = (() => { try { g(ROOT, 'merge-base', '--is-ancestor', u.sha, main); return true; } catch { return false; } })();
  ok(anc && (ogg.startsWith(uv.versione + ' — ') || ogg.startsWith(uv.versione + ':')), `ULTIMO-RILASCIO ${uv.versione} → base ${u.sha.slice(0, 8)} «${ogg.slice(0, 70)}» (in main: ${anc}) — ${u.come}`);
} catch (err) { ok(false, 'C interrotto: ' + (err.stderr || err.message).toString().slice(-400)); }

console.log('\n== D. [giro 559] nessun tag per le versioni manuali ==');
try {
  const RV = await import(path.join(ROOT, 'tools/rilascio-vagone-312.mjs'));
  const stF = [{ sha: 'a1', oggetto: '1.0.1 — primo rilascio a mano', versione: '1.0.1' }, { sha: 'a2', oggetto: '1.0.2 — secondo rilascio a mano', versione: '1.0.2' }];
  const regola = RV.tagMancanti({ storia: stF, tagEsistenti: ['1.0.0'], versioneNuova: '1.0.3' });
  ok(regola.length === 2, `la storia di prova ha due versioni manuali senza tag (regola del 505: ${regola.map(t => t.versione).join(', ')})`);
  const fin = RV.tagManualiDaCreare({ storia: stF, tagEsistenti: ['1.0.0'], versioneNuova: '1.0.3' });
  ok(fin.length === 0, `rilascio 1.0.3: tag manuali da creare ${JSON.stringify(fin.map(t => t.versione))} (atteso nessuno)`);
  const tv = g(ROOT, 'tag', '--list', 'v*').split('\n').filter(Boolean).map(t => t.slice(1)).filter(v => /^\d+(\.\d+)+$/.test(v));
  const vMain = RV.leggiVersione(g(ROOT, 'show', 'refs/remotes/origin/main:' + RV.FILE_VERSIONE));
  const vera = RV.tagManualiDaCreare({ storia: RV.storiaDopoUltimoTag(ROOT, 'refs/remotes/origin/main', tv), tagEsistenti: tv, versioneNuova: RV.prossimaVersione([vMain, ...tv]) });
  ok(vera.length === 0, `repository vero (main ${vMain}, ${tv.length} tag v* locali): tag manuali da creare ${JSON.stringify(vera.map(t => t.versione))} (atteso nessuno)`);
} catch (err) { ok(false, 'D interrotto: ' + (err.stderr || err.message).toString().slice(-400)); }

console.log(`\n${fall ? `❌ ROSSO: ${fall} controlli falliti` : '✅ VERDE'}${NO ? ' (CPM_NO_G546=1: atteso ROSSO)' : ''}${process.env.CPM_NO_G559 === '1' ? ' (CPM_NO_G559=1: atteso ROSSO)' : ''}`);
process.exit(fall ? 1 : 0);
