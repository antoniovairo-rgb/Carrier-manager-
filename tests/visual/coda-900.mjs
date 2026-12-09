#!/usr/bin/env node
/* [giro 900, PO-1108] GUARDIANO DELLA CODA DEL TRENO. Niente browser; la rete e' un GitHub finto in-process su 127.0.0.1.

   Il difetto: il gruppo di concorrenza del treno tiene UNA corsa in corso + UNA in attesa, la terza annulla quella in attesa
   (9/12 notte: annullati i trenini dei giri 880, 882, 886, 383). Questo guardiano gioca la concorrenza di GitHub (simulatore) e la coda vera.
   A. WORKFLOW: coda-treno-900.yml (accoda/avanza, workflow_run, 1 macchina, nessuna concorrenza, permessi minimi); verifica-guardiani.yml
      ha l'input `coda` e il run-name «Coda 900 #…», e il gruppo unico treno-guardiani resta (vincolo del giro 326); la pulizia dei rami
      non cancella servizio/*.
   B. FUNZIONI PURE: lo stesso ramo non fa due voci (la nuova sostituisce la vecchia dov'era); decidi aspetta se il posto in attesa e' occupato.
   C. TRE RICHIESTE, TRE CORSE: col treno gia' in corso, tre rami chiedono una corsa insieme (scritture in parallelo sul file della fila);
      nel gruppo non ci sono mai piu' di 1 in corso + 1 in attesa, nessuna corsa annullata, le tre partono tutte, nell'ordine di richiesta.
   D. DUE `avanza` INSIEME avviano UNA volta sola (l'avvio e' scritto nella fila prima di partire).
   E. AVVIO PERSO: se la corsa non compare entro RISERVA_S la voce torna in testa e riparte.
   F. IL CUSTODE NON CONFONDE: una corsa della coda (bot) non e' un «treno grande di notte».
   G. RIGA DELLA MAPPA: la macchina nuova sta nella riga del treno e gioca coda-900.
   Verde col verde, rosso col rosso: CPM_NO_G900=1 = comportamento di prima (ogni richiesta avvia subito, la terza annulla la seconda,
   doppioni ammessi, eNotte conta le corse della coda; workflow letti da CPM_G900_BASE) e il guardiano DEVE uscire rosso.   npm run coda-900 (~5 s) */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { execFileSync } from 'node:child_process';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const NO = process.env.CPM_NO_G900 === '1', BASE = process.env.CPM_G900_BASE || 'origin/main';
let fall = 0; const ok = (c, m) => { console.log(`${c ? '✅' : '❌'} ${m}`); if (!c) fall++; };
if (NO) console.log(`(CPM_NO_G900=1: coda spenta, workflow letti da ${BASE} — il guardiano deve uscire rosso)`);
const leggi = rel => { if (!NO) { try { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch { return ''; } }
  try { return execFileSync('git', ['show', `${BASE}:${rel}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };

/* ------------------------------------------------ GitHub finto */
const REPO = 'x/y';
function nuovoGitHub() {
  const S = { ramo: false, file: null, sha: 0, runs: [], idRun: 100, dispatches: [], maxAttesa: 0, maxCorso: 0, annullate: [], scritture: 0, conflitti: 0, ritardoCorsa: 0 };
  const attive = () => { S.maxAttesa = Math.max(S.maxAttesa, S.runs.filter(r => r.status === 'queued').length); S.maxCorso = Math.max(S.maxCorso, S.runs.filter(r => r.status === 'in_progress').length); };
  S.avvia = (ref, titolo, event = 'workflow_dispatch', login = 'github-actions[bot]') => {
    const r = { id: ++S.idRun, status: 'queued', conclusion: null, event, display_title: titolo, head_branch: ref, created_at: new Date().toISOString(), actor: { login }, triggering_actor: { login } };
    if (!S.runs.some(x => x.status === 'in_progress')) r.status = 'in_progress';
    else { const att = S.runs.find(x => x.status === 'queued'); if (att) { att.status = 'completed'; att.conclusion = 'cancelled'; S.annullate.push(att.display_title); } }
    S.runs.unshift(r); attive(); return r; };
  S.finisci = () => { const r = S.runs.find(x => x.status === 'in_progress'); if (!r) return null; r.status = 'completed'; r.conclusion = 'success';
    const p = S.runs.find(x => x.status === 'queued'); if (p) p.status = 'in_progress'; attive(); return r; };
  const server = http.createServer((q, s) => { let b = ''; q.on('data', d => b += d); q.on('end', () => {
    const u = new URL(q.url, 'http://x'), P = u.pathname, j = b ? JSON.parse(b) : null, out = (c, o) => { s.writeHead(c, { 'Content-Type': 'application/json' }); s.end(o === undefined ? '' : JSON.stringify(o)); };
    if (q.method === 'GET' && P === `/repos/${REPO}`) return out(200, { default_branch: 'main' });
    if (q.method === 'GET' && P === `/repos/${REPO}/git/ref/heads/main`) return out(200, { object: { sha: 'abc' } });
    if (q.method === 'POST' && P === `/repos/${REPO}/git/refs`) { if (S.ramo) return out(422, { message: 'exists' }); S.ramo = true; return out(201, {}); }
    if (P === `/repos/${REPO}/contents/coda.json`) {
      if (q.method === 'GET') { if (!S.ramo || !S.file) return out(404, { message: 'nf' }); return out(200, { content: Buffer.from(S.file).toString('base64'), sha: 'v' + S.sha }); }
      if (q.method === 'PUT') { if (!S.ramo) return out(404, { message: 'no branch' });
        if ((j.sha || null) !== (S.file ? 'v' + S.sha : null)) { S.conflitti++; return out(409, { message: 'sha' }); }
        S.file = Buffer.from(j.content, 'base64').toString('utf8'); S.sha++; S.scritture++; return out(200, {}); } }
    if (q.method === 'GET' && P === `/repos/${REPO}/actions/workflows/verifica-guardiani.yml/runs`) {
      /* la corsa compare nell'elenco solo dopo ritardoCorsa ms (lo scheduler di GitHub non e' istantaneo) */
      const vis = S.runs.filter(r => Date.now() - Date.parse(r.created_at) >= S.ritardoCorsa); return out(200, { workflow_runs: vis }); }
    if (q.method === 'POST' && P === `/repos/${REPO}/actions/workflows/verifica-guardiani.yml/dispatches`) {
      const i = j.inputs || {}; S.dispatches.push(j);
      S.avvia(j.ref, i.coda ? `Coda 900 #${i.coda}: ${i.tipo} ${j.ref}` : 'Treno — trenino a ogni unione, treno grande di notte'); return out(204); }
    out(404, { message: 'no ' + q.method + ' ' + P }); }); });
  return new Promise(r => server.listen(0, '127.0.0.1', () => { S.url = `http://127.0.0.1:${server.address().port}`; S.chiudi = () => server.close(); r(S); }));
}
process.env.GH_TOKEN = 'finto';
const M = await import(path.join(ROOT, 'tools/coda-900.mjs'));
const N = await import(path.join(ROOT, 'tools/custode-notte-330.mjs'));
const pkg = JSON.parse(fs.readFileSync(path.join(QUI, 'package.json'), 'utf8'));
const log = () => {};
const accodaVera = async (S, ref, extra = {}) => { process.env.GITHUB_API_URL = S.url; return M.modifica(REPO, async c => M.accoda(c, { ref, ...extra }).coda, 'accoda ' + ref); };
const tick = ms => new Promise(r => setTimeout(r, ms));

/* ------------------------------------------------ A. workflow */
console.log('\n== A. workflow: la coda, il titolo della corsa, il gruppo unico ==');
{ const CO = leggi('.github/workflows/coda-treno-900.yml'), VG = leggi('.github/workflows/verifica-guardiani.yml'), PU = leggi('.github/workflows/pulizia-rami.yml');
  ok(/workflow_dispatch:/.test(CO) && /workflow_run:/.test(CO) && /types: \[completed\]/.test(CO) && /accoda, avanza|\[accoda, avanza\]/.test(CO), 'coda-treno-900.yml: avvio a mano (accoda/avanza) e a ogni fine di una corsa del treno (workflow_run)');
  ok(CO && !/^\s*concurrency:/m.test(CO) && !/^\s*schedule:/m.test(CO), 'la fila non usa una concorrenza (avrebbe lo stesso limite di una in attesa) ne un cron (GitHub puo\' perderlo)');
  ok(/runs-on: ubuntu-latest/.test(CO) && (CO.match(/runs-on:/g) || []).length === 1 && /timeout-minutes: 10/.test(CO), 'una macchina sola, breve: il vincolo 18 + 2 del giro 326 non cambia');
  ok(/contents: write/.test(CO) && /actions: write/.test(CO) && !/secrets\./.test(CO) && !/git tag|git push|rilascio-vagone/.test(CO), 'permessi: contents (solo il ramo di servizio, via API) e actions; nessun segreto, nessun tag');
  ok(/^concurrency:\s*\n\s+group: treno-guardiani\s*\n\s+cancel-in-progress: false/m.test(VG), 'verifica-guardiani.yml: il gruppo unico treno-guardiani senza annullare resta (vincolo del giro 326)');
  ok(/^run-name: .*Coda 900 #\{0\}/m.test(VG) && /^\s+coda:\s*$/m.test(VG), 'verifica-guardiani.yml: input `coda` e run-name «Coda 900 #<voce>»');
  ok(/servizio\/\*/.test(PU), 'la pulizia dei rami non tocca servizio/* (il ramo della fila)');
}

/* ------------------------------------------------ B. funzioni pure */
console.log('\n== B. la fila: stesso ramo = una voce; posto in attesa occupato = si aspetta ==');
{ let c = M.accoda(null, { ref: 'sviluppo/a' }).coda; c = M.accoda(c, { ref: 'sviluppo/b' }).coda;
  const r = M.accoda(c, { ref: 'sviluppo/a' }); const r2 = M.accoda(r.coda, { ref: 'sviluppo/a', tipo: 'mappa' });
  ok(r.coda.voci.length === 2 && r.sostituita && r.coda.voci[0].ref === 'sviluppo/a' && r.coda.voci[0].id === 1, `stesso ramo e tipo: ${r.coda.voci.length} voci (atteso 2), la nuova resta in testa con l'id ${r.coda.voci[0].id}`);
  ok(r2.coda.voci.length === 3, `un tipo diverso e' un'altra voce: ${r2.coda.voci.length} voci (atteso 3)`);
  const occ = [{ id: 1, status: 'in_progress', event: 'push' }, { id: 2, status: 'queued', event: 'push' }];
  ok(M.decidi({ coda: c, runs: occ }).azione === 'aspetta', `con una corsa in attesa nel gruppo: ${M.decidi({ coda: c, runs: occ }).azione} (atteso aspetta)`);
  ok(M.decidi({ coda: c, runs: [occ[0]] }).azione === 'invia', `con una sola in corso: ${M.decidi({ coda: c, runs: [occ[0]] }).azione} (atteso invia: il posto in attesa e' libero)`);
  ok(M.decidi({ coda: M.vuota(), runs: [] }).azione === 'vuota', 'fila vuota: niente');
}

/* ------------------------------------------------ C. tre richieste, tre corse */
console.log('\n== C. col treno in corso, tre richieste insieme: tre corse, nessuna annullata ==');
{ const S = await nuovoGitHub(); process.env.GITHUB_API_URL = S.url;
  S.avvia('lavoro/1', 'Treno — trenino a ogni unione, treno grande di notte', 'push', 'qualcuno');   // il treno e' gia' in corso
  for (const r of ['sviluppo/giro880', 'sviluppo/giro882', 'sviluppo/giro886']) { await accodaVera(S, r); await M.avanza(REPO, { log }); }   // come il workflow: accoda, poi avanza
  const f = JSON.parse(S.file);
  ok(f.voci.length === 2 && S.dispatches.length === 1 && S.runs.filter(r => r.status === 'queued').length === 1, `tre richieste una dopo l'altra: 2 in fila, 1 avviata (nel posto in attesa), una sola corsa in attesa nel gruppo (avvii ${S.dispatches.length})`);
  { const T = await nuovoGitHub(); process.env.GITHUB_API_URL = T.url;   // otto scritture nello stesso istante: il confronto-e-scambio le mette in fila
    await Promise.all(Array.from({ length: 8 }, (_, i) => accodaVera(T, 'sviluppo/p' + i)));
    const g = JSON.parse(T.file); T.chiudi(); process.env.GITHUB_API_URL = S.url;
    ok(g.voci.length === 8 && new Set(g.voci.map(v => v.id)).size === 8, `otto scritture nello stesso istante: ${g.voci.length} voci con id distinti (${T.conflitti} conflitti risolti da confronto-e-scambio, nessuna richiesta persa)`); }
  const fatte = [];
  for (let giro = 0; giro < 14; giro++) {
    await M.avanza(REPO, { log });
    const a = S.finisci(); if (a) fatte.push(a.display_title);
    if (S.dispatches.length >= 3 && !S.runs.some(r => r.status === 'queued' || r.status === 'in_progress')) break;
  }
  const dalla = S.dispatches.map(d => d.ref);
  ok(S.annullate.length === 0, `corse annullate in coda: ${S.annullate.length} (atteso 0)${S.annullate.length ? ' — ' + S.annullate.join(' | ') : ''}`);
  ok(S.dispatches.length === 3, `corse avviate dalla coda: ${S.dispatches.length} (attese 3: ${dalla.join(', ')})`);
  ok(dalla.join() === 'sviluppo/giro880,sviluppo/giro882,sviluppo/giro886', `nell'ordine di richiesta: ${dalla.join(' → ')}`);
  ok(S.maxAttesa <= 1 && S.maxCorso <= 1, `nel gruppo mai piu' di 1 in corso + 1 in attesa (visto ${S.maxCorso} + ${S.maxAttesa})`);
  S.chiudi(); }

/* ------------------------------------------------ D. due avanza insieme */
console.log('\n== D. due «avanza» insieme avviano una volta sola ==');
{ const S = await nuovoGitHub(); process.env.GITHUB_API_URL = S.url; S.ritardoCorsa = 400;
  await accodaVera(S, 'sviluppo/giro900');
  await Promise.all([M.avanza(REPO, { log }), M.avanza(REPO, { log })]);
  ok(S.dispatches.length === 1, `avvii: ${S.dispatches.length} (atteso 1 — la corsa compare dopo 400 ms, l'avvio e' scritto nella fila prima di partire)`);
  S.chiudi(); }

/* ------------------------------------------------ E. avvio perso */
console.log('\n== E. avvio perso: la voce torna in testa e riparte ==');
{ const S = await nuovoGitHub(); process.env.GITHUB_API_URL = S.url;
  await accodaVera(S, 'sviluppo/giro901');
  let t = Date.now(); await M.avanza(REPO, { log, adesso: () => t });
  S.runs.length = 0;   // la corsa non e' mai comparsa (avvio perso)
  const prima = S.dispatches.length; t += (M.RISERVA_S + 5) * 1000;
  await M.avanza(REPO, { log, adesso: () => t });
  ok(prima === 1 && S.dispatches.length === 2, `dopo ${M.RISERVA_S} s senza corsa la voce riparte: avvii ${prima} → ${S.dispatches.length} (atteso 1 → 2)`);
  S.chiudi(); }

/* ------------------------------------------------ F. il custode */
console.log('\n== F. una corsa della coda non e\' il treno grande di notte ==');
{ const r = { event: 'workflow_dispatch', actor: { login: 'github-actions[bot]' }, display_title: 'Coda 900 #7: trenino sviluppo/x' }, n = { ...r, display_title: 'Treno — trenino a ogni unione, treno grande di notte' };
  ok(!N.eNotte(r) && N.eNotte(n), `eNotte(corsa della coda) = ${N.eNotte(r)} (atteso false) · eNotte(custode) = ${N.eNotte(n)} (atteso true)`); }

/* ------------------------------------------------ G. mappa */
console.log('\n== G. la macchina nuova ha la sua riga ==');
{ const CR = leggi('tests/visual/ci-runner.mjs');
  ok(!!pkg.scripts['coda-900'] && /'coda-900'/.test(CR), `script npm coda-900 ${pkg.scripts['coda-900'] ? 'presente' : 'MANCA'} e nominato nella riga della mappa`); }

console.log(fall ? `\n❌ coda-900: ${fall} controlli rossi` : '\n✅ coda-900 verde');
process.exit(fall ? 1 : 0);
