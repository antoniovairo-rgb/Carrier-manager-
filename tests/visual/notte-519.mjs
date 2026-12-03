#!/usr/bin/env node
/* [giro 519] GUARDIANO «LA NOTTE DEL 03/12». Niente browser; la rete e' un GitHub finto su 127.0.0.1, l'orologio del custode e' finto
   (--adesso). Rigioca la notte in cui il treno grande NON e' partito (rapporto docs/sviluppo/RAPPORTO-giro519.md):
     - 02/12 22:38:27 UTC  corsa «schedule» del custode (GitHub ritarda gli schedule di ore) → si crede della notte del 02/12;
     - 02/12 21:36 → 03/12 01:09  la sveglia dorme, si sveglia e trova «custode di stanotte» → non avvia nulla;
     - 03/12 01:01:58 UTC  corsa «schedule» del custode: notteDi() = 02/12, scadenza = 02/12 05:47 (passata da 19 ore) →
       «NON accodato entro la scadenza — nessuna corsa in attesa: mi accodo»; registro: «niente da scrivere» (02/12 gia' «partito»).
   A. LA NOTTE DI UN CUSTODE (notteCustode): 01:01:58 del 03/12 = notte 03/12 (anticipo) · 22:38 = presto · 12:14 = tardi per la notte
      prima · 02:43 = dentro; e la scadenza della corsa delle 01:01:58 e' nel futuro.
   B. IL CUSTODE VERO alle 01:01:58 del 03/12, posto in attesa libero: accoda (workflow_dispatch tipo=notte su main), esito «partito»
      per la notte 2026-12-03, e il registro (con TRENO-NOTTE.json com'era: 02/12 «partito») scrive la notte nuova.
   C. IL CUSTODE VERO alle 22:38 del 02/12: non accoda, esito «fuori_finestra», il registro dice PERCHE' non scrive.
   D. LA SVEGLIA alle 01:09 del 03/12 con la sola corsa delle 22:38 nell'elenco: avvia il custode (la corsa della sera non copre).
   E. IL CUSTODE alle 03:00 con la scadenza gia' passata e nessun treno: scrive «non partito» col motivo, e il registro lo scrive.
   F. WORKFLOW: il ripiego dell'esito usa notteCustode; il riepilogo dice il motivo, mai «gia' registrato».
   G. RIGA DELLA MAPPA: tests/visual/notte-519.mjs gioca notte-519 (con notte-333, notte-359, treno-330).
   Verde col verde, rosso col rosso: CPM_NO_G519=1 = giro 333/359 (notteDi e basta, sveglia che conta dalla sera; workflow e mappa
   letti dalla base CPM_G519_BASE) e il guardiano DEVE uscire rosso.   npm run notte-519   (≈ 40 s) */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const NO = process.env.CPM_NO_G519 === '1', BASE = process.env.CPM_G519_BASE || 'bb398d0';
let fall = 0; const ok = (c, m) => { console.log(`${c ? '✅' : '❌'} ${m}`); if (!c) fall++; };
if (NO) console.log(`(CPM_NO_G519=1: correzioni del giro 519 spente, workflow e mappa letti da ${BASE} — il guardiano deve uscire rosso)`);
const leggi = rel => { if (!NO) { try { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch { return ''; } }
  try { return execFileSync('git', ['show', `${BASE}:${rel}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
const N = await import(path.join(ROOT, 'tools/notte-333.mjs'));
const S = await import(path.join(ROOT, 'tools/sveglia-359.mjs'));
const T = await import(path.join(ROOT, 'tools/trenino-317.mjs'));
const pkg = JSON.parse(fs.readFileSync(path.join(QUI, 'package.json'), 'utf8'));
const W = fs.mkdtempSync(path.join(os.tmpdir(), 'notte519-'));
/* il registro com'era su main la mattina del 03/12 (bb398d0) */
const PREC = { notte: '2026-12-02', esito: 'partito', perche: 'treno grande 46784891970 partito', treno: 46784891970, custode: '46784867316', scritto: '2026-12-02T01:10:26.666Z',
  storia: [{ notte: '2026-12-02', esito: 'partito', treno: 46784891970 }, { notte: '2026-12-01', esito: 'partito', treno: 46551034871 }] };
const fPrec = path.join(W, 'TRENO-NOTTE.json'); fs.writeFileSync(fPrec, JSON.stringify(PREC, null, 2));
const BOT = { login: 'github-actions[bot]' };

/* ------------------------------------------------ A */
console.log('\n== A. a quale notte appartiene un custode ==');
{ const nc = t => (N.notteCustode ? N.notteCustode(t) : { notte: N.notteDi(t), stato: 'dentro' });
  const casi = [['2026-12-03T01:01:58Z', '2026-12-03', 'anticipo'], ['2026-12-02T22:38:27Z', '2026-12-03', 'presto'], ['2026-12-02T12:14:45Z', '2026-12-02', 'tardi'], ['2026-12-03T02:43:00Z', '2026-12-03', 'dentro'], ['2026-12-03T00:50:00Z', '2026-12-03', 'anticipo'], ['2026-12-03T00:40:00Z', '2026-12-03', 'presto']];
  for (const [t, n, st] of casi) { const c = nc(t); ok(c.notte === n && c.stato === st, `${t.slice(5, 16)}Z → notte ${c.notte} (${c.stato}), attesa ${n} (${st})`); }
  const sc = N.scadenza({ avvio: '2026-12-03T01:01:58Z', scadenzaMin: 280, entro: '05:47' });
  ok(sc > Date.parse('2026-12-03T01:01:58Z'), `scadenza della corsa delle 01:01:58: ${new Date(sc).toISOString().slice(0, 16)}Z (deve stare nel futuro, non al 02/12 05:47)`);
}

/* ------------------------------------------------ GitHub finto + custode vero */
async function custode({ adesso, entro = '05:47', occupato = false, treniStanotte = [], scadMin = 280 }) {
  const runs = [...treniStanotte], chiamate = { dispatch: 0, corpo: null }; let id = 900;
  if (occupato) runs.push({ id: id++, event: 'push', status: 'queued', created_at: new Date().toISOString(), actor: { login: 'po' } });
  const srv = http.createServer((q, s) => {
    let b = ''; q.on('data', d => b += d); q.on('end', () => {
      if (q.method === 'POST' && /\/actions\/workflows\/verifica-guardiani\.yml\/dispatches$/.test(q.url)) { chiamate.dispatch++; try { chiamate.corpo = JSON.parse(b); } catch {}
        runs.unshift({ id: id++, event: 'workflow_dispatch', status: 'in_progress', created_at: new Date().toISOString(), triggering_actor: BOT }); s.writeHead(204); return s.end(); }
      if (/\/actions\/workflows\/verifica-guardiani\.yml\/runs/.test(q.url)) { s.writeHead(200, { 'Content-Type': 'application/json' }); return s.end(JSON.stringify({ workflow_runs: runs })); }
      if (/\/jobs/.test(q.url)) { s.writeHead(200, { 'Content-Type': 'application/json' }); return s.end('{"jobs":[]}'); }
      s.writeHead(404); s.end('{}');
    });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const esito = path.join(W, `esito-${adesso.replace(/\W/g, '')}.json`), somm = path.join(W, `somm-${adesso.replace(/\W/g, '')}.md`);
  const env = { ...process.env, GITHUB_API_URL: `http://127.0.0.1:${srv.address().port}`, GITHUB_REPOSITORY: 'finto/finto', GH_TOKEN: 'finto', CPM_ENTRO_NOTTE: entro, CPM_ENTRO_SVEGLIA359: '', GITHUB_STEP_SUMMARY: somm, GITHUB_RUN_ID: '47008127846', GITHUB_SERVER_URL: 'https://github.com' };
  const p = spawn('node', [path.join(ROOT, 'tools/custode-notte-330.mjs'), 'veglia', '--scadenza-min', String(scadMin), '--passo-s', '1', '--ref', 'main', '--esito', esito, '--adesso', adesso], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
  const fine = await new Promise(r => { const t = setTimeout(() => { p.kill(); r('tetto'); }, 60000); p.on('exit', c => { clearTimeout(t); r(c); }); });
  srv.close();
  let e = null; try { e = JSON.parse(fs.readFileSync(esito, 'utf8')); } catch {}
  return { fine, e, esito, chiamate, log };
}
function registra(fEsito) {
  const out = path.join(W, 'nuovo-' + path.basename(fEsito)); try { fs.unlinkSync(out); } catch {}
  const log = (() => { try { return execFileSync('node', [path.join(ROOT, 'tools/notte-333.mjs'), 'registra', '--esito', fEsito, '--prec', fPrec, '--uscita', out], { encoding: 'utf8', env: process.env }); } catch (e) { return String(e.stdout || e.message); } })().trim();
  let r = null; try { r = JSON.parse(fs.readFileSync(out, 'utf8')); } catch {}
  return { r, log };
}

/* ------------------------------------------------ B */
console.log('\n== B. il custode delle 01:01:58 del 03/12 si accoda e registra la notte 2026-12-03 ==');
{ const a = await custode({ adesso: '2026-12-03T01:01:58Z' });
  ok(a.fine === 0 && a.chiamate.dispatch === 1, `uscita ${a.fine}, avvii del treno grande ${a.chiamate.dispatch} (atteso 1)`);
  ok(a.chiamate.corpo?.ref === 'main' && a.chiamate.corpo?.inputs?.tipo === 'notte', `avvio: ref ${a.chiamate.corpo?.ref || '—'}, tipo ${a.chiamate.corpo?.inputs?.tipo || '—'} (attesi main, notte)`);
  ok(a.e?.notte === '2026-12-03' && a.e?.esito === 'partito', `esito del custode: notte ${a.e?.notte || '—'}, ${a.e?.esito || 'NON SCRITTO'} (attesi 2026-12-03, partito)`);
  const g = registra(a.esito);
  ok(g.r?.notte === '2026-12-03' && g.r?.esito === 'partito' && g.r?.storia?.[1]?.notte === '2026-12-02', `registro (TRENO-NOTTE.json del 02/12): ${g.r ? 'scrive ' + g.r.notte + ' ' + g.r.esito : g.log}`);
  if (fall) console.log(a.log.slice(-800));
}

/* ------------------------------------------------ C */
console.log('\n== C. la corsa delle 22:38 del 02/12 non e\' il custode di nessuna notte ==');
{ const c = await custode({ adesso: '2026-12-02T22:38:27Z' });
  ok(c.fine === 0 && c.chiamate.dispatch === 0, `uscita ${c.fine}, avvii ${c.chiamate.dispatch} (atteso 0: un treno grande alle 22:38 perderebbe le unioni della sera)`);
  ok(c.e?.esito === 'fuori_finestra' && c.e?.notte === '2026-12-03', `esito: ${c.e?.esito || 'NON SCRITTO'} notte ${c.e?.notte || '—'} (atteso fuori_finestra, 2026-12-03)`);
  const g = registra(c.esito);
  ok(!g.r && /fuori dalla finestra/.test(g.log) && !/record gia' presente per questa notte, o esito mancante/.test(g.log), `registro: ${g.log.split('\n').pop()}`);
}

/* ------------------------------------------------ D */
console.log('\n== D. la sveglia delle 01:09 del 03/12 non conta la corsa della sera ==');
{ const sera = { id: 46986993610, event: 'schedule', status: 'completed', conclusion: 'success', created_at: '2026-12-02T22:38:27Z' };
  const d = S.sveglia({ adesso: '2026-12-03T01:09:04Z', runs: [sera, { id: 46976134652, event: 'workflow_run', status: 'in_progress', created_at: '2026-12-02T21:36:25Z' }], mio: 46976134652, rec: PREC });
  ok(d.azione === 'avvia' && d.notte === '2026-12-03', `sveglia con la sola corsa delle 22:38: ${d.azione} — ${d.perche}`);
  const v = S.sveglia({ adesso: '2026-12-03T01:09:04Z', runs: [{ id: 47008127846, event: 'schedule', status: 'in_progress', created_at: '2026-12-03T01:01:58Z' }, sera], mio: null, rec: PREC });
  ok(v.azione === 'niente', `con un custode nato alle 01:01:58 (ora si accoda) la sveglia non raddoppia: ${v.azione}`);
}

/* ------------------------------------------------ E */
console.log('\n== E. se non riesce scrive «non partito» col motivo ==');
{ const e = await custode({ adesso: '2026-12-03T03:00:00Z', entro: '02:00', occupato: true });
  ok(e.chiamate.dispatch === 0 && e.e?.notte === '2026-12-03' && e.e?.esito === 'non_partito' && /posto in attesa occupato/.test(e.e?.perche || ''), `scadenza passata, posto occupato: ${e.e?.notte || '—'} ${e.e?.esito || 'NON SCRITTO'} — ${e.e?.perche || ''}`);
  const g = registra(e.esito);
  ok(g.r?.notte === '2026-12-03' && g.r?.esito === 'non_partito' && /posto in attesa occupato/.test(g.r?.perche || ''), `registro: ${g.r ? g.r.notte + ' ' + g.r.esito : g.log}`);
}

/* ------------------------------------------------ F */
console.log('\n== F. workflow: notte giusta nel ripiego, motivo nel riepilogo ==');
{ const CU = leggi('.github/workflows/treno-notte-330.yml'), passo = CU.split('Esito della notte su main')[1] || '';
  ok(/notteCustode\(Date\.now\(\)\)\.notte/.test(passo) && !/notte: notteDi\(Date\.now\(\)\)/.test(passo), 'il ripiego dell\'esito usa notteCustode (non notteDi)');
  ok(/registra-notte\.txt/.test(passo) && !/gia' registrato, nessun commit/.test(passo), 'il riepilogo porta il motivo del registro, non «gia\' registrato»');
  const src = leggi('tools/custode-notte-330.mjs');
  ok(/notteCustode\(base\)/.test(src) && /'fuori_finestra'/.test(src), 'il custode fissa la notte all\'avvio e conosce le corse fuori finestra');
}

/* ------------------------------------------------ G */
console.log('\n== G. riga della mappa ==');
{ const m = T.leggiMappa(leggi('tests/visual/ci-runner.mjs'));
  const s = T.scegli({ toccati: ['tests/visual/notte-519.mjs', 'tools/notte-333.mjs', 'tools/custode-notte-330.mjs', 'tools/sveglia-359.mjs', '.github/workflows/treno-notte-330.yml'], mappa: m, mappaBase: m, pkg, pkgBase: pkg });
  ok(s.tipo === 'trenino' && s.guardiani.includes('notte-519') && s.guardiani.includes('notte-333') && s.guardiani.includes('notte-359'), `vagone sui file del giro 519: ${s.tipo}${s.scoperti?.length ? ' (non coperti: ' + s.scoperti.join(', ') + ')' : ''}, notte-519 ${s.guardiani.includes('notte-519')}`);
  ok(!!pkg.scripts['notte-519'], 'script npm notte-519');
}

fs.rmSync(W, { recursive: true, force: true });
console.log(`\n${fall ? `❌ ROSSO: ${fall} controlli falliti` : '✅ VERDE'} — notte-519${NO ? ' (CPM_NO_G519=1: atteso ROSSO)' : ''}`);
process.exit(fall ? 1 : 0);
